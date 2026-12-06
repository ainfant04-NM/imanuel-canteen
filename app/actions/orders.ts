"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/src/prisma/db";
import { getSession } from "@/lib/auth";
import { ACTIVE_STATUSES, isOrderStatus, type OrderStatus } from "@/lib/format";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { getCanteenSettings } from "@/lib/data";
import { notifyNewOrder } from "@/lib/push";

const itemSchema = z.object({
  dishId: z.string().regex(/^\d{1,12}$/, "Invalid dish"),
  qty: z.number().int().min(1).max(20),
});

const placeOrderSchema = z.object({
  items: z.array(itemSchema).min(1).max(20),
  pickupAt: z.string().min(1).max(80),
  note: z.string().max(200).optional(),
  clientRequestId: z
    .string()
    .min(16)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/, "Invalid request id"),
});

export type PlaceOrderInput = z.input<typeof placeOrderSchema>;

export type PlaceOrderResult =
  | { ok: true; orderId: string; code: string; total: number }
  | { ok: false; error: string; unavailableIds?: string[] };

function makeCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const letters = Array.from({ length: 2 }, () =>
    alphabet[randomInt(0, alphabet.length)],
  ).join("");
  const digits = String(randomInt(100, 1000));
  return `${letters}${digits}`;
}

export async function placeOrderAction(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const session = await getSession();
  if (!session || session.role !== "STUDENT") {
    return { ok: false, error: "Please log in again to place an order." };
  }

  const limited = rateLimit(
    clientKey(await headers(), `order:${session.userId}`),
    8,
    5 * 60 * 1000,
  );
  if (!limited.ok) {
    return {
      ok: false,
      error: `Too many order attempts. Try again in ${limited.retryAfterSeconds}s.`,
    };
  }

  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "That order looks invalid.",
    };
  }
  const data = parsed.data;

  const settings = await getCanteenSettings();
  if (!settings.acceptingOrders) {
    return {
      ok: false,
      error: "The canteen has paused new orders. Please try again later.",
    };
  }

  const pickupAt = new Date(data.pickupAt);
  if (Number.isNaN(pickupAt.getTime())) {
    return { ok: false, error: "Choose a valid pickup time." };
  }
  const now = Date.now();
  if (pickupAt.getTime() < now + 8 * 60 * 1000) {
    return {
      ok: false,
      error: "Pick a pickup time at least 10 minutes from now.",
    };
  }
  if (pickupAt.getTime() > now + 4 * 60 * 60 * 1000) {
    return {
      ok: false,
      error: "Pick a pickup time within the next four hours.",
    };
  }

  const userId = Number(session.userId);
  const existingRequest = await db.orm.public.Order
    .select("id", "code", "userId", "total")
    .where((order) => order.clientRequestId.eq(data.clientRequestId))
    .first();

  if (existingRequest) {
    if (existingRequest.userId !== userId) {
      return { ok: false, error: "That checkout request is not yours." };
    }
    return {
      ok: true,
      orderId: String(existingRequest.id),
      code: existingRequest.code,
      total: existingRequest.total,
    };
  }

  const activeOrders = await db.orm.public.Order
    .select("id")
    .where((order) => order.userId.eq(userId))
    .where((order) => order.status.in(ACTIVE_STATUSES))
    .all();
  if (activeOrders.length >= 5) {
    return {
      ok: false,
      error: "You already have five open orders. Wait for one to be completed.",
    };
  }

  const merged = new Map<number, number>();
  for (const item of data.items) {
    const id = Number(item.dishId);
    merged.set(id, Math.min(20, (merged.get(id) ?? 0) + item.qty));
  }
  if (merged.size === 0) {
    return { ok: false, error: "Your tray is empty." };
  }

  const ids = [...merged.keys()];
  const note = (data.note ?? "").trim().slice(0, 200);

  try {
    const created = await db.transaction(async (tx) => {
      const dishes = await tx.orm.public.Dish
        .select(
          "id",
          "name",
          "price",
          "available",
          "stock",
          "categoryId",
        )
        .where((dish) => dish.id.in(ids))
        .all();

      if (dishes.length !== ids.length) {
        throw new OrderError("One of those dishes is no longer on the menu.");
      }

      const categories = await tx.orm.public.Category
        .select("id", "active")
        .where((category) => category.active.eq(true))
        .all();
      const activeCategoryIds = new Set(categories.map((category) => category.id));

      for (const dish of dishes) {
        if (!activeCategoryIds.has(dish.categoryId)) {
          throw new OrderError(`${dish.name} is not available today.`);
        }
        if (!dish.available) {
          throw new OrderError(`${dish.name} just sold out. Remove it and try again.`, [
            String(dish.id),
          ]);
        }
        if (dish.stock !== null && dish.stock < (merged.get(dish.id) ?? 0)) {
          throw new OrderError(
            `Only ${dish.stock} ${dish.name} left. Adjust the quantity and try again.`,
            [String(dish.id)],
          );
        }
      }

      const total = dishes.reduce(
        (sum, dish) => sum + dish.price * (merged.get(dish.id) ?? 0),
        0,
      );

      let code = makeCode();
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const clash = await tx.orm.public.Order
          .select("id")
          .where((order) => order.code.eq(code))
          .first();
        if (!clash) break;
        code = makeCode();
      }

      const order = await tx.orm.public.Order.create({
        code,
        clientRequestId: data.clientRequestId,
        userId,
        status: "PENDING",
        pickupAt,
        note: note || null,
        total,
      });

      for (const dish of dishes) {
        const qty = merged.get(dish.id) ?? 0;
        await tx.orm.public.OrderItem.create({
          orderId: order.id,
          dishId: dish.id,
          name: dish.name,
          price: dish.price,
          qty,
        });

        if (dish.stock !== null) {
          await tx.orm.public.Dish.where({ id: dish.id }).update({
            stock: Math.max(0, dish.stock - qty),
          });
        }
      }

      await tx.orm.public.OrderEvent.create({
        orderId: order.id,
        fromStatus: null,
        toStatus: "PENDING",
        note: "Order placed by student",
      });

      return {
        order,
        total,
        itemCount: [...merged.values()].reduce((sum, qty) => sum + qty, 0),
      };
    });

    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    try {
      const push = await notifyNewOrder({
        id: created.order.id,
        code: created.order.code,
        total: created.order.total,
        studentName: session.name,
        rollNo: session.rollNo,
        itemCount: created.itemCount,
      });
      console.log("Order push:", {
        order: created.order.code,
        configured: push.configured,
        created: push.created,
        sent: push.sent,
        failed: push.failed,
        devices: push.devices,
        reason: push.reason,
      });
    } catch (pushError) {
      console.error("Order saved but admin push failed", pushError);
    }

    return {
      ok: true,
      orderId: String(created.order.id),
      code: created.order.code,
      total: created.order.total,
    };
  } catch (error) {
    if (error instanceof OrderError) {
      return {
        ok: false,
        error: error.message,
        unavailableIds: error.unavailableIds,
      };
    }

    // If a double click raced past the pre-check, the unique request id means
    // one insert wins. Return that order rather than creating a duplicate.
    const raced = await db.orm.public.Order
      .select("id", "code", "userId", "total")
      .where((order) => order.clientRequestId.eq(data.clientRequestId))
      .first();
    if (raced && raced.userId === userId) {
      return {
        ok: true,
        orderId: String(raced.id),
        code: raced.code,
        total: raced.total,
      };
    }

    console.error("placeOrderAction failed", error);
    return {
      ok: false,
      error: "We couldn't place that order. Please try again.",
    };
  }
}

class OrderError extends Error {
  unavailableIds: string[];
  constructor(message: string, unavailableIds: string[] = []) {
    super(message);
    this.unavailableIds = unavailableIds;
  }
}

export type UpdateStatusResult = { ok: true } | { ok: false; error: string };

const ALLOWED: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["ACCEPTED", "REJECTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "REJECTED", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: string,
  reason?: string,
): Promise<UpdateStatusResult> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { ok: false, error: "Only canteen staff can update orders." };
  }

  const limited = rateLimit(
    clientKey(await headers(), `status:${session.userId}`),
    60,
    60 * 1000,
  );
  if (!limited.ok) {
    return {
      ok: false,
      error: `Too many status updates. Try again in ${limited.retryAfterSeconds}s.`,
    };
  }

  const id = Number(orderId);
  if (!Number.isInteger(id) || id < 1) {
    return { ok: false, error: "Order not found." };
  }
  if (!isOrderStatus(nextStatus)) {
    return { ok: false, error: "Unknown order status." };
  }

  const cleanReason = (reason ?? "").trim().slice(0, 160);

  try {
    await db.transaction(async (tx) => {
      const order = await tx.orm.public.Order
        .select("id", "code", "status")
        .where((row) => row.id.eq(id))
        .include("items", (items) =>
          items.select("id", "dishId", "qty").include("dish", (dish) =>
            dish.select("id", "stock"),
          ),
        )
        .first();

      if (!order) throw new OrderError("Order not found.");

      const current = order.status as OrderStatus;
      const allowed = ALLOWED[current] ?? [];
      if (!allowed.includes(nextStatus)) {
        throw new OrderError(
          `Cannot move this order from ${current.toLowerCase()} to ${nextStatus.toLowerCase()}.`,
        );
      }

      if (
        (nextStatus === "REJECTED" || nextStatus === "CANCELLED") &&
        !cleanReason
      ) {
        throw new OrderError("Add a short reason before closing this order.");
      }

      await tx.orm.public.Order.where({ id }).update({
        status: nextStatus,
      });

      if (nextStatus === "REJECTED" || nextStatus === "CANCELLED") {
        for (const item of order.items) {
          const stock = item.dish?.stock;
          if (stock !== null && stock !== undefined) {
            await tx.orm.public.Dish.where({ id: item.dishId }).update({
              stock: stock + item.qty,
            });
          }
        }
      }

      await tx.orm.public.OrderEvent.create({
        orderId: id,
        fromStatus: current,
        toStatus: nextStatus,
        note: cleanReason || `Updated by ${session.name}`,
      });

      return { code: order.code, current };
    });

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    revalidatePath("/admin/history");
    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    if (error instanceof OrderError) {
      return { ok: false, error: error.message };
    }
    console.error("updateOrderStatusAction failed", error);
    return { ok: false, error: "We couldn't update that order. Try again." };
  }
}

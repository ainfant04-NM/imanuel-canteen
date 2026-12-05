"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/src/prisma/db";
import { getSession } from "@/lib/auth";

export type PlaceOrderInput = {
  items: Array<{ dishId: string; qty: number }>;
  pickupAt: string;
  note?: string;
};

export type PlaceOrderResult =
  | { ok: true; orderId: string; code: string }
  | { ok: false; error: string };

function makeCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const letters = Array.from({ length: 2 }, () =>
    alphabet[Math.floor(Math.random() * alphabet.length)],
  ).join("");
  const digits = String(Math.floor(Math.random() * 900) + 100);
  return `${letters}${digits}`;
}

export async function placeOrderAction(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const session = await getSession();
  if (!session || session.role !== "STUDENT") {
    return { ok: false, error: "Please log in again to place an order." };
  }

  const merged = new Map<number, number>();
  for (const item of Array.isArray(input.items) ? input.items : []) {
    const id = Number(item.dishId);
    const qty = Math.floor(Number(item.qty));
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1) {
      return { ok: false, error: "That cart looks invalid. Please rebuild it." };
    }
    merged.set(id, Math.min(20, (merged.get(id) ?? 0) + qty));
  }

  if (merged.size === 0) {
    return { ok: false, error: "Your tray is empty." };
  }
  if (merged.size > 20) {
    return { ok: false, error: "Too many different items in one order." };
  }

  const pickupAt = new Date(input.pickupAt);
  if (Number.isNaN(pickupAt.getTime())) {
    return { ok: false, error: "Choose a valid pickup time." };
  }
  const now = Date.now();
  if (pickupAt.getTime() < now + 4 * 60 * 1000) {
    return { ok: false, error: "Pick a pickup time at least a few minutes from now." };
  }
  if (pickupAt.getTime() > now + 4 * 60 * 60 * 1000) {
    return { ok: false, error: "Pick a pickup time within the next few hours." };
  }

  const note = (input.note ?? "").trim().slice(0, 200);
  const ids = [...merged.keys()];

  const dishes = await db.orm.public.Dish
    .where((dish) => dish.id.in(ids))
    .all();

  if (dishes.length !== ids.length) {
    return { ok: false, error: "One of those dishes is no longer on the menu." };
  }

  const soldOut = dishes.find((dish) => !dish.available);
  if (soldOut) {
    return {
      ok: false,
      error: `${soldOut.name} just sold out. Remove it and try again.`,
    };
  }

  const lines = dishes.map((dish) => ({
    dishId: dish.id,
    name: dish.name,
    price: dish.price,
    qty: merged.get(dish.id) ?? 0,
  }));

  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = makeCode();
    const existing = await db.orm.public.Order
      .where((order) => order.code.eq(code))
      .first();
    if (existing) continue;

    try {
      const order = await db.transaction(async (tx) => {
        const created = await tx.orm.public.Order.create({
          code,
          userId: Number(session.userId),
          status: "PLACED",
          pickupAt,
          note: note || null,
          total,
        });

        for (const line of lines) {
          await tx.orm.public.OrderItem.create({
            orderId: created.id,
            dishId: line.dishId,
            name: line.name,
            price: line.price,
            qty: line.qty,
          });
        }

        return created;
      });

      revalidatePath("/orders");
      revalidatePath("/admin");
      return { ok: true, orderId: String(order.id), code: order.code };
    } catch (error) {
      if (attempt === 4) {
        console.error("placeOrderAction failed", error);
        return {
          ok: false,
          error: "We couldn't place that order. Please try again.",
        };
      }
    }
  }

  return { ok: false, error: "We couldn't place that order. Please try again." };
}

export type UpdateStatusResult = { ok: true } | { ok: false; error: string };

const ALLOWED: Record<string, string[]> = {
  PLACED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["PICKED_UP"],
  PICKED_UP: [],
  CANCELLED: [],
};

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: string,
): Promise<UpdateStatusResult> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { ok: false, error: "Only canteen staff can update orders." };
  }

  const id = Number(orderId);
  if (!Number.isInteger(id)) {
    return { ok: false, error: "Order not found." };
  }
  if (!["PLACED", "PREPARING", "READY", "PICKED_UP", "CANCELLED"].includes(nextStatus)) {
    return { ok: false, error: "Unknown order status." };
  }

  const order = await db.orm.public.Order.first({ id });
  if (!order) {
    return { ok: false, error: "Order not found." };
  }

  const allowed = ALLOWED[order.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    return {
      ok: false,
      error: `Can't move this order from ${order.status.toLowerCase()} to ${nextStatus.toLowerCase()}.`,
    };
  }

  await db.orm.public.Order.where({ id }).update({
    status: nextStatus as typeof order.status,
  });

  revalidatePath("/admin");
  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
  return { ok: true };
}

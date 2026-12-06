"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import {
  getSession,
  hashPin,
  verifyPin,
  type Session,
} from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { sendTestNotification } from "@/lib/push";

async function requireAdminSession(): Promise<Session | null> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function imageUrlIsSafe(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/dishes/") || value.startsWith("/uploads/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

export type DishFormState = { error?: string; success?: string };

export async function saveDishAction(
  _previous: DishFormState,
  formData: FormData,
): Promise<DishFormState> {
  const session = await requireAdminSession();
  if (!session) return { error: "Only canteen staff can edit the menu." };

  const idRaw = String(formData.get("id") ?? "").trim();
  const id = idRaw ? Number(idRaw) : null;
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceRupees = Number(formData.get("price"));
  const prepMinutes = Number(formData.get("prepMinutes"));
  const categoryId = Number(formData.get("categoryId"));
  const isVeg = formData.get("isVeg") === "on";
  const isSpecial = formData.get("isSpecial") === "on";
  const isPopular = formData.get("isPopular") === "on";
  const isRecommended = formData.get("isRecommended") === "on";
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const tags = String(formData.get("tags") ?? "").trim();
  const stockRaw = String(formData.get("stock") ?? "").trim();
  const stock = stockRaw === "" ? null : Number(stockRaw);
  const availableInput = formData.get("available") === "on";

  if (name.length < 2 || name.length > 80) {
    return { error: "Dish name should be 2–80 characters." };
  }
  if (description.length > 240) {
    return { error: "Description should be 240 characters or fewer." };
  }
  if (!Number.isFinite(priceRupees) || priceRupees <= 0 || priceRupees > 5000) {
    return { error: "Price should be between ₹1 and ₹5000." };
  }
  if (!Number.isInteger(prepMinutes) || prepMinutes < 1 || prepMinutes > 120) {
    return { error: "Prep time should be 1–120 minutes." };
  }
  if (!Number.isInteger(categoryId)) {
    return { error: "Pick a category." };
  }
  if (stock !== null && (!Number.isInteger(stock) || stock < 0 || stock > 9999)) {
    return { error: "Stock should be blank for unlimited, or 0–9999." };
  }
  if (tags.length > 120) {
    return { error: "Tags should be 120 characters or fewer." };
  }
  if (!imageUrlIsSafe(imageUrl)) {
    return {
      error: "Image must be a local /dishes or /uploads path, or an HTTPS URL.",
    };
  }

  const category = await db.orm.public.Category.first({ id: categoryId });
  if (!category) {
    return { error: "That category no longer exists." };
  }

  const payload = {
    name,
    description: description || null,
    price: Math.round(priceRupees * 100),
    prepMinutes,
    categoryId,
    isVeg,
    isSpecial,
    isPopular,
    isRecommended,
    imageUrl: imageUrl || null,
    tags: tags || null,
    stock,
    available: stock !== null && stock <= 0 ? false : availableInput,
  };

  if (id && Number.isInteger(id)) {
    const existing = await db.orm.public.Dish.first({ id });
    if (!existing) return { error: "Dish not found." };
    await db.orm.public.Dish.where({ id }).update(payload);
  } else {
    await db.orm.public.Dish.create(payload);
  }

  revalidatePath("/admin/menu");
  revalidatePath("/admin/inventory");
  revalidatePath("/home");
  revalidatePath("/menu");
  return { success: `${name} saved.` };
}

export type ToggleResult = { ok: true } | { ok: false; error: string };

export async function toggleDishAction(
  dishId: string,
  available: boolean,
): Promise<ToggleResult> {
  const session = await requireAdminSession();
  if (!session) return { ok: false, error: "Only canteen staff can edit the menu." };

  const id = Number(dishId);
  if (!Number.isInteger(id)) return { ok: false, error: "Dish not found." };

  const dish = await db.orm.public.Dish.first({ id });
  if (!dish) return { ok: false, error: "Dish not found." };

  await db.orm.public.Dish.where({ id }).update({ available });
  revalidatePath("/admin/menu");
  revalidatePath("/admin/inventory");
  revalidatePath("/home");
  revalidatePath("/menu");
  return { ok: true };
}

export async function updateStockAction(
  dishId: string,
  stockRaw: string,
): Promise<ToggleResult> {
  const session = await requireAdminSession();
  if (!session) return { ok: false, error: "Only canteen staff can edit stock." };

  const id = Number(dishId);
  if (!Number.isInteger(id)) return { ok: false, error: "Dish not found." };

  const trimmed = stockRaw.trim();
  const stock = trimmed === "" ? null : Number(trimmed);
  if (stock !== null && (!Number.isInteger(stock) || stock < 0 || stock > 9999)) {
    return { ok: false, error: "Stock should be 0–9999, or blank for unlimited." };
  }

  await db.orm.public.Dish.where({ id }).update({ stock });
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/menu");
  revalidatePath("/home");
  revalidatePath("/menu");
  return { ok: true };
}

export type CategoryState = { error?: string; success?: string };

export async function createCategoryAction(
  _previous: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  const session = await requireAdminSession();
  if (!session) return { error: "Only canteen staff can edit categories." };

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (name.length < 2 || name.length > 40) {
    return { error: "Category name should be 2–40 characters." };
  }
  if (description.length > 160) {
    return { error: "Description should be 160 characters or fewer." };
  }

  const existing = await db.orm.public.Category
    .where((category) => category.name.ilike(name))
    .first();
  if (existing) return { error: "That category already exists." };

  const highest = await db.orm.public.Category
    .orderBy((category) => category.sort.desc())
    .first();

  await db.orm.public.Category.create({
    name,
    slug: slugify(name),
    description: description || null,
    sort: (highest?.sort ?? 0) + 1,
  });

  revalidatePath("/admin/categories");
  revalidatePath("/admin/menu");
  revalidatePath("/home");
  revalidatePath("/menu");
  return { success: `${name} added.` };
}

export async function updateCategoryAction(
  _previous: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  const session = await requireAdminSession();
  if (!session) return { error: "Only canteen staff can edit categories." };

  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const active = formData.get("active") === "on";
  const sort = Number(formData.get("sort") ?? 0);

  if (!Number.isInteger(id)) return { error: "Category not found." };
  if (name.length < 2 || name.length > 40) {
    return { error: "Category name should be 2–40 characters." };
  }
  if (description.length > 160) {
    return { error: "Description should be 160 characters or fewer." };
  }
  if (!Number.isInteger(sort) || sort < 0 || sort > 999) {
    return { error: "Sort order should be 0–999." };
  }

  const clash = await db.orm.public.Category
    .where((category) => category.name.ilike(name))
    .first();
  if (clash && clash.id !== id) {
    return { error: "Another category already uses that name." };
  }

  const existing = await db.orm.public.Category.first({ id });
  if (!existing) return { error: "Category not found." };

  await db.orm.public.Category.where({ id }).update({
    name,
    slug: slugify(name),
    description: description || null,
    active,
    sort,
  });

  revalidatePath("/admin/categories");
  revalidatePath("/admin/menu");
  revalidatePath("/home");
  revalidatePath("/menu");
  return { success: `${name} updated.` };
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<ToggleResult> {
  const session = await requireAdminSession();
  if (!session) return { ok: false, error: "Only canteen staff can edit categories." };

  const id = Number(categoryId);
  if (!Number.isInteger(id)) return { ok: false, error: "Category not found." };

  const category = await db.orm.public.Category
    .select("id")
    .include("dishes", (dishes) => dishes.select("id"))
    .first({ id });
  if (!category) return { ok: false, error: "Category not found." };
  if (category.dishes.length > 0) {
    return {
      ok: false,
      error: "Move or remove the dishes in this category before deleting it.",
    };
  }

  await db.orm.public.Category.where({ id }).delete();
  revalidatePath("/admin/categories");
  revalidatePath("/admin/menu");
  revalidatePath("/home");
  revalidatePath("/menu");
  return { ok: true };
}

export type SettingsState = { error?: string; success?: string };

export async function saveSettingsAction(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const session = await requireAdminSession();
  if (!session) return { error: "Only canteen staff can change settings." };

  const acceptingOrders = formData.get("acceptingOrders") === "on";
  const openTime = String(formData.get("openTime") ?? "08:00").trim();
  const closeTime = String(formData.get("closeTime") ?? "18:30").trim();
  const pickupNote = String(formData.get("pickupNote") ?? "").trim();
  const supportPhone = String(formData.get("supportPhone") ?? "").trim();

  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!timePattern.test(openTime) || !timePattern.test(closeTime)) {
    return { error: "Use 24-hour times such as 08:00 and 18:30." };
  }
  if (pickupNote.length < 5 || pickupNote.length > 240) {
    return { error: "Pickup note should be 5–240 characters." };
  }
  if (supportPhone && !/^[0-9+\-\s]{6,20}$/.test(supportPhone)) {
    return { error: "Support phone looks invalid." };
  }

  const values: Array<[string, string]> = [
    ["acceptingOrders", String(acceptingOrders)],
    ["openTime", openTime],
    ["closeTime", closeTime],
    ["pickupNote", pickupNote],
    ["supportPhone", supportPhone],
  ];

  for (const [key, value] of values) {
    const existing = await db.orm.public.Setting.first({ key });
    if (existing) {
      await db.orm.public.Setting.where({ key }).update({ value });
    } else {
      await db.orm.public.Setting.create({ key, value });
    }
  }

  revalidatePath("/admin/settings");
  revalidatePath("/home");
  revalidatePath("/menu");
  return { success: "Canteen settings saved." };
}

export type NotificationActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function markNotificationReadAction(
  notificationId: string,
): Promise<NotificationActionResult> {
  const session = await requireAdminSession();
  if (!session) return { ok: false, error: "Only canteen staff can do that." };

  const id = Number(notificationId);
  if (!Number.isInteger(id)) return { ok: false, error: "Notification not found." };

  const notification = await db.orm.public.Notification.first({ id });
  if (!notification || notification.userId !== Number(session.userId)) {
    return { ok: false, error: "Notification not found." };
  }

  if (!notification.readAt) {
    await db.orm.public.Notification.where({ id }).update({ readAt: new Date() });
  }

  revalidatePath("/admin/notifications");
  revalidatePath("/admin");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<NotificationActionResult> {
  const session = await requireAdminSession();
  if (!session) return { ok: false, error: "Only canteen staff can do that." };

  await db.orm.public.Notification
    .where((notification) => notification.userId.eq(Number(session.userId)))
    .where((notification) => notification.readAt.isNull())
    .update({ readAt: new Date() });

  revalidatePath("/admin/notifications");
  revalidatePath("/admin");
  return { ok: true };
}

export type TestPushResult = {
  ok: boolean;
  message: string;
};

export async function sendTestPushAction(): Promise<TestPushResult> {
  const session = await requireAdminSession();
  if (!session) return { ok: false, message: "Only canteen staff can send a test." };

  const result = await sendTestNotification(Number(session.userId));
  revalidatePath("/admin/notifications");
  return {
    ok: result.sent > 0,
    message:
      result.sent > 0
        ? `Sent to ${result.sent} device${result.sent === 1 ? "" : "s"}.`
        : result.reason ??
          "No device received the test. Check credentials and registration.",
  };
}

export type PinState = { error?: string; success?: string };

export async function changeAdminPinAction(
  _previous: PinState,
  formData: FormData,
): Promise<PinState> {
  const session = await requireAdminSession();
  if (!session) return { error: "Only canteen staff can change the PIN." };

  const limited = rateLimit(`pin:${session.userId}`, 5, 15 * 60 * 1000);
  if (!limited.ok) {
    return {
      error: `Too many attempts. Try again in ${limited.retryAfterSeconds}s.`,
    };
  }

  const currentPin = String(formData.get("currentPin") ?? "");
  const newPin = String(formData.get("newPin") ?? "");
  const confirmPin = String(formData.get("confirmPin") ?? "");

  if (!/^\d{4,6}$/.test(newPin)) {
    return { error: "New PIN should be 4–6 digits." };
  }
  if (newPin !== confirmPin) {
    return { error: "The new PINs do not match." };
  }
  if (newPin === currentPin) {
    return { error: "Choose a different PIN." };
  }

  const user = await db.orm.public.User.first({ id: Number(session.userId) });
  if (!user || !(await verifyPin(currentPin, user.pinHash))) {
    return { error: "Current PIN is incorrect." };
  }

  await db.orm.public.User
    .where({ id: user.id })
    .update({ pinHash: await hashPin(newPin) });

  return { success: "Admin PIN changed. Other sessions remain valid until expiry." };
}

export async function adminLogoutAndRedirect(): Promise<void> {
  redirect("/login");
}

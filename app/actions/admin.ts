"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import { getSession } from "@/lib/auth";

export type DishFormState = { error?: string; success?: string };

async function requireAdminSession() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return null;
  }
  return session;
}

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
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (name.length < 2 || name.length > 80) {
    return { error: "Dish name should be 2–80 characters." };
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
    imageUrl: imageUrl || null,
  };

  if (id && Number.isInteger(id)) {
    const existing = await db.orm.public.Dish.first({ id });
    if (!existing) return { error: "Dish not found." };
    await db.orm.public.Dish.where({ id }).update(payload);
  } else {
    await db.orm.public.Dish.create(payload);
  }

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  redirect("/admin/menu");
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
  revalidatePath("/menu");
  return { ok: true };
}

export type CategoryState = { error?: string; success?: string };

export async function createCategoryAction(
  _previous: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  const session = await requireAdminSession();
  if (!session) return { error: "Only canteen staff can edit the menu." };

  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 40) {
    return { error: "Category name should be 2–40 characters." };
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
    sort: (highest?.sort ?? 0) + 1,
  });

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  return { success: `${name} added.` };
}

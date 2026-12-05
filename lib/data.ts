import "server-only";

import { db } from "@/src/prisma/db";
import type { MenuCategory, MenuDish, OrderView } from "@/lib/types";

type DishRow = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isVeg: boolean;
  available: boolean;
  prepMinutes: number;
  categoryId: number;
};

type OrderItemRow = {
  id: number;
  dishId: number;
  name: string;
  price: number;
  qty: number;
  dish?: {
    imageUrl: string | null;
    isVeg: boolean;
    available: boolean;
  } | null;
};

type OrderRow = {
  id: number;
  code: string;
  status: string;
  pickupAt: Date;
  note: string | null;
  total: number;
  createdAt: Date;
  items: OrderItemRow[];
  user?: { name: string; rollNo: string } | null;
};

function toDish(row: DishRow): MenuDish {
  return {
    id: String(row.id),
    name: row.name,
    description: row.description,
    price: row.price,
    imageUrl: row.imageUrl,
    isVeg: row.isVeg,
    available: row.available,
    prepMinutes: row.prepMinutes,
    categoryId: String(row.categoryId),
  };
}

export function toOrderView(row: OrderRow): OrderView {
  return {
    id: String(row.id),
    code: row.code,
    status: row.status as OrderView["status"],
    pickupAt: row.pickupAt.toISOString(),
    note: row.note,
    total: row.total,
    createdAt: row.createdAt.toISOString(),
    items: row.items.map((item) => ({
      id: String(item.id),
      dishId: String(item.dishId),
      name: item.name,
      price: item.price,
      qty: item.qty,
      imageUrl: item.dish?.imageUrl ?? null,
      isVeg: item.dish?.isVeg ?? true,
      available: item.dish?.available ?? true,
    })),
    studentName: row.user?.name,
    rollNo: row.user?.rollNo,
  };
}

export async function getMenu(): Promise<MenuCategory[]> {
  const categories = await db.orm.public.Category
    .select("id", "name", "sort")
    .orderBy((category) => category.sort.asc())
    .include("dishes", (dishes) => dishes.orderBy((dish) => dish.name.asc()))
    .all();

  return categories.map((category) => ({
    id: String(category.id),
    name: category.name,
    sort: category.sort,
    dishes: category.dishes.map(toDish),
  }));
}

export async function getDishById(id: number): Promise<MenuDish | null> {
  const dish = await db.orm.public.Dish.first({ id });
  return dish ? toDish(dish) : null;
}

export async function getOrdersForUser(userId: number): Promise<OrderView[]> {
  const orders = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt")
    .where((order) => order.userId.eq(userId))
    .orderBy((order) => order.createdAt.desc())
    .include("items", (items) => items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")))
    .all();

  return orders.map((order) => toOrderView(order));
}

export async function getOrderForUser(
  orderId: number,
  userId: number,
): Promise<OrderView | null> {
  const order = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt")
    .where((row) => row.id.eq(orderId))
    .where((row) => row.userId.eq(userId))
    .include("items", (items) => items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")))
    .first();

  return order ? toOrderView(order) : null;
}

export async function getActiveOrders(): Promise<OrderView[]> {
  const orders = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt")
    .where((order) => order.status.in(["PLACED", "PREPARING", "READY"]))
    .orderBy((order) => order.createdAt.asc())
    .include("items", (items) => items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")))
    .include("user", (user) => user.select("name", "rollNo"))
    .all();

  return orders.map((order) => toOrderView(order));
}

export async function getRecentCompletedOrders(): Promise<OrderView[]> {
  const orders = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt")
    .where((order) => order.status.in(["PICKED_UP", "CANCELLED"]))
    .orderBy((order) => order.createdAt.desc())
    .include("items", (items) => items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")))
    .include("user", (user) => user.select("name", "rollNo"))
    .limit(8)
    .all();

  return orders.map((order) => toOrderView(order));
}

export async function getAdminMenu(): Promise<MenuCategory[]> {
  return getMenu();
}

export async function getTodayStats() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const orders = await db.orm.public.Order
    .select("id", "status", "total", "createdAt")
    .where((order) => order.createdAt.gte(start))
    .include("items", (items) => items.select("name", "qty"))
    .all();

  const live = orders.filter((order) => order.status !== "CANCELLED");
  const orderCount = live.length;
  const revenue = live.reduce((sum, order) => sum + order.total, 0);
  let itemCount = 0;
  const byDish = new Map<string, number>();

  for (const order of live) {
    for (const item of order.items) {
      itemCount += item.qty;
      byDish.set(item.name, (byDish.get(item.name) ?? 0) + item.qty);
    }
  }

  const topDishes = [...byDish.entries()]
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const active = orders.filter((order) =>
    ["PLACED", "PREPARING", "READY"].includes(order.status),
  ).length;

  return { orderCount, revenue, itemCount, topDishes, active };
}

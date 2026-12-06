import "server-only";

import { db } from "@/src/prisma/db";
import type {
  AdminStats,
  CanteenSettings,
  MenuCategory,
  MenuDish,
  NotificationView,
  OrderEventView,
  OrderStatus,
  OrderView,
  PushTokenSummary,
  ReportData,
  ReportDay,
} from "@/lib/types";
import { ACTIVE_STATUSES, CAFE_TIME_ZONE } from "@/lib/format";
import { isPushConfigured } from "@/lib/firebase-admin";

type DishRow = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isVeg: boolean;
  available: boolean;
  prepMinutes: number;
  isSpecial: boolean;
  isPopular: boolean;
  isRecommended: boolean;
  tags: string | null;
  stock: number | null;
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

type OrderEventRow = {
  id: number;
  fromStatus: string | null;
  toStatus: string;
  note: string | null;
  createdAt: Date;
};

type OrderRow = {
  id: number;
  code: string;
  status: string;
  pickupAt: Date;
  note: string | null;
  total: number;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItemRow[];
  events?: OrderEventRow[];
  user?: { name: string; rollNo: string } | null;
};

function parseTags(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function toDish(row: DishRow, categoryName = ""): MenuDish {
  return {
    id: String(row.id),
    name: row.name,
    description: row.description,
    price: row.price,
    imageUrl: row.imageUrl,
    isVeg: row.isVeg,
    available:
      row.available && (row.stock === null || row.stock === undefined || row.stock > 0),
    prepMinutes: row.prepMinutes,
    isSpecial: row.isSpecial,
    isPopular: row.isPopular,
    isRecommended: row.isRecommended,
    tags: parseTags(row.tags),
    stock: row.stock,
    categoryId: String(row.categoryId),
    categoryName,
  };
}

function toEvent(row: OrderEventRow): OrderEventView {
  return {
    id: String(row.id),
    fromStatus: (row.fromStatus as OrderStatus | null) ?? null,
    toStatus: row.toStatus as OrderStatus,
    note: row.note,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toOrderView(row: OrderRow): OrderView {
  return {
    id: String(row.id),
    code: row.code,
    status: row.status as OrderStatus,
    pickupAt: row.pickupAt.toISOString(),
    note: row.note,
    total: row.total,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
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
    events: row.events?.map(toEvent),
    studentName: row.user?.name,
    rollNo: row.user?.rollNo,
  };
}

const DISH_FIELDS = [
  "id",
  "name",
  "description",
  "price",
  "imageUrl",
  "isVeg",
  "available",
  "prepMinutes",
  "isSpecial",
  "isPopular",
  "isRecommended",
  "tags",
  "stock",
  "categoryId",
] as const;

export async function getMenu(options?: { includeInactive?: boolean }): Promise<MenuCategory[]> {
  const categories = await db.orm.public.Category
    .select(
      "id",
      "name",
      "slug",
      "description",
      "imageUrl",
      "sort",
      "active",
    )
    .orderBy((category) => category.sort.asc())
    .include("dishes", (dishes) =>
      dishes.select(...DISH_FIELDS).orderBy((dish) => dish.name.asc()),
    )
    .all();

  return categories
    .filter((category) => options?.includeInactive || category.active)
    .map((category) => ({
      id: String(category.id),
      name: category.name,
      slug: category.slug ?? category.name.toLowerCase().replace(/\s+/g, "-"),
      description: category.description,
      imageUrl: category.imageUrl,
      sort: category.sort,
      active: category.active,
      dishes: category.dishes.map((dish) => toDish(dish, category.name)),
    }));
}

export async function getDishById(id: number): Promise<MenuDish | null> {
  const dish = await db.orm.public.Dish
    .select(...DISH_FIELDS)
    .include("category", (category) => category.select("name"))
    .first({ id });
  return dish ? toDish(dish, dish.category?.name ?? "") : null;
}

export async function getOrdersForUser(userId: number): Promise<OrderView[]> {
  const orders = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt", "updatedAt")
    .where((order) => order.userId.eq(userId))
    .orderBy((order) => order.createdAt.desc())
    .include("items", (items) =>
      items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")),
    )
    .all();

  return orders.map((order) => toOrderView(order));
}

export async function getOrderForUser(
  orderId: number,
  userId: number,
): Promise<OrderView | null> {
  const order = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt", "updatedAt")
    .where((row) => row.id.eq(orderId))
    .where((row) => row.userId.eq(userId))
    .include("items", (items) =>
      items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")),
    )
    .include("events", (events) =>
      events.select("id", "fromStatus", "toStatus", "note", "createdAt").orderBy((event) => event.createdAt.asc()),
    )
    .first();

  return order ? toOrderView(order) : null;
}

export async function getOrderForAdmin(orderId: number): Promise<OrderView | null> {
  const order = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt", "updatedAt")
    .where((row) => row.id.eq(orderId))
    .include("items", (items) =>
      items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")),
    )
    .include("events", (events) =>
      events.select("id", "fromStatus", "toStatus", "note", "createdAt").orderBy((event) => event.createdAt.asc()),
    )
    .include("user", (user) => user.select("name", "rollNo"))
    .first();

  return order ? toOrderView(order) : null;
}

export async function getActiveOrders(): Promise<OrderView[]> {
  const orders = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt", "updatedAt")
    .where((order) => order.status.in(ACTIVE_STATUSES))
    .orderBy((order) => order.createdAt.asc())
    .include("items", (items) =>
      items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")),
    )
    .include("user", (user) => user.select("name", "rollNo"))
    .all();

  return orders.map((order) => toOrderView(order));
}

export async function getRecentClosedOrders(limit = 8): Promise<OrderView[]> {
  const orders = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt", "updatedAt")
    .where((order) => order.status.in(["COMPLETED", "REJECTED", "CANCELLED"]))
    .orderBy((order) => order.updatedAt.desc())
    .include("items", (items) =>
      items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")),
    )
    .include("user", (user) => user.select("name", "rollNo"))
    .limit(limit)
    .all();

  return orders.map((order) => toOrderView(order));
}

export async function getAdminMenu(): Promise<MenuCategory[]> {
  return getMenu({ includeInactive: true });
}

export async function getOrderHistory(options?: {
  query?: string;
  status?: string;
  days?: number;
}): Promise<OrderView[]> {
  const since = options?.days
    ? new Date(Date.now() - options.days * 24 * 60 * 60 * 1000)
    : null;

  const orders = await db.orm.public.Order
    .select("id", "code", "status", "pickupAt", "note", "total", "createdAt", "updatedAt")
    .orderBy((order) => order.createdAt.desc())
    .include("items", (items) =>
      items.include("dish", (dish) => dish.select("imageUrl", "isVeg", "available")),
    )
    .include("user", (user) => user.select("name", "rollNo"))
    .limit(250)
    .all();

  const term = options?.query?.trim().toLowerCase() ?? "";
  return orders
    .filter((order) => {
      if (since && order.createdAt < since) return false;
      if (options?.status && order.status !== options.status) return false;
      if (!term) return true;
      return (
        order.code.toLowerCase().includes(term) ||
        (order.user?.name ?? "").toLowerCase().includes(term) ||
        (order.user?.rollNo ?? "").toLowerCase().includes(term) ||
        order.items.some((item) => item.name.toLowerCase().includes(term))
      );
    })
    .map((order) => toOrderView(order));
}

// The canteen runs on IST regardless of the server's own timezone (UTC on Vercel).
const CAFE_UTC_OFFSET = "+05:30";

function cafeDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: CAFE_TIME_ZONE,
  }).format(date);
}

function startOfToday(): Date {
  return new Date(`${cafeDateKey(new Date())}T00:00:00${CAFE_UTC_OFFSET}`);
}

export async function getTodayStats(): Promise<AdminStats> {
  const start = startOfToday();
  const orders = await db.orm.public.Order
    .select("id", "status", "total", "createdAt")
    .where((order) => order.createdAt.gte(start))
    .include("items", (items) => items.select("name", "qty", "price"))
    .all();

  const byStatus = {
    PENDING: 0,
    ACCEPTED: 0,
    PREPARING: 0,
    READY: 0,
    COMPLETED: 0,
    REJECTED: 0,
    CANCELLED: 0,
  } satisfies Record<OrderStatus, number>;

  for (const order of orders) {
    if (order.status in byStatus) {
      byStatus[order.status as OrderStatus] += 1;
    }
  }

  const valid = orders.filter(
    (order) => order.status !== "CANCELLED" && order.status !== "REJECTED",
  );
  const revenue = valid.reduce((sum, order) => sum + order.total, 0);
  let itemCount = 0;
  const byDish = new Map<string, number>();

  for (const order of valid) {
    for (const item of order.items) {
      itemCount += item.qty;
      byDish.set(item.name, (byDish.get(item.name) ?? 0) + item.qty);
    }
  }

  const topDishes = [...byDish.entries()]
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  return {
    orderCount: orders.length,
    revenue,
    itemCount,
    topDishes,
    active: ACTIVE_STATUSES.reduce((sum, status) => sum + byStatus[status], 0),
    completed: byStatus.COMPLETED,
    rejected: byStatus.REJECTED + byStatus.CANCELLED,
    averageOrder: valid.length ? Math.round(revenue / valid.length) : 0,
    byStatus,
  };
}

export async function getReportData(days: number): Promise<ReportData> {
  const safeDays = [7, 30, 90].includes(days) ? days : 7;
  const todayKey = cafeDateKey(new Date());
  const todayUtc = new Date(`${todayKey}T00:00:00Z`);
  const sinceKey = new Date(todayUtc.getTime() - (safeDays - 1) * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const since = new Date(`${sinceKey}T00:00:00${CAFE_UTC_OFFSET}`);

  const orders = await db.orm.public.Order
    .select("id", "status", "total", "createdAt")
    .where((order) => order.createdAt.gte(since))
    .include("items", (items) => items.select("name", "qty", "price"))
    .all();

  const valid = orders.filter(
    (order) => order.status !== "CANCELLED" && order.status !== "REJECTED",
  );
  const completed = orders.filter((order) => order.status === "COMPLETED");
  const rejected = orders.length - valid.length;
  const revenue = valid.reduce((sum, order) => sum + order.total, 0);

  const byDish = new Map<string, { qty: number; revenue: number }>();
  for (const order of valid) {
    for (const item of order.items) {
      const current = byDish.get(item.name) ?? { qty: 0, revenue: 0 };
      current.qty += item.qty;
      current.revenue += item.price * item.qty;
      byDish.set(item.name, current);
    }
  }

  const topDishes = [...byDish.entries()]
    .map(([name, value]) => ({ name, ...value }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 6);

  const labelFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

  const dailyMap = new Map<string, ReportDay>();
  const oldestUtc = new Date(`${sinceKey}T00:00:00Z`);
  for (let index = 0; index < safeDays; index += 1) {
    const date = new Date(oldestUtc.getTime() + index * 86_400_000);
    const key = date.toISOString().slice(0, 10);
    dailyMap.set(key, {
      key,
      label: labelFormatter.format(date),
      orders: 0,
      revenue: 0,
    });
  }

  for (const order of valid) {
    const key = cafeDateKey(order.createdAt);
    const day = dailyMap.get(key);
    if (day) {
      day.orders += 1;
      day.revenue += order.total;
    }
  }

  return {
    days: safeDays,
    orderCount: valid.length,
    revenue,
    completedCount: completed.length,
    rejectedCount: rejected,
    averageOrder: valid.length ? Math.round(revenue / valid.length) : 0,
    topDishes,
    daily: [...dailyMap.values()],
  };
}

export async function getNotificationsForUser(
  userId: number,
  limit = 50,
): Promise<NotificationView[]> {
  const rows = await db.orm.public.Notification
    .select("id", "title", "body", "url", "orderId", "readAt", "createdAt")
    .where((notification) => notification.userId.eq(userId))
    .orderBy((notification) => notification.createdAt.desc())
    .limit(limit)
    .all();

  return rows.map((row) => ({
    id: String(row.id),
    title: row.title,
    body: row.body,
    url: row.url,
    orderId: row.orderId === null ? null : String(row.orderId),
    readAt: row.readAt ? row.readAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function getUnreadNotificationCount(userId: number): Promise<number> {
  const rows = await db.orm.public.Notification
    .select("id")
    .where((notification) => notification.userId.eq(userId))
    .where((notification) => notification.readAt.isNull())
    .all();
  return rows.length;
}

export async function getPushTokenSummary(): Promise<PushTokenSummary> {
  const admins = await db.orm.public.User
    .select("id", "role")
    .include("pushTokens", (tokens) => tokens.select("id", "platform"))
    .all();
  const tokens = admins
    .filter((user) => user.role === "ADMIN")
    .flatMap((user) => user.pushTokens);

  return {
    total: tokens.length,
    android: tokens.filter((token) => token.platform === "ANDROID").length,
    configured: isPushConfigured(),
  };
}

export async function getCanteenSettings(): Promise<CanteenSettings> {
  const rows = await db.orm.public.Setting.select("key", "value").all();
  const map = new Map(rows.map((row) => [row.key, row.value]));

  return {
    acceptingOrders: map.get("acceptingOrders") !== "false",
    openTime: map.get("openTime") ?? "08:00",
    closeTime: map.get("closeTime") ?? "18:30",
    pickupNote:
      map.get("pickupNote") ??
      "Pick up at the counter and pay by cash or UPI. Your code is called when ready.",
    supportPhone: map.get("supportPhone") ?? "",
  };
}

export async function getAvailableDishCount(): Promise<number> {
  const dishes = await db.orm.public.Dish
    .select("id", "available", "stock")
    .where((dish) => dish.available.eq(true))
    .all();
  return dishes.filter(
    (dish) => dish.stock === null || dish.stock === undefined || dish.stock > 0,
  ).length;
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  getActiveOrders,
  getAdminMenu,
  getCanteenSettings,
  getPushTokenSummary,
  getRecentClosedOrders,
  getTodayStats,
} from "@/lib/data";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "ADMIN") redirect("/menu");

  const [stats, active, recent, settings, push, menu] = await Promise.all([
    getTodayStats(),
    getActiveOrders(),
    getRecentClosedOrders(6),
    getCanteenSettings(),
    getPushTokenSummary(),
    getAdminMenu(),
  ]);

  const lowStock = menu
    .flatMap((category) => category.dishes)
    .filter(
      (dish) =>
        !dish.available || (dish.stock !== null && dish.stock <= 5),
    )
    .map((dish) => ({
      name: dish.name,
      stock: dish.stock,
      available: dish.available,
    }))
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));

  return (
    <AdminDashboard
      name={session.name}
      stats={stats}
      active={active}
      recent={recent}
      settings={settings}
      push={push}
      lowStock={lowStock}
    />
  );
}

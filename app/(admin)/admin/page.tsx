import type { Metadata } from "next";
import {
  getActiveOrders,
  getRecentCompletedOrders,
  getTodayStats,
} from "@/lib/data";
import { AdminBoard } from "@/components/admin/admin-board";

export const metadata: Metadata = { title: "Order board" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [active, recent, stats] = await Promise.all([
    getActiveOrders(),
    getRecentCompletedOrders(),
    getTodayStats(),
  ]);

  return (
    <AdminBoard active={active} recent={recent} stats={stats} />
  );
}

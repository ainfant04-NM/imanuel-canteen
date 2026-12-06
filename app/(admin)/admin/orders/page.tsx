import type { Metadata } from "next";
import { getActiveOrders } from "@/lib/data";
import { AdminBoard } from "@/components/admin/admin-board";

export const metadata: Metadata = { title: "Live orders" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const active = await getActiveOrders();
  return <AdminBoard active={active} />;
}

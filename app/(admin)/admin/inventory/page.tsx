import type { Metadata } from "next";
import { getAdminMenu } from "@/lib/data";
import { AdminInventoryClient } from "@/components/admin/admin-inventory-client";

export const metadata: Metadata = { title: "Inventory" };
export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const categories = await getAdminMenu();
  return <AdminInventoryClient categories={categories} />;
}

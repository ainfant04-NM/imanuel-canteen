import type { Metadata } from "next";
import { getAdminMenu } from "@/lib/data";
import { AdminMenuClient } from "@/components/admin/admin-menu-client";

export const metadata: Metadata = { title: "Menu" };
export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const categories = await getAdminMenu();
  return <AdminMenuClient categories={categories} />;
}

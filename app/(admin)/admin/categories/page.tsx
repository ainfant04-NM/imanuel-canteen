import type { Metadata } from "next";
import { getAdminMenu } from "@/lib/data";
import { AdminCategoriesClient } from "@/components/admin/admin-categories-client";

export const metadata: Metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getAdminMenu();
  return <AdminCategoriesClient categories={categories} />;
}

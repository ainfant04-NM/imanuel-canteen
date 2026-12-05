import type { Metadata } from "next";
import { getMenu } from "@/lib/data";
import { MenuClient } from "@/components/menu/menu-client";

export const metadata: Metadata = { title: "Menu" };
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const categories = await getMenu();
  return <MenuClient categories={categories} />;
}

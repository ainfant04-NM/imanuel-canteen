import type { Metadata } from "next";
import { getMenu } from "@/lib/data";
import { MenuClient } from "@/components/menu/menu-client";

export const metadata: Metadata = { title: "Menu" };
export const dynamic = "force-dynamic";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; available?: string }>;
}) {
  const params = await searchParams;
  const categories = await getMenu();

  return (
    <MenuClient
      categories={categories}
      initialQuery={typeof params.q === "string" ? params.q.slice(0, 80) : ""}
      initialCategory={
        typeof params.category === "string" ? params.category.slice(0, 60) : "all"
      }
      initialAvailable={params.available === "1"}
    />
  );
}

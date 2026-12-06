import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getCanteenSettings } from "@/lib/data";
import { AdminSettingsClient } from "@/components/admin/admin-settings-client";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin/settings");
  if (session.role !== "ADMIN") redirect("/menu");

  const settings = await getCanteenSettings();
  return (
    <AdminSettingsClient
      settings={settings}
      name={session.name}
      rollNo={session.rollNo}
    />
  );
}

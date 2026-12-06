import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getNotificationsForUser, getPushTokenSummary } from "@/lib/data";
import { AdminNotificationsClient } from "@/components/admin/admin-notifications-client";

export const metadata: Metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin/notifications");
  if (session.role !== "ADMIN") redirect("/menu");

  const [notifications, push] = await Promise.all([
    getNotificationsForUser(Number(session.userId), 100),
    getPushTokenSummary(),
  ]);

  return (
    <AdminNotificationsClient notifications={notifications} push={push} />
  );
}

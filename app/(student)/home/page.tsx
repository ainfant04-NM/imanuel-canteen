import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  getAvailableDishCount,
  getCanteenSettings,
  getMenu,
  getOrdersForUser,
} from "@/lib/data";
import { greetingFor, isActiveStatus } from "@/lib/format";
import { StudentHome } from "@/components/home/student-home";

export const metadata: Metadata = { title: "Home" };
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/home");
  if (session.role === "ADMIN") redirect("/admin");

  const [categories, availableCount, settings, orders] = await Promise.all([
    getMenu(),
    getAvailableDishCount(),
    getCanteenSettings(),
    getOrdersForUser(Number(session.userId)),
  ]);

  const activeOrder = orders.find((order) => isActiveStatus(order.status)) ?? null;

  return (
    <StudentHome
      categories={categories}
      studentName={session.name}
      greeting={greetingFor()}
      availableCount={availableCount}
      settings={settings}
      activeOrder={activeOrder}
    />
  );
}

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getOrderForUser } from "@/lib/data";
import { OrderTracker } from "@/components/orders/order-tracker";

export const metadata: Metadata = { title: "Order" };
export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const order = await getOrderForUser(id, Number(session.userId));
  if (!order) notFound();

  const justPlaced = (await searchParams).placed === "1";

  return <OrderTracker order={order} justPlaced={justPlaced} />;
}

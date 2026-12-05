import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReceiptText } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/data";
import { OrderCard } from "@/components/orders/order-card";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

const ACTIVE = new Set(["PLACED", "PREPARING", "READY"]);

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const orders = await getOrdersForUser(Number(session.userId));
  const active = orders.filter((order) => ACTIVE.has(order.status));
  const past = orders.filter((order) => !ACTIVE.has(order.status));

  return (
    <div className="px-5 pb-6 pt-6">
      <header>
        <p className="text-[12px] text-ink-soft">Imanuel Canteen</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">
          Your orders
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Live status, pickup times and everything you&apos;ve ordered before.
        </p>
      </header>

      {orders.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <span className="grid size-16 place-items-center rounded-full bg-steel text-ink-soft">
            <ReceiptText className="size-7" aria-hidden />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold">
            No orders yet
          </h2>
          <p className="mt-1 max-w-xs text-sm text-ink-soft">
            Your first pre-order will show up here with a live status.
          </p>
          <Link
            href="/menu"
            className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
          >
            Browse the menu
          </Link>
        </div>
      ) : (
        <>
          {active.length > 0 ? (
            <section className="mt-7">
              <h2 className="mb-2 font-display text-lg font-bold">
                Happening now
              </h2>
              <div className="space-y-3">
                {active.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </section>
          ) : null}

          {past.length > 0 ? (
            <section className="mt-7">
              <h2 className="mb-2 font-display text-lg font-bold">Earlier</h2>
              <div className="space-y-3">
                {past.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}

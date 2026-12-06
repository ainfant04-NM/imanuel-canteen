import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ReceiptText } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/data";
import { ACTIVE_STATUSES } from "@/lib/format";
import { OrderCard } from "@/components/orders/order-card";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const orders = await getOrdersForUser(Number(session.userId));
  const active = orders.filter((order) => ACTIVE_STATUSES.includes(order.status));
  const past = orders.filter((order) => !ACTIVE_STATUSES.includes(order.status));

  return (
    <div className="px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Imanuel Canteen</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            Your orders
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Live status, pickup times and everything you&apos;ve ordered before.
          </p>
        </div>
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-white"
        >
          Order again
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </header>

      {orders.length === 0 ? (
        <div className="mt-12 flex flex-col items-center rounded-[28px] border border-dashed border-forest/15 bg-white px-6 py-16 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-mist text-forest">
            <ReceiptText className="size-7" aria-hidden />
          </span>
          <h2 className="mt-4 font-display text-2xl font-bold text-forest">
            No orders yet
          </h2>
          <p className="mt-1 max-w-xs text-sm text-muted">
            Your first pre-order will show up here with a live status.
          </p>
          <Link href="/menu" className="btn-primary mt-5">
            Browse the menu
          </Link>
        </div>
      ) : (
        <>
          {active.length > 0 ? (
            <section className="mt-7">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-forest">
                  Happening now
                </h2>
                <span className="pill bg-mist text-forest">
                  {active.length} live
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {active.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </section>
          ) : null}

          {past.length > 0 ? (
            <section className="mt-7">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-forest">
                  Earlier
                </h2>
                <span className="text-[11px] text-muted">
                  {past.length} {past.length === 1 ? "order" : "orders"}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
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

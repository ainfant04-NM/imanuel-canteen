import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getOrderHistory } from "@/lib/data";
import {
  ACTIVE_STATUSES,
  formatINR,
  formatPickup,
  formatTime,
  STATUS_LABEL,
} from "@/lib/format";
import { StatusBadge } from "@/components/orders/status-badge";
import type { OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Order history" };
export const dynamic = "force-dynamic";

const STATUS_OPTIONS: OrderStatus[] = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export default async function AdminHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; days?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const status =
    typeof params.status === "string" &&
    STATUS_OPTIONS.includes(params.status as OrderStatus)
      ? params.status
      : "";
  const days =
    params.days === "7" || params.days === "30" || params.days === "90"
      ? Number(params.days)
      : 0;

  const orders = await getOrderHistory({
    query,
    status: status || undefined,
    days: days || undefined,
  });
  const valid = orders.filter(
    (order) => order.status !== "REJECTED" && order.status !== "CANCELLED",
  );
  const revenue = valid.reduce((sum, order) => sum + order.total, 0);
  const active = orders.filter((order) =>
    ACTIVE_STATUSES.includes(order.status),
  ).length;

  return (
    <div>
      <header>
        <p className="eyebrow">Every ticket</p>
        <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
          Order history
        </h1>
        <p className="mt-2 text-sm text-muted">
          {orders.length} orders · {formatINR(revenue)} expected · {active} still
          open
        </p>
      </header>

      <form
        method="get"
        className="mt-5 grid gap-2 rounded-[22px] border border-forest/8 bg-white p-3 shadow-soft sm:grid-cols-[1fr_auto_auto_auto]"
      >
        <label className="relative">
          <span className="sr-only">Search orders</span>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Code, student, roll number or dish"
            className="field py-2.5 pl-10"
          />
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select
            name="status"
            defaultValue={status}
            className="field py-2.5 sm:w-40"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABEL[value]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Period</span>
          <select name="days" defaultValue={String(days)} className="field py-2.5 sm:w-36">
            <option value="0">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </label>
        <button type="submit" className="btn-primary py-2.5">
          Filter
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Link
          href="/admin/history"
          className={
            "rounded-full px-3 py-1.5 text-[11px] font-semibold " +
            (!status ? "bg-forest text-white" : "border border-forest/10 bg-white text-forest")
          }
        >
          All
        </Link>
        {STATUS_OPTIONS.map((value) => (
          <Link
            key={value}
            href={`/admin/history?status=${value}`}
            className={
              "rounded-full px-3 py-1.5 text-[11px] font-semibold " +
              (status === value
                ? "bg-forest text-white"
                : "border border-forest/10 bg-white text-muted")
            }
          >
            {STATUS_LABEL[value]}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="mt-6 rounded-[22px] border border-dashed border-forest/15 bg-white px-4 py-12 text-center text-sm text-muted">
          No orders match those filters.
        </p>
      ) : (
        <div className="mt-4 overflow-hidden rounded-[22px] border border-forest/8 bg-white shadow-soft">
          <div className="hidden grid-cols-[1fr_1.2fr_auto_auto_auto] gap-3 border-b border-forest/8 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-muted md:grid">
            <span>Order</span>
            <span>Student</span>
            <span>Pickup</span>
            <span>Total</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-forest/6">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="grid gap-1 px-4 py-3 transition-colors hover:bg-ivory md:grid-cols-[1fr_1.2fr_auto_auto_auto] md:items-center md:gap-3"
                >
                  <span className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-forest">
                      #{order.code}
                    </span>
                    <span className="text-[10px] text-muted md:hidden">
                      {formatTime(order.createdAt)}
                    </span>
                  </span>
                  <span className="truncate text-xs text-ink/75">
                    {order.studentName ?? "Student"}
                    {order.rollNo ? ` · ${order.rollNo}` : ""}
                  </span>
                  <span className="text-[11px] text-muted">
                    {formatPickup(order.pickupAt)}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-forest">
                    {formatINR(order.total)}
                  </span>
                  <span>
                    <StatusBadge status={order.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

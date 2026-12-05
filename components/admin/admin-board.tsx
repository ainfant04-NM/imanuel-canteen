"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  IndianRupee,
  Loader2,
  RefreshCw,
  ReceiptText,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import type { OrderView } from "@/lib/types";
import {
  cn,
  formatINR,
  formatPickup,
  formatTime,
  type OrderStatusValue,
} from "@/lib/format";
import { updateOrderStatusAction } from "@/app/actions/orders";
import { StatusBadge } from "@/components/orders/status-badge";

type Stats = {
  orderCount: number;
  revenue: number;
  itemCount: number;
  topDishes: Array<{ name: string; qty: number }>;
  active: number;
};

type Column = {
  status: OrderStatusValue;
  title: string;
  blurb: string;
  icon: typeof ShoppingBag;
  action: string | null;
};

const COLUMNS: Column[] = [
  {
    status: "PLACED",
    title: "New orders",
    blurb: "Placed, waiting to start",
    icon: ShoppingBag,
    action: "Start preparing",
  },
  {
    status: "PREPARING",
    title: "On the stove",
    blurb: "Being cooked now",
    icon: ChefHat,
    action: "Mark ready",
  },
  {
    status: "READY",
    title: "Ready to collect",
    blurb: "Call the code, take payment",
    icon: CheckCircle2,
    action: "Picked up & paid",
  },
];

export function AdminBoard({
  active,
  recent,
  stats,
}: {
  active: OrderView[];
  recent: OrderView[];
  stats: Stats;
}) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 8000);
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  async function move(order: OrderView, next: string) {
    if (updating) return;
    if (
      next === "CANCELLED" &&
      !window.confirm(`Cancel order #${order.code}? This can't be undone.`)
    ) {
      return;
    }
    setUpdating(order.id);
    setError(null);
    const result = await updateOrderStatusAction(order.id, next);
    if (!result.ok) {
      setError(result.error);
      setUpdating(null);
      return;
    }
    setUpdating(null);
    router.refresh();
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] text-ink-soft">Live kitchen board</p>
          <h1 className="mt-0.5 font-display text-4xl font-bold tracking-tight">
            Today at Imanuel
          </h1>
        </div>
        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft ring-1 ring-ink/10 hover:text-ink"
        >
          <RefreshCw className="size-3.5" aria-hidden />
          Refresh
          <span className="relative ml-0.5 flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-leaf" />
          </span>
        </button>
      </header>

      <section className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          icon={<ReceiptText className="size-4" aria-hidden />}
          label="Orders today"
          value={String(stats.orderCount)}
          hint={`${stats.active} still open`}
        />
        <StatCard
          icon={<IndianRupee className="size-4" aria-hidden />}
          label="Expected revenue"
          value={formatINR(stats.revenue)}
          hint="pay at pickup"
          accent
        />
        <StatCard
          icon={<ShoppingBag className="size-4" aria-hidden />}
          label="Items sold"
          value={String(stats.itemCount)}
          hint="across all orders"
        />
        <StatCard
          icon={<ChefHat className="size-4" aria-hidden />}
          label="Kitchen load"
          value={String(stats.active)}
          hint={stats.active === 0 ? "all clear" : "in the queue"}
        />
      </section>

      {stats.topDishes.length > 0 ? (
        <section className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl bg-white px-4 py-3 text-xs text-ink-soft ring-1 ring-ink/6">
          <span className="font-semibold text-ink">Moving today</span>
          {stats.topDishes.map((dish) => (
            <span key={dish.name} className="inline-flex items-center gap-1">
              <span className="rounded-full bg-steel px-2 py-0.5 font-medium text-ink">
                {dish.name}
              </span>
              <span className="text-ink-faint">×{dish.qty}</span>
            </span>
          ))}
        </section>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-tomato/10 px-4 py-3 text-sm text-tomato-deep"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((column) => {
          const orders = active.filter(
            (order) => order.status === column.status,
          );
          const Icon = column.icon;
          return (
            <section
              key={column.status}
              className={cn(
                "rounded-3xl bg-white p-3 ring-1 ring-ink/6",
                column.status === "READY" && "ring-leaf/30",
              )}
            >
              <div className="flex items-center justify-between gap-2 px-1.5 py-1">
                <div>
                  <h2 className="flex items-center gap-1.5 font-display text-base font-bold">
                    <Icon
                      className={cn(
                        "size-4",
                        column.status === "READY"
                          ? "text-leaf"
                          : "text-ink-soft",
                      )}
                      aria-hidden
                    />
                    {column.title}
                  </h2>
                  <p className="text-[11px] text-ink-faint">{column.blurb}</p>
                </div>
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full text-xs font-bold",
                    orders.length > 0
                      ? column.status === "READY"
                        ? "bg-leaf text-white"
                        : "bg-turmeric text-ink"
                      : "bg-steel text-ink-faint",
                  )}
                >
                  {orders.length}
                </span>
              </div>

              <div className="mt-2 space-y-2.5">
                {orders.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-ink/10 px-3 py-8 text-center text-xs text-ink-faint">
                    Nothing here right now.
                  </p>
                ) : (
                  orders.map((order) => (
                    <OrderTicket
                      key={order.id}
                      order={order}
                      action={column.action}
                      busy={updating === order.id}
                      onMove={move}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-7">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl font-bold">Recently closed</h2>
          <span className="text-xs text-ink-faint">last 8</span>
        </div>
        {recent.length === 0 ? (
          <p className="mt-2 rounded-2xl bg-white px-4 py-6 text-center text-sm text-ink-faint ring-1 ring-ink/6">
            Picked-up and cancelled orders will show up here.
          </p>
        ) : (
          <div className="mt-2 overflow-hidden rounded-3xl bg-white ring-1 ring-ink/6">
            {recent.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-ink/6 px-4 py-3 last:border-0"
              >
                <span className="font-display text-sm font-bold">
                  #{order.code}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-ink-soft">
                  {order.studentName ?? "Student"}{" "}
                  {order.rollNo ? `· ${order.rollNo}` : ""}
                </span>
                <span className="text-xs tabular-nums text-ink-soft">
                  {formatINR(order.total)}
                </span>
                <StatusBadge status={order.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-white p-3.5 ring-1 ring-ink/6">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-faint">
        <span
          className={cn(
            "grid size-7 place-items-center rounded-full",
            accent ? "bg-leaf/10 text-leaf-deep" : "bg-steel text-ink-soft",
          )}
        >
          {icon}
        </span>
        {label}
      </div>
      <p className="mt-1.5 truncate font-display text-2xl font-bold tabular-nums">
        {value}
      </p>
      <p className="text-[11px] text-ink-faint">{hint}</p>
    </div>
  );
}

function OrderTicket({
  order,
  action,
  busy,
  onMove,
}: {
  order: OrderView;
  action: string | null;
  busy: boolean;
  onMove: (order: OrderView, next: string) => void;
}) {
  return (
    <article
      className={cn(
        "rounded-2xl border p-3",
        order.status === "READY"
          ? "border-leaf/30 bg-leaf/[0.04]"
          : "border-ink/8 bg-paper/60",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-xl font-bold leading-none">
            #{order.code}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft">
            {order.studentName ?? "Student"}
            {order.rollNo ? ` · ${order.rollNo}` : ""}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-ink-soft ring-1 ring-ink/8">
          <Clock className="size-3" aria-hidden />
          {formatPickup(order.pickupAt).replace(",", "")}
        </span>
      </div>

      <ul className="mt-2.5 space-y-0.5 border-y border-dashed border-ink/10 py-2">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="flex items-baseline justify-between gap-2 text-[13px]"
          >
            <span className="min-w-0 truncate">
              <span className="mr-1 font-semibold tabular-nums">
                {item.qty}×
              </span>
              {item.name}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-ink-soft">
              {formatINR(item.price * item.qty)}
            </span>
          </li>
        ))}
      </ul>

      {order.note ? (
        <p className="mt-2 rounded-lg bg-turmeric/15 px-2 py-1.5 text-[11px] leading-snug text-ink">
          <span className="font-semibold">Note:</span> {order.note}
        </p>
      ) : null}

      <div className="mt-2 flex items-center justify-between">
        <span className="text-[10px] text-ink-faint">
          Placed {formatTime(order.createdAt)}
        </span>
        <span className="font-display text-base font-bold tabular-nums">
          {formatINR(order.total)}
        </span>
      </div>

      <div className="mt-2.5 flex gap-1.5">
        {action ? (
          <button
            type="button"
            onClick={() =>
              onMove(
                order,
                order.status === "PLACED"
                  ? "PREPARING"
                  : order.status === "PREPARING"
                    ? "READY"
                    : "PICKED_UP",
              )
            }
            disabled={busy}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-transform active:scale-[0.99] disabled:opacity-60",
              order.status === "READY"
                ? "bg-leaf text-white"
                : "bg-ink text-paper",
            )}
          >
            {busy ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <ArrowRight className="size-3.5" aria-hidden />
            )}
            {action}
          </button>
        ) : null}
        {order.status === "PLACED" || order.status === "PREPARING" ? (
          <button
            type="button"
            onClick={() => onMove(order, "CANCELLED")}
            disabled={busy}
            aria-label={`Cancel order ${order.code}`}
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-tomato ring-1 ring-tomato/20 hover:bg-tomato/5 disabled:opacity-60"
          >
            <XCircle className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>
    </article>
  );
}

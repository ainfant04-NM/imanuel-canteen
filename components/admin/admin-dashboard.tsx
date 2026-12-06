"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ChefHat,
  CircleDollarSign,
  ClipboardList,
  Clock,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import type {
  AdminStats,
  CanteenSettings,
  OrderView,
  PushTokenSummary,
} from "@/lib/types";
import { cn, formatINR, formatPickup, formatTime, STATUS_LABEL } from "@/lib/format";
import { StatusBadge } from "@/components/orders/status-badge";

export function AdminDashboard({
  name,
  stats,
  active,
  recent,
  settings,
  push,
  lowStock,
}: {
  name: string;
  stats: AdminStats;
  active: OrderView[];
  recent: OrderView[];
  settings: CanteenSettings;
  push: PushTokenSummary;
  lowStock: Array<{ name: string; stock: number | null; available: boolean }>;
}) {
  const router = useRouter();
  const oldest = active.slice(0, 4);
  const openByStatus = (["PENDING", "ACCEPTED", "PREPARING", "READY"] as const).map(
    (status) => ({
      status,
      count: stats.byStatus[status],
    }),
  );

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Canteen overview</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            Good to see you, {name}.
          </h1>
          <p className="mt-2 text-sm text-muted">
            {settings.acceptingOrders
              ? "You are accepting pre-orders right now."
              : "New student orders are paused."}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3.5 py-2 text-xs font-semibold text-forest shadow-soft"
          >
            <RefreshCw className="size-3.5" aria-hidden />
            Refresh
          </button>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white"
          >
            Live board
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </header>

      <section className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat
          icon={<ClipboardList className="size-4" aria-hidden />}
          label="Orders today"
          value={String(stats.orderCount)}
          hint={`${stats.active} still open`}
        />
        <Stat
          icon={<CircleDollarSign className="size-4" aria-hidden />}
          label="Expected revenue"
          value={formatINR(stats.revenue)}
          hint="pay at pickup"
          accent
        />
        <Stat
          icon={<ShoppingBag className="size-4" aria-hidden />}
          label="Items sold"
          value={String(stats.itemCount)}
          hint={`avg ${formatINR(stats.averageOrder)}`}
        />
        <Stat
          icon={<CheckCircle2 className="size-4" aria-hidden />}
          label="Completed"
          value={String(stats.completed)}
          hint={`${stats.rejected} rejected / cancelled`}
        />
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Front of house</p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-forest">
                Live queue
              </h2>
            </div>
            <Link
              href="/admin/orders"
              className="text-[11px] font-semibold text-pine"
            >
              Open board
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {openByStatus.map((row) => (
              <div
                key={row.status}
                className="rounded-xl bg-ivory px-2 py-2 text-center"
              >
                <p className="font-display text-lg font-bold tabular-nums text-forest">
                  {row.count}
                </p>
                <p className="text-[9px] font-medium uppercase tracking-wide text-muted">
                  {STATUS_LABEL[row.status]}
                </p>
              </div>
            ))}
          </div>

          {oldest.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-forest/10 px-3 py-8 text-center text-xs text-muted">
              The queue is clear. New orders will appear here live.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-dashed divide-forest/10">
              {oldest.map((order) => (
                <li key={order.id} className="flex items-center gap-2 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-forest">
                      #{order.code} · {order.studentName ?? "Student"}
                    </span>
                    <span className="block text-[10px] text-muted">
                      {order.items.reduce((sum, item) => sum + item.qty, 0)}{" "}
                      {order.items.reduce((sum, item) => sum + item.qty, 0) === 1
                        ? "item"
                        : "items"}{" "}
                      · {formatPickup(order.pickupAt).replace(",", "")}
                    </span>
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-forest">
                    {formatINR(order.total)}
                  </span>
                  <StatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className="rounded-[24px] bg-forest p-4 text-white shadow-lift">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber">
              <BellRing className="size-3.5" aria-hidden />
              Push delivery
            </p>
            <p className="mt-2 font-display text-lg font-bold leading-tight">
              {push.configured
                ? push.total > 0
                  ? `${push.total} admin device${push.total === 1 ? "" : "s"} connected`
                  : "Add this Android device"
                : "Firebase not configured"}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-white/60">
              {push.configured
                ? push.total > 0
                  ? "New orders will ring the admin app even when it is closed."
                  : "Sign in on the admin Android app to register for order alerts."
                : "Order alerts are saved, but no FCM push can be sent until server credentials are added."}
            </p>
            <Link
              href="/admin/notifications"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-amber"
            >
              Notification settings
              <ArrowRight className="size-3" aria-hidden />
            </Link>
          </section>

          <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-forest">
                Stock watch
              </h2>
              <Link
                href="/admin/inventory"
                className="text-[11px] font-semibold text-pine"
              >
                Manage
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="mt-2 text-xs text-muted">
                Every dish has healthy stock.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {lowStock.slice(0, 4).map((dish) => (
                  <li
                    key={dish.name}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="min-w-0 truncate text-ink/80">
                      {dish.name}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        !dish.available
                          ? "bg-danger/10 text-danger"
                          : "bg-amber/20 text-[#7a5314]",
                      )}
                    >
                      {!dish.available ? "Sold out" : `${dish.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Today</p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-forest">
                Moving dishes
              </h2>
            </div>
            <TrendingUp className="size-4 text-pine" aria-hidden />
          </div>
          {stats.topDishes.length === 0 ? (
            <p className="mt-3 text-xs text-muted">
              No items sold yet today.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {stats.topDishes.map((dish, index) => (
                <li key={dish.name} className="flex items-center gap-2">
                  <span className="grid size-5 place-items-center rounded-full bg-mist text-[10px] font-bold text-forest">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-ink/80">
                    {dish.name}
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums text-forest">
                    ×{dish.qty}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Recently closed</p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-forest">
                Last tickets
              </h2>
            </div>
            <Link
              href="/admin/history"
              className="text-[11px] font-semibold text-pine"
            >
              History
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-3 text-xs text-muted">No closed orders yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-dashed divide-forest/10">
              {recent.slice(0, 4).map((order) => (
                <li key={order.id} className="flex items-center gap-2 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-forest">
                      #{order.code}
                    </span>
                    <span className="block text-[10px] text-muted">
                      {formatTime(order.updatedAt)}
                    </span>
                  </span>
                  <StatusBadge status={order.status} />
                  <span className="text-[11px] tabular-nums text-forest">
                    {formatINR(order.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-forest/8 bg-white px-4 py-3 text-[11px] text-muted shadow-soft">
        <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
          <ChefHat className="size-3.5" aria-hidden />
          Kitchen status
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5" aria-hidden />
          Hours {settings.openTime}–{settings.closeTime}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Wallet className="size-3.5" aria-hidden />
          Cash/UPI at pickup only
        </span>
        {lowStock.some((dish) => !dish.available) ? (
          <span className="inline-flex items-center gap-1.5 text-danger">
            <TriangleAlert className="size-3.5" aria-hidden />
            Some dishes are sold out
          </span>
        ) : null}
      </section>
    </div>
  );
}

function Stat({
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
    <div className="rounded-2xl border border-forest/8 bg-white p-3.5 shadow-soft">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
        <span
          className={cn(
            "grid size-7 place-items-center rounded-full",
            accent ? "bg-pine/10 text-pine" : "bg-mist text-forest",
          )}
        >
          {icon}
        </span>
        {label}
      </div>
      <p className="mt-1.5 truncate font-display text-2xl font-bold tabular-nums text-forest">
        {value}
      </p>
      <p className="text-[11px] text-muted">{hint}</p>
    </div>
  );
}

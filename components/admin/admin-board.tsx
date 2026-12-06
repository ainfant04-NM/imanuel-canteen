"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Timer,
  XCircle,
} from "lucide-react";
import type { OrderStatus, OrderView } from "@/lib/types";
import {
  cn,
  formatINR,
  formatPickup,
  formatTime,
  relativeMinutes,
} from "@/lib/format";
import { updateOrderStatusAction } from "@/app/actions/orders";

type Column = {
  status: OrderStatus;
  title: string;
  blurb: string;
  icon: typeof ShoppingBag;
  primary: { label: string; next: OrderStatus } | null;
};

const COLUMNS: Column[] = [
  {
    status: "PENDING",
    title: "New",
    blurb: "Waiting for acceptance",
    icon: ShoppingBag,
    primary: { label: "Accept", next: "ACCEPTED" },
  },
  {
    status: "ACCEPTED",
    title: "Accepted",
    blurb: "Start the ticket",
    icon: Timer,
    primary: { label: "Start preparing", next: "PREPARING" },
  },
  {
    status: "PREPARING",
    title: "Preparing",
    blurb: "On the stove now",
    icon: ChefHat,
    primary: { label: "Mark ready", next: "READY" },
  },
  {
    status: "READY",
    title: "Ready",
    blurb: "Call the code, take payment",
    icon: CheckCircle2,
    primary: { label: "Complete & paid", next: "COMPLETED" },
  },
];

export function AdminBoard({
  active,
}: {
  active: OrderView[];
}) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      router.refresh();
      setLastRefresh(new Date());
    }, 8000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
        setLastRefresh(new Date());
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  async function move(order: OrderView, next: OrderStatus, reason?: string) {
    if (updating) return;
    setUpdating(order.id);
    setError(null);
    const result = await updateOrderStatusAction(order.id, next, reason);
    if (!result.ok) {
      setError(result.error);
      setUpdating(null);
      return;
    }
    setUpdating(null);
    setLastRefresh(new Date());
    router.refresh();
  }

  function reject(order: OrderView) {
    const reason = window.prompt(
      `Why are you rejecting #${order.code}? The student will see this reason.`,
      "Item unavailable",
    );
    if (reason === null) return;
    if (!reason.trim()) {
      setError("Add a short reason before rejecting an order.");
      return;
    }
    void move(order, "REJECTED", reason.trim());
  }

  function cancel(order: OrderView) {
    const reason = window.prompt(
      `Cancel #${order.code}? Add a reason for the student.`,
      "Cancelled by the counter",
    );
    if (reason === null) return;
    if (!reason.trim()) {
      setError("Add a short reason before cancelling an order.");
      return;
    }
    void move(order, "CANCELLED", reason.trim());
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Live kitchen board</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            Live orders
          </h1>
          <p className="mt-2 text-sm text-muted">
            {active.length} open · updated {formatTime(lastRefresh)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            router.refresh();
            setLastRefresh(new Date());
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3.5 py-2 text-xs font-semibold text-forest shadow-soft"
        >
          <RefreshCw className="size-3.5" aria-hidden />
          Refresh
          <span className="relative ml-0.5 flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-pine opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-pine" />
          </span>
        </button>
      </header>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-danger/8 px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((column) => {
          const orders = active.filter((order) => order.status === column.status);
          const Icon = column.icon;
          return (
            <section
              key={column.status}
              className={cn(
                "rounded-[22px] border bg-white p-2.5 shadow-soft",
                column.status === "READY"
                  ? "border-pine/30"
                  : "border-forest/8",
              )}
            >
              <div className="flex items-center justify-between gap-2 px-1.5 py-1">
                <div>
                  <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-forest">
                    <Icon
                      className={cn(
                        "size-4",
                        column.status === "READY" ? "text-pine" : "text-muted",
                      )}
                      aria-hidden
                    />
                    {column.title}
                  </h2>
                  <p className="text-[10px] text-muted">{column.blurb}</p>
                </div>
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full text-xs font-bold",
                    orders.length > 0
                      ? column.status === "READY"
                        ? "bg-pine text-white"
                        : "bg-amber text-forest"
                      : "bg-ivory text-muted",
                  )}
                >
                  {orders.length}
                </span>
              </div>

              <div className="mt-2 space-y-2">
                {orders.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-forest/10 px-2 py-8 text-center text-[11px] text-muted">
                    Nothing here right now.
                  </p>
                ) : (
                  orders.map((order) => (
                    <OrderTicket
                      key={order.id}
                      order={order}
                      column={column}
                      busy={updating === order.id}
                      onMove={move}
                      onReject={reject}
                      onCancel={cancel}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function OrderTicket({
  order,
  column,
  busy,
  onMove,
  onReject,
  onCancel,
}: {
  order: OrderView;
  column: Column;
  busy: boolean;
  onMove: (order: OrderView, next: OrderStatus) => void;
  onReject: (order: OrderView) => void;
  onCancel: (order: OrderView) => void;
}) {
  const age = relativeMinutes(order.createdAt);
  const ageLabel =
    age < 1 ? "now" : age < 60 ? `${age}m` : `${Math.floor(age / 60)}h ${age % 60}m`;
  const late = age > 15 && column.status !== "READY";

  return (
    <article
      className={cn(
        "rounded-xl border p-2.5",
        column.status === "READY"
          ? "border-pine/25 bg-mist/40"
          : "border-forest/8 bg-ivory/70",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-display text-lg font-bold leading-none text-forest">
            #{order.code}
          </p>
          <p className="mt-1 truncate text-[10px] text-muted">
            {order.studentName ?? "Student"}
            {order.rollNo ? ` · ${order.rollNo}` : ""}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1 text-[9px] font-semibold",
            late ? "bg-danger/10 text-danger" : "bg-white text-muted",
          )}
        >
          <Clock className="size-2.5" aria-hidden />
          {ageLabel}
        </span>
      </div>

      <ul className="mt-2 space-y-0.5 border-y border-dashed border-forest/10 py-1.5">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="flex items-baseline justify-between gap-2 text-[11px]"
          >
            <span className="min-w-0 truncate">
              <span className="mr-1 font-semibold tabular-nums">
                {item.qty}×
              </span>
              {item.name}
            </span>
          </li>
        ))}
      </ul>

      {order.note ? (
        <p className="mt-1.5 rounded-md bg-amber/20 px-1.5 py-1 text-[10px] leading-snug text-forest">
          <span className="font-semibold">Note:</span> {order.note}
        </p>
      ) : null}

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[9px] text-muted">
          <Clock className="size-2.5" aria-hidden />
          {formatPickup(order.pickupAt).replace(",", "")}
        </span>
        <span className="font-display text-sm font-bold tabular-nums text-forest">
          {formatINR(order.total)}
        </span>
      </div>

      <div className="mt-2 flex gap-1">
        {column.primary ? (
          <button
            type="button"
            onClick={() => onMove(order, column.primary!.next)}
            disabled={busy}
            className={cn(
              "flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] font-bold transition-transform active:scale-[0.99] disabled:opacity-60",
              column.status === "READY"
                ? "bg-pine text-white"
                : "bg-forest text-white",
            )}
          >
            {busy ? (
              <Loader2 className="size-3 animate-spin" aria-hidden />
            ) : column.status === "READY" ? (
              <Check className="size-3" aria-hidden />
            ) : (
              <ArrowRight className="size-3" aria-hidden />
            )}
            {column.primary.label}
          </button>
        ) : null}

        {column.status === "PENDING" || column.status === "ACCEPTED" ? (
          <button
            type="button"
            onClick={() => onReject(order)}
            disabled={busy}
            aria-label={`Reject order ${order.code}`}
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-danger ring-1 ring-danger/20 hover:bg-danger/5 disabled:opacity-60"
          >
            <XCircle className="size-3.5" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onCancel(order)}
            disabled={busy}
            aria-label={`Cancel order ${order.code}`}
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-muted ring-1 ring-forest/10 hover:text-danger disabled:opacity-60"
          >
            <XCircle className="size-3.5" aria-hidden />
          </button>
        )}
      </div>
    </article>
  );
}

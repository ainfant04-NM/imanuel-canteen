"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import type { OrderStatus, OrderView } from "@/lib/types";
import {
  cn,
  formatINR,
  formatPickup,
  formatTime,
  STATUS_LABEL,
} from "@/lib/format";
import { updateOrderStatusAction } from "@/app/actions/orders";
import { StatusBadge } from "@/components/orders/status-badge";

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["ACCEPTED", "REJECTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "REJECTED", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  ACCEPTED: "Accept order",
  PREPARING: "Start preparing",
  READY: "Mark ready",
  COMPLETED: "Complete & paid",
  REJECTED: "Reject order",
  CANCELLED: "Cancel order",
};

export function AdminOrderDetail({ order }: { order: OrderView }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const terminal = NEXT[order.status].length === 0;

  useEffect(() => {
    if (terminal) return;
    const timer = setInterval(() => router.refresh(), 8000);
    return () => clearInterval(timer);
  }, [terminal, router]);

  async function move(next: OrderStatus) {
    if (busy) return;
    let reason: string | undefined;
    if (next === "REJECTED" || next === "CANCELLED") {
      const answer = window.prompt(
        next === "REJECTED"
          ? `Why reject #${order.code}? The student will see this.`
          : `Cancel #${order.code}? Add a reason for the student.`,
        next === "REJECTED" ? "Item unavailable" : "Cancelled by the counter",
      );
      if (answer === null) return;
      if (!answer.trim()) {
        setError("Add a short reason before closing this order.");
        return;
      }
      reason = answer.trim();
    }
    if (next === "COMPLETED") {
      const ok = window.confirm(
        `Complete #${order.code}? Confirm the student has collected and paid.`,
      );
      if (!ok) return;
    }

    setBusy(next);
    setError(null);
    const result = await updateOrderStatusAction(order.id, next, reason);
    if (!result.ok) {
      setError(result.error);
      setBusy(null);
      return;
    }
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3 py-2 text-xs font-semibold text-forest"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Live orders
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Admin order</p>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-forest">
            #{order.code}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {order.studentName ?? "Student"}
            {order.rollNo ? ` · ${order.rollNo}` : ""} · placed{" "}
            {formatTime(order.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} className="px-3 py-1.5 text-xs" />
          <button
            type="button"
            onClick={() => router.refresh()}
            aria-label="Refresh order"
            className="grid size-9 place-items-center rounded-full border border-forest/10 bg-white text-forest"
          >
            <RefreshCw className="size-4" aria-hidden />
          </button>
        </div>
      </header>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-forest/8 bg-white p-4 shadow-soft">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Pickup
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-display text-lg font-bold text-forest">
            <Clock className="size-4" aria-hidden />
            {formatPickup(order.pickupAt)}
          </p>
        </div>
        <div className="rounded-2xl border border-forest/8 bg-white p-4 shadow-soft">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Collect & pay
          </p>
          <p className="mt-1 font-display text-lg font-bold text-forest">
            {formatINR(order.total)}
          </p>
        </div>
      </div>

      <section className="mt-4 rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
        <h2 className="font-display text-lg font-bold text-forest">Items</h2>
        <ul className="mt-2 divide-y divide-dashed divide-forest/10">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-2.5 text-sm"
            >
              <span className="min-w-0">
                <span className="mr-2 font-display font-semibold tabular-nums text-forest">
                  {item.qty}×
                </span>
                {item.name}
                {!item.available ? (
                  <span className="ml-2 rounded-full bg-danger/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-danger">
                    sold out
                  </span>
                ) : null}
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                {formatINR(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-between border-t border-forest/10 pt-3">
          <span className="text-sm text-muted">Total</span>
          <span className="font-display text-xl font-bold tabular-nums text-forest">
            {formatINR(order.total)}
          </span>
        </div>
        {order.note ? (
          <p className="mt-3 rounded-xl bg-amber/15 px-3 py-2 text-xs text-forest">
            <span className="font-semibold">Student note:</span> {order.note}
          </p>
        ) : null}
      </section>

      {order.events && order.events.length > 0 ? (
        <section className="mt-4 rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <h2 className="font-display text-lg font-bold text-forest">
            Status history
          </h2>
          <ol className="mt-2 space-y-2">
            {order.events.map((event) => (
              <li key={event.id} className="flex items-start gap-2 text-xs">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-pine" />
                <span className="min-w-0 flex-1 text-muted">
                  <span className="font-semibold text-forest">
                    {event.fromStatus
                      ? `${STATUS_LABEL[event.fromStatus]} → ${STATUS_LABEL[event.toStatus]}`
                      : STATUS_LABEL[event.toStatus]}
                  </span>
                  {event.note ? ` · ${event.note}` : ""}
                </span>
                <span className="shrink-0 tabular-nums text-muted/70">
                  {formatTime(event.createdAt)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-danger/8 px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      {!terminal ? (
        <section className="mt-4 rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <h2 className="font-display text-base font-bold text-forest">
            Move this order
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {NEXT[order.status].map((next) => {
              const destructive = next === "REJECTED" || next === "CANCELLED";
              return (
                <button
                  key={next}
                  type="button"
                  onClick={() => move(next)}
                  disabled={Boolean(busy)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition-transform active:scale-[0.99] disabled:opacity-60",
                    destructive
                      ? "border border-danger/20 bg-white text-danger hover:bg-danger/5"
                      : "bg-forest text-white",
                  )}
                >
                  {busy === next ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  ) : destructive ? (
                    <XCircle className="size-3.5" aria-hidden />
                  ) : (
                    <Check className="size-3.5" aria-hidden />
                  )}
                  {ACTION_LABEL[next]}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Every change is saved with a timestamp and shown to the student.
          </p>
        </section>
      ) : (
        <p className="mt-4 rounded-2xl bg-ivory px-4 py-3 text-sm text-muted">
          This order is closed. No more changes can be made.
        </p>
      )}
    </div>
  );
}

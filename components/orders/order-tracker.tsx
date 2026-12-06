"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { OrderStatus, OrderView } from "@/lib/types";
import {
  cn,
  formatDay,
  formatINR,
  formatPickup,
  formatTime,
  ORDER_FLOW,
} from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useToast } from "@/components/ui/toast";
import { StatusBadge } from "@/components/orders/status-badge";

const HEADLINE: Record<OrderStatus, { title: string; body: string }> = {
  PENDING: {
    title: "Order received",
    body: "The counter has your order and will accept it shortly.",
  },
  ACCEPTED: {
    title: "Order accepted",
    body: "The kitchen has your ticket and will start cooking soon.",
  },
  PREPARING: {
    title: "On the stove",
    body: "Your food is being prepared fresh. We'll mark it ready when it is.",
  },
  READY: {
    title: "Ready for pickup",
    body: "Collect it at the counter, show your code and pay there.",
  },
  COMPLETED: {
    title: "Picked up",
    body: "Hope it hit the spot. Order again whenever you like.",
  },
  REJECTED: {
    title: "Order rejected",
    body: "The counter could not accept this order. Nothing is due.",
  },
  CANCELLED: {
    title: "Order cancelled",
    body: "This order was cancelled. Nothing is due.",
  },
};

const STEP_LABEL: Record<(typeof ORDER_FLOW)[number], string> = {
  PENDING: "Order received",
  ACCEPTED: "Accepted by the counter",
  PREPARING: "Kitchen is preparing it",
  READY: "Ready to collect and pay",
  COMPLETED: "Picked up",
};

const ACTIVE: OrderStatus[] = ["PENDING", "ACCEPTED", "PREPARING", "READY"];

export function OrderTracker({
  order,
  justPlaced,
}: {
  order: OrderView;
  justPlaced: boolean;
}) {
  const router = useRouter();
  const { add } = useCart();
  const { toast } = useToast();
  const active = ACTIVE.includes(order.status);
  const headline = HEADLINE[order.status];
  const stepIndex = ORDER_FLOW.indexOf(
    order.status as (typeof ORDER_FLOW)[number],
  );
  const terminal = order.status === "REJECTED" || order.status === "CANCELLED";
  const lastEvent = order.events?.[order.events.length - 1];

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => router.refresh(), 8000);
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, router]);

  function reorder() {
    const available = order.items.filter((item) => item.available);
    if (available.length === 0) {
      toast("Nothing from this order is available right now.", "error");
      return;
    }
    for (const item of available) {
      add(
        {
          dishId: item.dishId,
          name: item.name,
          price: item.price,
          imageUrl: item.imageUrl,
          isVeg: item.isVeg,
        },
        item.qty,
      );
    }
    const skipped = order.items.length - available.length;
    toast(
      skipped > 0
        ? `Added what's available. ${skipped} item${skipped === 1 ? "" : "s"} sold out.`
        : "Added to your tray",
      "success",
    );
    router.push("/checkout");
  }

  return (
    <div className="px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3 py-2 text-xs font-semibold text-forest"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        All orders
      </Link>

      {justPlaced ? (
        <div className="rise-in mt-4 flex items-start gap-3 rounded-2xl border border-pine/20 bg-mist/70 px-4 py-3 text-sm text-forest">
          <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Order placed. Show <strong>#{order.code}</strong> at the counter
            when you pick up.
          </p>
        </div>
      ) : null}

      <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Order</p>
          <h1 className="mt-0.5 font-display text-4xl font-bold tracking-tight text-forest">
            #{order.code}
          </h1>
          <p className="mt-1 text-xs text-muted">
            Placed {formatDay(order.createdAt)} at {formatTime(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} className="mt-1 px-3 py-1.5 text-xs" />
      </header>

      <div className="relative mt-5 overflow-hidden rounded-[28px] bg-forest p-5 text-white shadow-lift sm:p-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full bg-pine/40 blur-2xl"
        />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist/80">
            Show this at the counter
          </p>
          <p className="mt-1 font-display text-5xl font-bold tracking-[0.04em] text-amber sm:text-6xl">
            {order.code}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              Pickup {formatPickup(order.pickupAt).toLowerCase()}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
              <ShieldCheck className="size-3.5" aria-hidden />
              Pay cash or UPI at pickup
            </span>
          </div>
        </div>
      </div>

      <section className="mt-6">
        <h2 className="font-display text-2xl font-bold text-forest">
          {headline.title}
        </h2>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
          {headline.body}
        </p>
      </section>

      {terminal ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-danger/8 px-4 py-3 text-sm text-danger">
          <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            {lastEvent?.note
              ? `Reason: ${lastEvent.note}`
              : "This order is closed. Nothing is due."}
          </p>
        </div>
      ) : (
        <ol className="mt-5 rounded-[24px] border border-forest/8 bg-white p-5 shadow-soft">
          {ORDER_FLOW.map((step, index) => {
            const done = index < stepIndex;
            const current = index === stepIndex;
            return (
              <li key={step} className="relative flex gap-3 pb-5 last:pb-0">
                {index < ORDER_FLOW.length - 1 ? (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute left-[9px] top-5 h-full w-0.5",
                      done ? "bg-pine" : "bg-forest/10",
                    )}
                  />
                ) : null}
                <span
                  className={cn(
                    "relative z-10 mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border-2",
                    done && "border-pine bg-pine text-white",
                    current && "border-amber bg-amber text-forest",
                    !done && !current && "border-forest/15 bg-white",
                  )}
                >
                  {done ? (
                    <Check className="size-3" strokeWidth={3} aria-hidden />
                  ) : current ? (
                    <span className="size-1.5 rounded-full bg-forest" />
                  ) : null}
                </span>
                <span
                  className={cn(
                    "text-sm",
                    current
                      ? "font-semibold text-forest"
                      : done
                        ? "text-ink/70"
                        : "text-muted/70",
                  )}
                >
                  {STEP_LABEL[step]}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <section className="mt-5 rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
        <h2 className="font-display text-lg font-bold text-forest">Your tray</h2>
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
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                {formatINR(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-between border-t border-forest/10 pt-3">
          <span className="text-sm text-muted">Total, pay at pickup</span>
          <span className="font-display text-xl font-bold tabular-nums text-forest">
            {formatINR(order.total)}
          </span>
        </div>
        {order.note ? (
          <p className="mt-3 rounded-xl bg-ivory px-3 py-2 text-xs text-muted">
            Note for the counter: {order.note}
          </p>
        ) : null}
      </section>

      <div className="mt-5 grid gap-2">
        <button
          type="button"
          onClick={reorder}
          className="btn-primary py-3.5 text-base"
        >
          <RotateCcw className="size-4" aria-hidden />
          Order this again
        </button>
        <Link
          href="/menu"
          className="rounded-2xl border border-forest/15 px-5 py-3 text-center text-sm font-semibold text-forest"
        >
          Back to the menu
        </Link>
      </div>
    </div>
  );
}

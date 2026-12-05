"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Clock, RotateCcw, XCircle } from "lucide-react";
import type { OrderView } from "@/lib/types";
import {
  cn,
  formatINR,
  formatPickup,
  ORDER_FLOW,
  type OrderStatusValue,
} from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useToast } from "@/components/ui/toast";
import { StatusBadge } from "@/components/orders/status-badge";

const HEADLINE: Record<OrderStatusValue, { title: string; body: string }> = {
  PLACED: {
    title: "Order received",
    body: "The counter has your order. We'll start it shortly.",
  },
  PREPARING: {
    title: "On the stove",
    body: "Your food is being prepared. Give it a few minutes.",
  },
  READY: {
    title: "Ready for pickup",
    body: "Collect it at the counter and pay there.",
  },
  PICKED_UP: {
    title: "Picked up",
    body: "Hope it hit the spot. Order again whenever you like.",
  },
  CANCELLED: {
    title: "Order cancelled",
    body: "This order was cancelled. Nothing is due.",
  },
};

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
  const active = ["PLACED", "PREPARING", "READY"].includes(order.status);
  const headline = HEADLINE[order.status];
  const stepIndex = ORDER_FLOW.indexOf(
    order.status as (typeof ORDER_FLOW)[number],
  );

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => router.refresh(), 5000);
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
    <div className="px-5 pb-8 pt-6">
      {justPlaced ? (
        <div className="rise-in mb-5 flex items-start gap-3 rounded-2xl bg-leaf/10 px-4 py-3 text-sm text-leaf-deep">
          <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Order placed. Show <strong>#{order.code}</strong> at the counter
            when you pick up.
          </p>
        </div>
      ) : null}

      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] text-ink-soft">Order</p>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            #{order.code}
          </h1>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className="mt-5 rounded-3xl bg-ink p-5 text-paper">
        <p className="text-sm text-paper/60">Show this at the counter</p>
        <p className="font-display text-5xl font-bold tracking-tight text-turmeric">
          #{order.code}
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm text-paper/80">
          <Clock className="size-4" aria-hidden />
          Pickup {formatPickup(order.pickupAt).toLowerCase()}
        </div>
      </div>

      <section className="mt-6">
        <h2 className="font-display text-2xl font-bold">{headline.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          {headline.body}
        </p>
      </section>

      {order.status === "CANCELLED" ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-tomato/10 px-4 py-3 text-sm text-tomato-deep">
          <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>This order was cancelled. If you were charged, speak to the counter.</p>
        </div>
      ) : null}

      <ol className="mt-5 space-y-0 rounded-3xl bg-white p-5 ring-1 ring-ink/6">
        {ORDER_FLOW.map((step, index) => {
          const done = order.status !== "CANCELLED" && index < stepIndex;
          const current = order.status !== "CANCELLED" && index === stepIndex;
          const labels: Record<string, string> = {
            PLACED: "Order received",
            PREPARING: "Kitchen is preparing it",
            READY: "Ready to collect and pay",
            PICKED_UP: "Picked up",
          };
          return (
            <li key={step} className="relative flex gap-3 pb-5 last:pb-0">
              {index < ORDER_FLOW.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-[9px] top-5 h-full w-0.5",
                    done ? "bg-leaf" : "bg-steel-deep",
                  )}
                />
              ) : null}
              <span
                className={cn(
                  "relative z-10 mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border-2",
                  done && "border-leaf bg-leaf text-white",
                  current && "border-turmeric bg-turmeric text-ink",
                  !done && !current && "border-steel-deep bg-white",
                )}
              >
                {done ? (
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                ) : current ? (
                  <span className="size-1.5 rounded-full bg-ink" />
                ) : null}
              </span>
              <span
                className={cn(
                  "text-sm",
                  current
                    ? "font-semibold text-ink"
                    : done
                      ? "text-ink-soft"
                      : "text-ink-faint",
                )}
              >
                {labels[step]}
              </span>
            </li>
          );
        })}
      </ol>

      <section className="mt-5 rounded-3xl bg-white p-4 ring-1 ring-ink/6">
        <h2 className="font-display text-lg font-bold">Your tray</h2>
        <ul className="mt-2 divide-y divide-dashed divide-ink/10">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
              <span>
                <span className="mr-2 text-ink-faint">{item.qty}×</span>
                {item.name}
              </span>
              <span className="tabular-nums text-ink-soft">
                {formatINR(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-between border-t border-ink/10 pt-3">
          <span className="text-sm text-ink-soft">Total, pay at pickup</span>
          <span className="font-display text-xl font-bold tabular-nums">
            {formatINR(order.total)}
          </span>
        </div>
        {order.note ? (
          <p className="mt-3 rounded-xl bg-steel px-3 py-2 text-xs text-ink-soft">
            Note for the counter: {order.note}
          </p>
        ) : null}
      </section>

      <div className="mt-5 grid gap-2">
        <button
          type="button"
          onClick={reorder}
          className="flex items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3.5 text-base font-semibold text-paper"
        >
          <RotateCcw className="size-4" aria-hidden />
          Order this again
        </button>
        <Link
          href="/menu"
          className="rounded-2xl border border-ink/15 px-5 py-3 text-center text-sm font-semibold text-ink"
        >
          Back to the menu
        </Link>
      </div>
    </div>
  );
}

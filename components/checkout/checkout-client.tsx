"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Wallet,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatINR, formatTime } from "@/lib/format";
import { placeOrderAction } from "@/app/actions/orders";
import { QtyStepper } from "@/components/cart/qty-stepper";
import { DishImage } from "@/components/menu/dish-image";

const SLOTS = [
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 45, label: "45 min" },
  { minutes: 60, label: "1 hour" },
];

function newRequestId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `req_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

export function CheckoutClient({
  studentName,
  rollNo,
}: {
  studentName: string;
  rollNo: string;
}) {
  const router = useRouter();
  const { lines, total, count, ready, setQty, remove, clear } = useCart();
  const [slot, setSlot] = useState(30);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef<string>("");
  const lock = useRef(false);

  const itemWord = useMemo(
    () => `${count} ${count === 1 ? "item" : "items"}`,
    [count],
  );

  async function submit() {
    // A ref locks immediately; state alone is too late for a same-tick double tap.
    if (lock.current || submitting || lines.length === 0) return;
    lock.current = true;
    if (!requestId.current) requestId.current = newRequestId();
    setSubmitting(true);
    setError(null);

    const pickupAt = new Date(Date.now() + slot * 60 * 1000).toISOString();
    const result = await placeOrderAction({
      items: lines.map((line) => ({ dishId: line.dishId, qty: line.qty })),
      pickupAt,
      note,
      clientRequestId: requestId.current,
    });

    if (!result.ok) {
      setError(result.error);
      if (result.unavailableIds?.length) {
        for (const id of result.unavailableIds) remove(id);
      }
      setSubmitting(false);
      lock.current = false;
      return;
    }

    clear();
    router.push(`/orders/${result.orderId}?placed=1`);
  }

  if (!ready) {
    return (
      <div className="px-4 pt-8 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded-full bg-mist" />
        <div className="mt-6 h-40 animate-pulse rounded-3xl bg-mist/70" />
        <div className="mt-4 h-64 animate-pulse rounded-3xl bg-mist/70" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center px-5 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-mist text-forest">
          <ShoppingBag className="size-7" aria-hidden />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-forest">
          Your tray is empty
        </h1>
        <p className="mt-1 max-w-xs text-sm text-muted">
          Add something from today&apos;s menu before checking out.
        </p>
        {error ? (
          <p
            role="alert"
            className="mt-3 max-w-sm rounded-xl bg-danger/8 px-3.5 py-2.5 text-sm text-danger"
          >
            {error}
          </p>
        ) : null}
        <Link href="/menu" className="btn-primary mt-5">
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3 py-2 text-xs font-semibold text-forest"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Back to menu
      </Link>

      <header className="mt-4">
        <p className="eyebrow">Almost there</p>
        <h1 className="mt-1 font-display text-[36px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
          Checkout
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
          Pick a time, add a note if you like. Pay at the counter when you
          collect.
        </p>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <section>
            <h2 className="flex items-center gap-1.5 font-display text-lg font-bold text-forest">
              <Clock className="size-4" aria-hidden />
              When will you pick up?
            </h2>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {SLOTS.map((option) => {
                const active = slot === option.minutes;
                const at = new Date(Date.now() + option.minutes * 60 * 1000);
                return (
                  <button
                    key={option.minutes}
                    type="button"
                    onClick={() => setSlot(option.minutes)}
                    aria-pressed={active}
                    className={
                      "rounded-2xl px-2 py-3 text-center text-sm font-semibold transition-colors " +
                      (active
                        ? "bg-forest text-white shadow-soft"
                        : "bg-white text-forest ring-1 ring-forest/12")
                    }
                  >
                    <span className="block">{option.label}</span>
                    <span
                      className={
                        "mt-0.5 block text-[10px] font-medium " +
                        (active ? "text-white/60" : "text-muted")
                      }
                    >
                      {formatTime(at)}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted">
              We&apos;ll have it ready about {slot} minutes after you order.
            </p>
          </section>

          <section className="mt-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold text-forest">
                Your tray
              </h2>
              <span className="text-xs text-muted">{itemWord}</span>
            </div>
            <ul className="mt-2.5 divide-y divide-dashed divide-forest/10 rounded-[24px] border border-forest/8 bg-white px-4 shadow-soft">
              {lines.map((line) => (
                <li key={line.dishId} className="flex items-center gap-3 py-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-mist">
                    <DishImage
                      src={line.imageUrl}
                      alt={line.name}
                      sizes="56px"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {line.name}
                    </span>
                    <span className="text-xs text-muted">
                      {formatINR(line.price)} each
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <QtyStepper
                      value={line.qty}
                      label={line.name}
                      size="sm"
                      onChange={(next) => setQty(line.dishId, next)}
                    />
                    <button
                      type="button"
                      onClick={() => remove(line.dishId)}
                      className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-danger"
                    >
                      <Trash2 className="size-3" aria-hidden /> Remove
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-5">
            <label htmlFor="note" className="font-display text-lg font-bold text-forest">
              Note for the counter
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(event) => setNote(event.target.value.slice(0, 200))}
              rows={2}
              placeholder="Less spicy, no onion, extra chutney…"
              className="field mt-2 resize-none"
            />
            <p className="mt-1 text-right text-[11px] text-muted">
              {note.length}/200
            </p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-[24px] bg-forest p-5 text-white shadow-lift">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-white/65">Total, pay at pickup</span>
              <span className="font-display text-3xl font-bold tabular-nums text-amber">
                {formatINR(total)}
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs text-white/65">
              <li className="flex items-center gap-1.5">
                <Wallet className="size-3.5" aria-hidden />
                Cash or UPI at the counter
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5" aria-hidden />
                Prices verified on our server
              </li>
              <li className="flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden />
                Pickup {slot} minutes from now
              </li>
            </ul>
          </section>

          <div className="mt-3 rounded-2xl border border-forest/8 bg-white px-4 py-3 text-xs text-muted shadow-soft">
            Ordering as{" "}
            <span className="font-semibold text-forest">{studentName}</span> ·{" "}
            {rollNo}
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-3 rounded-2xl bg-danger/8 px-4 py-3 text-sm text-danger"
            >
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="btn-primary mt-3 w-full py-4 text-base disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden />
                Placing your order…
              </>
            ) : (
              <>
                <Check className="size-5" strokeWidth={2.6} aria-hidden />
                Place order · {formatINR(total)}
              </>
            )}
          </button>
          <p className="mt-2 text-center text-[11px] text-muted">
            Double taps are ignored. By ordering you agree to pick up at your
            chosen time.
          </p>
        </aside>
      </div>
    </div>
  );
}

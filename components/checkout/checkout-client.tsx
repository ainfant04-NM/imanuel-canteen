"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Loader2,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { placeOrderAction } from "@/app/actions/orders";
import { QtyStepper } from "@/components/cart/qty-stepper";

const SLOTS = [
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 45, label: "45 min" },
  { minutes: 60, label: "1 hour" },
];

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

  const itemWord = useMemo(
    () => `${count} ${count === 1 ? "item" : "items"}`,
    [count],
  );

  async function submit() {
    if (submitting || lines.length === 0) return;
    setSubmitting(true);
    setError(null);

    const pickupAt = new Date(Date.now() + slot * 60 * 1000).toISOString();
    const result = await placeOrderAction({
      items: lines.map((line) => ({ dishId: line.dishId, qty: line.qty })),
      pickupAt,
      note,
    });

    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    clear();
    router.push(`/orders/${result.orderId}?placed=1`);
  }

  if (!ready) {
    return (
      <div className="px-5 pt-6">
        <div className="h-8 w-40 animate-pulse rounded-full bg-steel" />
        <div className="mt-6 h-40 animate-pulse rounded-3xl bg-steel" />
        <div className="mt-4 h-64 animate-pulse rounded-3xl bg-steel" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center px-5 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-steel text-ink-soft">
          <ShoppingBag className="size-7" aria-hidden />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold">
          Your tray is empty
        </h1>
        <p className="mt-1 max-w-xs text-sm text-ink-soft">
          Add something from today&apos;s menu before checking out.
        </p>
        <Link
          href="/menu"
          className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <div className="px-5 pb-8 pt-6">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to menu
      </Link>

      <header className="mt-4">
        <p className="text-[12px] text-ink-soft">Almost there</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">
          Checkout
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Pick a time, add a note if you like. Pay at the counter when you
          collect.
        </p>
      </header>

      <section className="mt-6">
        <h2 className="flex items-center gap-1.5 font-display text-lg font-bold">
          <Clock className="size-4" aria-hidden />
          When will you pick up?
        </h2>
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {SLOTS.map((option) => {
            const active = slot === option.minutes;
            return (
              <button
                key={option.minutes}
                type="button"
                onClick={() => setSlot(option.minutes)}
                aria-pressed={active}
                className={
                  "rounded-2xl px-2 py-3 text-sm font-semibold transition-colors " +
                  (active
                    ? "bg-turmeric text-ink ring-2 ring-ink"
                    : "bg-white text-ink-soft ring-1 ring-ink/10")
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink-faint">
          We&apos;ll have it ready about {slot} minutes after you order.
        </p>
      </section>

      <section className="mt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold">Your tray</h2>
          <span className="text-xs text-ink-faint">{itemWord}</span>
        </div>
        <ul className="mt-2.5 divide-y divide-dashed divide-ink/10 rounded-3xl bg-white px-4 ring-1 ring-ink/6">
          {lines.map((line) => (
            <li key={line.dishId} className="flex items-center gap-3 py-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-steel">
                {line.imageUrl ? (
                  <Image
                    src={line.imageUrl}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <span className="grid size-full place-items-center text-lg">
                    🍽️
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {line.name}
                </span>
                <span className="text-xs text-ink-soft">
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
                  className="inline-flex items-center gap-1 text-[11px] text-ink-faint hover:text-tomato"
                >
                  <Trash2 className="size-3" aria-hidden /> Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5">
        <label
          htmlFor="note"
          className="font-display text-lg font-bold"
        >
          Note for the counter
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(event) => setNote(event.target.value.slice(0, 200))}
          rows={2}
          placeholder="Less spicy, no onion, extra chutney…"
          className="mt-2 w-full resize-none rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-turmeric focus:outline-none"
        />
        <p className="mt-1 text-right text-[11px] text-ink-faint">
          {note.length}/200
        </p>
      </section>

      <section className="mt-5 rounded-3xl bg-ink p-5 text-paper">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-paper/65">Total, pay at pickup</span>
          <span className="font-display text-3xl font-bold tabular-nums text-turmeric">
            {formatINR(total)}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-paper/55">
          No online payment. Show your order code at the counter, pay there and
          collect your tray.
        </p>
      </section>

      <div className="mt-4 rounded-2xl bg-white px-4 py-3 text-xs text-ink-soft ring-1 ring-ink/6">
        Ordering as{" "}
        <span className="font-semibold text-ink">{studentName}</span> ·{" "}
        {rollNo}
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-tomato/10 px-4 py-3 text-sm text-tomato-deep"
        >
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={submit}
        disabled={submitting}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-turmeric px-5 py-4 text-base font-bold text-ink transition-transform active:scale-[0.99] disabled:opacity-60"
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
      <p className="mt-2 text-center text-[11px] text-ink-faint">
        By ordering you agree to pick up at your chosen time.
      </p>
    </div>
  );
}

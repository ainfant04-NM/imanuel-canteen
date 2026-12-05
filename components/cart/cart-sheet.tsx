"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { QtyStepper } from "@/components/cart/qty-stepper";

export function CartSheet({ onClose }: { onClose: () => void }) {
  const { lines, count, total, setQty, remove } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Your cart"
    >
      <button
        type="button"
        aria-label="Close cart"
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] max-w-xl flex-col rounded-t-[28px] bg-paper shadow-lift">
        <div className="flex items-center justify-between px-5 pb-2 pt-3">
          <span className="mx-auto absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/15" />
          <div className="pt-3">
            <h2 className="font-display text-2xl font-bold">Your tray</h2>
            <p className="text-sm text-ink-soft">
              {count} {count === 1 ? "item" : "items"} · pay at pickup
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="grid size-9 place-items-center rounded-full bg-steel text-ink hover:bg-steel-deep"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-steel text-ink-soft">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">
                Your tray is empty
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                Add something from today&apos;s menu and it will show up here.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
            >
              Browse the menu
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-3">
              {lines.map((line) => (
                <li
                  key={line.dishId}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-tray"
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-steel">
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
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{line.name}</p>
                    <p className="text-sm text-ink-soft">
                      {formatINR(line.price)}{" "}
                      <span className="text-ink-faint">each</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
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
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-ink/8 bg-paper px-5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-ink-soft">Total</span>
                <span className="font-display text-2xl font-bold tabular-nums">
                  {formatINR(total)}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={onClose}
                className="mt-3 flex w-full items-center justify-center rounded-2xl bg-ink px-5 py-3.5 text-base font-semibold text-paper transition-transform active:scale-[0.99]"
              >
                Choose pickup time
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

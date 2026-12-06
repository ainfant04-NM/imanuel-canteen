"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { QtyStepper } from "@/components/cart/qty-stepper";
import { DishImage } from "@/components/menu/dish-image";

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
        className="absolute inset-0 bg-forest/45 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] max-w-xl flex-col rounded-t-[28px] bg-ivory shadow-lift">
        <div className="relative flex items-center justify-between px-5 pb-2 pt-5">
          <span className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-forest/15" />
          <div>
            <p className="eyebrow">Almost there</p>
            <h2 className="font-display text-2xl font-bold text-forest">
              Your tray
            </h2>
            <p className="text-sm text-muted">
              {count} {count === 1 ? "item" : "items"} · pay at pickup
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="grid size-9 place-items-center rounded-full bg-mist text-forest hover:bg-mist/70"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-mist text-forest">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-forest">
                Your tray is empty
              </p>
              <p className="mt-1 text-sm text-muted">
                Add something from today&apos;s menu and it will show up here.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-primary"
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
                  className="flex items-center gap-3 rounded-2xl border border-forest/8 bg-white p-3 shadow-soft"
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-mist">
                    <DishImage src={line.imageUrl} alt={line.name} sizes="56px" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {line.name}
                    </p>
                    <p className="text-sm text-muted">
                      {formatINR(line.price)}{" "}
                      <span className="text-[11px] text-muted/80">each</span>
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
                      className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-danger"
                    >
                      <Trash2 className="size-3" aria-hidden /> Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="safe-bottom border-t border-forest/8 bg-ivory px-5 pb-4 pt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">Total</span>
                <span className="font-display text-2xl font-bold tabular-nums text-forest">
                  {formatINR(total)}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={onClose}
                className="btn-primary mt-3 w-full py-3.5 text-base"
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

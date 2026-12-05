"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, X } from "lucide-react";
import type { MenuDish } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useToast } from "@/components/ui/toast";
import { QtyStepper } from "@/components/cart/qty-stepper";
import { DishImage } from "@/components/menu/dish-image";
import { VegMark } from "@/components/menu/veg-mark";

export function DishSheet({
  dish,
  onClose,
}: {
  dish: MenuDish;
  onClose: () => void;
}) {
  const [qty, setQty] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { add } = useCart();
  const { toast } = useToast();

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

  function addToTray() {
    if (!dish.available) return;
    add(
      {
        dishId: dish.id,
        name: dish.name,
        price: dish.price,
        imageUrl: dish.imageUrl,
        isVeg: dish.isVeg,
      },
      qty,
    );
    toast(
      `${qty} × ${dish.name} added`,
      "success",
    );
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={dish.name}
    >
      <button
        type="button"
        aria-label="Close dish"
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] max-w-xl flex-col overflow-y-auto rounded-t-[28px] bg-paper shadow-lift">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-steel">
          <DishImage src={dish.imageUrl} alt={dish.name} sizes="(max-width: 640px) 100vw, 576px" />
          {!dish.available ? (
            <span className="absolute inset-0 grid place-items-center bg-ink/55 font-display text-xl font-semibold text-paper">
              Sold out for today
            </span>
          ) : null}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close dish"
            className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-paper/90 text-ink backdrop-blur"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <VegMark isVeg={dish.isVeg} />
                <h2 className="font-display text-2xl font-bold leading-tight">
                  {dish.name}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {dish.description}
              </p>
            </div>
            <span className="price-chip shrink-0 text-base">
              {formatINR(dish.price)}
            </span>
          </div>

          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-steel px-3 py-1.5 text-xs text-ink-soft">
            <Clock className="size-3.5" aria-hidden />
            Ready in about {dish.prepMinutes} minutes
          </p>

          <div className="mt-5 flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-ink-soft">Quantity</span>
            <QtyStepper value={qty} onChange={setQty} label={dish.name} max={10} />
          </div>

          <button
            type="button"
            onClick={addToTray}
            disabled={!dish.available}
            className="mt-5 flex w-full items-center justify-between rounded-2xl bg-ink px-5 py-3.5 text-base font-semibold text-paper transition-transform active:scale-[0.99] disabled:bg-steel-deep disabled:text-ink-faint"
          >
            <span>{dish.available ? "Add to tray" : "Not available"}</span>
            <span className="font-display tabular-nums">
              {formatINR(dish.price * qty)}
            </span>
          </button>
          <p className="mt-2 text-center text-[11px] text-ink-faint">
            Pay at the counter when you pick up.
          </p>
        </div>
      </div>
    </div>
  );
}

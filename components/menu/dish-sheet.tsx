"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, Flame, Sparkles, X } from "lucide-react";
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
  const max = dish.stock === null ? 20 : Math.max(1, Math.min(20, dish.stock));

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
    toast(`${qty} × ${dish.name} added`, "success");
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
        className="absolute inset-0 bg-forest/50 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] max-w-xl flex-col overflow-y-auto rounded-t-[28px] bg-ivory shadow-lift">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-mist">
          <DishImage
            src={dish.imageUrl}
            alt={dish.name}
            sizes="(max-width: 640px) 100vw, 576px"
          />
          {!dish.available ? (
            <span className="absolute inset-0 grid place-items-center bg-forest/60 font-display text-xl font-semibold text-white">
              Sold out for today
            </span>
          ) : null}
          {dish.isSpecial ? (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-forest">
              <Sparkles className="size-3" aria-hidden />
              Today&apos;s special
            </span>
          ) : null}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close dish"
            className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/92 text-forest backdrop-blur"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="safe-bottom px-5 pt-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <VegMark isVeg={dish.isVeg} />
                <h2 className="font-display text-2xl font-bold leading-tight text-forest">
                  {dish.name}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {dish.description ?? dish.categoryName}
              </p>
            </div>
            <span className="price-chip shrink-0 text-base">
              {formatINR(dish.price)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1.5 text-xs text-forest">
              <Clock className="size-3.5" aria-hidden />
              Ready in about {dish.prepMinutes} min
            </span>
            {dish.stock !== null && dish.stock <= 5 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber/25 px-3 py-1.5 text-xs font-semibold text-[#7a5314]">
                <Flame className="size-3.5" aria-hidden />
                Only {dish.stock} left
              </span>
            ) : null}
            {dish.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white px-3 py-1.5 text-xs text-muted ring-1 ring-forest/8"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-muted">Quantity</span>
            <QtyStepper
              value={qty}
              onChange={setQty}
              label={dish.name}
              max={max}
            />
          </div>

          <button
            type="button"
            onClick={addToTray}
            disabled={!dish.available}
            className="btn-primary mt-5 w-full justify-between py-3.5 text-base disabled:bg-mist disabled:text-muted"
          >
            <span>{dish.available ? "Add to tray" : "Not available"}</span>
            <span className="font-display tabular-nums">
              {formatINR(dish.price * qty)}
            </span>
          </button>
          <p className="mt-2 pb-2 text-center text-[11px] text-muted">
            Pay at the counter when you pick up.
          </p>
        </div>
      </div>
    </div>
  );
}

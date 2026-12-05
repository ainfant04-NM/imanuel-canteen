"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { cn, formatINR } from "@/lib/format";

export function CartBar({ onOpen }: { onOpen: () => void }) {
  const { count, total, ready } = useCart();

  if (!ready || count === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-[76px] z-30 px-4">
      <button
        type="button"
        onClick={onOpen}
        className="mx-auto flex w-full max-w-xl items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-paper shadow-lift transition-transform active:scale-[0.99]"
      >
        <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-turmeric text-ink">
          <ShoppingBag className="size-4" strokeWidth={2.5} aria-hidden />
          <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-tomato text-[10px] font-bold text-white">
            {count}
          </span>
        </span>
        <span className="flex-1 text-left">
          <span className="block text-[11px] uppercase tracking-wide text-paper/60">
            {count} {count === 1 ? "item" : "items"} in your tray
          </span>
          <span className="font-display text-base font-semibold tabular-nums">
            {formatINR(total)}
          </span>
        </span>
        <span className={cn("rounded-full bg-turmeric px-4 py-2 text-sm font-semibold text-ink")}>
          View cart
        </span>
      </button>
    </div>
  );
}

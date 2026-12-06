"use client";

import { Plus } from "lucide-react";
import type { MenuDish } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useToast } from "@/components/ui/toast";
import { DishImage } from "@/components/menu/dish-image";
import { VegMark } from "@/components/menu/veg-mark";

export function DishCard({
  dish,
  onOpen,
  variant = "grid",
}: {
  dish: MenuDish;
  onOpen: (dish: MenuDish) => void;
  variant?: "grid" | "rail";
}) {
  const { add } = useCart();
  const { toast } = useToast();
  const badge = dish.isSpecial
    ? "Today's special"
    : dish.isPopular
      ? "Popular"
      : dish.isRecommended
        ? "Recommended"
        : null;

  function quickAdd() {
    if (!dish.available) {
      toast("Sold out for today", "error");
      return;
    }
    add({
      dishId: dish.id,
      name: dish.name,
      price: dish.price,
      imageUrl: dish.imageUrl,
      isVeg: dish.isVeg,
    });
    toast(`${dish.name} added`, "success");
  }

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-[22px] border border-forest/8 bg-white shadow-[0_10px_28px_-24px_rgba(23,75,53,0.4)] transition-transform duration-200 hover:-translate-y-0.5",
        variant === "rail" && "min-w-[74vw] max-w-[260px] snap-start sm:min-w-[240px]",
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(dish)}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-mist text-left"
        aria-label={`Open ${dish.name}`}
      >
        <DishImage
          src={dish.imageUrl}
          alt={dish.name}
          sizes={variant === "rail" ? "260px" : "(max-width: 768px) 50vw, 240px"}
        />
        {!dish.available ? (
          <span className="absolute inset-0 grid place-items-center bg-forest/70 px-3 text-center text-xs font-bold uppercase tracking-wider text-white">
            Sold out
          </span>
        ) : null}
        {badge ? (
          <span className="absolute left-2.5 top-2.5 inline-flex rounded-full bg-amber px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-forest shadow-sm">
            {badge}
          </span>
        ) : null}
        <span className="absolute right-2.5 top-2.5 rounded-full bg-white/95 p-1 shadow-sm">
          <VegMark isVeg={dish.isVeg} />
        </span>
      </button>

      <div className="flex flex-1 flex-col p-3">
        <button
          type="button"
          onClick={() => onOpen(dish)}
          className="text-left"
        >
          <h3 className="line-clamp-1 font-display text-[15px] font-bold leading-snug text-ink">
            {dish.name}
          </h3>
          <p className="mt-0.5 line-clamp-2 min-h-8 text-[11.5px] leading-snug text-muted">
            {dish.description ?? dish.categoryName}
          </p>
        </button>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <span className="font-display text-[15px] font-bold tabular-nums text-forest">
            {formatINR(dish.price)}
          </span>
          <button
            type="button"
            onClick={quickAdd}
            disabled={!dish.available}
            aria-label={`Add ${dish.name} to cart`}
            className="grid size-8 place-items-center rounded-full bg-forest text-white transition-transform active:scale-90 disabled:bg-steel-deep disabled:text-muted"
          >
            <Plus className="size-4" strokeWidth={2.6} aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}

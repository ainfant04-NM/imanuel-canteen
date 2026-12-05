"use client";

import { Plus } from "lucide-react";
import type { MenuDish } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useToast } from "@/components/ui/toast";
import { DishImage } from "@/components/menu/dish-image";
import { VegMark } from "@/components/menu/veg-mark";

export function DishCard({
  dish,
  onOpen,
}: {
  dish: MenuDish;
  onOpen: (dish: MenuDish) => void;
}) {
  const { add } = useCart();
  const { toast } = useToast();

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
    <article className="flex items-center gap-3 py-4">
      <button
        type="button"
        onClick={() => onOpen(dish)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <span className="relative size-[78px] shrink-0 overflow-hidden rounded-2xl bg-steel">
          <DishImage src={dish.imageUrl} alt="" sizes="78px" />
          {!dish.available ? (
            <span className="absolute inset-0 grid place-items-center bg-ink/60 px-1 text-center text-[10px] font-semibold leading-tight text-paper">
              Sold out
            </span>
          ) : null}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <VegMark isVeg={dish.isVeg} />
            <span className="truncate font-display text-[17px] font-semibold leading-tight">
              {dish.name}
            </span>
          </span>
          <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink-soft">
            {dish.description}
          </span>
          <span className="mt-1.5 flex items-center gap-2">
            <span className="price-chip">{formatINR(dish.price)}</span>
            <span className="text-[11px] text-ink-faint">
              {dish.prepMinutes} min
            </span>
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={quickAdd}
        disabled={!dish.available}
        aria-label={`Add ${dish.name} to cart`}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-paper transition-transform active:scale-95 disabled:bg-steel-deep disabled:text-ink-faint"
      >
        <Plus className="size-5" strokeWidth={2.5} aria-hidden />
      </button>
    </article>
  );
}

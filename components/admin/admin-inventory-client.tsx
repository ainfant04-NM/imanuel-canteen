"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Loader2,
  Minus,
  Plus,
  Search,
  Soup,
} from "lucide-react";
import type { MenuCategory, MenuDish } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import { toggleDishAction, updateStockAction } from "@/app/actions/admin";
import { DishImage } from "@/components/menu/dish-image";

export function AdminInventoryClient({
  categories,
}: {
  categories: MenuCategory[];
}) {
  const [query, setQuery] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);

  const dishes = useMemo(() => {
    const term = query.trim().toLowerCase();
    return categories
      .flatMap((category) =>
        category.dishes.map((dish) => ({ ...dish, section: category.name })),
      )
      .filter((dish) => {
        if (onlyLow && dish.stock !== null && dish.stock > 5) return false;
        if (!term) return true;
        return (
          dish.name.toLowerCase().includes(term) ||
          dish.section.toLowerCase().includes(term)
        );
      });
  }, [categories, query, onlyLow]);

  const lowCount = categories
    .flatMap((category) => category.dishes)
    .filter((dish) => !dish.available || (dish.stock !== null && dish.stock <= 5))
    .length;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Stock control</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            Inventory
          </h1>
          <p className="mt-2 text-sm text-muted">
            {dishes.length} dishes · {lowCount} need attention
          </p>
        </div>
        <Link
          href="/admin/menu"
          className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3.5 py-2.5 text-sm font-semibold text-forest shadow-soft"
        >
          <Soup className="size-3.5" aria-hidden />
          Edit dishes
        </Link>
      </header>

      <div className="mt-4 flex flex-wrap gap-2">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search inventory</span>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dishes or sections"
            className="field py-2.5 pl-10"
          />
        </label>
        <button
          type="button"
          onClick={() => setOnlyLow((value) => !value)}
          aria-pressed={onlyLow}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-semibold",
            onlyLow
              ? "bg-forest text-white"
              : "border border-forest/10 bg-white text-forest",
          )}
        >
          <AlertTriangle className="size-3.5" aria-hidden />
          Low stock
        </button>
      </div>

      {dishes.length === 0 ? (
        <p className="mt-6 rounded-[22px] border border-dashed border-forest/15 bg-white px-4 py-12 text-center text-sm text-muted">
          No dishes match that filter.
        </p>
      ) : (
        <div className="mt-4 overflow-hidden rounded-[22px] border border-forest/8 bg-white shadow-soft">
          <div className="hidden grid-cols-[1.4fr_auto_auto_auto_auto] gap-3 border-b border-forest/8 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-muted md:grid">
            <span>Dish</span>
            <span>Price</span>
            <span>Stock</span>
            <span>Quick edit</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-forest/6">
            {dishes.map((dish) => (
              <StockRow key={dish.id} dish={dish} />
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-muted">
        Blank stock means unlimited. Zero stock marks the dish sold out
        automatically, and paid orders reduce stock only for dishes with a
        finite count.
      </p>
    </div>
  );
}

type DishWithSection = MenuDish & { section: string };

function StockRow({ dish }: { dish: DishWithSection }) {
  const router = useRouter();
  const [value, setValue] = useState(dish.stock === null ? "" : String(dish.stock));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function save(next = value) {
    setBusy(true);
    setMessage(null);
    const result = await updateStockAction(dish.id, next);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setMessage("Saved");
    router.refresh();
  }

  async function quick(delta: number) {
    const base = dish.stock ?? 20;
    const next = String(Math.max(0, base + delta));
    setValue(next);
    await save(next);
  }

  async function toggle() {
    setBusy(true);
    setMessage(null);
    const result = await toggleDishAction(dish.id, !dish.available);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    router.refresh();
  }

  const low = dish.stock !== null && dish.stock <= 5;

  return (
    <li className="grid gap-2 px-4 py-3 md:grid-cols-[1.4fr_auto_auto_auto_auto] md:items-center md:gap-3">
      <div className="flex items-center gap-2.5">
        <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-mist">
          <DishImage src={dish.imageUrl} alt={dish.name} sizes="40px" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-forest">
            {dish.name}
          </span>
          <span className="block text-[10px] text-muted">{dish.section}</span>
        </span>
      </div>

      <span className="text-[11px] tabular-nums text-muted md:text-xs">
        {formatINR(dish.price)}
      </span>

      <span
        className={cn(
          "w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold",
          dish.stock === null
            ? "bg-mist text-forest"
            : low
              ? "bg-amber/20 text-[#7a5314]"
              : "bg-mist text-forest",
        )}
      >
        {dish.stock === null ? "Unlimited" : `${dish.stock} left`}
      </span>

      <span className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => quick(-1)}
          disabled={busy}
          aria-label={`Reduce ${dish.name} stock`}
          className="grid size-7 place-items-center rounded-full bg-mist text-forest disabled:opacity-40"
        >
          <Minus className="size-3.5" aria-hidden />
        </button>
        <input
          type="number"
          min={0}
          max={9999}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="∞"
          aria-label={`${dish.name} stock`}
          className="field w-16 px-2 py-1.5 text-center text-xs"
        />
        <button
          type="button"
          onClick={() => quick(1)}
          disabled={busy}
          aria-label={`Increase ${dish.name} stock`}
          className="grid size-7 place-items-center rounded-full bg-mist text-forest disabled:opacity-40"
        >
          <Plus className="size-3.5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => save()}
          disabled={busy}
          className="ml-0.5 inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1.5 text-[10px] font-semibold text-white disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="size-3 animate-spin" aria-hidden />
          ) : (
            <Check className="size-3" aria-hidden />
          )}
          Save
        </button>
      </span>

      <span className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          className={cn(
            "rounded-full px-2.5 py-1 text-[10px] font-semibold disabled:opacity-50",
            dish.available
              ? "bg-mist text-forest hover:bg-mist/70"
              : "bg-danger/10 text-danger",
          )}
        >
          {dish.available ? "Available" : "Sold out"}
        </button>
        {message ? (
          <span className="text-[10px] text-muted">{message}</span>
        ) : null}
      </span>
    </li>
  );
}

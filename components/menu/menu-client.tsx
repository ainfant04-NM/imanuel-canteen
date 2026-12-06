"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Search,
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { MenuCategory, MenuDish } from "@/lib/types";
import { cn } from "@/lib/format";
import { DishCard } from "@/components/menu/dish-card";
import { DishSheet } from "@/components/menu/dish-sheet";

const SORTS = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
] as const;

type SortValue = (typeof SORTS)[number]["value"];

export function MenuClient({
  categories,
  initialQuery = "",
  initialCategory = "all",
  initialAvailable = false,
}: {
  categories: MenuCategory[];
  initialQuery?: string;
  initialCategory?: string;
  initialAvailable?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(
    categories.some((category) => category.slug === initialCategory)
      ? initialCategory
      : "all",
  );
  const [vegOnly, setVegOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(initialAvailable);
  const [sort, setSort] = useState<SortValue>("recommended");
  const [selectedDish, setSelectedDish] = useState<MenuDish | null>(null);

  const allDishes = useMemo(
    () => categories.flatMap((category) => category.dishes),
    [categories],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const rows = allDishes.filter((dish) => {
      if (activeCategory !== "all") {
        const category = categories.find((row) => row.slug === activeCategory);
        if (!category || dish.categoryId !== category.id) return false;
      }
      if (vegOnly && !dish.isVeg) return false;
      if (availableOnly && !dish.available) return false;
      if (!term) return true;
      return (
        dish.name.toLowerCase().includes(term) ||
        (dish.description ?? "").toLowerCase().includes(term) ||
        dish.tags.some((tag) => tag.toLowerCase().includes(term)) ||
        dish.categoryName.toLowerCase().includes(term)
      );
    });

    return rows.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      const score = (dish: MenuDish) =>
        (dish.isSpecial ? 4 : 0) +
        (dish.isPopular ? 2 : 0) +
        (dish.isRecommended ? 1 : 0);
      return score(b) - score(a) || a.name.localeCompare(b.name);
    });
  }, [allDishes, categories, activeCategory, vegOnly, availableOnly, query, sort]);

  const hasFilters =
    Boolean(query.trim()) ||
    activeCategory !== "all" ||
    vegOnly ||
    availableOnly;

  const activeCategoryName =
    categories.find((category) => category.slug === activeCategory)?.name ?? "All dishes";

  return (
    <div className="pb-8">
      <header className="px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3 py-2 text-xs font-semibold text-forest"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Home
          </Link>
          <span className="eyebrow">Imanuel Canteen</span>
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Full menu</p>
            <h1 className="mt-1 font-display text-[36px] font-bold leading-none tracking-tight sm:text-5xl">
              Find your next meal.
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
              Filter by section, availability or price. Everything is cooked
              fresh and paid for at the counter.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1.5 text-[11px] font-semibold text-forest">
            <Sparkles className="size-3.5 text-pine" aria-hidden />
            {filtered.length} {filtered.length === 1 ? "dish" : "dishes"}
          </span>
        </div>

        <div className="sticky top-0 z-20 -mx-4 mt-5 bg-ivory/95 px-4 pb-3 pt-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search dishes</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search the menu"
                className="field py-2.5 pl-10"
              />
            </label>
            <button
              type="button"
              onClick={() => setAvailableOnly((value) => !value)}
              aria-pressed={availableOnly}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors",
                availableOnly
                  ? "border-forest bg-forest text-white"
                  : "border-forest/12 bg-white text-forest",
              )}
            >
              <SlidersHorizontal className="size-3.5" aria-hidden />
              Available
            </button>
          </div>

          <div className="no-scrollbar -mx-1 mt-2.5 flex gap-2 overflow-x-auto px-1 pb-1">
            <FilterChip
              active={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
              label="All"
              count={allDishes.length}
            />
            {categories.map((category) => (
              <FilterChip
                key={category.id}
                active={activeCategory === category.slug}
                onClick={() => setActiveCategory(category.slug)}
                label={category.name}
                count={category.dishes.length}
              />
            ))}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVegOnly((value) => !value)}
              aria-pressed={vegOnly}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold",
                vegOnly
                  ? "border-pine bg-pine text-white"
                  : "border-forest/12 bg-white text-forest",
              )}
            >
              <span
                className={cn(
                  "grid size-3 place-items-center rounded-sm border",
                  vegOnly ? "border-white" : "border-pine",
                )}
              >
                <span className={cn("size-1.5 rounded-full", vegOnly ? "bg-white" : "bg-pine")} />
              </span>
              Veg only
            </button>

            <label className="inline-flex items-center gap-1.5 rounded-full border border-forest/12 bg-white px-3 py-1.5 text-[11px] font-semibold text-forest">
              <span className="text-muted">Sort</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortValue)}
                className="bg-transparent pr-1 text-[11px] font-semibold text-forest focus:outline-none"
                aria-label="Sort dishes"
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                  setVegOnly(false);
                  setAvailableOnly(false);
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-danger"
              >
                <X className="size-3" aria-hidden />
                Clear
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <section className="px-4 sm:px-6 lg:px-8">
        <div className="mt-4 flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold">{activeCategoryName}</h2>
          <span className="text-[11px] text-muted">
            {availableOnly ? "Available now" : "Full board"}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-[28px] border border-dashed border-forest/15 bg-white px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-mist text-forest">
              <UtensilsCrossed className="size-6" aria-hidden />
            </span>
            <h3 className="mt-4 font-display text-xl font-bold">
              Nothing matches that
            </h3>
            <p className="mt-1 max-w-xs text-sm text-muted">
              Try another dish, section or clear the filters to see the whole
              board.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("all");
                setVegOnly(false);
                setAvailableOnly(false);
              }}
              className="btn-primary mt-5"
            >
              <Check className="size-4" aria-hidden />
              Show everything
            </button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:gap-4">
            {filtered.map((dish) => (
              <DishCard key={dish.id} dish={dish} onOpen={setSelectedDish} />
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-[11px] text-muted">
          Prices include taxes. Pay by cash or UPI at pickup.
        </p>
      </section>

      {selectedDish ? (
        <DishSheet dish={selectedDish} onClose={() => setSelectedDish(null)} />
      ) : null}
    </div>
  );
}

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
        active
          ? "bg-forest text-white"
          : "border border-forest/10 bg-white text-forest hover:bg-mist/50",
      )}
    >
      {label}
      <span
        className={cn(
          "rounded-full px-1.5 py-0.5 text-[9px] tabular-nums",
          active ? "bg-white/15 text-white/80" : "bg-mist text-forest/70",
        )}
      >
        {count}
      </span>
    </button>
  );
}

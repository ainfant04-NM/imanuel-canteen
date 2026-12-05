"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { MenuCategory, MenuDish } from "@/lib/types";
import { cn } from "@/lib/format";
import { DishCard } from "@/components/menu/dish-card";
import { DishSheet } from "@/components/menu/dish-sheet";

export function MenuClient({ categories }: { categories: MenuCategory[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedDish, setSelectedDish] = useState<MenuDish | null>(null);

  const availableCount = useMemo(
    () => categories.reduce(
      (sum, category) =>
        sum + category.dishes.filter((dish) => dish.available).length,
      0,
    ),
    [categories],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return categories
      .map((category) => ({
        ...category,
        dishes: category.dishes.filter((dish) => {
          if (vegOnly && !dish.isVeg) return false;
          if (!term) return true;
          return (
            dish.name.toLowerCase().includes(term) ||
            (dish.description ?? "").toLowerCase().includes(term)
          );
        }),
      }))
      .filter((category) => category.dishes.length > 0);
  }, [categories, query, vegOnly]);

  const visible = useMemo(
    () =>
      activeCategory === "all"
        ? filtered
        : filtered.filter((category) => category.id === activeCategory),
    [filtered, activeCategory],
  );

  const hasFilters = query.trim().length > 0 || vegOnly;

  return (
    <div className="pb-6">
      <header className="px-5 pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[12px] text-ink-soft">
              Christ the King Engineering College
            </p>
            <p className="font-display text-xl font-bold leading-tight">
              Imanuel Canteen
            </p>
          </div>
          <span className="grid size-11 place-items-center rounded-full bg-ink font-display text-base font-bold text-turmeric">
            IC
          </span>
        </div>

        <div className="rise-in mt-6">
          <h1 className="font-display text-[42px] font-bold leading-[1.02] tracking-tight">
            What&apos;s good
            <br />
            today?
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
            Pre-order from the counter and pick it up when it&apos;s ready. Pay
            at pickup, no queueing.
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-ink-soft">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-leaf" />
          </span>
          {availableCount} dishes ready to order
          <span className="text-ink-faint">·</span>
          <span className="text-ink-faint">Kitchen open till 6:30 pm</span>
        </div>
      </header>

      <div className="sticky top-0 z-20 mt-4 bg-paper/95 px-5 pb-2 pt-3 backdrop-blur-md">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the menu"
              aria-label="Search the menu"
              className="w-full rounded-full border border-ink/10 bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint focus:border-turmeric focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setVegOnly((value) => !value)}
            aria-pressed={vegOnly}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors",
              vegOnly
                ? "border-leaf bg-leaf text-white"
                : "border-ink/10 bg-white text-ink-soft",
            )}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Veg
          </button>
        </div>

        <div className="no-scrollbar -mx-1 mt-2.5 flex gap-2 overflow-x-auto px-1 pb-1">
          <CategoryChip
            active={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            label="All"
          />
          {categories.map((category) => (
            <CategoryChip
              key={category.id}
              active={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              label={category.name}
            />
          ))}
        </div>
      </div>

      <div className="px-5">
        {visible.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center">
            <span className="grid size-16 place-items-center rounded-full bg-steel text-3xl">
              🍽️
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold">
              Nothing matches that
            </h2>
            <p className="mt-1 max-w-xs text-sm text-ink-soft">
              Try another dish name, or clear the filters to see the whole
              board.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setVegOnly(false);
                setActiveCategory("all");
              }}
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
            >
              Show everything
            </button>
          </div>
        ) : (
          visible.map((category) => (
            <section key={category.id}>
              <div className="mb-2 mt-7 flex items-baseline justify-between">
                <h2 className="font-display text-[22px] font-bold tracking-tight">
                  {category.name}
                </h2>
                <span className="text-xs text-ink-faint">
                  {category.dishes.length}{" "}
                  {category.dishes.length === 1 ? "dish" : "dishes"}
                </span>
              </div>
              <div className="divide-y divide-dashed divide-ink/10 rounded-3xl bg-white px-4 ring-1 ring-ink/5">
                {category.dishes.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    onOpen={setSelectedDish}
                  />
                ))}
              </div>
            </section>
          ))
        )}

        {visible.length > 0 && hasFilters ? (
          <p className="mt-6 text-center text-xs text-ink-faint">
            Showing {visible.reduce((sum, category) => sum + category.dishes.length, 0)}{" "}
            matching dishes
          </p>
        ) : null}
      </div>

      {selectedDish ? (
        <DishSheet
          dish={selectedDish}
          onClose={() => setSelectedDish(null)}
        />
      ) : null}
    </div>
  );
}

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-turmeric text-ink"
          : "bg-white text-ink-soft ring-1 ring-ink/8 hover:bg-steel",
      )}
    >
      {label}
    </button>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CakeSlice,
  Clock,
  Coffee,
  Cookie,
  Flame,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Sun,
  Sunrise,
  UtensilsCrossed,
} from "lucide-react";
import type { CanteenSettings, MenuCategory, MenuDish, OrderView } from "@/lib/types";
import { formatPickup, STATUS_LABEL } from "@/lib/format";
import { DishCard } from "@/components/menu/dish-card";
import { DishSheet } from "@/components/menu/dish-sheet";

const CATEGORY_ICONS: Record<string, typeof Coffee> = {
  breakfast: Sunrise,
  lunch: Sun,
  dinner: Moon,
  snacks: Cookie,
  beverages: Coffee,
  desserts: CakeSlice,
  specials: Sparkles,
};

const STATUS_COLOR: Record<string, string> = {
  PENDING: "bg-amber/20 text-forest",
  ACCEPTED: "bg-mist text-forest",
  PREPARING: "bg-amber/30 text-forest",
  READY: "bg-pine text-white",
};

export function StudentHome({
  categories,
  studentName,
  greeting,
  availableCount,
  settings,
  activeOrder,
}: {
  categories: MenuCategory[];
  studentName: string;
  greeting: string;
  availableCount: number;
  settings: CanteenSettings;
  activeOrder: OrderView | null;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedDish, setSelectedDish] = useState<MenuDish | null>(null);

  const dishes = useMemo(
    () => categories.flatMap((category) => category.dishes),
    [categories],
  );

  const specials = useMemo(() => {
    const flagged = dishes.filter((dish) => dish.isSpecial);
    return (flagged.length > 0 ? flagged : dishes).slice(0, 6);
  }, [dishes]);

  const popular = useMemo(
    () => dishes.filter((dish) => dish.isPopular).slice(0, 6),
    [dishes],
  );
  const recommended = useMemo(
    () => dishes.filter((dish) => dish.isRecommended).slice(0, 6),
    [dishes],
  );
  const newest = useMemo(
    () =>
      [...dishes]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 6),
    [dishes],
  );

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/menu?q=${encodeURIComponent(term)}` : "/menu");
  }

  return (
    <div className="px-4 pb-6 pt-4 sm:px-6 lg:px-8">
      <header className="flex items-center justify-between gap-3">
        <Link href="/home" className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-2xl bg-forest text-white shadow-soft">
            <UtensilsCrossed className="size-4.5" aria-hidden />
          </span>
          <span>
            <span className="block font-display text-[17px] font-bold leading-tight text-forest">
              Imanuel Canteen
            </span>
            <span className="block text-[10px] font-medium tracking-wide text-muted">
              Christ the King Engineering College
            </span>
          </span>
        </Link>
        <Link
          href="/profile"
          aria-label="Open profile"
          className="grid size-10 place-items-center rounded-full border border-forest/10 bg-white font-display text-sm font-bold text-forest shadow-soft"
        >
          {studentName
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("") || "IC"}
        </Link>
      </header>

      <section className="relative mt-5 overflow-hidden rounded-[30px] bg-forest px-5 py-6 text-white shadow-lift sm:px-7 sm:py-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-pine/40 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-10 size-48 rounded-full bg-amber/15 blur-2xl"
        />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist/90">
            {greeting}, {studentName.split(/\s+/)[0]}
          </p>
          <h1 className="mt-2 max-w-md font-display text-[34px] font-bold leading-[1.03] tracking-tight sm:text-[42px]">
            Skip the queue.
            <br />
            <span className="text-amber">Pick up something good.</span>
          </h1>

          <form onSubmit={submitSearch} className="mt-5 flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search the menu</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search dosa, biryani, coffee…"
                className="w-full rounded-full border border-white/10 bg-white py-3 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-amber"
              />
            </label>
            <button
              type="submit"
              aria-label="Search"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-amber text-forest transition-transform active:scale-95"
            >
              <ArrowRight className="size-5" strokeWidth={2.4} aria-hidden />
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-white/80">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={
                  settings.acceptingOrders
                    ? "live-dot size-1.5 rounded-full bg-amber"
                    : "size-1.5 rounded-full bg-white/50"
                }
              />
              {settings.acceptingOrders ? "Open for pre-orders" : "Orders paused"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden />
              {settings.openTime}–{settings.closeTime}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden />
              Main canteen counter
            </span>
          </div>
        </div>
      </section>

      {activeOrder ? (
        <Link
          href={`/orders/${activeOrder.id}`}
          className="mt-4 flex items-center gap-3 rounded-2xl border border-pine/20 bg-mist/60 px-4 py-3 transition-colors hover:bg-mist"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-forest">
            <Flame className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-forest/70">
              Order in progress
            </span>
            <span className="block truncate text-sm font-semibold text-forest">
              #{activeOrder.code} · {formatPickup(activeOrder.pickupAt)}
            </span>
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
              STATUS_COLOR[activeOrder.status] ?? "bg-white text-forest"
            }`}
          >
            {STATUS_LABEL[activeOrder.status]}
          </span>
          <ArrowRight className="size-4 shrink-0 text-forest" aria-hidden />
        </Link>
      ) : null}

      <section className="mt-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Browse by section</p>
            <h2 className="mt-0.5 font-display text-xl font-bold">What&apos;s on today</h2>
          </div>
          <span className="text-[11px] font-medium text-pine">
            {availableCount} dishes available
          </span>
        </div>
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
          {categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.slug] ?? UtensilsCrossed;
            return (
              <Link
                key={category.id}
                href={`/menu?category=${encodeURIComponent(category.slug)}`}
                className="flex min-w-[92px] flex-col items-center gap-2 rounded-2xl border border-forest/8 bg-white px-3 py-3 text-center shadow-[0_8px_20px_-20px_rgba(23,75,53,0.5)] transition-colors hover:border-pine/30 hover:bg-mist/40"
              >
                <span className="grid size-9 place-items-center rounded-full bg-mist text-forest">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <span className="text-[11px] font-semibold text-ink">
                  {category.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <DishRail
        eyebrow="Chef's pick"
        title="Today's Special"
        dishes={specials}
        onOpen={setSelectedDish}
        accent
      />
      {popular.length > 0 ? (
        <DishRail
          eyebrow="Everyone's ordering"
          title="Popular right now"
          dishes={popular}
          onOpen={setSelectedDish}
        />
      ) : null}
      {recommended.length > 0 ? (
        <DishRail
          eyebrow="For you"
          title="Recommended"
          dishes={recommended}
          onOpen={setSelectedDish}
        />
      ) : null}
      <DishRail
        eyebrow="Fresh on the board"
        title="Recently added"
        dishes={newest}
        onOpen={setSelectedDish}
      />

      <Link
        href="/menu"
        className="mt-8 flex items-center justify-between gap-4 rounded-3xl border border-forest/10 bg-white p-5 shadow-soft transition-colors hover:border-pine/30"
      >
        <span>
          <span className="eyebrow">The full board</span>
          <span className="mt-1 block font-display text-lg font-bold text-forest">
            Explore every dish
          </span>
          <span className="mt-0.5 block text-xs text-muted">
            Search, filter and sort the entire menu.
          </span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-forest text-white">
          <ArrowRight className="size-5" aria-hidden />
        </span>
      </Link>

      <p className="mt-8 text-center text-[10px] leading-relaxed text-muted">
        Pay at the counter · No online payment · {settings.pickupNote.slice(0, 72)}
      </p>

      {selectedDish ? (
        <DishSheet dish={selectedDish} onClose={() => setSelectedDish(null)} />
      ) : null}
    </div>
  );
}

function DishRail({
  eyebrow,
  title,
  dishes,
  onOpen,
  accent = false,
}: {
  eyebrow: string;
  title: string;
  dishes: MenuDish[];
  onOpen: (dish: MenuDish) => void;
  accent?: boolean;
}) {
  if (dishes.length === 0) return null;

  return (
    <section className="mt-7">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-0.5 flex items-center gap-1.5 font-display text-xl font-bold">
            {accent ? <Sparkles className="size-4 text-amber" aria-hidden /> : null}
            {title}
          </h2>
        </div>
        <Link href="/menu" className="text-[11px] font-semibold text-pine">
          See all
        </Link>
      </div>
      <div className="no-scrollbar snap-row -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0 xl:grid-cols-4">
        {dishes.map((dish) => (
          <DishCard key={dish.id} dish={dish} onOpen={onOpen} variant="rail" />
        ))}
      </div>
    </section>
  );
}

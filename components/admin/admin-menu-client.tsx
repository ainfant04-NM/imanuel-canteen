"use client";

import { useEffect, useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Check,
  ChefHat,
  Loader2,
  Pencil,
  Plus,
  Soup,
  Tag,
  X,
} from "lucide-react";
import type { MenuCategory, MenuDish } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import {
  createCategoryAction,
  saveDishAction,
  toggleDishAction,
} from "@/app/actions/admin";
import { VegMark } from "@/components/menu/veg-mark";
import { DishImage } from "@/components/menu/dish-image";

export function AdminMenuClient({
  categories,
}: {
  categories: MenuCategory[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<MenuDish | null | "new">(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [busyDish, setBusyDish] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dishCount = categories.reduce(
    (sum, category) => sum + category.dishes.length,
    0,
  );
  const soldOut = categories.reduce(
    (sum, category) =>
      sum + category.dishes.filter((dish) => !dish.available).length,
    0,
  );

  async function toggle(dish: MenuDish) {
    setBusyDish(dish.id);
    setError(null);
    const result = await toggleDishAction(dish.id, !dish.available);
    setBusyDish(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] text-ink-soft">Menu management</p>
          <h1 className="mt-0.5 font-display text-4xl font-bold tracking-tight">
            The menu board
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {dishCount} dishes · {categories.length} categories ·{" "}
            {soldOut > 0 ? `${soldOut} sold out` : "all available"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCategoryOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2.5 text-sm font-semibold text-ink ring-1 ring-ink/10"
          >
            <Tag className="size-3.5" aria-hidden />
            Category
          </button>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper"
          >
            <Plus className="size-4" aria-hidden />
            Add dish
          </button>
        </div>
      </header>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-tomato/10 px-4 py-3 text-sm text-tomato-deep"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        {categories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-ink/15 bg-white px-6 py-12 text-center">
            <Soup className="mx-auto size-8 text-ink-faint" aria-hidden />
            <p className="mt-3 font-display text-lg font-semibold">
              No categories yet
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              Add a category, then add dishes to it.
            </p>
          </div>
        ) : (
          categories.map((category) => (
            <section
              key={category.id}
              className="overflow-hidden rounded-3xl bg-white ring-1 ring-ink/6"
            >
              <div className="flex items-center justify-between border-b border-dashed border-ink/10 px-4 py-3">
                <h2 className="font-display text-lg font-bold">
                  {category.name}
                </h2>
                <span className="text-xs text-ink-faint">
                  {category.dishes.length}{" "}
                  {category.dishes.length === 1 ? "dish" : "dishes"}
                </span>
              </div>

              {category.dishes.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-ink-faint">
                  Nothing in this category yet.
                </p>
              ) : (
                <ul className="divide-y divide-dashed divide-ink/10">
                  {category.dishes.map((dish) => (
                    <li
                      key={dish.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-steel">
                        <DishImage
                          src={dish.imageUrl}
                          alt={dish.name}
                          sizes="48px"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <VegMark isVeg={dish.isVeg} />
                          <p className="truncate text-sm font-semibold">
                            {dish.name}
                          </p>
                        </div>
                        <p className="text-xs text-ink-soft">
                          {formatINR(dish.price)} · {dish.prepMinutes} min
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={dish.available}
                        aria-label={`${dish.available ? "Mark sold out" : "Mark available"}: ${dish.name}`}
                        onClick={() => toggle(dish)}
                        disabled={busyDish === dish.id}
                        className={cn(
                          "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                          dish.available ? "bg-leaf" : "bg-steel-deep",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-1 grid size-5 place-items-center rounded-full bg-white shadow-sm transition-all",
                            dish.available ? "left-6" : "left-1",
                          )}
                        >
                          {busyDish === dish.id ? (
                            <Loader2
                              className="size-3 animate-spin text-ink-faint"
                              aria-hidden
                            />
                          ) : dish.available ? (
                            <Check
                              className="size-3 text-leaf"
                              strokeWidth={3}
                              aria-hidden
                            />
                          ) : (
                            <X
                              className="size-3 text-ink-faint"
                              aria-hidden
                            />
                          )}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditing(dish)}
                        aria-label={`Edit ${dish.name}`}
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-steel text-ink-soft hover:text-ink"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))
        )}
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-ink-faint">
        <ChefHat className="size-3.5" aria-hidden />
        Changes show up on the student menu immediately.
      </p>

      {editing !== null ? (
        <DishEditor
          categories={categories}
          dish={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}

      {categoryOpen ? (
        <CategoryDialog onClose={() => setCategoryOpen(false)} />
      ) : null}
    </div>
  );
}

function DishEditor({
  categories,
  dish,
  onClose,
}: {
  categories: MenuCategory[];
  dish: MenuDish | null;
  onClose: () => void;
}) {
  const [state, formAction] = useActionState(saveDishAction, {});

  useEffect(() => {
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
      aria-label={dish ? `Edit ${dish.name}` : "Add a dish"}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[28px] bg-paper p-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-lift lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:rounded-[28px]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] text-ink-soft">
              {dish ? "Edit dish" : "New dish"}
            </p>
            <h2 className="font-display text-2xl font-bold">
              {dish ? dish.name : "Add to the menu"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="grid size-9 place-items-center rounded-full bg-steel text-ink"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <form action={formAction} className="mt-4 space-y-3.5">
          {dish ? <input type="hidden" name="id" value={dish.id} /> : null}

          <Field label="Dish name">
            <input
              name="name"
              required
              defaultValue={dish?.name ?? ""}
              placeholder="Masala Dosa"
              className="w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm focus:border-turmeric focus:outline-none"
            />
          </Field>

          <Field label="Description">
            <textarea
              name="description"
              rows={2}
              defaultValue={dish?.description ?? ""}
              placeholder="Crisp dosa folded over spiced potato masala."
              className="w-full resize-none rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm focus:border-turmeric focus:outline-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (₹)">
              <input
                name="price"
                type="number"
                min={1}
                max={5000}
                step={1}
                required
                defaultValue={dish ? dish.price / 100 : ""}
                placeholder="40"
                className="w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm focus:border-turmeric focus:outline-none"
              />
            </Field>
            <Field label="Prep minutes">
              <input
                name="prepMinutes"
                type="number"
                min={1}
                max={120}
                required
                defaultValue={dish?.prepMinutes ?? 10}
                className="w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm focus:border-turmeric focus:outline-none"
              />
            </Field>
          </div>

          <Field label="Category">
            <select
              name="categoryId"
              required
              defaultValue={dish?.categoryId ?? categories[0]?.id ?? ""}
              className="w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm focus:border-turmeric focus:outline-none"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Image URL (optional)">
            <input
              name="imageUrl"
              defaultValue={dish?.imageUrl ?? ""}
              placeholder="/dishes/masala-dosa.jpg"
              className="w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm focus:border-turmeric focus:outline-none"
            />
          </Field>

          <label className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 text-sm ring-1 ring-ink/8">
            <input
              type="checkbox"
              name="isVeg"
              defaultChecked={dish?.isVeg ?? true}
              className="size-4 accent-leaf"
            />
            Vegetarian
          </label>

          {state.error ? (
            <p
              role="alert"
              className="rounded-xl bg-tomato/10 px-3.5 py-2.5 text-sm text-tomato-deep"
            >
              {state.error}
            </p>
          ) : null}

          <SaveButton label={dish ? "Save changes" : "Add dish"} />
        </form>
      </div>
    </div>
  );
}

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3.5 text-base font-semibold text-paper disabled:opacity-60"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : (
        <Check className="size-4" aria-hidden />
      )}
      {pending ? "Saving…" : label}
    </button>
  );
}

function CategoryDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [state, formAction] = useActionState(createCategoryAction, {});

  useEffect(() => {
    if (!state.success) return;
    onClose();
    router.refresh();
  }, [state.success, onClose, router]);

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Add a category"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-md rounded-t-[28px] bg-paper p-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-lift lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:rounded-[28px]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] text-ink-soft">Menu board</p>
            <h2 className="font-display text-2xl font-bold">New category</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 place-items-center rounded-full bg-steel text-ink"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <form action={formAction} className="mt-4 space-y-3">
          <Field label="Category name">
            <input
              name="name"
              required
              autoFocus
              placeholder="Desserts"
              className="w-full rounded-xl border border-ink/10 bg-white px-3.5 py-3 text-sm focus:border-turmeric focus:outline-none"
            />
          </Field>
          {state.error ? (
            <p
              role="alert"
              className="rounded-xl bg-tomato/10 px-3.5 py-2.5 text-sm text-tomato-deep"
            >
              {state.error}
            </p>
          ) : null}
          <SaveButton label="Add category" />
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

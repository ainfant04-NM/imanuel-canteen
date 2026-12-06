"use client";

import { useEffect, useMemo, useRef, useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  ChefHat,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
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
  const [query, setQuery] = useState("");

  const dishCount = categories.reduce(
    (sum, category) => sum + category.dishes.length,
    0,
  );
  const soldOut = categories.reduce(
    (sum, category) =>
      sum + category.dishes.filter((dish) => !dish.available).length,
    0,
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return categories;
    return categories
      .map((category) => ({
        ...category,
        dishes: category.dishes.filter(
          (dish) =>
            dish.name.toLowerCase().includes(term) ||
            (dish.description ?? "").toLowerCase().includes(term) ||
            dish.tags.some((tag) => tag.toLowerCase().includes(term)),
        ),
      }))
      .filter((category) => category.dishes.length > 0);
  }, [categories, query]);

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
          <p className="eyebrow">Food management</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            The menu board
          </h1>
          <p className="mt-2 text-sm text-muted">
            {dishCount} dishes · {categories.length} categories ·{" "}
            {soldOut > 0 ? `${soldOut} sold out` : "all available"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3.5 py-2.5 text-sm font-semibold text-forest shadow-soft"
          >
            <Tag className="size-3.5" aria-hidden />
            Categories
          </Link>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="size-4" aria-hidden />
            Add dish
          </button>
        </div>
      </header>

      <div className="mt-4 flex flex-wrap gap-2">
        <label className="relative min-w-56 flex-1">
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
          onClick={() => setCategoryOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3.5 py-2.5 text-xs font-semibold text-forest"
        >
          <Tag className="size-3.5" aria-hidden />
          Quick add category
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-danger/8 px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-5 space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-forest/15 bg-white px-6 py-12 text-center">
            <Soup className="mx-auto size-8 text-muted" aria-hidden />
            <p className="mt-3 font-display text-lg font-semibold text-forest">
              {query ? "Nothing matches that search" : "No categories yet"}
            </p>
            <p className="mt-1 text-sm text-muted">
              {query
                ? "Try another dish name or clear the search."
                : "Add a category, then add dishes to it."}
            </p>
          </div>
        ) : (
          filtered.map((category) => (
            <section
              key={category.id}
              className="overflow-hidden rounded-[24px] border border-forest/8 bg-white shadow-soft"
            >
              <div className="flex items-center justify-between border-b border-dashed border-forest/10 px-4 py-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-forest">
                    {category.name}
                  </h2>
                  <p className="text-[10px] text-muted">
                    {category.dishes.length}{" "}
                    {category.dishes.length === 1 ? "dish" : "dishes"}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-semibold",
                    category.active
                      ? "bg-mist text-forest"
                      : "bg-danger/10 text-danger",
                  )}
                >
                  {category.active ? "Visible" : "Hidden"}
                </span>
              </div>

              <ul className="divide-y divide-dashed divide-forest/8">
                {category.dishes.map((dish) => (
                  <li
                    key={dish.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap"
                  >
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-mist">
                      <DishImage
                        src={dish.imageUrl}
                        alt={dish.name}
                        sizes="48px"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <VegMark isVeg={dish.isVeg} />
                        <p className="truncate text-sm font-semibold text-forest">
                          {dish.name}
                        </p>
                        {dish.isSpecial ? (
                          <span className="rounded-full bg-amber/25 px-1.5 py-0.5 text-[8px] font-bold uppercase text-[#7a5314]">
                            Special
                          </span>
                        ) : null}
                        {dish.isPopular ? (
                          <span className="rounded-full bg-mist px-1.5 py-0.5 text-[8px] font-bold uppercase text-forest">
                            Popular
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatINR(dish.price)} · {dish.prepMinutes} min ·{" "}
                        {dish.stock === null
                          ? "unlimited stock"
                          : dish.stock === 0
                            ? "out of stock"
                            : `${dish.stock} left`}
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
                        dish.available ? "bg-pine" : "bg-forest/15",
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
                            className="size-3 animate-spin text-muted"
                            aria-hidden
                          />
                        ) : dish.available ? (
                          <Check
                            className="size-3 text-pine"
                            strokeWidth={3}
                            aria-hidden
                          />
                        ) : (
                          <X className="size-3 text-muted" aria-hidden />
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditing(dish)}
                      aria-label={`Edit ${dish.name}`}
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-mist text-forest hover:bg-mist/70"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-muted">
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
  const router = useRouter();
  const [state, formAction] = useActionState(saveDishAction, {});
  const [imageUrl, setImageUrl] = useState(dish?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (!state.success) return;
    onClose();
    router.refresh();
  }, [state.success, onClose, router]);

  async function upload(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setUploadError(data.error ?? "Upload failed.");
        return;
      }
      setImageUrl(data.url);
    } catch {
      setUploadError("Upload failed. Paste an HTTPS image URL instead.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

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
        className="absolute inset-0 bg-forest/45 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[28px] bg-ivory p-5 shadow-lift lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:rounded-[28px]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{dish ? "Edit dish" : "New dish"}</p>
            <h2 className="font-display text-2xl font-bold text-forest">
              {dish ? dish.name : "Add to the menu"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="grid size-9 place-items-center rounded-full bg-mist text-forest"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <form action={formAction} className="mt-4 space-y-3.5">
          {dish ? <input type="hidden" name="id" value={dish.id} /> : null}
          <input type="hidden" name="imageUrl" value={imageUrl} />

          <div className="flex items-center gap-3 rounded-2xl border border-forest/8 bg-white p-3">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-mist">
              <DishImage src={imageUrl || null} alt="Dish preview" sizes="64px" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-forest">Dish photo</p>
              <p className="mt-0.5 text-[10px] text-muted">
                JPEG, PNG or WebP up to 2 MB. HTTPS URLs also work.
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1.5 text-[10px] font-semibold text-white disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="size-3 animate-spin" aria-hidden />
                  ) : (
                    <ImagePlus className="size-3" aria-hidden />
                  )}
                  {uploading ? "Uploading…" : "Upload"}
                </button>
                {imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="rounded-full border border-forest/10 px-2.5 py-1.5 text-[10px] font-semibold text-muted"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload(file);
                }}
              />
            </div>
          </div>
          {uploadError ? (
            <p className="rounded-xl bg-danger/8 px-3 py-2 text-xs text-danger">
              {uploadError}
            </p>
          ) : null}

          <Field label="Dish name">
            <input
              name="name"
              required
              defaultValue={dish?.name ?? ""}
              placeholder="Masala Dosa"
              className="field"
            />
          </Field>

          <Field label="Description">
            <textarea
              name="description"
              rows={2}
              defaultValue={dish?.description ?? ""}
              placeholder="Crisp dosa folded over spiced potato masala."
              className="field resize-none"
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
                className="field"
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
                className="field"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <select
                name="categoryId"
                required
                defaultValue={dish?.categoryId ?? categories[0]?.id ?? ""}
                className="field"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Stock (blank = unlimited)">
              <input
                name="stock"
                type="number"
                min={0}
                max={9999}
                defaultValue={dish?.stock ?? ""}
                placeholder="Unlimited"
                className="field"
              />
            </Field>
          </div>

          <Field label="Tags (comma separated)">
            <input
              name="tags"
              defaultValue={dish?.tags.join(", ") ?? ""}
              placeholder="crispy, breakfast, quick"
              className="field"
            />
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <CheckField label="Vegetarian" name="isVeg" defaultChecked={dish?.isVeg ?? true} />
            <CheckField label="Available" name="available" defaultChecked={dish?.available ?? true} />
            <CheckField label="Today's special" name="isSpecial" defaultChecked={dish?.isSpecial ?? false} />
            <CheckField label="Popular" name="isPopular" defaultChecked={dish?.isPopular ?? false} />
            <CheckField
              label="Recommended"
              name="isRecommended"
              defaultChecked={dish?.isRecommended ?? false}
            />
          </div>

          {state.error ? (
            <p
              role="alert"
              className="rounded-xl bg-danger/8 px-3.5 py-2.5 text-sm text-danger"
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
        className="absolute inset-0 bg-forest/45 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-md rounded-t-[28px] bg-ivory p-5 shadow-lift lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:rounded-[28px]">
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow">Menu board</p>
            <h2 className="font-display text-2xl font-bold text-forest">
              New category
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 place-items-center rounded-full bg-mist text-forest"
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
              placeholder="Specials"
              className="field"
            />
          </Field>
          <Field label="Short description (optional)">
            <input
              name="description"
              placeholder="Chef's rotating plates"
              className="field"
            />
          </Field>
          {state.error ? (
            <p
              role="alert"
              className="rounded-xl bg-danger/8 px-3.5 py-2.5 text-sm text-danger"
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

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-primary w-full py-3.5 text-base disabled:opacity-60"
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

function CheckField({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-forest/8 bg-white px-3 py-2.5 text-xs font-medium text-ink">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 accent-forest"
      />
      {label}
    </label>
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
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

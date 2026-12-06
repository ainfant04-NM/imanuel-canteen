"use client";

import { useEffect, useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  Loader2,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import type { MenuCategory } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/actions/admin";

export function AdminCategoriesClient({
  categories,
}: {
  categories: MenuCategory[];
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(category: MenuCategory) {
    if (category.dishes.length > 0) {
      setError(
        `${category.name} still has ${category.dishes.length} dishes. Move them before deleting.`,
      );
      return;
    }
    const ok = window.confirm(
      `Delete the "${category.name}" category? This cannot be undone.`,
    );
    if (!ok) return;
    setBusy(category.id);
    setError(null);
    const result = await deleteCategoryAction(category.id);
    setBusy(null);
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
          <p className="eyebrow">Menu structure</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            Categories
          </h1>
          <p className="mt-2 text-sm text-muted">
            Control the sections students see, their order and visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="size-4" aria-hidden />
          Add category
        </button>
      </header>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-danger/8 px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {categories.map((category) => (
          <section
            key={category.id}
            className="rounded-[22px] border border-forest/8 bg-white p-4 shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 grid size-9 place-items-center rounded-xl bg-mist text-forest">
                  <Tag className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-forest">
                    {category.name}
                  </h2>
                  <p className="text-[11px] text-muted">
                    {category.dishes.length}{" "}
                    {category.dishes.length === 1 ? "dish" : "dishes"} ·{" "}
                    {formatINR(
                      category.dishes.reduce((sum, dish) => sum + dish.price, 0),
                    )}{" "}
                    menu value
                  </p>
                </div>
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

            <CategoryForm category={category} onDelete={() => remove(category)} deleting={busy === category.id} />

            <Link
              href={`/admin/menu`}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-pine"
            >
              Manage dishes in this section
              <ChevronRight className="size-3" aria-hidden />
            </Link>
          </section>
        ))}
      </div>

      {adding ? <AddDialog onClose={() => setAdding(false)} /> : null}
    </div>
  );
}

function CategoryForm({
  category,
  onDelete,
  deleting,
}: {
  category: MenuCategory;
  onDelete: () => void;
  deleting: boolean;
}) {
  const router = useRouter();
  const [state, formAction] = useActionState(updateCategoryAction, {});

  useEffect(() => {
    if (!state.success) return;
    router.refresh();
  }, [state.success, router]);

  return (
    <form action={formAction} className="mt-3 space-y-2">
      <input type="hidden" name="id" value={category.id} />
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <label className="block">
          <span className="sr-only">Name</span>
          <input
            name="name"
            required
            defaultValue={category.name}
            className="field py-2 text-sm"
          />
        </label>
        <label className="block">
          <span className="sr-only">Sort order</span>
          <input
            name="sort"
            type="number"
            min={0}
            max={999}
            defaultValue={category.sort}
            className="field w-20 py-2 text-sm"
          />
        </label>
      </div>
      <label className="block">
        <span className="sr-only">Description</span>
        <input
          name="description"
          defaultValue={category.description ?? ""}
          placeholder="Short description"
          className="field py-2 text-sm"
        />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
          <input
            type="checkbox"
            name="active"
            defaultChecked={category.active}
            className="size-3.5 accent-forest"
          />
          Show to students
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            aria-label={`Delete ${category.name}`}
            className="grid size-8 place-items-center rounded-full bg-danger/8 text-danger hover:bg-danger/15 disabled:opacity-50"
          >
            {deleting ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <Trash2 className="size-3.5" aria-hidden />
            )}
          </button>
          <CategorySave />
        </div>
      </div>
      {state.error ? (
        <p className="rounded-lg bg-danger/8 px-2.5 py-1.5 text-[11px] text-danger">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-lg bg-mist px-2.5 py-1.5 text-[11px] text-forest">
          {state.success}
        </p>
      ) : null}
    </form>
  );
}

function CategorySave() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1 rounded-full bg-forest px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-60"
    >
      {pending ? (
        <Loader2 className="size-3 animate-spin" aria-hidden />
      ) : (
        <Check className="size-3" aria-hidden />
      )}
      Save
    </button>
  );
}

function AddDialog({ onClose }: { onClose: () => void }) {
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
            <p className="eyebrow">New section</p>
            <h2 className="font-display text-2xl font-bold text-forest">
              Add category
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 place-items-center rounded-full bg-mist text-forest"
          >
            ✕
          </button>
        </div>
        <form action={formAction} className="mt-4 space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Name</span>
            <input
              name="name"
              required
              autoFocus
              placeholder="Specials"
              className="field"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">
              Short description
            </span>
            <input
              name="description"
              placeholder="Chef's rotating plates"
              className="field"
            />
          </label>
          {state.error ? (
            <p className="rounded-xl bg-danger/8 px-3 py-2 text-sm text-danger">
              {state.error}
            </p>
          ) : null}
          <button type="submit" className="btn-primary w-full py-3">
            <Plus className="size-4" aria-hidden />
            Add category
          </button>
        </form>
      </div>
    </div>
  );
}

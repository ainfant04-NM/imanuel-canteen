"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/format";

export function QtyStepper({
  value,
  onChange,
  max = 20,
  label,
  size = "md",
}: {
  value: number;
  onChange: (next: number) => void;
  max?: number;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-full border border-forest/12 bg-white",
        size === "sm" ? "p-0.5" : "p-1",
      )}
    >
      <button
        type="button"
        aria-label={`Decrease ${label} quantity`}
        onClick={() => onChange(value - 1)}
        className={cn(
          "grid place-items-center rounded-full text-forest transition-colors hover:bg-mist disabled:opacity-40",
          size === "sm" ? "size-7" : "size-8",
        )}
      >
        <Minus className="size-4" strokeWidth={2.5} aria-hidden />
      </button>
      <span
        aria-live="polite"
        className={cn(
          "text-center font-display font-semibold tabular-nums text-forest",
          size === "sm" ? "w-5 text-sm" : "w-6",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label} quantity`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className={cn(
          "grid place-items-center rounded-full bg-amber text-forest transition-colors hover:bg-[#edaa4b] disabled:opacity-40",
          size === "sm" ? "size-7" : "size-8",
        )}
      >
        <Plus className="size-4" strokeWidth={2.5} aria-hidden />
      </button>
    </div>
  );
}

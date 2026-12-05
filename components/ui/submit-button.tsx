"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/format";

export function SubmitButton({
  children,
  pendingLabel,
  className,
}: {
  children: React.ReactNode;
  pendingLabel: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "flex w-full items-center justify-center rounded-2xl bg-ink px-5 py-3.5 text-base font-semibold text-paper transition-transform active:scale-[0.99] disabled:opacity-60",
        className,
      )}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

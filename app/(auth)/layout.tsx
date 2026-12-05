import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Welcome",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink px-12 py-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-turmeric/20 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 -left-16 size-64 rounded-full bg-leaf/20 blur-2xl"
        />
        <div className="relative">
          <p className="text-sm text-paper/70">Christ the King Engineering College</p>
          <p className="mt-1 font-display text-2xl font-bold">Imanuel Canteen</p>
        </div>
        <div className="relative max-w-md">
          <h1 className="font-display text-5xl leading-[1.02] font-bold tracking-tight">
            Good food,
            <br />
            no queue.
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-paper/70">
            Order between classes, pick a time, and collect your tray when the
            counter calls your code. Pay when you pick up.
          </p>
          <div className="mt-10 flex flex-wrap gap-2">
            {["Idli", "Masala dosa", "Biryani", "Filter coffee", "Gulab jamun"].map(
              (item) => (
                <span
                  key={item}
                  className="rounded-full border border-paper/15 px-3 py-1.5 text-sm text-paper/80"
                >
                  {item}
                </span>
              ),
            )}
          </div>
        </div>
        <p className="relative text-xs text-paper/40">
          A calmer canteen, one pre-order at a time.
        </p>
      </aside>

      <div className="flex min-h-dvh flex-col lg:min-h-0">
        <div className="flex items-center justify-between px-5 pt-6 lg:px-10">
          <Link href="/login" className="lg:hidden">
            <p className="text-[11px] text-ink-soft">
              Christ the King Engineering College
            </p>
            <p className="font-display text-lg font-bold">Imanuel Canteen</p>
          </Link>
          <span className="hidden lg:block" />
          <span className="grid size-9 place-items-center rounded-full bg-turmeric font-display text-sm font-bold text-ink">
            IC
          </span>
        </div>
        <main className="flex flex-1 items-center justify-center px-5 py-8 lg:px-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}

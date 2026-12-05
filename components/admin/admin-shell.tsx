"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LogOut,
  Soup,
  Store,
} from "lucide-react";
import { cn } from "@/lib/format";
import { logoutAction } from "@/app/actions/auth";

const LINKS = [
  {
    href: "/admin",
    label: "Order board",
    short: "Board",
    icon: ClipboardList,
  },
  { href: "/admin/menu", label: "Menu", short: "Menu", icon: Soup },
];

export function AdminShell({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh bg-steel/40 lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 z-30 hidden h-dvh flex-col border-r border-ink/8 bg-ink px-4 py-6 text-paper lg:flex">
        <Link href="/admin" className="px-2">
          <p className="text-[11px] text-paper/50">
            Christ the King Engineering College
          </p>
          <p className="mt-1 font-display text-xl font-bold">Imanuel Canteen</p>
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-turmeric px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
            <Store className="size-3" aria-hidden />
            Staff panel
          </p>
        </Link>

        <nav className="mt-8 space-y-1" aria-label="Admin">
          {LINKS.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-paper/10 text-paper"
                    : "text-paper/55 hover:bg-paper/5 hover:text-paper",
                )}
              >
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-turmeric" : "text-paper/45",
                  )}
                  aria-hidden
                />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-paper/10 pt-4">
          <p className="px-3 text-xs text-paper/50">Signed in as</p>
          <p className="truncate px-3 text-sm font-semibold">{name}</p>
          <form action={logoutAction} className="mt-3 px-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-paper/55 hover:text-paper"
            >
              <LogOut className="size-3.5" aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 border-b border-ink/8 bg-paper/95 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between px-4 pb-2 pt-4">
            <div>
              <p className="text-[10px] text-ink-soft">
                Christ the King Engineering College
              </p>
              <p className="font-display text-lg font-bold leading-tight">
                Imanuel Canteen{" "}
                <span className="ml-1 rounded-full bg-turmeric px-1.5 py-0.5 align-middle text-[9px] font-bold uppercase tracking-wide">
                  Staff
                </span>
              </p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Sign out"
                className="grid size-9 place-items-center rounded-full bg-white text-ink-soft ring-1 ring-ink/10"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </form>
          </div>
          <nav className="flex gap-2 px-4 pb-3" aria-label="Admin">
            {LINKS.map((link) => {
              const active =
                link.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "bg-ink text-paper"
                      : "bg-white text-ink-soft ring-1 ring-ink/10",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {link.short}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 px-4 pb-10 pt-5 lg:px-8 lg:pt-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

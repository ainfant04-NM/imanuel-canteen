"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  ChartNoAxesColumn,
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  Boxes,
  Settings,
  Soup,
  Store,
  Tags,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/format";
import { logoutAction } from "@/app/actions/auth";
import { PushManager } from "@/components/admin/push-manager";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Live Orders", icon: ClipboardList },
  { href: "/admin/history", label: "Order History", icon: History },
  { href: "/admin/menu", label: "Food Management", icon: Soup },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/reports", label: "Reports", icon: ChartNoAxesColumn },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

export function AdminShell({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const response = await fetch("/api/admin/notifications/unread-count", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as { unread?: number };
        if (live && typeof data.unread === "number") setUnread(data.unread);
      } catch {
        // offline or session expired
      }
    }
    load();
    const timer = setInterval(load, 45_000);
    const refresh = () => void load();
    const visible = () => {
      if (document.visibilityState === "visible") void load();
    };
    window.addEventListener("imanuel:notifications", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", visible);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("imanuel:notifications", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-ivory lg:grid lg:grid-cols-[264px_1fr]">
      <PushManager />

      <aside className="sticky top-0 z-30 hidden h-dvh flex-col overflow-y-auto bg-forest px-4 py-6 text-white lg:flex">
        <Link href="/admin" className="flex items-center gap-2.5 px-2">
          <span className="grid size-10 place-items-center rounded-2xl bg-amber text-forest">
            <UtensilsCrossed className="size-5" aria-hidden />
          </span>
          <span>
            <span className="block font-display text-lg font-bold leading-tight">
              Imanuel Canteen
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/70">
              <Store className="size-2.5" aria-hidden />
              Staff panel
            </span>
          </span>
        </Link>

        <nav className="mt-8 space-y-1" aria-label="Admin">
          {LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            const Icon = link.icon;
            const badge = link.href === "/admin/notifications" && unread > 0;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-white/12 text-white"
                    : "text-white/55 hover:bg-white/6 hover:text-white",
                )}
              >
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-amber" : "text-white/40",
                  )}
                  aria-hidden
                />
                <span className="flex-1">{link.label}</span>
                {badge ? (
                  <span className="grid min-w-5 place-items-center rounded-full bg-amber px-1.5 py-0.5 text-[10px] font-bold text-forest">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-4">
          <p className="px-3 text-[10px] uppercase tracking-wider text-white/40">
            Signed in as
          </p>
          <p className="truncate px-3 text-sm font-semibold">{name}</p>
          <form action={logoutAction} className="mt-3 px-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/55 transition-colors hover:text-white"
            >
              <LogOut className="size-3.5" aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 border-b border-forest/8 bg-ivory/95 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3.5">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-xl bg-forest text-white">
                <UtensilsCrossed className="size-4" aria-hidden />
              </span>
              <span>
                <span className="block font-display text-[15px] font-bold leading-tight text-forest">
                  Imanuel Admin
                </span>
                <span className="block text-[9px] font-medium uppercase tracking-wider text-muted">
                  {name}
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-1.5">
              <Link
                href="/admin/notifications"
                aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}
                className="relative grid size-9 place-items-center rounded-full border border-forest/10 bg-white text-forest"
              >
                <Bell className="size-4" aria-hidden />
                {unread > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="grid size-9 place-items-center rounded-full border border-forest/10 bg-white text-muted"
                >
                  <LogOut className="size-4" aria-hidden />
                </button>
              </form>
            </div>
          </div>
          <nav
            className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-2.5"
            aria-label="Admin"
          >
            {LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors",
                    active
                      ? "bg-forest text-white"
                      : "border border-forest/8 bg-white text-muted",
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pt-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

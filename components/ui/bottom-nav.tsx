"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReceiptText, UserRound, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/format";

const TABS = [
  { href: "/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/8 bg-paper/92 backdrop-blur-md"
    >
      <div className="safe-bottom mx-auto flex max-w-xl items-stretch justify-around px-2 pt-1.5">
        {TABS.map((tab) => {
          const active =
            pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex min-w-16 flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors",
                active ? "text-ink" : "text-ink-faint hover:text-ink-soft",
              )}
            >
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full transition-colors",
                  active ? "bg-turmeric text-ink" : "text-ink-faint",
                )}
              >
                <Icon
                  className="size-[19px]"
                  strokeWidth={active ? 2.4 : 2}
                  aria-hidden
                />
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

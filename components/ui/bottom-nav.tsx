"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ReceiptText,
  UserRound,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/format";

const TABS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 lg:bottom-4 lg:inset-x-auto lg:left-1/2 lg:w-fit lg:-translate-x-1/2"
    >
      <div className="safe-bottom mx-auto flex max-w-xl items-stretch justify-around border-t border-forest/8 bg-ivory/95 px-2 pt-1.5 backdrop-blur-xl lg:gap-1 lg:rounded-full lg:border lg:px-2 lg:py-2 lg:shadow-lift">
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
                "group relative flex min-w-16 flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors lg:min-w-0 lg:flex-row lg:gap-2 lg:rounded-full lg:px-4 lg:py-2 lg:text-xs",
                active
                  ? "text-forest lg:bg-forest lg:text-white"
                  : "text-muted hover:text-forest",
              )}
            >
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full transition-colors lg:size-5",
                  active ? "bg-mist text-forest lg:bg-transparent lg:text-white" : "text-muted",
                )}
              >
                <Icon
                  className="size-[19px] lg:size-4"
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

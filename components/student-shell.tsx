"use client";

import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/ui/bottom-nav";
import { CartBar } from "@/components/cart/cart-bar";
import { CartSheet } from "@/components/cart/cart-sheet";
import { useState } from "react";

export function StudentShell({ children }: { children: React.ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const pathname = usePathname();
  const showCart = pathname === "/home" || pathname === "/menu";

  return (
    <div className="min-h-dvh bg-ivory">
      <main className="mx-auto w-full max-w-6xl flex-1 pb-32 lg:pb-24">
        {children}
      </main>
      {showCart && <CartBar onOpen={() => setCartOpen(true)} />}
      {cartOpen && <CartSheet onClose={() => setCartOpen(false)} />}
      <BottomNav />
    </div>
  );
}

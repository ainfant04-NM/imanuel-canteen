"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/ui/bottom-nav";
import { CartBar } from "@/components/cart/cart-bar";
import { CartSheet } from "@/components/cart/cart-sheet";

export function StudentShell({ children }: { children: React.ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const pathname = usePathname();
  const showCart = pathname !== "/checkout";

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <main className="flex-1 pb-44">{children}</main>
      {showCart && <CartBar onOpen={() => setCartOpen(true)} />}
      {cartOpen && <CartSheet onClose={() => setCartOpen(false)} />}
      <BottomNav />
    </div>
  );
}

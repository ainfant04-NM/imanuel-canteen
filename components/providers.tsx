"use client";

import { CartProvider } from "@/lib/cart";
import { ToastProvider } from "@/components/ui/toast";
import { PwaRegister } from "@/components/pwa/register";
import { NativeBridge } from "@/components/native-bridge";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <CartProvider>
        <PwaRegister />
        <NativeBridge />
        {children}
      </CartProvider>
    </ToastProvider>
  );
}

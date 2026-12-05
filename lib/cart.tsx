"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartLine = {
  dishId: string;
  name: string;
  price: number; // paise
  imageUrl: string | null;
  isVeg: boolean;
  qty: number;
};

export type CartDish = Omit<CartLine, "qty">;

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  total: number;
  add: (dish: CartDish, qty?: number) => void;
  remove: (dishId: string) => void;
  setQty: (dishId: string, qty: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "imanuel-canteen-cart-v1";

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is CartLine =>
        line &&
        typeof line.dishId === "string" &&
        typeof line.name === "string" &&
        typeof line.price === "number" &&
        typeof line.qty === "number" &&
        line.qty > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readStorage());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage unavailable — cart still works for the session
    }
  }, [lines, ready]);

  const add = useCallback((dish: CartDish, qty = 1) => {
    setLines((current) => {
      const existing = current.find((line) => line.dishId === dish.dishId);
      if (existing) {
        return current.map((line) =>
          line.dishId === dish.dishId
            ? { ...line, qty: Math.min(20, line.qty + qty) }
            : line,
        );
      }
      return [...current, { ...dish, qty: Math.min(20, qty) }];
    });
  }, []);

  const remove = useCallback((dishId: string) => {
    setLines((current) => current.filter((line) => line.dishId !== dishId));
  }, []);

  const setQty = useCallback((dishId: string, qty: number) => {
    setLines((current) => {
      if (qty <= 0) return current.filter((line) => line.dishId !== dishId);
      return current.map((line) =>
        line.dishId === dishId ? { ...line, qty: Math.min(20, qty) } : line,
      );
    });
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.qty, 0);
    const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
    return { lines, ready, count, total, add, remove, setQty, clear };
  }, [lines, ready, add, remove, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

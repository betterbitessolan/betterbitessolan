import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface CartLine {
  key: string; // id + option
  id: string;
  name: string;
  price: number;
  qty: number;
  kind: "item" | "addon";
  option?: string | undefined;
}

interface CartCtx {
  lines: CartLine[];
  add: (l: Omit<CartLine, "key" | "qty">) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
}

const Ctx = createContext<CartCtx | null>(null);
const STORAGE = "bb-cart";

export function cartTotal(lines: CartLine[]) {
  return lines.reduce((s, l) => s + l.price * l.qty, 0);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE, JSON.stringify(lines));
  }, [lines, loaded]);

  const add: CartCtx["add"] = (l) => {
    const key = l.option ? `${l.id}::${l.option}` : l.id;
    setLines((prev) => {
      const found = prev.find((p) => p.key === key);
      if (found) return prev.map((p) => (p.key === key ? { ...p, qty: p.qty + 1 } : p));
      return [...prev, { ...l, key, qty: 1 }];
    });
  };
  const setQty = (key: string, qty: number) =>
    setLines((prev) => (qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, qty } : p))));

  return (
    <Ctx.Provider
      value={{ lines, add, setQty, clear: () => setLines([]), count: lines.reduce((s, l) => s + l.qty, 0), total: cartTotal(lines) }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

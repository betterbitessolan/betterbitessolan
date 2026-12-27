import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useCatalog } from './catalog';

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
  const { menu, addons } = useCatalog();

  useEffect(() => {
    let saved: CartLine[] = [];
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) saved = JSON.parse(raw) as CartLine[];
    } catch {}
    setLines(saved);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) { try { localStorage.setItem(STORAGE, JSON.stringify(lines)); } catch {} }
  }, [lines, loaded]);

  const add: CartCtx["add"] = (l) => {
    const key = l.option ? `${l.id}::${l.option}` : l.id;
    setLines((prev) => {
      const found = prev.find((p) => p.key === key);
      if (found) return prev.map((p) => (p.key === key ? { ...p, qty: p.qty + 1 } : p));
      return [...prev, { ...l, key, qty: 1 }];
    });
  };
  const setQty = (key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, qty } : p))));
  };

  const currentLines = lines.map(line => {
    const entry = [...menu, ...addons].find(i => i.id === line.id);
    return entry ? { ...line, name: entry.name, price: entry.price } : line;
  });
  return (
    <Ctx.Provider
      value={{ lines: currentLines, add, setQty, clear: () => setLines([]), count: currentLines.reduce((s, l) => s + l.qty, 0), total: cartTotal(currentLines) }}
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

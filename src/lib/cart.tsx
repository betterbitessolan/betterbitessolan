import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useCatalog } from './catalog';
import { CustomerPhoneAuth, useCustomerSession } from '@/components/CustomerPhoneAuth';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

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
  const [authOpen, setAuthOpen] = useState(false);
  const pendingAction = useRef<(() => void) | null>(null);
  const { menu, addons } = useCatalog();
  const { customer, setCustomer } = useCustomerSession();
  const customerId = customer?.id ?? null;

  useEffect(() => {
    setLoaded(false);
    if (!customerId) {
      setLines([]);
      return;
    }
    let saved: CartLine[] = [];
    try {
      const raw = localStorage.getItem(`${STORAGE}:${customerId}`);
      if (raw) saved = JSON.parse(raw) as CartLine[];
    } catch {}
    setLines(saved);
    setLoaded(true);
    const action = pendingAction.current;
    pendingAction.current = null;
    action?.();
  }, [customerId]);

  useEffect(() => {
    if (customerId && loaded) localStorage.setItem(`${STORAGE}:${customerId}`, JSON.stringify(lines));
  }, [lines, loaded, customerId]);

  const runAuthenticated = (action: () => void) => {
    if (!customerId) {
      pendingAction.current = action;
      setAuthOpen(true);
      return;
    }
    action();
  };

  const commitAdd = (l: Omit<CartLine, "key" | "qty">) => {
    const key = l.option ? `${l.id}::${l.option}` : l.id;
    setLines((prev) => {
      const found = prev.find((p) => p.key === key);
      if (found) return prev.map((p) => (p.key === key ? { ...p, qty: p.qty + 1 } : p));
      return [...prev, { ...l, key, qty: 1 }];
    });
  };
  const add: CartCtx["add"] = (l) => runAuthenticated(() => commitAdd(l));
  const setQty = (key: string, qty: number) => runAuthenticated(() => {
    setLines((prev) => (qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, qty } : p))));
  });

  const currentLines = customerId ? lines.map(line => {
    const entry = [...menu, ...addons].find(i => i.id === line.id);
    return entry ? { ...line, name: entry.name, price: entry.price } : line;
  }) : [];
  return (
    <Ctx.Provider
      value={{ lines: currentLines, add, setQty, clear: () => runAuthenticated(() => setLines([])), count: currentLines.reduce((s, l) => s + l.qty, 0), total: cartTotal(currentLines) }}
    >
      {children}
      <Dialog open={authOpen} onOpenChange={open => { setAuthOpen(open); if (!open) pendingAction.current = null; }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-lg">
          <DialogHeader>
            <DialogTitle>Sign in to start your order</DialogTitle>
            <DialogDescription>Verify your mobile number with an SMS code. We’ll continue with the item you selected.</DialogDescription>
          </DialogHeader>
          <CustomerPhoneAuth onVerified={verified => { setCustomer(verified); setAuthOpen(false); }} />
        </DialogContent>
      </Dialog>
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

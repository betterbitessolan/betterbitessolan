import type { CartLine } from './cart';
export const REPEAT_ORDER_KEY = 'bb-last-order';
export type RepeatOrder = { lines: CartLine[]; name: string; phone: string; address: string; city: string; state: string; postalCode: string };
export function readRepeatOrder(): RepeatOrder | null {
  try { const data: unknown = JSON.parse(localStorage.getItem(REPEAT_ORDER_KEY) ?? 'null');
    if (!data || typeof data !== 'object') return null;
    const d = data as RepeatOrder;
    return Array.isArray(d.lines) && d.lines.every(l => typeof l.id === 'string' && typeof l.qty === 'number' && l.qty > 0 && l.qty <= 50 && typeof l.name === 'string') && ['name','phone','address','city','state','postalCode'].every(k => typeof (data as Record<string,unknown>)[k] === 'string') ? d : null;
  } catch { return null; }
}
export function saveRepeatOrder(data: RepeatOrder) { try { localStorage.setItem(REPEAT_ORDER_KEY, JSON.stringify(data)); } catch {} }
export function forgetRepeatOrder() { try { localStorage.removeItem(REPEAT_ORDER_KEY); } catch {} }

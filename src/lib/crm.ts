import { z } from 'zod';
const money = z.number().finite().min(0).max(10000000);
export const CrmRange = z.object({ from: z.string().date(), to: z.string().date(), page: z.number().int().min(0).max(100000).default(0) }).refine(d => d.from <= d.to, 'From date must precede To date.');
export const CrmSaleInput = z.object({ date: z.string().date(), channel: z.string().min(1).max(80), reference: z.string().trim().min(1).max(100), name: z.string().trim().max(120), phone: z.string().trim().refine(v => !v || /^(?:\+91|91)?[6-9]\d{9}$/.test(v), 'Use a valid Indian mobile number.'), items: z.array(z.object({ id: z.string().min(1), qty: z.number().int().min(1).max(1000) })).min(1).max(50), discount: money, delivery: money, payout: money.nullable(), note: z.string().max(1000) });
export const CrmExpenseInput = z.object({ date: z.string().date(), category: z.string().trim().min(1).max(80), amount: money.refine(n => n > 0, 'Amount must be positive.'), note: z.string().trim().max(1000) });
export const CrmMenuInput = z.object({ id: z.string().min(1), price: money, ingredient_cost: money, packing_cost: money, estimated: z.boolean() });
export const CrmChannelInput = z.object({ id: z.string().min(1), commission_percent: z.number().min(0).max(100), delivery_cost: money });
export const EXPENSE_CATEGORIES = ['Rent / kitchen space', 'LPG / gas', 'Electricity & water', 'Delivery boy', 'Marketing & ads', 'Staff', 'Platform & payment fees', 'Equipment', 'Licences (FSSAI etc.)', 'Wastage', 'Other'];
export type CrmItem = { id: string; name: string; price: number; ingredient_cost: number; packing_cost: number; estimated: boolean };
const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export function calculateCrmSale(items: (CrmItem & { qty: number })[], discount: number, delivery: number, channel: { commission_percent: number; delivery_cost: number }, actualPayout: number | null) {
  const subtotal = round(items.reduce((s, i) => s + i.price * i.qty, 0));
  if (discount > subtotal) throw new Error('Discount cannot exceed menu subtotal.');
  const revenue = round(subtotal - discount + delivery);
  if (actualPayout !== null && actualPayout > revenue) throw new Error('Payout cannot exceed sales value.');
  const commission = round(actualPayout === null ? (subtotal - discount) * channel.commission_percent / 100 : revenue - actualPayout);
  const payout = round(actualPayout ?? revenue - commission);
  const cost = round(items.reduce((s, i) => s + (i.ingredient_cost + i.packing_cost) * i.qty, 0));
  return { subtotal, discount, delivery_charged: delivery, commission, food_packing_cost: cost, delivery_cost: channel.delivery_cost, payout, profit: round(payout - cost - channel.delivery_cost), actual_payout: actualPayout !== null };
}
export type CrmReport = { sales: number; commission: number; payout: number; food_cost: number; delivery_cost: number; contribution: number; expenses: number; orders: number; channels: { channel: string; orders: number; sales: number; commission: number; payout: number; food_cost: number; delivery_cost: number; profit: number }[]; daily: { sale_date: string; sales: number; profit: number }[]; customers: { phone: string; name: string; orders: number; spent: number; last_order: string }[] };

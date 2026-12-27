import { z } from 'zod';
import { normalizeIndianPhone } from './customer-phone';
import { DeliverySchema, formatDeliveryAddress } from './delivery';
import { calculatePricing } from './pricing';
import { orderReference } from './whatsapp-order';

export type EntryMenu = { id: string; name: string; price: number; options: string[]; category: string };
export type EntryLine = { id: string; qty: number; option?: string | undefined; addons: string[] };
export const WhatsAppEntryInput = z.object({
  id: z.string().uuid(), name: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(20).refine(v => !!normalizeIndianPhone(v), 'Enter a valid Indian mobile number.').transform(v => normalizeIndianPhone(v)!),
  fulfillment: z.enum(['delivery', 'pickup']), address: z.string().trim().max(300).default(''),
  city: z.string().default('Solan'), state: z.string().default('Himachal Pradesh'), postalCode: z.string().default('173212'),
  note: z.string().trim().max(200).default(''), payment: z.enum(['link', 'cod']),
  items: z.array(z.object({ id: z.string().min(1), qty: z.number().int().min(1).max(50), option: z.string().optional(), addons: z.array(z.string()).max(15) })).min(1).max(40),
}).superRefine((v, ctx) => { if (v.fulfillment === 'delivery') { const r = DeliverySchema.safeParse(v); if (!r.success) for (const issue of r.error.issues) ctx.addIssue(issue); } });
export function entryAddress(v: z.infer<typeof WhatsAppEntryInput>) { return v.fulfillment === 'pickup' ? 'PICKUP' : formatDeliveryAddress(v); }
export function priceEntry(lines: EntryLine[], menu: EntryMenu[], serviceCharge: number) {
  const items = lines.map(line => {
    const dish = menu.find(m => m.id === line.id && m.category !== 'Add-ons');
    if (!dish) throw new Error('A dish is no longer available.');
    if (dish.options.length ? !line.option || !dish.options.includes(line.option) : !!line.option) throw new Error(`Choose a valid option for ${dish.name}.`);
    const addons = [...new Set(line.addons)].map(id => { const addon = menu.find(m => m.id === id && m.category === 'Add-ons'); if (!addon) throw new Error('An add-on is no longer available.'); return addon; });
    return { name: dish.name, ...(line.option ? { option: line.option } : {}), qty: line.qty, price: dish.price + addons.reduce((s, a) => s + a.price, 0), addons: addons.map(a => a.name) };
  });
  return { items, ...calculatePricing(items.reduce((s, i) => s + i.price * i.qty, 0), serviceCharge) };
}
const normalize = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function parseWhatsAppMessage(text: string, menu: EntryMenu[]) {
  const items: EntryLine[] = []; const unmatched: string[] = []; const customer = { name: '', phone: '', address: '', note: '' };
  let addressMode = false;
  const rawLines = text.split(/\r?\n/);
  const prepared: string[] = [];
  for (let index = 0; index < rawLines.length; index++) {
    const raw = rawLines[index] ?? ''; const quantity = rawLines[index + 1]?.trim().match(/^(?:qty|quantity)\s*:?\s*(\d+)$/i);
    if (quantity && menu.some(m => normalize(m.name) === normalize(raw))) { prepared.push(`${quantity[1]} x ${raw.trim()}`); index++; }
    else prepared.push(raw);
  }
  for (const raw of prepared) {
    const line = raw.trim(); if (!line) { addressMode = false; continue; }
    const field = line.match(/^(name|customer(?: name)?|phone|mobile|contact|address|cooking request|note)\s*:\s*(.*)$/i);
    if (field) { const key = field[1]!.toLowerCase(), value = field[2]!; addressMode = key === 'address'; if (addressMode) customer.address = value; else if (/phone|mobile|contact/.test(key)) { const phone = normalizeIndianPhone(value); if (phone) customer.phone = phone; else unmatched.push(line); } else if (/note|cooking/.test(key)) customer.note = value; else customer.name = value; continue; }
    if (/^(better bites order|order reference:|subtotal:|discount:|service charge:|gst|total:|items:?$|cart:?$)/i.test(line)) { addressMode = false; continue; }
    let clean = line.replace(/^[-•*]\s*/, '').replace(/\s*[-–]\s*₹[\d,.]+.*$/, '').replace(/\s*\[Add-on\]/i, '');
    let qty = 1; const prefix = clean.match(/^(\d+)\s*[x×]\s*(.+)$/i); const suffix = clean.match(/^(.+?)\s*[x×]\s*(\d+)$/i);
    if (prefix) { qty = Number(prefix[1]); clean = prefix[2]!; } else if (suffix) { qty = Number(suffix[2]); clean = suffix[1]!; }
    let option: string | undefined; const opt = clean.match(/\s*\(([^)]+)\)\s*$/); if (opt) { option = opt[1]; clean = clean.slice(0, opt.index).trim(); }
    const candidates = menu.filter(m => normalize(m.name) === normalize(clean));
    const dish = candidates.length === 1 ? candidates[0] : undefined;
    if (dish && qty >= 1 && qty <= 50 && (dish.options.length ? !!option && dish.options.some(o => normalize(o) === normalize(option!)) : !option)) {
      if (dish.category === 'Add-ons') { if (items.length === 1 && qty === items[0]!.qty) items[0]!.addons.push(dish.id); else unmatched.push(line); }
      else { const selected = option ? dish.options.find(o => normalize(o) === normalize(option!)) : undefined; items.push({ id: dish.id, qty, ...(selected ? { option: selected } : {}), addons: [] }); }
      addressMode = false;
    } else if (addressMode && !prefix && !suffix && /solan|himachal|173212|road|street|floor|near|house/i.test(line)) customer.address += `\n${line}`;
    else { unmatched.push(line); addressMode = false; }
  }
  return { items, unmatched, ...customer };
}
export type MessageOrder = { id: string; customer_name: string; address: string; items: { name: string; qty: number; price: number; option?: string; addons?: string[] }[]; discount: number; cgst: number | null; sgst: number | null; total: number; service_charge: number; payment_method: string; payment_status: string; payment_link_url: string | null };
export function entryMessage(o: MessageOrder) {
  return [`Hi ${o.customer_name}! Your Better Bites order ${orderReference(o.id)}:`, ...o.items.map(i => `${i.qty} x ${i.name}${i.option ? ` (${i.option})` : ''}${i.addons?.length ? ` + ${i.addons.join(', ')}` : ''} - ₹${i.qty * i.price}`), ...(o.discount ? [`Discount: -₹${o.discount}`] : []), ...(o.service_charge ? [`Service charge: ₹${o.service_charge}`] : []), `GST: ₹${(o.cgst ?? 0) + (o.sgst ?? 0)}`, `Total: ₹${o.total}`, '', ...(o.payment_status === 'paid' ? ['Payment received. Thank you!'] : o.payment_method === 'online' ? o.payment_link_url ? [`Pay securely here: ${o.payment_link_url}`, "We'll start preparing your order as soon as the payment arrives."] : ['Payment link is not ready yet. Please wait for staff to send it.'] : [`Please keep ₹${o.total} ready. Pay by cash or UPI ${o.address === 'PICKUP' ? 'at pickup' : 'on delivery'}.`])].join('\n');
}

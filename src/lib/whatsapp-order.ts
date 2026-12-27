import { WHATSAPP_NUMBER } from './menu';
import type { CartLine } from './cart';
export const orderReference = (id: string) => id.slice(0, 6).toUpperCase();
export function whatsappLink(message: string, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}
type Pricing = { subtotal: number; discount: number; cgst: number; sgst: number; total: number; service_charge?: number };
type Details = { name?: string; phone?: string; address?: string; note?: string; reference?: string };
export function buildWhatsAppOrder(lines: Pick<CartLine, 'name' | 'qty' | 'price' | 'option' | 'kind'>[], pricing: Pricing, details: Details = {}) {
  return ['Better Bites order', ...(details.reference ? [`Order reference: ${orderReference(details.reference)}`] : []),
    ...lines.map(l => `${l.qty} x ${l.name}${l.option ? ` (${l.option})` : ''}${l.kind === 'addon' ? ' [Add-on]' : ''} - ₹${l.qty * l.price}`),
    `Subtotal: ₹${pricing.subtotal}`, `Discount: ₹${pricing.discount}`, ...(pricing.service_charge ? [`Service charge: ₹${pricing.service_charge}`] : []),
    `GST (5%): ₹${pricing.cgst + pricing.sgst}`, `Total: ₹${pricing.total}`, '', `Name: ${details.name ?? ''}`, `Phone: ${details.phone ?? ''}`, `Address: ${details.address ?? ''}`, `Cooking request: ${details.note ?? ''}`].join('\n');
}
export function customerStatusMessage(reference: string, status: string) {
  const messages: Record<string, string> = { pending: 'has been received', confirmed: 'is confirmed', preparing: 'is being prepared', out_for_delivery: 'is out for delivery', delivered: 'has been delivered', cancelled: 'has been cancelled' };
  return `Better Bites: Your order ${orderReference(reference)} ${messages[status] ?? 'has an update'}.`;
}
export function riderMessage(order: { id: string; customer_name: string; phone: string; address: string; total: number; payment_method: string; payment_status: string; items: { name: string; qty: number; option?: string; addons?: string[] }[] }) {
  return [`Better Bites · ${orderReference(order.id)}`, `Name: ${order.customer_name}`, `Phone: ${order.phone}`, `Address: ${order.address}`, ...order.items.map(i => `${i.qty} x ${i.name}${i.option ? ` (${i.option})` : ''}${i.addons?.length ? ` + ${i.addons.join(', ')}` : ''}`), `Amount to collect: ₹${order.payment_method === 'online' && order.payment_status === 'paid' ? 0 : order.total}`, `Maps: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`].join('\n');
}

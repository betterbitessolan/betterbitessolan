import { razorpay } from './razorpay.server';
import { toPaise } from './payment-proof';
import { orderReference } from './whatsapp-order';
export type LinkRecord = { id: string; short_url: string; status: string; amount: number; amount_paid: number; currency: string; payments?: readonly { payment_id: string; amount: number }[] };
export type LinkRequest = <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>;
export function paidLinkPayment(link: LinkRecord, total: number) {
  if (link.status !== 'paid' || link.amount_paid !== toPaise(total) || link.amount !== toPaise(total) || link.currency !== 'INR') return null;
  return link.payments?.find(p => !!p.payment_id)?.payment_id ?? null;
}
export async function createPaymentLink(o: { id: string; total: number; customer_name: string; phone: string }, request: LinkRequest = razorpay, now = Date.now()) {
  // Recover an earlier successful provider call if the response or local save was lost.
  const prior = await request<{ payment_links?: LinkRecord[] }>(`payment_links?reference_id=${encodeURIComponent(o.id)}&count=1`);
  const found = prior.payment_links?.[0]; if (found) return found;
  return request<LinkRecord>('payment_links', { method: 'POST', body: { amount: toPaise(o.total), currency: 'INR', accept_partial: false, reference_id: o.id, description: `Better Bites order ${orderReference(o.id)}`, customer: { name: o.customer_name, contact: o.phone }, notify: { sms: false, email: false }, reminder_enable: false, expire_by: Math.floor(now / 1000) + 86400, notes: { orderId: o.id } } });
}
export async function cancelPaymentLink(id: string, total: number, request: LinkRequest = razorpay) {
  const current = await request<LinkRecord>(`payment_links/${id}`);
  const paymentId = paidLinkPayment(current, total);
  if (paymentId) return { paid: true as const, paymentId };
  if (current.status === 'paid' || current.amount_paid > 0) throw new Error('Payment was received but needs review. Do not change or delete this order.');
  if (current.status === 'cancelled' || current.status === 'expired') return { paid: false as const };
  try { const cancelled = await request<LinkRecord>(`payment_links/${id}/cancel`, { method: 'POST' }); if (cancelled.status !== 'cancelled') throw new Error('Payment link was not cancelled.'); }
  catch (error) { const latest = await request<LinkRecord>(`payment_links/${id}`); const paid = paidLinkPayment(latest, total); if (paid) return { paid: true as const, paymentId: paid }; if (!['cancelled', 'expired'].includes(latest.status)) throw error; }
  return { paid: false as const };
}

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { createPaymentLink, cancelPaymentLink, paidLinkPayment, type LinkRecord } from './payment-links.server';
import { razorpay } from './razorpay.server';
export type WhatsAppOrder = Database['public']['Tables']['orders']['Row'];
type DB = SupabaseClient<Database>;
export async function readEntryOrder(db: DB, id: string) {
  const { data, error } = await db.from('orders').select('*').eq('id', id).eq('source', 'whatsapp').single();
  if (error || !data) throw new Error('WhatsApp order not found.'); return data;
}
function marker(o: WhatsAppOrder) { try { return JSON.parse(o.ai_summary ?? '{}') as { busy?: number; checked?: number }; } catch { return {}; } }
async function lock(db: DB, o: WhatsAppOrder, checking = false) {
  const now = Date.now(), state = marker(o);
  if ((state.busy && now - state.busy < 60000) || (checking && state.checked && now - state.checked < 15000)) return null;
  const value = JSON.stringify({ busy: now, checked: checking ? now : state.checked ?? 0 });
  let query = db.from('orders').update({ ai_summary: value }).eq('id', o.id);
  query = o.ai_summary === null ? query.is('ai_summary', null) : query.eq('ai_summary', o.ai_summary);
  const { data, error } = await query.select('id'); if (error) throw new Error('Could not reserve this payment action.');
  return data?.length ? value : null;
}
async function unlock(db: DB, o: WhatsAppOrder, value: string) {
  const { checked } = JSON.parse(value) as { checked: number };
  const { error } = await db.from('orders').update({ ai_summary: JSON.stringify({ checked }) }).eq('id', o.id).eq('ai_summary', value);
  if (error) throw new Error('Could not finish the payment action.');
}
async function savePaid(db: DB, o: WhatsAppOrder, paymentId: string) {
  const { error } = await db.from('orders').update({ payment_status: 'paid', razorpay_payment_id: paymentId, needs_attention: o.order_status !== 'cancelled', ...(o.order_status === 'cancelled' ? { refund_needed: true } : {}) }).eq('id', o.id).neq('payment_status', 'paid');
  if (error) throw new Error('Could not save verified payment.');
}
export async function ensureEntryLink(db: DB, id: string) {
  const o = await readEntryOrder(db, id);
  if (o.payment_link_id || o.payment_status === 'paid' || o.payment_method !== 'online' || o.order_status === 'cancelled') return { order: o, notice: '' };
  const reservation = await lock(db, o); if (!reservation) return { order: o, notice: 'Another payment action is in progress. Please refresh before trying again.' };
  let notice = '';
  try {
    const link = await createPaymentLink(o);
    if (!link.id || !/^https:\/\//.test(link.short_url)) throw new Error('Invalid payment link response.');
    const { error } = await db.from('orders').update({ payment_link_id: link.id, payment_link_url: link.short_url }).eq('id', id);
    if (error) throw new Error('Could not save payment link.');
  } catch (error) { console.error('WhatsApp payment link failed', error instanceof Error ? error.message : 'Unknown error'); notice = 'Order saved. Payment link could not be created. Try link again or change to pay on delivery.'; }
  finally { await unlock(db, o, reservation); }
  return { order: await readEntryOrder(db, id), notice };
}
export async function checkEntryPayment(db: DB, id: string) {
  const o = await readEntryOrder(db, id);
  if (o.payment_status === 'paid' || !o.payment_link_id || o.payment_method !== 'online') return { order: o, notice: o.payment_status === 'paid' ? 'Payment received.' : 'No pending payment link.' };
  const reservation = await lock(db, o, true); if (!reservation) return { order: o, notice: 'Payment was checked recently. Wait 15 seconds before checking again.' };
  let notice = '';
  try { const link = await razorpay<LinkRecord>(`payment_links/${o.payment_link_id}`); const paid = paidLinkPayment(link, o.total); if (paid) { await savePaid(db, o, paid); notice = 'Payment received.'; } else notice = `Payment ${link.status === 'paid' ? 'needs review: amount, currency or payment ID does not match' : link.status.replace(/_/g, ' ')}.`; }
  catch (error) { console.error('WhatsApp payment check failed', error instanceof Error ? error.message : 'Unknown error'); notice = 'Payment could not be checked. Please try again.'; }
  finally { await unlock(db, o, reservation); }
  return { order: await readEntryOrder(db, id), notice };
}
export async function closeEntryLink(db: DB, id: string, action: 'cod' | 'cancel' | 'delete') {
  const o = await readEntryOrder(db, id);
  const reservation = await lock(db, o); if (!reservation) throw new Error('Another payment action is in progress. Refresh before trying again.');
  let paid = o.payment_status === 'paid';
  try {
    let linkId = o.payment_link_id;
    if (!paid && !linkId && o.payment_method === 'online') {
      const prior = await razorpay<{ payment_links?: LinkRecord[] }>(`payment_links?reference_id=${encodeURIComponent(o.id)}&count=1`);
      linkId = prior.payment_links?.[0]?.id ?? null;
    }
    if (!paid && linkId && o.payment_method === 'online') { const result = await cancelPaymentLink(linkId, o.total); if (result.paid) { await savePaid(db, o, result.paymentId); paid = true; } }
    if (paid && action !== 'cancel') return { paid: true, notice: 'Payment already received. Kept paid; the order was not changed or deleted.' };
    if (action === 'delete') { const { error } = await db.from('orders').delete().eq('id', id); if (error) throw new Error('Could not delete order.'); }
    if (action !== 'delete') { const { error } = await db.from('orders').update(action === 'cod' ? { payment_method: 'cod', payment_status: 'unpaid', needs_attention: o.order_status !== 'cancelled' } : { order_status: 'cancelled', needs_attention: false, ...(paid ? { refund_needed: true } : {}) }).eq('id', id); if (error) throw new Error('Could not update this order.'); }
    return { paid, notice: paid ? 'Order cancelled; payment kept paid and refund flagged.' : '' };
  } finally { await unlock(db, o, reservation); }
}
export async function refreshEntryLinks(db: DB) {
  const { data, error } = await db.from('orders').select('id').eq('source', 'whatsapp').eq('payment_method', 'online').eq('payment_status', 'pending').not('payment_link_id', 'is', null).gte('created_at', new Date(Date.now() - 48 * 3600000).toISOString()).order('created_at').limit(200);
  if (error) throw new Error('Could not read pending payment links.');
  let checked = 0;
  for (const o of data ?? []) { if (checked >= 10) break; const order = await readEntryOrder(db, o.id); const state = marker(order); if ((state.checked && Date.now() - state.checked < 15000) || (state.busy && Date.now() - state.busy < 60000)) continue; checked++; await checkEntryPayment(db, o.id); }
}

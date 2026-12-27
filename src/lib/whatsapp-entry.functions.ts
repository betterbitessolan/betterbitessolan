import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { WhatsAppEntryInput, priceEntry, entryAddress } from './whatsapp-entry';
const actionInput = z.object({ id: z.string().uuid(), action: z.enum(['retry', 'check', 'cod']) });
export const getEntryCatalog = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { requirePanelAdmin } = await import('./panel-access.server'); await requirePanelAdmin(context.supabase, context.userId);
  const { readPublicCatalog } = await import('./catalog.server'); return readPublicCatalog();
});
export const saveWhatsAppEntry = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => WhatsAppEntryInput.parse(d)).handler(async ({ data, context }) => {
  const { requirePanelAdmin } = await import('./panel-access.server'); await requirePanelAdmin(context.supabase, context.userId);
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
  const { readPublicCatalog } = await import('./catalog.server'); const catalog = await readPublicCatalog();
  const { items, ...pricing } = priceEntry(data.items, catalog.items, catalog.serviceCharge);
  const { error } = await db.from('orders').insert({ id: data.id, customer_name: data.name, phone: data.phone, address: entryAddress(data), note: data.note, items, ...pricing, source: 'whatsapp', payment_method: data.payment === 'link' ? 'online' : 'cod', payment_status: data.payment === 'link' ? 'pending' : 'unpaid', ai_status: 'done', ai_issues: [], needs_attention: data.payment === 'cod', delivery_area: data.fulfillment === 'pickup' ? 'Pickup' : 'Solan' });
  if (error && error.code !== '23505') throw new Error('Could not save the order. Please try again.');
  const { ensureEntryLink, readEntryOrder } = await import('./whatsapp-orders.server');
  const saved = await readEntryOrder(db, data.id);
  // A duplicate submission never changes the first saved order or its total.
  return saved.payment_method === 'online' ? ensureEntryLink(db, data.id) : { order: saved, notice: '' };
});
export const entryPaymentAction = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => actionInput.parse(d)).handler(async ({ context, data }) => {
  const { requirePanelAdmin } = await import('./panel-access.server'); await requirePanelAdmin(context.supabase, context.userId);
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
  const { ensureEntryLink, checkEntryPayment, closeEntryLink, readEntryOrder } = await import('./whatsapp-orders.server');
  if (data.action === 'retry') return ensureEntryLink(db, data.id);
  if (data.action === 'check') return checkEntryPayment(db, data.id);
  const result = await closeEntryLink(db, data.id, 'cod'); return { order: await readEntryOrder(db, data.id), notice: result.notice };
});

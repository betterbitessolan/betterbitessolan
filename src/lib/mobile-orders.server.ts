import { timingSafeEqual } from 'node:crypto';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { formatMobileOrderAddress, mobileOrderItems, type AppOrderStatus, type MobileOrderEvent } from './mobile-orders';

export function isValidMobileAuthorization(header: string | null, secret: string) {
  const supplied = Buffer.from(header ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function processMobileOrderEvent(event: MobileOrderEvent) {
  if (event.event === 'order.cancelled') {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ order_status: 'cancelled', refund_needed: event.refund_needed, app_sync_error: null })
      .eq('app_order_id', event.app_order_id)
      .eq('source', 'mobile_app')
      .select('id');
    if (error) throw new Error('Could not cancel the mobile app order.');
    return { kind: 'cancelled' as const, found: Boolean(data?.length) };
  }

  const existing = await supabaseAdmin.from('orders').select('id').eq('app_order_id', event.app_order_id).maybeSingle();
  if (existing.error) throw new Error('Could not check the mobile app order.');
  if (existing.data) return { kind: 'created' as const, id: existing.data.id };

  const inserted = await supabaseAdmin.from('orders').insert({
    source: 'mobile_app',
    app_order_id: event.app_order_id,
    app_order_number: event.order_number,
    created_at: event.created_at,
    customer_name: event.customer.name,
    phone: event.customer.phone,
    address: formatMobileOrderAddress(event),
    delivery_area: 'Solan',
    note: `Mobile app order ${event.order_number}`,
    items: mobileOrderItems(event),
    subtotal: event.subtotal,
    discount: event.discount,
    service_charge: 0,
    total: event.total,
    payment_method: event.payment.method,
    payment_status: event.payment.status,
    razorpay_payment_id: event.payment.razorpay_payment_id,
    order_status: 'pending',
    ai_status: 'done',
    ai_issues: [],
    needs_attention: false,
  }).select('id').single();

  if (inserted.data) return { kind: 'created' as const, id: inserted.data.id };
  if (inserted.error?.code === '23505') {
    const duplicate = await supabaseAdmin.from('orders').select('id').eq('app_order_id', event.app_order_id).single();
    if (duplicate.data) return { kind: 'created' as const, id: duplicate.data.id };
  }
  throw new Error('Could not save the mobile app order.');
}

export async function pushMobileOrderStatus(appOrderId: string, status: AppOrderStatus) {
  const secret = process.env['MOBILE_APP_SYNC_SECRET'];
  const url = process.env['MOBILE_APP_STATUS_URL'];
  if (!secret || !url) throw new Error('Mobile app status sync is not configured.');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ app_order_id: appOrderId, status }),
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Mobile app status sync returned ${response.status}.`);
}

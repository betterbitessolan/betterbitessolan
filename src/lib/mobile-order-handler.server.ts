import { ORDER_STATUS_LABELS, type OrderStatus } from './mobile-orders';
import { MobileOrderEventSchema } from './mobile-orders';

export async function handleMobileOrderRequest(request: Request) {
  const secret = process.env['MOBILE_APP_SYNC_SECRET'];
  const { isValidMobileAuthorization, processMobileOrderEvent } = await import('./mobile-orders.server');
  if (!secret || !isValidMobileAuthorization(request.headers.get('authorization'), secret)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
  const parsed = MobileOrderEventSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'Invalid mobile order event.' }, { status: 400 });
  try {
    const result = await processMobileOrderEvent(parsed.data);
    if (result.kind === 'created') return Response.json({ website_order_id: result.id });
    if (!result.found) return Response.json({ error: 'Order not found.' }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Mobile order sync failed', error instanceof Error ? error.message : 'Unknown error');
    return Response.json({ error: 'Could not process the mobile order event.' }, { status: 500 });
  }
}
export async function handleMobileOrderStatus(request: Request) {
  const secret = process.env['MOBILE_APP_SYNC_SECRET'];
  const { isValidMobileAuthorization } = await import('./mobile-orders.server');
  const headers = { 'Cache-Control': 'no-store' };
  if (!secret || !isValidMobileAuthorization(request.headers.get('authorization'), secret)) return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
  const id = new URL(request.url).searchParams.get('app_order_id');
  if (!id || id.length > 100) return Response.json({ error: 'Order not found.' }, { status: 404, headers });
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.from('orders').select('app_order_id, app_order_number, order_status').eq('app_order_id', id).eq('source', 'mobile_app').maybeSingle();
  if (error) return Response.json({ error: 'Status unavailable.' }, { status: 503, headers });
  if (!data) return Response.json({ error: 'Order not found.' }, { status: 404, headers });
  return Response.json({ app_order_id: data.app_order_id, order_number: data.app_order_number, status: data.order_status, status_label: ORDER_STATUS_LABELS[data.order_status as OrderStatus] ?? data.order_status }, { headers });
}

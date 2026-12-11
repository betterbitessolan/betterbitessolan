import { afterEach, describe, expect, it, vi } from 'vitest';
import { APP_ORDER_STATUSES, formatMobileOrderAddress, MobileOrderEventSchema, mobileOrderItems, ORDER_STATUS_LABELS } from '../lib/mobile-orders';
import { isValidMobileAuthorization, pushMobileOrderStatus } from '../lib/mobile-orders.server';

const createdOrder = {
  event: 'order.created',
  source: 'mobile_app',
  app_order_id: 'app-order-123',
  order_number: 'BB1001',
  created_at: '2026-12-11T14:00:00.000Z',
  customer: { name: 'Test Customer', phone: '+917018614926' },
  address: { line1: '12 Mall Road', landmark: 'Near the park', pin: '173212', city: 'Solan' },
  items: [{
    name: 'Muesli Bowl', slug: 'muesli-bowl', qty: 2, base: 'Greek Yogurt', addons: ['Honey'], unit_price: 190, line_total: 380,
  }],
  subtotal: 380,
  discount: 57,
  total: 323,
  payment: { method: 'cod', status: 'cash_on_delivery', razorpay_payment_id: null },
} as const;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('mobile app order input', () => {
  it('accepts the documented Solan order and preserves item base and add-ons', () => {
    const result = MobileOrderEventSchema.parse(createdOrder);
    if (result.event !== 'order.created') throw new Error('Expected a created order');
    expect(formatMobileOrderAddress(result)).toBe('12 Mall Road, Near the park, Solan, Himachal Pradesh, 173212');
    expect(mobileOrderItems(result)[0]).toMatchObject({ option: 'Greek Yogurt', addons: ['Honey'], qty: 2, price: 190 });
  });

  it('rejects delivery outside Solan PIN 173212', () => {
    expect(MobileOrderEventSchema.safeParse({ ...createdOrder, address: { ...createdOrder.address, pin: '171001', city: 'Shimla' } }).success).toBe(false);
  });

  it('rejects discounts larger than the subtotal', () => {
    expect(MobileOrderEventSchema.safeParse({ ...createdOrder, discount: 381 }).success).toBe(false);
  });

  it('accepts cancellation with an explicit refund decision', () => {
    expect(MobileOrderEventSchema.parse({ event: 'order.cancelled', app_order_id: 'app-order-123', refund_needed: true })).toMatchObject({ refund_needed: true });
  });
});

describe('mobile app sync security and status updates', () => {
  it('offers no Ready status between Preparing and Out for delivery', () => {
    expect(APP_ORDER_STATUSES).toEqual(['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']);
    expect('ready' in ORDER_STATUS_LABELS).toBe(false);
  });

  it('accepts only the exact bearer credential', () => {
    expect(isValidMobileAuthorization('Bearer test-sync-credential', 'test-sync-credential')).toBe(true);
    expect(isValidMobileAuthorization('Bearer wrong', 'test-sync-credential')).toBe(false);
    expect(isValidMobileAuthorization(null, 'test-sync-credential')).toBe(false);
  });

  it('posts the stored app id and mapped status server-side', async () => {
    vi.stubEnv('MOBILE_APP_SYNC_SECRET', 'test-sync-credential');
    vi.stubEnv('MOBILE_APP_STATUS_URL', 'https://app.example.com/api/website/order-status');
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await pushMobileOrderStatus('app-order-123', 'out_for_delivery');
    expect(fetchMock).toHaveBeenCalledWith('https://app.example.com/api/website/order-status', expect.objectContaining({
      method: 'POST',
      headers: { Authorization: 'Bearer test-sync-credential', 'Content-Type': 'application/json' },
      body: JSON.stringify({ app_order_id: 'app-order-123', status: 'out_for_delivery' }),
      redirect: 'manual',
    }));
  });

  it('reports a failed app update so the admin can retry', async () => {
    vi.stubEnv('MOBILE_APP_SYNC_SECRET', 'test-sync-credential');
    vi.stubEnv('MOBILE_APP_STATUS_URL', 'https://app.example.com/api/website/order-status');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    await expect(pushMobileOrderStatus('app-order-123', 'preparing')).rejects.toThrow('503');
  });
});

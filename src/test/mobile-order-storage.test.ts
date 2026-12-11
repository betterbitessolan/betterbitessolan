import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MobileOrderEventSchema } from '../lib/mobile-orders';
import { processMobileOrderEvent } from '../lib/mobile-orders.server';

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from } }));

const created = MobileOrderEventSchema.parse({
  event: 'order.created',
  source: 'mobile_app',
  app_order_id: 'app-order-123',
  order_number: 'BB1001',
  created_at: '2026-12-11T14:00:00.000Z',
  customer: { name: 'Test Customer', phone: '+917018614926' },
  address: { line1: '12 Mall Road', landmark: null, pin: '173212', city: 'Solan' },
  items: [{ name: 'Muesli Bowl', slug: 'muesli-bowl', qty: 2, base: 'Greek Yogurt', addons: ['Honey'], unit_price: 190, line_total: 380 }],
  subtotal: 380,
  discount: 57,
  total: 323,
  payment: { method: 'online', status: 'paid', razorpay_payment_id: 'pay_test_123' },
});

beforeEach(() => from.mockReset());

describe('mobile app order storage', () => {
  it('returns the existing website order when the same app event arrives twice', async () => {
    const query = {
      select: vi.fn(),
      eq: vi.fn(),
      maybeSingle: vi.fn().mockResolvedValue({ data: { id: 'existing-website-order' }, error: null }),
    };
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    from.mockReturnValue(query);

    await expect(processMobileOrderEvent(created)).resolves.toEqual({ kind: 'created', id: 'existing-website-order' });
    expect(from).toHaveBeenCalledTimes(1);
  });

  it('maps app totals, payment, address, base and add-ons into the saved order', async () => {
    const existing = {
      select: vi.fn(),
      eq: vi.fn(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    existing.select.mockReturnValue(existing);
    existing.eq.mockReturnValue(existing);
    const single = vi.fn().mockResolvedValue({ data: { id: 'new-website-order' }, error: null });
    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn().mockReturnValue({ select });
    from.mockReturnValueOnce(existing).mockReturnValueOnce({ insert });

    await expect(processMobileOrderEvent(created)).resolves.toEqual({ kind: 'created', id: 'new-website-order' });
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({
      source: 'mobile_app',
      app_order_id: 'app-order-123',
      app_order_number: 'BB1001',
      address: '12 Mall Road, Solan, Himachal Pradesh, 173212',
      subtotal: 380,
      discount: 57,
      total: 323,
      payment_method: 'online',
      payment_status: 'paid',
      razorpay_payment_id: 'pay_test_123',
      order_status: 'pending',
    }));
    expect(insert.mock.calls[0]?.[0].items[0]).toMatchObject({ option: 'Greek Yogurt', addons: ['Honey'], qty: 2, price: 190 });
  });

  it('marks only the matching app order cancelled and stores the refund flag', async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'website-order' }], error: null });
    const sourceEq = vi.fn().mockReturnValue({ select });
    const idEq = vi.fn().mockReturnValue({ eq: sourceEq });
    const update = vi.fn().mockReturnValue({ eq: idEq });
    from.mockReturnValue({ update });
    const cancelled = MobileOrderEventSchema.parse({ event: 'order.cancelled', app_order_id: 'app-order-123', refund_needed: true });

    await expect(processMobileOrderEvent(cancelled)).resolves.toEqual({ kind: 'cancelled', found: true });
    expect(update).toHaveBeenCalledWith({ order_status: 'cancelled', refund_needed: true, app_sync_error: null });
    expect(idEq).toHaveBeenCalledWith('app_order_id', 'app-order-123');
    expect(sourceEq).toHaveBeenCalledWith('source', 'mobile_app');
  });
});

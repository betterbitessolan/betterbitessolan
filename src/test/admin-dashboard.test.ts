import { describe, expect, it } from 'vitest';
import { dashboardCutoff, summarizeOrders, type DashboardOrder } from '@/lib/admin-dashboard';

const orders: DashboardOrder[] = [
  { id: 'a', created_at: '2026-12-11T08:00:00Z', total: 252, discount: 10, cgst: 6, sgst: 6, payment_method: 'online', payment_status: 'paid', order_status: 'confirmed', refund_needed: false },
  { id: 'b', created_at: '2026-12-11T08:05:00Z', total: 200, discount: 0, cgst: 5, sgst: 5, payment_method: 'cod', payment_status: 'unpaid', order_status: 'out_for_delivery', refund_needed: false },
  { id: 'c', created_at: '2026-12-11T08:10:00Z', total: 500, discount: 0, cgst: 12, sgst: 13, payment_method: 'online', payment_status: 'paid', order_status: 'cancelled', refund_needed: true },
  { id: 'd', created_at: '2026-12-11T08:15:00Z', total: 300, discount: 0, cgst: 7, sgst: 8, payment_method: 'online', payment_status: 'pending', order_status: 'pending', refund_needed: false },
  { id: 'e', created_at: '2026-12-11T08:20:00Z', total: 150, discount: 0, cgst: 4, sgst: 3, payment_method: 'cod', payment_status: 'unpaid', order_status: 'cancelled', refund_needed: false },
];

describe('admin business dashboard', () => {
  it('calculates paid revenue and paid-order average from real totals', () => {
    const summary = summarizeOrders(orders);
    expect(summary.revenueReceived).toBe(752);
    expect(summary.paidCount).toBe(2);
    expect(summary.averagePaidOrder).toBe(376);
  });

  it('keeps pending online payments and uncollected delivery payments separate', () => {
    const summary = summarizeOrders(orders);
    expect(summary.pendingPaymentCount).toBe(1);
    expect(summary.pendingPaymentValue).toBe(300);
    expect(summary.cashToCollect).toBe(200);
  });

  it('counts cancellations and only the paid cancellation requiring a refund', () => {
    const summary = summarizeOrders(orders);
    expect(summary.cancellationCount).toBe(2);
    expect(summary.cancellationValue).toBe(650);
    expect(summary.refundCount).toBe(1);
    expect(summary.refundValue).toBe(500);
  });

  it('counts Out for delivery in kitchen progress and sums discounts and GST on paid orders', () => {
    const summary = summarizeOrders(orders);
    expect(summary.statusCounts.out_for_delivery).toBe(1);
    expect(summary.activeCount).toBe(3);
    expect(summary.discountTotal).toBe(10);
    expect(summary.gstReceived).toBe(37);
  });

  it('starts Today at midnight in Solan rather than UTC', () => {
    expect(dashboardCutoff('today', new Date('2026-12-11T10:00:00Z'))).toBe('2026-12-10T18:30:00.000Z');
    expect(dashboardCutoff('7days', new Date('2026-12-11T10:00:00Z'))).toBe('2026-12-04T18:30:00.000Z');
    expect(dashboardCutoff('30days', new Date('2026-12-11T10:00:00Z'))).toBe('2026-11-11T18:30:00.000Z');
  });
});

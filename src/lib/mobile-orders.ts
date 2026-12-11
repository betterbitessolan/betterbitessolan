import { z } from 'zod';

export const APP_ORDER_STATUSES = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'] as const;
export type AppOrderStatus = (typeof APP_ORDER_STATUSES)[number];
export type OrderStatus = 'pending' | AppOrderStatus;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'New',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const appOrderId = z.string().trim().min(1).max(100);
const money = z.number().int().min(0).max(10000000);

export const MobileOrderCreatedSchema = z.object({
  event: z.literal('order.created'),
  source: z.literal('mobile_app'),
  app_order_id: appOrderId,
  order_number: z.string().trim().length(6),
  created_at: z.string().datetime({ offset: true }),
  customer: z.object({
    name: z.string().trim().min(1).max(80),
    phone: z.string().trim().min(8).max(16),
  }),
  address: z.object({
    line1: z.string().trim().min(1).max(300),
    landmark: z.string().trim().max(200).nullable(),
    pin: z.literal('173212'),
    city: z.literal('Solan'),
  }),
  items: z.array(z.object({
    name: z.string().trim().min(1).max(120),
    slug: z.string().trim().min(1).max(120),
    qty: z.number().int().min(1).max(50),
    base: z.string().trim().max(60).nullable(),
    addons: z.array(z.string().trim().min(1).max(60)).max(20),
    unit_price: money,
    line_total: money,
  })).min(1).max(40),
  subtotal: money,
  discount: money,
  total: money,
  payment: z.object({
    method: z.enum(['cod', 'online']),
    status: z.enum(['cash_on_delivery', 'paid']),
    razorpay_payment_id: z.string().trim().max(100).nullable(),
  }),
});

export const MobileOrderCancelledSchema = z.object({
  event: z.literal('order.cancelled'),
  app_order_id: appOrderId,
  refund_needed: z.boolean(),
});

export const MobileOrderEventSchema = z.discriminatedUnion('event', [MobileOrderCreatedSchema, MobileOrderCancelledSchema]).superRefine((event, ctx) => {
  if (event.event !== 'order.created') return;
  if (event.discount > event.subtotal) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['discount'], message: 'Discount cannot exceed subtotal.' });
  }
  if (event.payment.method === 'cod' && event.payment.status !== 'cash_on_delivery') {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['payment', 'status'], message: 'Cash orders must use cash_on_delivery status.' });
  }
  if (event.payment.method === 'online' && event.payment.status !== 'paid') {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['payment', 'status'], message: 'Online orders must be paid before syncing.' });
  }
});
export type MobileOrderEvent = z.infer<typeof MobileOrderEventSchema>;
export type MobileOrderCreated = z.infer<typeof MobileOrderCreatedSchema>;

export function formatMobileOrderAddress(order: MobileOrderCreated) {
  return [order.address.line1, order.address.landmark, 'Solan, Himachal Pradesh', order.address.pin]
    .filter((part): part is string => Boolean(part))
    .join(', ');
}

export function mobileOrderItems(order: MobileOrderCreated) {
  return order.items.map((item) => ({
    name: item.name,
    slug: item.slug,
    qty: item.qty,
    ...(item.base ? { option: item.base } : {}),
    addons: item.addons,
    price: item.unit_price,
    line_total: item.line_total,
  }));
}

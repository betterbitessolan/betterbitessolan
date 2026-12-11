export const DASHBOARD_RANGES = ['today', '7days', '30days'] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export interface DashboardOrder {
  id: string;
  created_at: string;
  total: number;
  discount: number;
  cgst: number | null;
  sgst: number | null;
  payment_method: string;
  payment_status: string;
  order_status: string;
  refund_needed: boolean;
}

function startOfIndiaDay(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value;
  return new Date(`${value('year')}-${value('month')}-${value('day')}T00:00:00+05:30`).toISOString();
}

export function dashboardCutoff(range: DashboardRange, now = new Date()) {
  const days = range === '7days' ? 6 : range === '30days' ? 29 : 0;
  return startOfIndiaDay(new Date(now.getTime() - days * 24 * 60 * 60 * 1000));
}

export function summarizeOrders(orders: DashboardOrder[]) {
  const paid = orders.filter(order => order.payment_status === 'paid');
  const pendingPayments = orders.filter(order => order.payment_method === 'online' && order.payment_status !== 'paid' && order.order_status !== 'cancelled');
  const cashToCollectOrders = orders.filter(order => order.payment_method === 'cod' && order.payment_status !== 'paid' && order.order_status !== 'cancelled');
  const cancellations = orders.filter(order => order.order_status === 'cancelled');
  const refunds = orders.filter(order => order.refund_needed);
  const sum = (rows: DashboardOrder[]) => rows.reduce((total, order) => total + order.total, 0);

  return {
    orderCount: orders.length,
    activeCount: orders.filter(order => ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(order.order_status)).length,
    paidCount: paid.length,
    revenueReceived: sum(paid),
    averagePaidOrder: paid.length ? Math.round(sum(paid) / paid.length) : 0,
    pendingPaymentCount: pendingPayments.length,
    pendingPaymentValue: sum(pendingPayments),
    cashToCollect: sum(cashToCollectOrders),
    cancellationCount: cancellations.length,
    cancellationValue: sum(cancellations),
    refundCount: refunds.length,
    refundValue: sum(refunds),
    discountTotal: orders.reduce((total, order) => total + order.discount, 0),
    gstReceived: paid.reduce((total, order) => total + (order.cgst ?? 0) + (order.sgst ?? 0), 0),
    statusCounts: {
      pending: orders.filter(order => order.order_status === 'pending').length,
      confirmed: orders.filter(order => order.order_status === 'confirmed').length,
      preparing: orders.filter(order => order.order_status === 'preparing').length,
      ready: orders.filter(order => order.order_status === 'ready').length,
      out_for_delivery: orders.filter(order => order.order_status === 'out_for_delivery').length,
      delivered: orders.filter(order => order.order_status === 'delivered').length,
      cancelled: cancellations.length,
    },
  };
}

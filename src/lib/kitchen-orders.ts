export function isUnfinishedOnlineOrder(order: { payment_method: string; payment_status: string }) {
  return order.payment_method === 'online' && order.payment_status !== 'paid';
}
export function isKitchenOrder(order: { payment_method: string; payment_status: string; order_status: string }) {
  return !isUnfinishedOnlineOrder(order) && order.order_status !== 'cancelled';
}

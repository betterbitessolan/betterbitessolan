import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { readPaidPayment } from './razorpay.server';

/** The original checkout's two private identifiers authorize retiring it, never reading customer data. */
export async function retireUnpaidOrder(db: SupabaseClient<Database>, attempt: { orderId: string; razorpayOrderId: string }) {
  const { data: order, error } = await db.from('orders').select('total, payment_status, payment_method, order_status')
    .eq('id', attempt.orderId).eq('razorpay_order_id', attempt.razorpayOrderId).single();
  if (error || !order || order.payment_method !== 'online') throw new Error('Could not check your earlier payment. Please retry payment.');
  if (order.payment_status === 'paid' || await readPaidPayment(attempt.razorpayOrderId, order.total)) {
    throw new Error('Your online payment may have completed. Try payment again to confirm it; do not place another order.');
  }
  const { data: changed, error: updateError } = await db.from('orders').update({ order_status: 'cancelled', needs_attention: false })
    .eq('id', attempt.orderId).eq('razorpay_order_id', attempt.razorpayOrderId).eq('payment_status', 'pending').select('id');
  if (updateError || !changed?.length) throw new Error('Your payment changed. Try payment again to confirm it.');
}

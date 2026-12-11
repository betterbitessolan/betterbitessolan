import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { requirePanelAdmin } from '@/lib/panel-access.server';
import { getLiveCatalog, getLivePlans, getLiveStoreSettings, normalizeLivePlanId } from '@/lib/catalog.functions';
import { createRazorpayOrder, listRazorpayPayments } from "@/lib/razorpay.server";
import { findPayment } from "@/lib/payment-proof";
import { calculateOrderPricing } from "@/lib/pricing";
import { gstSplit } from "@/lib/gst";
import { OrderInput, PlanInput } from '@/lib/order-input';
import { checkOrderWithAI } from "@/lib/order-ai.server";
import { pushMobileOrderStatus } from '@/lib/mobile-orders.server';
import { APP_ORDER_STATUSES } from '@/lib/mobile-orders';
import { normalizeIndianPhone } from '@/lib/customer-phone';
import { DASHBOARD_RANGES, dashboardCutoff, summarizeOrders, type DashboardOrder } from '@/lib/admin-dashboard';

async function verifiedCustomer(supabase: SupabaseClient<Database>, userId: string, suppliedPhone: string) {
  const { data, error } = await supabase.auth.getUser();
  const verifiedPhone = normalizeIndianPhone(data.user?.phone ?? '');
  const inputPhone = normalizeIndianPhone(suppliedPhone);
  if (error || data.user?.id !== userId || !verifiedPhone || !inputPhone || verifiedPhone !== inputPhone) {
    throw new Error('Verify the same mobile number with an SMS code before ordering.');
  }
  return { customerId: userId, phone: verifiedPhone };
}

async function syncOrderApp(id: string) {
  const { data: order, error } = await supabaseAdmin.from('orders').select('source, app_order_id, order_status').eq('id', id).single();
  if (error || !order) throw new Error('Order not found.');
  if (order.source !== 'mobile_app') return { synced: true };
  if (!order.app_order_id || order.order_status === 'pending') {
    await supabaseAdmin.from('orders').update({ app_sync_error: null, app_synced_at: null }).eq('id', id);
    return { synced: false };
  }
  try {
    await pushMobileOrderStatus(order.app_order_id, order.order_status as (typeof APP_ORDER_STATUSES)[number]);
    const saved = await supabaseAdmin.from('orders').update({ app_sync_error: null, app_synced_at: new Date().toISOString() }).eq('id', id);
    if (saved.error) throw new Error('Could not save sync confirmation.');
    return { synced: true };
  } catch (syncError) {
    await supabaseAdmin.from('orders').update({ app_sync_error: syncError instanceof Error ? syncError.message : 'App update failed.' }).eq('id', id);
    return { synced: false };
  }
}

export const listOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requirePanelAdmin(context.supabase, context.userId);
    const { data, error } = await supabaseAdmin.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error("Could not load orders.");
    return { orders: data ?? [] };
  });

export const listCustomerOrders = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from('orders')
      .select('id, created_at, items, total, payment_method, payment_status, order_status, refund_needed')
      .eq('customer_id', context.userId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw new Error('Could not load your orders.');
    return { orders: data ?? [] };
  });

export const getAdminDashboard = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ range: z.enum(DASHBOARD_RANGES) }).parse(input))
  .handler(async ({ context, data }) => {
    await requirePanelAdmin(context.supabase, context.userId);
    const { data: orders, error } = await supabaseAdmin
      .from('orders')
      .select('id, created_at, total, discount, cgst, sgst, payment_method, payment_status, order_status, refund_needed')
      .gte('created_at', dashboardCutoff(data.range))
      .order('created_at', { ascending: false })
      .limit(1000);
    if (error) throw new Error('Could not load the dashboard.');
    const rows = (orders ?? []) as DashboardOrder[];
    return { summary: summarizeOrders(rows), truncated: rows.length === 1000 };
  });

export const startOnlinePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => OrderInput.parse(d))
  .handler(async ({ data, context }) => {
    const customer = await verifiedCustomer(context.supabase, context.userId, data.phone);
    const [catalog, settings] = await Promise.all([getLiveCatalog(), getLiveStoreSettings()]);
    const pricing = calculateOrderPricing(data.items, catalog, settings.service_charge, data.couponCode);
    const address = [data.address, data.landmark, `${data.city}, ${data.state}`, data.postalCode].filter(Boolean).join(', ');
    const order = await supabaseAdmin.from("orders").insert({
      customer_name: data.name, phone: customer.phone, customer_id: customer.customerId, address, note: data.note, items: pricing.items,
      subtotal: pricing.subtotal, discount: pricing.discount, service_charge: pricing.serviceCharge,
      cgst: pricing.cgst, sgst: pricing.sgst, total: pricing.total, coupon_code: pricing.couponCode,
      payment_method: "online", payment_status: "unpaid",
    }).select("id").single();
    if (order.error) throw new Error("Could not create your order.");
    try {
      const rzp = await createRazorpayOrder({ amount: pricing.total * 100, currency: "INR", receipt: order.data.id, notes: { order_id: order.data.id, customer_name: data.name } });
      const updated = await supabaseAdmin.from("orders").update({ razorpay_order_id: rzp.id }).eq("id", order.data.id);
      if (updated.error) throw new Error("Could not save payment reference.");
      return { orderId: order.data.id, rzpOrderId: rzp.id, amount: rzp.amount, currency: rzp.currency, keyId: rzp.keyId, total: pricing.total };
    } catch (paymentError) {
      await supabaseAdmin.from('orders').delete().eq('id', order.data.id).is('razorpay_payment_id', null);
      throw paymentError;
    }
  });

export const startPlanPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => PlanInput.parse(d))
  .handler(async ({ data, context }) => {
    const customer = await verifiedCustomer(context.supabase, context.userId, data.phone);
    const plans = await getLivePlans();
    const planId = normalizeLivePlanId(data.planId, plans);
    const plan = plans.find(p => p.id === planId);
    if (!plan) throw new Error("This meal plan is currently unavailable.");
    const gst = Math.round(plan.price * 0.05); const total = plan.price + gst;
    const address = [data.address, data.landmark, `${data.city}, ${data.state}`, data.postalCode].filter(Boolean).join(', ');
    const order = await supabaseAdmin.from("orders").insert({
      customer_name: data.name, phone: customer.phone, customer_id: customer.customerId, address,
      note: `Monthly plan: ${plan.name}`,
      items: [{ name: `${plan.name} Monthly Meal Plan`, qty: 1, price: plan.price }],
      subtotal: plan.price, cgst: gst, sgst: gst, total,
      payment_method: "online", payment_status: "unpaid",
    }).select("id").single();
    if (order.error) throw new Error("Could not create your plan order.");
    try {
      const rzp = await createRazorpayOrder({ amount: total * 100, currency: "INR", receipt: order.data.id, notes: { order_id: order.data.id, plan: plan.name } });
      const updated = await supabaseAdmin.from("orders").update({ razorpay_order_id: rzp.id }).eq("id", order.data.id);
      if (updated.error) throw new Error("Could not save payment reference.");
      return { orderId: order.data.id, rzpOrderId: rzp.id, amount: rzp.amount, currency: rzp.currency, keyId: rzp.keyId, total };
    } catch (paymentError) {
      await supabaseAdmin.from('orders').delete().eq('id', order.data.id).is('razorpay_payment_id', null);
      throw paymentError;
    }
  });

export const confirmOnlinePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ orderId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: order } = await supabaseAdmin.from("orders").select("razorpay_order_id, total, payment_status").eq("id", data.orderId).eq('customer_id', context.userId).single();
    if (!order?.razorpay_order_id) throw new Error("Payment reference not found.");
    if (order.payment_status === 'paid') return { ok: true };
    const payments = await listRazorpayPayments(order.razorpay_order_id);
    const match = findPayment(payments, ["captured"], order.total * 100);
    if (!match) return { ok: false };
    const updated = await supabaseAdmin.from("orders").update({ payment_status: "paid", razorpay_payment_id: match.id }).eq("id", data.orderId).eq('customer_id', context.userId);
    if (updated.error) throw new Error("Could not confirm your payment.");
    return { ok: true };
  });

export const saveOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => OrderInput.parse(d))
  .handler(async ({ data, context }) => {
    const customer = await verifiedCustomer(context.supabase, context.userId, data.phone);
    const [catalog, settings] = await Promise.all([getLiveCatalog(), getLiveStoreSettings()]);
    const pricing = calculateOrderPricing(data.items, catalog, settings.service_charge, data.couponCode);
    const address = [data.address, data.landmark, `${data.city}, ${data.state}`, data.postalCode].filter(Boolean).join(', ');
    const { data: order, error } = await supabaseAdmin.from("orders").insert({
      customer_name: data.name, phone: customer.phone, customer_id: customer.customerId, address, note: data.note, items: pricing.items,
      subtotal: pricing.subtotal, discount: pricing.discount, service_charge: pricing.serviceCharge,
      cgst: pricing.cgst, sgst: pricing.sgst, total: pricing.total, coupon_code: pricing.couponCode,
      payment_method: "cod", payment_status: "unpaid",
    }).select("id").single();
    if (error) throw new Error("Could not place your order.");
    void checkOrderWithAI(order.id, { address, phone: data.phone, items: pricing.items, total: pricing.total });
    return { orderId: order.id, total: pricing.total };
  });

export const confirmOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), note: z.string().max(300) }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePanelAdmin(context.supabase, context.userId);
    const { error } = await dbUpdate(data.id, { staff_confirmed: true, staff_note: data.note || null, confirmed_at: new Date().toISOString(), order_status: 'confirmed' });
    if (error) throw new Error("Could not confirm order.");
    return syncOrderApp(data.id);
  });

function dbUpdate(id: string, values: Database['public']['Tables']['orders']['Update']) {
  return supabaseAdmin.from('orders').update(values).eq('id', id);
}

export const recheckOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePanelAdmin(context.supabase, context.userId);
    const { data: order } = await supabaseAdmin.from("orders").select("address, phone, items, total").eq("id", data.id).single();
    if (!order) throw new Error("Order not found.");
    await checkOrderWithAI(data.id, order);
    return { ok: true };
  });

export const updateOrderStatus = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), status: z.enum(APP_ORDER_STATUSES) }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePanelAdmin(context.supabase, context.userId);
    const { data: order, error } = await supabaseAdmin.from('orders').select('source, app_order_id, payment_status').eq('id', data.id).single();
    if (error || !order) throw new Error('Order not found.');
    const saved = await supabaseAdmin.from('orders').update({
      order_status: data.status,
      ...(data.status === 'cancelled' && order.payment_status === 'paid' ? { refund_needed: true } : {}),
      ...(data.status !== 'cancelled' ? { staff_confirmed: true } : {}),
      app_sync_error: null,
      app_synced_at: null,
    }).eq('id', data.id);
    if (saved.error) throw new Error('Could not update order status.');
    if (order.source !== 'mobile_app' || !order.app_order_id) return { synced: true };
    try {
      await pushMobileOrderStatus(order.app_order_id, data.status);
      await supabaseAdmin.from('orders').update({ app_sync_error: null, app_synced_at: new Date().toISOString() }).eq('id', data.id);
      return { synced: true };
    } catch (syncError) {
      const message = syncError instanceof Error ? syncError.message : 'App update failed.';
      await supabaseAdmin.from('orders').update({ app_sync_error: message }).eq('id', data.id);
      return { synced: false };
    }
  });

export const retryMobileOrderSync = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePanelAdmin(context.supabase, context.userId);
    return syncOrderApp(data.id);
  });

export const deleteOrder = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requirePanelAdmin(context.supabase, context.userId);
    const { data: deleted, error } = await supabaseAdmin.from('orders').delete().eq('id', data.id).select('id').single();
    if (error || !deleted) throw new Error('Could not delete this order.');
    return { ok: true };
  });

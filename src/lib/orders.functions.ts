import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { calculatePricing } from "./pricing";
import { OrderInput, PaymentConfirmationInput, PlanInput } from './order-input';
import { formatDeliveryAddress } from './delivery';
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { APP_ORDER_STATUSES, type AppOrderStatus } from './mobile-orders';
import { DASHBOARD_RANGES, dashboardCutoff, summarizeOrders, type DashboardOrder } from '@/lib/admin-dashboard';

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

async function syncMobileOrder(id: string) {
  const db = await admin();
  const { data: order, error } = await db.from('orders').select('source, app_order_id, order_status').eq('id', id).single();
  if (error || !order) throw new Error('Order not found.');
  if (order.source !== 'mobile_app') return { synced: true };

  if (!order.app_order_id || order.order_status === 'pending') {
    await db.from('orders').update({ app_sync_error: 'Confirm the order before syncing it to the app.' }).eq('id', id);
    return { synced: false };
  }

  try {
    const { pushMobileOrderStatus } = await import('./mobile-orders.server');
    await pushMobileOrderStatus(order.app_order_id, order.order_status as AppOrderStatus);
    await db.from('orders').update({ app_sync_error: null, app_synced_at: new Date().toISOString() }).eq('id', id);
    return { synced: true };
  } catch (error) {
    console.error('Mobile app status sync failed', error instanceof Error ? error.message : 'Unknown error');
    await db.from('orders').update({ app_sync_error: 'App update failed. Use Retry sync.' }).eq('id', id);
    return { synced: false };
  }
}

async function runReview(id: string, o: { name: string; phone: string; address: string; note: string }) {
  const db = await admin();
  try {
    const { reviewOrder } = await import("./order-ai.server");
    const r = await reviewOrder(o);
    await db
      .from("orders")
      .update({
        ai_status: "done",
        delivery_area: r.delivery_area,
        ai_issues: r.issues,
        ai_summary: r.summary,
        needs_attention: r.needs_attention || r.issues.length > 0 || r.delivery_area !== "Solan",
      })
      .eq("id", id);
  } catch (e) {
    console.error("AI order review failed", e);
    await db
      .from("orders")
      .update({ ai_status: "failed", needs_attention: true, ai_summary: "Automatic check failed — please review manually." })
      .eq("id", id);
  }
}

async function priceItems(raw: z.infer<typeof OrderInput>["items"]) {
  const db = await admin();
  const { data: catalog, error } = await db.from('menu_items').select('*').eq('active', true);
  if (error || !catalog) throw new Error('Menu unavailable.');
  return raw.map((i) => {
    const dish = catalog.find((m) => m.name === i.name);
    if (dish) {
      if (dish.options.length ? !i.option || !dish.options.includes(i.option) : i.option) throw new Error("Invalid item option");
      return { name: dish.name, option: i.option, qty: i.qty, price: dish.price };
    }
    throw new Error("Unknown item");
  });
}

async function orderPricing(items: { qty: number; price: number }[], code?: string) {
  const db = await admin();
  const { data: settings, error } = await db.from('store_settings').select('service_charge').eq('id', 1).single();
  if (error || !settings) throw new Error('Checkout unavailable.');
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  let coupon = null;
  if (code) {
    const r = await db.from('coupons').select('*').eq('code', code.toUpperCase()).single();
    if (r.error || !r.data) throw new Error('Coupon not found.');
    coupon = r.data;
  }
  return calculatePricing(subtotal, settings.service_charge, coupon);
}

export const previewCoupon = createServerFn({ method: 'POST' })
  .inputValidator((d) => z.object({ code: z.string().trim().min(1).max(40), subtotal: z.number().int().min(0).max(10000000) }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: coupon } = await db.from('coupons').select('*').eq('code', data.code.toUpperCase()).single();
    if (!coupon) throw new Error('Coupon not found.');
    calculatePricing(data.subtotal, 0, coupon);
    return coupon;
  });

export const startOnlinePayment = createServerFn({ method: "POST" })
  .inputValidator((d) => OrderInput.parse(d))
  .handler(async ({ data }) => {
    if (data.abandonedPayment) { const { retireUnpaidOrder } = await import('./payment-recovery.server'); await retireUnpaidOrder(await admin(), data.abandonedPayment); }
    const items = await priceItems(data.items);
    const pricing = await orderPricing(items, data.couponCode);
    const { total } = pricing;
    const db = await admin();
    const { data: row, error } = await db
      .from("orders")
      .insert({ customer_name: data.name, phone: data.phone, address: formatDeliveryAddress(data), note: data.note, items, ...pricing, payment_method: "online", payment_status: "pending" })
      .select("id")
      .single();
    if (error || !row) throw new Error("Couldn't start your order. Please try again.");
    try {
      const { createRazorpayOrder } = await import("./razorpay.server");
      const rzp = await createRazorpayOrder(row.id, total);
      await db.from("orders").update({ razorpay_order_id: rzp.rzpOrderId }).eq("id", row.id);
      return { orderId: row.id, ...rzp, total, pricing, items };
    } catch (e) {
      console.error("Online payment could not start", e);
      throw new Error("Couldn't start online payment. Please try again or choose cash/UPI on delivery.");
    }
  });

export const startPlanPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => PlanInput.parse(d))
  .handler(async ({ data }) => {
    const { getPlan } = await import("./plans");
    const plan = getPlan(data.planId);
    if (!plan) throw new Error("Unknown plan.");
    const pricing = calculatePricing(plan.price, 0, null, Date.now(), false);
    const db = await admin();
    const { data: row, error } = await db
      .from("orders")
      .insert({
        customer_name: data.name,
        phone: data.phone,
        address: formatDeliveryAddress(data),
        note: `Monthly subscription: ${plan.name} (${plan.meals})`,
        items: [{ name: `${plan.name} Monthly Plan`, qty: 1, price: plan.price }],
        ...pricing,
        payment_method: "online",
        payment_status: "pending",
      })
      .select("id")
      .single();
    if (error || !row) throw new Error("Couldn't start your plan order. Please try again.");
    try {
      const { createRazorpayOrder } = await import("./razorpay.server");
      const rzp = await createRazorpayOrder(row.id, pricing.total);
      await db.from("orders").update({ razorpay_order_id: rzp.rzpOrderId }).eq("id", row.id);
      return { orderId: row.id, ...rzp, total: pricing.total };
    } catch (e) {
      console.error("Online payment could not start", e);
      throw new Error("Couldn't start online payment. Please try again.");
    }
  });

export const confirmOnlinePayment = createServerFn({ method: "POST" })
  .inputValidator((d) => PaymentConfirmationInput.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: o } = await db.from("orders").select("razorpay_order_id, total, customer_name, phone, address, note, payment_status, order_status").eq("id", data.orderId).eq('razorpay_order_id', data.razorpayOrderId).single();
    if (!o) return { ok: false as const };
    if (o.payment_status === "paid") return { ok: o.order_status !== "cancelled" };
    // Razorpay's own record of the order is the proof of payment; nothing sent by the browser is trusted.
    const { readPaidPayment } = await import("./razorpay.server");
    const paymentId = await readPaidPayment(data.razorpayOrderId, o.total);
    if (!paymentId) return { ok: false as const };
    const { data: changed } = await db
      .from("orders")
      .update({ payment_status: "paid", razorpay_payment_id: paymentId, ...(o.order_status === "cancelled" ? { refund_needed: true, needs_attention: false } : {}) })
      .eq("id", data.orderId)
      .eq('razorpay_order_id', data.razorpayOrderId)
      .eq("payment_status", "pending")
      .select("id, order_status");
    const settled = changed?.[0];
    if (settled?.order_status === "cancelled") {
      await db.from("orders").update({ refund_needed: true, needs_attention: false }).eq("id", data.orderId).eq("payment_status", "paid");
    } else if (settled) {
      await runReview(data.orderId, { name: o.customer_name, phone: o.phone, address: o.address, note: o.note });
    }
    const { data: current } = await db.from("orders").select("payment_status, order_status").eq("id", data.orderId).eq("razorpay_order_id", data.razorpayOrderId).single();
    return { ok: current?.payment_status === "paid" && current.order_status !== "cancelled" };
  });

export const saveOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => OrderInput.parse(d))
  .handler(async ({ data }) => {
    if (data.abandonedPayment) { const { retireUnpaidOrder } = await import('./payment-recovery.server'); await retireUnpaidOrder(await admin(), data.abandonedPayment); }
    const items = await priceItems(data.items);
    data = { ...data, items };
    const db = await admin();
    const pricing = await orderPricing(items, data.couponCode);
    const { data: row, error } = await db
      .from("orders")
      .insert({ customer_name: data.name, phone: data.phone, address: formatDeliveryAddress(data), note: data.whatsapp ? `WhatsApp\n${data.note}` : data.note, items: data.items, ...pricing })
      .select("id")
      .single();
    if (error || !row) {
      console.error(error);
      return { ok: false as const };
    }
    await runReview(row.id, { ...data, address: formatDeliveryAddress(data) });
    return { ok: true as const, id: row.id, total: pricing.total, pricing, items };
  });

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requirePanelAdmin } = await import('./panel-access.server');
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { refreshEntryLinks } = await import("./whatsapp-orders.server");
    await refreshEntryLinks(db);
    const { data, error } = await db.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error("Orders could not load.");
    return { orders: data ?? [] };
  });

export const getAdminDashboard = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ range: z.enum(DASHBOARD_RANGES) }).parse(input))
  .handler(async ({ context, data }) => {
    const { requirePanelAdmin } = await import('./panel-access.server');
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: orders, error } = await db
      .from('orders')
      .select('id, created_at, total, discount, cgst, sgst, payment_method, payment_status, order_status, refund_needed')
      .gte('created_at', dashboardCutoff(data.range))
      .order('created_at', { ascending: false })
      .limit(1000);
    if (error) throw new Error('Could not load the dashboard.');
    const rows = (orders ?? []) as DashboardOrder[];
    return { summary: summarizeOrders(rows), truncated: rows.length === 1000 };
  });

export const confirmOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), note: z.string().max(300).default("") }).parse(d))
  .handler(async ({ data, context }) => {
    const { requirePanelAdmin } = await import("./panel-access.server");
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: existing } = await db.from("orders").select("payment_method, payment_status").eq("id", data.id).single();
    if (!existing || (existing.payment_method === "online" && existing.payment_status !== "paid")) throw new Error("Online payment not completed.");
    const { error } = await db.from("orders").update({ staff_confirmed: true, staff_note: data.note || null, confirmed_at: new Date().toISOString(), order_status: 'confirmed' }).eq("id", data.id);
    if (error) throw new Error("Order could not be confirmed.");
    const sync = await syncMobileOrder(data.id);
    return { ok: true, ...sync };
  });

export const updateOrderStatus = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), status: z.enum(APP_ORDER_STATUSES) }).parse(d))
  .handler(async ({ data, context }) => {
    const { requirePanelAdmin } = await import('./panel-access.server');
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: existing, error: readError } = await db.from('orders').select('payment_status, payment_method, source').eq('id', data.id).single();
    if (readError || !existing) throw new Error('Order not found.');
    if (existing.source === 'whatsapp' && data.status === 'cancelled') {
      const { closeEntryLink } = await import('./whatsapp-orders.server');
      const result = await closeEntryLink(db, data.id, 'cancel');
      return { ok: true, synced: true, notice: result.notice };
    }
    if (existing.payment_method === 'online' && existing.payment_status !== 'paid' && data.status !== 'cancelled') throw new Error('Online payment not completed.');
    const { error } = await db.from('orders').update({
      order_status: data.status,
      ...(data.status === 'confirmed' ? { staff_confirmed: true, confirmed_at: new Date().toISOString() } : {}),
      ...(data.status === 'cancelled' && existing.payment_status === 'paid' ? { refund_needed: true } : {}),
    }).eq('id', data.id);
    if (error) throw new Error('Order status could not be updated.');
    const sync = await syncMobileOrder(data.id);
    return { ok: true, ...sync };
  });

export const retryMobileOrderSync = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requirePanelAdmin } = await import('./panel-access.server');
    await requirePanelAdmin(context.supabase, context.userId);
    const sync = await syncMobileOrder(data.id);
    if (!sync.synced) throw new Error('App sync failed. Please try again.');
    return { ok: true };
  });

export const recheckOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requirePanelAdmin } = await import("./panel-access.server");
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: o } = await db.from("orders").select("customer_name, phone, address, note, source").eq("id", data.id).single();
    if (!o) throw new Error("Order not found");
    if (o.source === "whatsapp") return { ok: true };
    await runReview(data.id, { name: o.customer_name, phone: o.phone, address: o.address, note: o.note });
    return { ok: true };
  });

export const deleteOrder = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { requirePanelAdmin } = await import('./panel-access.server');
    await requirePanelAdmin(context.supabase, context.userId);
    const { data: order, error } = await db.from('orders').select('source').eq('id', data.id).single();
    if (error || !order) throw new Error('Order not found.');
    if (order.source === 'whatsapp') { const { closeEntryLink } = await import('./whatsapp-orders.server'); const result = await closeEntryLink(db, data.id, 'delete'); return { ok: !result.paid, notice: result.notice }; }
    const { deletePanelOrder } = await import('./order-admin.server');
    return deletePanelOrder(context.supabase, context.userId, db, data.id);
  });

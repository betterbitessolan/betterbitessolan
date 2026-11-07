import { createServerFn } from "@tanstack/react-start";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { calculatePricing } from "./pricing";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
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

const OrderInput = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(8).max(16),
  address: z.string().trim().min(1).max(300),
  note: z.string().trim().max(200).default(""),
  couponCode: z.string().trim().max(40).optional(),
  items: z
    .array(z.object({ name: z.string().max(120), option: z.string().max(60).optional(), qty: z.number().int().min(1).max(50), price: z.number().int().min(0).max(5000) }))
    .min(1)
    .max(40),
});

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

function rzpAuth() {
  const id = process.env["RAZORPAY_KEY_ID"];
  const secret = process.env["RAZORPAY_KEY_SECRET"];
  if (!id || !secret) throw new Error("Online payment is not set up yet.");
  return { id, secret, header: "Basic " + btoa(`${id}:${secret}`) };
}

export const startOnlinePayment = createServerFn({ method: "POST" })
  .inputValidator((d) => OrderInput.parse(d))
  .handler(async ({ data }) => {
    const items = await priceItems(data.items);
    const pricing = await orderPricing(items, data.couponCode);
    const { total } = pricing;
    const db = await admin();
    const { data: row, error } = await db
      .from("orders")
      .insert({ customer_name: data.name, phone: data.phone, address: data.address, note: data.note, items, ...pricing, payment_method: "online", payment_status: "pending" })
      .select("id")
      .single();
    if (error || !row) throw new Error("Couldn't start your order. Please try again.");
    const auth = rzpAuth();
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: auth.header, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: total * 100, currency: "INR", receipt: row.id.slice(0, 40) }),
    });
    if (!res.ok) {
      console.error("Razorpay order failed", res.status, await res.text());
      throw new Error("Couldn't start online payment. Please try again or choose cash/UPI on delivery.");
    }
    const rzp = (await res.json()) as { id: string; amount: number };
    await db.from("orders").update({ razorpay_order_id: rzp.id }).eq("id", row.id);
    return { orderId: row.id, keyId: auth.id, rzpOrderId: rzp.id, amount: rzp.amount, total };
  });

const PlanInput = z.object({
  planId: z.enum(["lean", "muscle", "beast"]),
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(8).max(16),
  address: z.string().trim().min(1).max(300),
});

export const startPlanPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => PlanInput.parse(d))
  .handler(async ({ data }) => {
    const { getPlan } = await import("./plans");
    const plan = getPlan(data.planId);
    if (!plan) throw new Error("Unknown plan.");
    const pricing = calculatePricing(plan.price, 0);
    const db = await admin();
    const { data: row, error } = await db
      .from("orders")
      .insert({
        customer_name: data.name,
        phone: data.phone,
        address: data.address,
        note: `Monthly subscription: ${plan.name} (${plan.meals})`,
        items: [{ name: `${plan.name} Monthly Plan`, qty: 1, price: plan.price }],
        ...pricing,
        payment_method: "online",
        payment_status: "pending",
      })
      .select("id")
      .single();
    if (error || !row) throw new Error("Couldn't start your plan order. Please try again.");
    const auth = rzpAuth();
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: auth.header, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: pricing.total * 100, currency: "INR", receipt: row.id.slice(0, 40) }),
    });
    if (!res.ok) {
      console.error("Razorpay order failed", res.status, await res.text());
      throw new Error("Couldn't start online payment. Please try again.");
    }
    const rzp = (await res.json()) as { id: string; amount: number };
    await db.from("orders").update({ razorpay_order_id: rzp.id }).eq("id", row.id);
    return { orderId: row.id, keyId: auth.id, rzpOrderId: rzp.id, amount: rzp.amount, total: pricing.total };
  });

export const confirmOnlinePayment = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ orderId: z.string().uuid(), razorpay_order_id: z.string().max(64), razorpay_payment_id: z.string().max(64), razorpay_signature: z.string().max(128) }).parse(d),
  )
  .handler(async ({ data }) => {
    const auth = rzpAuth();
    const db = await admin();
    const { data: o } = await db.from("orders").select("razorpay_order_id, customer_name, phone, address, note, payment_status").eq("id", data.orderId).single();
    if (!o || o.razorpay_order_id !== data.razorpay_order_id) return { ok: false as const };
    const expected = createHmac("sha256", auth.secret).update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`).digest();
    const given = Buffer.from(data.razorpay_signature, "hex");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { ok: false as const };
    if (o.payment_status !== "paid") {
      await db.from("orders").update({ payment_status: "paid", razorpay_payment_id: data.razorpay_payment_id }).eq("id", data.orderId);
      await runReview(data.orderId, { name: o.customer_name, phone: o.phone, address: o.address, note: o.note });
    }
    return { ok: true as const };
  });

export const saveOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => OrderInput.parse(d))
  .handler(async ({ data }) => {
    const items = await priceItems(data.items);
    data = { ...data, items };
    const db = await admin();
    const pricing = await orderPricing(items, data.couponCode);
    const { data: row, error } = await db
      .from("orders")
      .insert({ customer_name: data.name, phone: data.phone, address: data.address, note: data.note, items: data.items, ...pricing })
      .select("id")
      .single();
    if (error || !row) {
      console.error(error);
      return { ok: false as const };
    }
    await runReview(row.id, data);
    return { ok: true as const, id: row.id, total: pricing.total };
  });

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requirePanelAdmin } = await import('./panel-access.server');
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data, error } = await db.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error("Orders could not load.");
    return { orders: data ?? [] };
  });

export const confirmOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), note: z.string().max(300).default("") }).parse(d))
  .handler(async ({ data, context }) => {
    const { requirePanelAdmin } = await import("./panel-access.server");
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { error } = await db.from("orders").update({ staff_confirmed: true, staff_note: data.note || null, confirmed_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("Order could not be confirmed.");
    return { ok: true };
  });

export const recheckOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requirePanelAdmin } = await import("./panel-access.server");
    await requirePanelAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: o } = await db.from("orders").select("customer_name, phone, address, note").eq("id", data.id).single();
    if (!o) throw new Error("Order not found");
    await runReview(data.id, { name: o.customer_name, phone: o.phone, address: o.address, note: o.note });
    return { ok: true };
  });

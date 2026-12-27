import { findPayment, isPaidInFull, toPaise, type RazorpayOrderState, type RazorpayPaymentState } from "./payment-proof";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/razorpay";

export function razorpayEnv() {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["RAZORPAY_CONNECTION_KEY"];
  const keyId = process.env["RAZORPAY_CONNECTION_KEY_ID"];
  if (!lovableKey || !connectionKey || !keyId) throw new Error("Online payment is not set up yet.");
  return { lovableKey, connectionKey, keyId };
}

export async function razorpay<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const { lovableKey, connectionKey } = razorpayEnv();
  const response = await fetch(`${GATEWAY_URL}/${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": connectionKey, "Content-Type": "application/json" },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`Razorpay ${path} failed [${response.status}]: ${errorBody}`);
    throw new Error(`Razorpay ${path} failed [${response.status}]`);
  }
  return (await response.json()) as T;
}

export async function createRazorpayOrder(orderId: string, totalRupees: number) {
  const order = await razorpay<{ id: string; amount: number }>("orders", {
    method: "POST",
    body: { amount: toPaise(totalRupees), currency: "INR", receipt: orderId.slice(0, 40), notes: { orderId } },
  });
  return { rzpOrderId: order.id, amount: order.amount, keyId: razorpayEnv().keyId };
}

/** Reads the order back from Razorpay; returns the payment id only when it is paid in full. */
export async function readPaidPayment(rzpOrderId: string, totalRupees: number): Promise<string | null> {
  const totalPaise = toPaise(totalRupees);
  const order = await razorpay<RazorpayOrderState>(`orders/${rzpOrderId}`);
  const { items } = await razorpay<{ items: RazorpayPaymentState[] }>(`orders/${rzpOrderId}/payments`);
  if (isPaidInFull(order, totalPaise)) return findPayment(items, "captured", totalPaise)?.id ?? null;
  if (order.status !== "attempted") return null;
  const authorized = findPayment(items, "authorized", totalPaise);
  if (!authorized) return null;
  const captured = await razorpay<RazorpayPaymentState>(`payments/${authorized.id}/capture`, {
    method: "POST",
    body: { amount: totalPaise, currency: "INR" },
  });
  return captured.status === "captured" && captured.amount === totalPaise ? captured.id : null;
}

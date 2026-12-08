// Decides, from what Razorpay itself reports, whether an order may be marked paid.
export type RazorpayOrderState = { status?: string; amount_paid?: number | null; currency?: string };
export type RazorpayPaymentState = { id: string; status?: string; amount?: number; currency?: string };

export function toPaise(totalRupees: number) {
  return Math.round(totalRupees * 100);
}

export function isPaidInFull(order: RazorpayOrderState, totalPaise: number) {
  return order.status === "paid" && order.amount_paid === totalPaise;
}

export function findPayment(payments: RazorpayPaymentState[], status: "captured" | "authorized", totalPaise: number) {
  return payments.find((p) => p.status === status && p.amount === totalPaise);
}

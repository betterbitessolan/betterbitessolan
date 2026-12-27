import { gstBreakdown } from './gst';
import { foodDiscount } from './offer';

export type Coupon = { code: string; kind: string; value: number; min_order: number; active: boolean; expires_at: string | null };
export function calculatePricing(subtotal: number, serviceCharge: number, coupon?: Coupon | null, now = Date.now(), foodOrder = true) {
  if (coupon && (!coupon.active || subtotal < coupon.min_order || (coupon.expires_at && Date.parse(coupon.expires_at) <= now))) throw new Error('This coupon is unavailable or the minimum order has not been met.');
  const couponDiscount = coupon ? Math.min(subtotal, coupon.kind === 'percent' ? Math.round(subtotal * coupon.value / 100) : coupon.value) : 0;
  const automaticDiscount = foodOrder ? foodDiscount(subtotal) : 0;
  const discount = Math.max(couponDiscount, automaticDiscount);
  const tax = gstBreakdown(subtotal - discount + serviceCharge);
  return { subtotal, discount, service_charge: serviceCharge, cgst: tax.cgst, sgst: tax.sgst, total: tax.total, coupon_code: coupon && couponDiscount >= automaticDiscount ? coupon.code : null };
}
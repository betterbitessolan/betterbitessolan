import { describe, expect, it } from 'vitest';
import { calculatePricing } from '../lib/pricing';
const coupon = { code: 'FIT10', kind: 'percent', value: 10, min_order: 100, active: true, expires_at: null };
describe('admin checkout pricing', () => {
  it('applies a percentage discount before 5% GST', () => { expect(calculatePricing(200, 0, coupon)).toMatchObject({ discount: 20, total: 189, cgst: 5, sgst: 4 }); });
  it('includes the flat service charge in the taxed total', () => { expect(calculatePricing(200, 20)).toMatchObject({ service_charge: 20, total: 231 }); });
  it('caps fixed discount at the item subtotal', () => { expect(calculatePricing(200, 20, { ...coupon, kind: 'fixed', value: 500 })).toMatchObject({ discount: 200, total: 21 }); });
  it('rejects a coupon below its minimum', () => { expect(() => calculatePricing(99, 0, coupon)).toThrow(); });
  it('rejects an expired coupon', () => { expect(() => calculatePricing(200, 0, { ...coupon, expires_at: '2026-01-01T00:00:00Z' }, Date.parse('2026-11-07'))).toThrow(); });
  it('rejects a disabled coupon', () => { expect(() => calculatePricing(200, 0, { ...coupon, active: false })).toThrow(); });
});
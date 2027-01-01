import { describe, expect, it } from 'vitest';
import { calculateCrmSale, CrmSaleInput, CrmExpenseInput } from '@/lib/crm';
const items = [{ id: 'protein-fruit', name: 'Protein Fruit Bowl', price: 200, ingredient_cost: 82, packing_cost: 15, estimated: false, qty: 1 }];
describe('CRM reference financial rules', () => {
  it('deducts 33% Zomato commission and reference food/packing', () => { const r = calculateCrmSale(items, 0, 0, { commission_percent: 33, delivery_cost: 0 }, null); expect(r.commission).toBe(66); expect(r.payout).toBe(134); expect(r.profit).toBe(37); });
  it('deducts 28% Swiggy commission', () => { const r = calculateCrmSale(items, 0, 0, { commission_percent: 28, delivery_cost: 0 }, null); expect(r.commission).toBe(56); expect(r.profit).toBe(47); });
  it('uses actual settlement payout instead of estimated commission', () => { const r = calculateCrmSale(items, 0, 0, { commission_percent: 33, delivery_cost: 0 }, 120); expect(r.commission).toBe(80); expect(r.profit).toBe(23); expect(r.actual_payout).toBe(true); });
  it('commissions discounted food only and adds delivery then subtracts own delivery', () => { const r = calculateCrmSale(items, 20, 15, { commission_percent: 2, delivery_cost: 10 }, null); expect(r.commission).toBe(3.6); expect(r.profit).toBe(84.4); });
  it('rejects discounts above sales and payouts above revenue', () => { expect(() => calculateCrmSale(items, 201, 0, { commission_percent: 33, delivery_cost: 0 }, null)).toThrow(); expect(() => calculateCrmSale(items, 0, 0, { commission_percent: 33, delivery_cost: 0 }, 201)).toThrow(); });
  it('requires item quantities, unique-entry reference and positive expenses', () => { expect(CrmSaleInput.safeParse({ date: '2027-01-01', channel: 'Zomato', reference: '', name: '', phone: '', items: [], discount: 0, delivery: 0, payout: null, note: '' }).success).toBe(false); expect(CrmExpenseInput.safeParse({ date: '2027-01-01', category: 'Rent', amount: 0, note: '' }).success).toBe(false); });
});

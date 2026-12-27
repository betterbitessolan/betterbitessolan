import { describe, expect, it } from 'vitest';
import { getPlan, EVERYDAY_PLAN_PREVIEWS } from '@/lib/plans';
import { PlanInput } from '@/lib/order-input';
import { ADDONS } from '@/lib/menu';
import { calculatePricing } from '@/lib/pricing';

describe('owner-selected monthly prices', () => {
  it.each([
    ['lean', 3499, 3674],
    ['muscle', 4999, 5249],
    ['beast', 7999, 8399],
  ])('%s uses the requested price with existing 5%% GST', (id, price, total) => {
    expect(getPlan(id)?.price).toBe(price);
    expect(calculatePricing(getPlan(id)!.price, 0).total).toBe(total);
  });
});

describe('berry add-ons', () => {
  it.each([
    ['Additional Strawberry', 20],
    ['Additional Blue Berry', 35],
  ])('%s costs ₹%s', (name, price) => {
    expect(ADDONS.find(addon => addon.name === name)?.price).toBe(price);
  });
});

it('keeps approved everyday prices visible without selling unconfirmed meal entitlements', () => {
  expect(EVERYDAY_PLAN_PREVIEWS.map(p => p.price)).toEqual([2399, 3299, 4599]);
  for (const plan of EVERYDAY_PLAN_PREVIEWS) {
    expect(getPlan(plan.id)).toBeUndefined();
    expect(PlanInput.safeParse({ planId: plan.id, name: 'Student', phone: '9876543210', address: 'Mall Road', city: 'Solan', state: 'Himachal Pradesh', postalCode: '173212' }).success).toBe(false);
  }
});
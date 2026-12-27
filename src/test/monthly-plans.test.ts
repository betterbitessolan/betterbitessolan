import { describe, expect, it } from 'vitest';
import { getPlan, EVERYDAY_PLANS, everydayPlanDays } from '@/lib/plans';
import { PlanInput } from '@/lib/order-input';
import { ADDONS, MENU } from '@/lib/menu';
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

it.each([
  ['everyday-start', 2399, 2519],
  ['everyday-plus', 3299, 3464],
  ['everyday-complete', 4599, 4829],
])('allows guest purchase of %s at the approved price and existing GST', (id, price, total) => {
  expect(getPlan(id)?.price).toBe(price);
  expect(calculatePricing(getPlan(id)!.price, 0)).toMatchObject({ subtotal: price, discount: 0, total });
  expect(PlanInput.parse({ planId: id, name: 'Student', phone: '9876543210', address: 'Mall Road', city: 'Solan', state: 'Himachal Pradesh', postalCode: '173212' }).planId).toBe(id);
});

it.each(EVERYDAY_PLANS)('$name includes exactly one meal for each of 26 days', plan => {
  const days = everydayPlanDays(plan.id);
  expect(days).toHaveLength(26);
  expect(days.map(day => day.day)).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
  expect(days.every(day => day.meals === 1)).toBe(true);
});

it.each(EVERYDAY_PLANS)('$name varies consecutive daily meals throughout the month', plan => {
  const days = everydayPlanDays(plan.id);
  expect(days.every(day => MENU.some(item => item.id === day.id))).toBe(true);
  for (let i = 1; i < days.length; i++) expect(days[i]?.id).not.toBe(days[i - 1]?.id);
});

it('increases variety in higher-priced everyday tiers', () => {
  const variety = EVERYDAY_PLANS.map(plan => new Set(everydayPlanDays(plan.id).map(day => day.id)).size);
  expect(variety[1]).toBeGreaterThan(variety[0]!);
  expect(variety[2]).toBeGreaterThan(variety[1]!);
  expect(EVERYDAY_PLANS[2].rotation).toContain('jumbo-organic-avocado-sandwich');
});

it('rejects undefined plans and preserves delivery restrictions for everyday purchases', () => {
  const details = { name: 'Student', phone: '9876543210', address: 'Mall Road', city: 'Solan', state: 'Himachal Pradesh', postalCode: '173212' };
  expect(PlanInput.safeParse({ ...details, planId: 'fake-plan' }).success).toBe(false);
  expect(PlanInput.safeParse({ ...details, planId: 'everyday-start', city: 'Shimla' }).success).toBe(false);
});
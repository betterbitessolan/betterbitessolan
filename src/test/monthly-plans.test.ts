import { describe, expect, it } from 'vitest';
import { getPlan } from '@/lib/plans';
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
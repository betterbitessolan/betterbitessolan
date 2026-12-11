import { describe, expect, it } from 'vitest';
import { DeliverySchema, formatDeliveryAddress } from '../lib/delivery';
import { OrderInput, PlanInput } from '../lib/order-input';

const local = { address: 'House 10, Mall Road', city: 'Solan', state: 'Himachal Pradesh', postalCode: '173212' };
const customer = { name: 'Delivery validation test', phone: '9876543210' };

describe('Solan delivery restriction', () => {
  it('accepts only the specified Solan, Himachal Pradesh, 173212 destination', () => {
    expect(DeliverySchema.safeParse(local).success).toBe(true);
    expect(formatDeliveryAddress(local)).toBe('House 10, Mall Road\nSolan, Himachal Pradesh, 173212');
  });
  it('rejects other cities even when the allowed PIN is supplied', () => {
    expect(DeliverySchema.safeParse({ ...local, city: 'Shimla' }).success).toBe(false);
  });
  it('rejects other states even when city and PIN match', () => {
    expect(DeliverySchema.safeParse({ ...local, state: 'Punjab' }).success).toBe(false);
  });
  it.each(['173211', '173213', '173229', '171001', '', '17321'])('rejects unsupported PIN %s', postalCode => {
    expect(DeliverySchema.safeParse({ ...local, postalCode }).success).toBe(false);
  });
  it('rejects a conflicting PIN in the free-text address', () => {
    expect(DeliverySchema.safeParse({ ...local, address: 'House 10, Solan 173211' }).success).toBe(false);
  });
  it('accepts harmless casing and whitespace differences', () => {
    expect(DeliverySchema.safeParse({ ...local, city: ' solan ', state: ' himachal pradesh ', postalCode: ' 173212 ' }).success).toBe(true);
  });
  it('requires delivery fields for ordinary orders and prevents bypassing them', () => {
    const order = { ...customer, items: [{ name: 'Protein Oats Bowl', qty: 1, price: 200 }] };
    expect(OrderInput.safeParse({ ...order, ...local }).success).toBe(true);
    expect(OrderInput.safeParse({ ...order, ...local, postalCode: '171001' }).success).toBe(false);
    expect(OrderInput.safeParse({ ...order, address: 'Shimla' }).success).toBe(false);
  });
  it('applies the same restriction to every monthly plan', () => {
    for (const planId of ['lean', 'muscle', 'beast']) {
      expect(PlanInput.safeParse({ ...customer, ...local, planId }).success).toBe(true);
      expect(PlanInput.safeParse({ ...customer, ...local, planId, city: 'Shimla' }).success).toBe(false);
      expect(PlanInput.safeParse({ ...customer, ...local, planId, postalCode: '173211' }).success).toBe(false);
    }
  });
});
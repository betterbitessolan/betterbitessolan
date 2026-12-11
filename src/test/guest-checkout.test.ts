import { describe, expect, it } from 'vitest';
import { OrderInput, PaymentConfirmationInput, PlanInput } from '@/lib/order-input';

const delivery = {
  name: 'Guest Customer',
  phone: '98765 43210',
  address: 'Guest checkout test address',
  city: 'Solan',
  state: 'Himachal Pradesh',
  postalCode: '173212',
};
const orderId = '4d2ee412-86d4-4f64-9e4f-e94923fbf0d8';

describe('guest checkout', () => {
  it('accepts a food order with a normalized phone and no account credentials', () => {
    const parsed = OrderInput.parse({
      ...delivery,
      note: '',
      items: [{ name: 'Protein Fruit Bowl', qty: 1, price: 250 }],
    });

    expect(parsed.phone).toBe('+919876543210');
    expect(parsed.name).toBe('Guest Customer');
  });

  it('accepts a meal-plan order with a normalized phone and no account credentials', () => {
    expect(PlanInput.parse({ ...delivery, planId: 'muscle' }).phone).toBe('+919876543210');
  });

  it.each(['1234567890', '987654321', '+1 202 555 0123'])('rejects invalid guest phone %s before creating an order', phone => {
    expect(OrderInput.safeParse({
      ...delivery,
      phone,
      note: '',
      items: [{ name: 'Protein Fruit Bowl', qty: 1, price: 250 }],
    }).success).toBe(false);
    expect(PlanInput.safeParse({ ...delivery, phone, planId: 'muscle' }).success).toBe(false);
  });

  it('requires the matching Razorpay order ID for guest payment confirmation', () => {
    expect(PaymentConfirmationInput.safeParse({ orderId }).success).toBe(false);
    expect(PaymentConfirmationInput.safeParse({ orderId, razorpayOrderId: 'order_R9abcd1234' }).success).toBe(true);
  });
});

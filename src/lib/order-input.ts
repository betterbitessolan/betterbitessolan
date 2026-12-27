import { z } from 'zod';
import { DeliverySchema } from './delivery';
import { normalizeIndianPhone } from './customer-phone';
import { getPlan } from './plans';

const GuestPhoneInput = z.string().trim().min(8).max(16)
  .refine(value => normalizeIndianPhone(value) !== null, 'Enter a valid 10-digit Indian mobile number.')
  .transform(value => normalizeIndianPhone(value)!);

const customerFields = {
  name: z.string().trim().min(1).max(80),
  phone: GuestPhoneInput,
};

export const OrderInput = DeliverySchema.and(z.object({
  ...customerFields,
  note: z.string().trim().max(200).default(''),
  whatsapp: z.boolean().default(false),
  abandonedPayment: z.object({ orderId: z.string().uuid(), razorpayOrderId: z.string().regex(/^order_[A-Za-z0-9]+$/) }).optional(),
  couponCode: z.string().trim().max(40).optional(),
  items: z.array(z.object({
    name: z.string().max(120),
    option: z.string().max(60).optional(),
    qty: z.number().int().min(1).max(50),
    price: z.number().int().min(0).max(5000),
  })).min(1).max(40),
}));

export const PlanInput = DeliverySchema.and(z.object({
  ...customerFields,
  planId: z.string().refine(id => getPlan(id) !== undefined, 'Unknown plan.'),
}));

// The Razorpay order ID is returned only to the browser that started checkout.
// Requiring it prevents unrelated visitors from triggering payment checks by UUID.
export const PaymentConfirmationInput = z.object({
  orderId: z.string().uuid(),
  razorpayOrderId: z.string().trim().regex(/^order_[A-Za-z0-9]+$/, 'Invalid payment order.'),
});

import { z } from 'zod';
import { DeliverySchema } from './delivery';

const customerFields = {
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(8).max(16),
};

export const OrderInput = DeliverySchema.and(z.object({
  ...customerFields,
  note: z.string().trim().max(200).default(''),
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
  planId: z.enum(['lean', 'muscle', 'beast']),
}));
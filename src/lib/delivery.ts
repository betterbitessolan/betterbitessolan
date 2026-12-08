import { z } from 'zod';

export const DELIVERY_NOTICE = 'Delivery only to Solan, Himachal Pradesh, PIN 173212.';
export const DELIVERY_ERROR = 'Sorry, we deliver only to Solan, Himachal Pradesh, PIN 173212. Please enter a delivery address in this area.';

export const DeliverySchema = z.object({
  address: z.string().trim().min(1, 'Please enter your delivery address.').max(300),
  city: z.string().trim().refine(value => value.toLowerCase() === 'solan', DELIVERY_ERROR),
  state: z.string().trim().refine(value => value.toLowerCase() === 'himachal pradesh', DELIVERY_ERROR),
  postalCode: z.string().trim().refine(value => value === '173212', DELIVERY_ERROR),
}).superRefine((data, context) => {
  const addressPins = data.address.match(/\b\d{6}\b/g) ?? [];
  if (addressPins.some(pin => pin !== '173212')) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['address'], message: DELIVERY_ERROR });
  }
});

export function formatDeliveryAddress(data: z.input<typeof DeliverySchema>) {
  const delivery = DeliverySchema.parse(data);
  return `${delivery.address}\nSolan, Himachal Pradesh, ${delivery.postalCode}`;
}
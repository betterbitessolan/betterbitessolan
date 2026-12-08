import { DELIVERY_NOTICE } from '@/lib/delivery';

export interface DeliveryArea {
  city: string;
  state: string;
  postalCode: string;
}

export function DeliveryAreaFields({ value, onChange }: {
  value: DeliveryArea;
  onChange: (value: DeliveryArea) => void;
}) {
  const fieldClass = 'w-full rounded-xl border border-input bg-background p-3 text-base text-foreground';
  return <>
    <p className="text-base text-muted-foreground" role="note">{DELIVERY_NOTICE}</p>
    <label>City<input className={fieldClass} autoComplete="address-level2" required value={value.city} maxLength={80} onChange={event => onChange({ ...value, city: event.target.value })} /></label>
    <label>State<input className={fieldClass} autoComplete="address-level1" required value={value.state} maxLength={80} onChange={event => onChange({ ...value, state: event.target.value })} /></label>
    <label>PIN code<input className={fieldClass} autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" required value={value.postalCode} maxLength={6} placeholder="173212" onChange={event => onChange({ ...value, postalCode: event.target.value })} /></label>
  </>;
}
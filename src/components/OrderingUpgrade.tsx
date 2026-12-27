import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { MessageCircle } from 'lucide-react';
import { useCatalog } from '@/lib/catalog';
import { useCart } from '@/lib/cart';
import { heroItem } from '@/lib/menu-discovery';
import { FOOD_OFFER, offerProgress } from '@/lib/offer';
import { isKitchenOpen } from '@/lib/opening-hours';
import { buildWhatsAppOrder, whatsappLink } from '@/lib/whatsapp-order';
import { calculatePricing } from '@/lib/pricing';
import { readRepeatOrder, forgetRepeatOrder, type RepeatOrder } from '@/lib/repeat-order';
import { PLANS } from '@/lib/plans';
import { Button } from '@/components/ui/button';
export function useKitchenOpen() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => { const update = () => setOpen(isKitchenOpen(new Date())); update(); const timer = setInterval(update, 60000); return () => clearInterval(timer); }, []);
  return open;
}
export function UpgradeHero() {
  const { menu, serviceCharge } = useCatalog(); const { add, lines, total } = useCart(); const open = useKitchenOpen(); const item = heroItem(menu);
  return <section id="top" className="bb-upgrade-hero">
    <div className="bb-hero-copy"><span className="bb-open-pill">{open === null ? 'Daily · 7:30 AM–7:30 PM' : open ? 'Open now · until 7:30 PM' : 'Closed · opens 7:30 AM'}</span>
      <h1>{item?.protein != null ? `${item.protein}g protein. ₹${item.price}.` : 'Fresh bites. Made for you.'}<br /><span>Delivered in Solan.</span></h1>
    </div>
    {item && <article className="bb-hero-product"><img src={item.image} alt={item.name} width={640} height={640} fetchPriority="high" decoding="async" /><div><span className="bb-menu-eyebrow">Most protein for your money</span><h2>{item.name}</h2><p>{item.protein != null && `${item.protein}g protein · `}₹{item.price}</p><Button onClick={() => add({ id: item.id, name: item.name, price: item.price, kind: 'item', option: item.options?.[0] })}>Add to order</Button></div></article>}
    <div className="bb-hero-description">
      <p>100% vegetarian bowls, sandwiches and wraps with calories and protein on every item. Made fresh after you order.</p>
      {FOOD_OFFER.enabled && <p className="bb-sparkling-offer">✦ {FOOD_OFFER.percent}% off on all orders above ₹{FOOD_OFFER.min_subtotal_exclusive}</p>}
      <div className="bb-upgrade-actions"><Button asChild size="lg" className="bb-hero-primary"><a href="#menu">Order now</a></Button><Button asChild variant="outline" size="lg" className="bb-hero-whatsapp"><a href={whatsappLink(buildWhatsAppOrder(lines, calculatePricing(total, serviceCharge)))} target="_blank" rel="noopener noreferrer"><MessageCircle />Order on WhatsApp</a></Button></div>
      <p className="bb-nutrition-note">Delivery only to Solan · PIN 173212</p>
    </div>

  </section>;
}
export function OrderAgain() {
  const [saved, setSaved] = useState<RepeatOrder | null>(null); const { add, clear } = useCart(); const { menu, addons } = useCatalog();
  useEffect(() => { setSaved(readRepeatOrder()); }, []);
  if (!saved) return null;
  return <section className="bb-repeat-strip"><div><strong>Order again</strong><p>Your last order, saved only on this device.</p></div><Button onClick={() => { clear(); for (const line of saved.lines) { const live = [...menu,...addons].find(i => i.id === line.id); if (!live || (menu.find(i => i.id === line.id)?.options?.length && !menu.find(i => i.id === line.id)?.options?.includes(line.option ?? ''))) continue; for (let n=0;n<line.qty;n++) add({ ...line, name: live.name, price: live.price }); } }}>Add last order</Button><Button variant="ghost" onClick={() => { forgetRepeatOrder(); setSaved(null); }}>Forget my details on this device</Button></section>;
}
export function CompactPlans() { return <section className="bb-compact-plans"><h2>Gym Lovers monthly meal plans</h2><p>Fuel your routine.</p><div>{PLANS.map(p => <Link to="/subscription" key={p.id} className={p.star ? 'bb-plan-featured' : ''}>{p.star && <span className="bb-plan-tag">{p.tag}</span>}<h3>{p.name}</h3><p>{p.meals}</p><strong>₹{p.price.toLocaleString('en-IN')}</strong><small>about ₹{Math.round(p.price / (p.id === 'beast' ? 52 : 26))} per meal</small><span>View plan →</span></Link>)}</div></section>; }
export function UnifiedCartBar() {
  const { count, total, lines } = useCart(); const { serviceCharge } = useCatalog(); const pricing = calculatePricing(total, serviceCharge);
  const href = whatsappLink(buildWhatsAppOrder(lines, pricing));
  return <nav aria-label="Mobile ordering" className={`bb-unified-cart ${count ? 'bb-has-cart' : 'bb-empty-cart'}`}>
    {count ? <><div><strong>{count} items · ₹{total}</strong><small>+5% GST{serviceCharge ? ` · ₹${serviceCharge} service charge` : ''}</small><small>{offerProgress(total)}</small></div><Link to="/order">Checkout →</Link><a aria-label="Order this on WhatsApp" href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={22} /></a></> : <><a href="#menu">Menu</a><a href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} />WhatsApp</a></>}
  </nav>;
}

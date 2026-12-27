import { useCatalog } from '@/lib/catalog';
import { whatsappLink } from '@/lib/whatsapp-order';
import { useState } from 'react';
import type { MenuItem } from '@/lib/menu';
import { NEW_MENU_ITEMS } from '@/lib/menu';
import type { ComboItem } from '@/lib/combos';
import { useCart } from '@/lib/cart';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { VegMark } from '@/components/HomepageAdditions';

function Nutrition({ item }: { item: MenuItem }) {
  if (item.kcal == null) return null;
  return <div className="bb-nutrition" aria-label="Nutrition per serving">
    {[{ value: `${item.protein ?? 0}g`, label: 'Protein' }, { value: item.kcal, label: 'kcal' }, { value: `${item.carbs ?? 0}g`, label: 'Carbs' }, { value: `${item.fat ?? 0}g`, label: 'Good fat' }].map(n => <div key={n.label}><strong>{n.value}</strong><span>{n.label}</span></div>)}
  </div>;
}

export function MenuItemCard({ item }: { item: MenuItem }) {
  const { add, lines, setQty } = useCart();
  const { addons } = useCatalog();
  const [option, setOption] = useState(item.options?.[0]);
  const [open, setOpen] = useState(false);
  const qty = lines.filter(l => l.id === item.id).reduce((sum, l) => sum + l.qty, 0);
  const selected = lines.find(l => l.id === item.id && l.option === option);
  const action = selected ? <div className="bb-stepper"><Button aria-label={`Remove one ${item.name}`} onClick={() => setQty(selected.key, selected.qty - 1)}>−</Button><span>{selected.qty}</span><Button aria-label={`Add one ${item.name}`} onClick={addItemLater}>+</Button></div> : null;
  function addItemLater() { add({ id: item.id, name: item.name, price: item.price, kind: 'item', option }); }
  const eligibleExtras = item.category === 'Bowls' || item.category === 'Rice cakes' || (item.category === 'Sandwiches' && /peanut butter/i.test(item.name));
  const combo = 'comboGroup' in item ? item as ComboItem : null;
  const addItem = () => add({ id: item.id, name: item.name, price: item.price, kind: 'item', option });
  const choices = item.options && <div className="bb-base-options" role="radiogroup" aria-label="Choose base">{item.options.map(o => <Button key={o} variant={option === o ? 'default' : 'outline'} role="radio" aria-checked={option === o} onClick={() => setOption(o)}>{o}</Button>)}</div>;
  const price = <span className="bb-item-price"><strong>₹{item.price}</strong>{combo && <del>₹{combo.originalPrice}</del>}</span>;
  const badges = <div className="bb-item-badges"><span className="bb-item-category">{item.category}</span>{NEW_MENU_ITEMS.some(i => i.id === item.id) && <span className="bb-item-badge">New</span>}{combo && <span className="bb-item-badge">Save ₹{combo.originalPrice - combo.price}</span>}</div>;
  return <>
    <article id={`menu-item-${item.id}`} className="bb-card bb-menu-card">
      <div className="bb-item-photo"><img src={item.image} alt={item.name} width={540} height={540} loading="lazy" decoding="async" onError={e => { const img = e.currentTarget; if (img.dataset['retried']) return; img.dataset['retried'] = '1'; img.src = `${item.image}${item.image.includes('?') ? '&' : '?'}r=1`; }} /></div>
      <div className="bb-item-body">
        {badges}
        <h3><VegMark />{item.name}</h3>
        <p className="bb-item-description">{item.description}</p>
        <div className="bb-card-nutrition"><Nutrition item={item} /></div>
        {item.kcal != null && <p className="bb-compact-nutrition" aria-label="Nutrition per serving"><strong>{item.protein ?? 0}g protein</strong> · {item.kcal} kcal · C {item.carbs ?? 0}g · F {item.fat ?? 0}g</p>}
        {(item.protein ?? 0) / item.price * 100 >= 12 && <p className="bb-protein-value">{((item.protein ?? 0) / item.price * 100).toFixed(1)}g protein per ₹100</p>}
        <div className="bb-card-options">{choices}</div>
        <div className="bb-item-actions">{price}{action ?? <Button className="bb-add-item" variant={qty ? 'default' : 'secondary'} aria-label={`Add ${item.name} to order`} onClick={() => { if (item.options?.length && window.matchMedia('(max-width: 767px)').matches) setOpen(true); else { addItem(); } }}>{qty ? `Added · ${qty}` : '+ Add'}</Button>}</div>
        {qty > 0 && eligibleExtras && <div className="bb-card-extras"><small>Make it yours</small><div className="bb-addon-chips">{addons.slice(0, 3).map(a => <Button key={a.id} variant="outline" onClick={() => add({ id: a.id, name: a.name, price: a.price, kind: 'addon' })}>+ {a.name} · ₹{a.price}</Button>)}<Button variant="ghost" onClick={() => setOpen(true)}>More</Button></div></div>}
      </div>
      <Button variant="ghost" className="bb-item-detail-trigger" aria-label={`View details for ${item.name}`} onClick={() => setOpen(true)} />
    </article>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="bottom" className="bb-item-sheet">
        <img src={item.image} alt={item.name} width={540} height={540} loading="lazy" decoding="async" />
        <SheetHeader><SheetTitle><VegMark />{item.name}</SheetTitle><SheetDescription>{item.description}</SheetDescription></SheetHeader>
        {badges}<Nutrition item={item} />{choices}
        <div className="bb-item-actions">{price}{action ?? <Button className="bb-add-item" onClick={addItem} aria-label={`Add ${item.name} to order`}>+ Add</Button>}</div>
        {qty > 0 && eligibleExtras && <div><h3>Make it yours</h3><div className="bb-addon-chips">{addons.map(a => <Button key={a.id} variant="outline" onClick={() => add({ id: a.id, name: a.name, price: a.price, kind: 'addon' })}>+ {a.name} · ₹{a.price}</Button>)}</div></div>}
        <a href={whatsappLink(`Hi Better Bites! I'd like to ask about ${item.name}.`)} target="_blank" rel="noopener noreferrer">Ask about this on WhatsApp</a>
        <p className="bb-nutrition-note">Nutrition values are approximate.</p>
      </SheetContent>
    </Sheet>
  </>;
}
import { GOALS, matchesGoal, sortMenu } from '@/lib/menu-discovery';
import { UnifiedCartBar } from '@/components/OrderingUpgrade';
import { useEffect, useRef } from "react";
import { getRouteApi, Link } from "@tanstack/react-router";
import { type Category } from "@/lib/menu";
import { getComboItems } from "@/lib/combos";
import { useCatalog } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { VegMark } from "@/components/HomepageAdditions";
import { getLaunchItems } from "@/lib/homepage";
import { MenuItemCard } from "@/components/MenuItemCard";
import { Search, X } from "lucide-react";

const display = { fontFamily: '"Bricolage Grotesque", sans-serif' };
const FILTERS: ("All" | Category)[] = ["All", "Combos", "Bowls", "Subs", "Sandwiches", "Wraps", "Rice cakes"];

export function MenuSection() {
  const route = getRouteApi('/');
  const state = route.useSearch(); const navigate = route.useNavigate();
  const filter = FILTERS.find(f => f === state.category) ?? 'All';
  const search = state.q ?? ''; const goal = state.goal ?? ''; const sort = state.sort ?? '';
  const setFilter = (category: string) => void navigate({ search: prev => ({ ...prev, category }), hash: 'menu', replace: true });
  const setSearch = (q: string) => void navigate({ search: prev => ({ ...prev, q }), hash: 'menu', replace: true });
  const tabs = useRef<HTMLDivElement>(null);
  const { menu } = useCatalog();
  const { add } = useCart();
  const matches = (name: string) => name.toLowerCase().includes(search.trim().toLowerCase());
  const regularItems = sortMenu(menu.filter(item => item.category !== "Combos" && matches(item.name) && matchesGoal(item, goal)), sort);
  const combos = sortMenu(getComboItems(menu).filter(item => matches(item.name) && matchesGoal(item, goal)), sort);
  const visibleItems = filter === "All"
    ? regularItems
    : filter === "Combos"
      ? []
      : regularItems.filter(item => item.category === filter);
  const showCombos = (filter === "All" || filter === "Combos") && combos.length > 0;
  useEffect(() => {
    const container = tabs.current;
    const active = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !active) return;
    container.scrollTo({ left: active.offsetLeft - container.offsetLeft - (container.clientWidth - active.offsetWidth) / 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [filter]);
  return <>
    <section className="bb-launches" aria-labelledby="launch-heading">
      <h2 id="launch-heading">New: Jumbo Sandwiches &amp; Wraps</h2>
      <div className="bb-launch-list">{getLaunchItems(menu).map(item => <article key={item.id} className="bb-launch-item">
        <img src={item.image} alt={item.name} width={160} height={160} loading="lazy" decoding="async" />
        <div><span className="bb-item-badge">New</span><h3><VegMark />{item.name}</h3><strong>₹{item.price}</strong>
          <Button variant="link" className="bb-launch-link" onClick={() => add({ id: item.id, name: item.name, price: item.price, kind: 'item' })}>Order now</Button>
        </div>
      </article>)}</div>
    </section>
    <section className="bb-goal-section" aria-labelledby="goals-heading"><h2 id="goals-heading">What are you eating for?</h2><div className="bb-goal-grid">{GOALS.map(g => { const matching = menu.filter(i => matchesGoal(i, g.id)); const count = matching.length; const photo = matching[0]; return count ? <Button key={g.id} className="bb-goal-tile" aria-label={g.label} variant="outline" aria-pressed={goal === g.id} onClick={() => void navigate({ search: prev => ({ ...prev, goal: goal === g.id ? '' : g.id }), hash: 'menu-grid', replace: true })}>{photo && <img src={photo.image} alt="" width={260} height={140} loading="lazy" />}<strong>{g.label}</strong><small>{g.rule}</small><span>{count} items</span></Button> : null; })}</div>{goal && <Button variant="ghost" onClick={() => void navigate({ search: prev => ({ ...prev, goal: '' }), hash: 'menu', replace: true })}>Clear goal</Button>}</section>
    <section id="menu" className="bb-menu-section">
      <div className="bb-menu-intro">
        <span className="bb-menu-eyebrow">The menu</span>
        <h2>Fresh bowls, happier moods.</h2>
        <p>Everything is made to order. Macros on every item — eat clean, train hard.</p>
        <p className="bb-veg-legend"><VegMark />All our food is vegetarian</p>
        
      </div>
      <div className="bb-menu-search"><Search size={20} aria-hidden="true" /><input type="search" aria-label="Search menu items" placeholder="Search menu…" value={search} onChange={e => setSearch(e.target.value)} />{search && <Button variant="ghost" size="icon" aria-label="Clear search" onClick={() => setSearch('')}><X /></Button>}</div>
      <label className="bb-sort-control">Sort by <select aria-label="Sort menu" value={sort} onChange={e => void navigate({ search: prev => ({ ...prev, sort: e.target.value }), hash: 'menu', replace: true })}><option value="">Popular order</option><option value="protein">Most protein</option><option value="calories">Lowest calories</option><option value="price">Price low to high</option></select></label>
      <div ref={tabs} className="bb-menu-tabs" role="group" aria-label="Filter menu">{FILTERS.map(f => <Button key={f} variant="ghost" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</Button>)}</div>
      <div id="menu-grid">
      {visibleItems.length > 0 && <section className="bb-menu-group" aria-label={filter === 'All' ? 'Full menu' : filter}>
        {filter !== 'All' && <h2 className="bb-category-heading">{filter}</h2>}
        <div className="bb-menu-grid">{visibleItems.map(item => <MenuItemCard key={item.id} item={item} />)}</div>
      </section>}
      {showCombos && <section id="combos" className="bb-menu-group" aria-labelledby="combos-heading">
        <h2 id="combos-heading" className="bb-category-heading">Combos</h2>
        <div className="bb-menu-grid bb-combo-list">{combos.map(combo => <MenuItemCard key={combo.id} item={combo} />)}</div>
      </section>}
      {!visibleItems.length && !showCombos && <p role="status">No items found.</p>}
      </div>
      <p className="bb-nutrition-note">Nutrition values are approximate.</p>
    </section>
  </>;
}

export function AddOnsSection() {
  const { add, lines } = useCart();
  const { addons } = useCatalog();
  return (
    <section className="bb-addons" id="addons" style={{ padding: "0 24px" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", background: "rgb(23,48,31)", color: "rgb(251,247,239)", borderRadius: 32, padding: "56px 48px", display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center", boxSizing: "border-box" }}>
        <div style={{ flex: "1 1 340px", minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgb(244,193,93)" }}>Add-ons</span>
          <h2 style={{ ...display, margin: 0, fontWeight: 800, fontSize: "clamp(32px,3.6vw,46px)", lineHeight: 1.05, letterSpacing: "-0.03em" }}>Make it yours.</h2>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: "rgb(201,214,197)" }}>Add a little extra to any bowl, rice cake or sandwich. Tap to add to your order.</p>
          <Link to="/order" style={{ color: "rgb(244,193,93)", fontWeight: 600 }}>View your order →</Link>
        </div>
        <div style={{ flex: "2 1 520px", minWidth: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
          {addons.map((a) => {
            const qty = lines.find((l) => l.id === a.id)?.qty ?? 0;
            return (
              <Button
                key={a.id}
                type="button"
                onClick={() => add({ id: a.id, name: a.name, price: a.price, kind: "addon" })}
                aria-label={`Add ${a.name} to order`}
                className="bb-btn bb-addon-button hover:-translate-y-px"
                style={{ cursor: "pointer", fontFamily: "inherit", color: "inherit", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, borderRadius: 16, padding: "14px 18px", minHeight: 56, background: qty ? "rgb(47,107,63)" : "rgb(36,69,47)", border: "1px solid rgb(58,95,68)" }}
              >
                <span style={{ fontWeight: 500, fontSize: 16 }}><VegMark />{a.name}{qty ? ` ×${qty}` : ""}{a.protein ? <small style={{ display: "block", fontSize: 12, color: "rgb(201,214,197)" }}>+{a.protein} g protein</small> : null}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong style={{ color: "rgb(244,193,93)" }}>₹{a.price}</strong>
                  <span aria-hidden style={{ width: 26, height: 26, borderRadius: 999, background: "rgb(244,193,93)", color: "rgb(23,48,31)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>+</span>
                </span>
              </Button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CartButton() { return <UnifiedCartBar />; }

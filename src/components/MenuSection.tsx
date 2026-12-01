import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { NEW_MENU_ITEMS, type Category, type MenuItem } from "@/lib/menu";
import { COMBO_GROUPS, getComboItems, type ComboItem } from "@/lib/combos";
import { useCatalog } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { VegMark } from "@/components/HomepageAdditions";
import { getLaunchItems } from "@/lib/homepage";

const display = { fontFamily: '"Bricolage Grotesque", sans-serif' };
const FILTERS: ("All" | Category)[] = ["All", "Combos", "Bowls", "Subs", "Sandwiches", "Wraps", "Rice cakes"];
const cardGrid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 };

function MenuCard({ item }: { item: MenuItem }) {
  const { add, lines } = useCart();
  const [option, setOption] = useState(item.options?.[0]);
  const inCart = lines.filter((l) => l.id === item.id).reduce((s, l) => s + l.qty, 0);
  const combo = "comboGroup" in item ? item as ComboItem : null;
  return (
    <article
      id={`menu-item-${item.id}`}
      className="bb-card flex flex-col overflow-hidden hover:-translate-y-[3px] hover:shadow-[rgba(23,48,31,0.1)_0px_14px_34px]"
      style={{ background: "rgb(255,255,255)", borderRadius: 24, border: "1px solid rgb(236,227,211)" }}
    >
      <div style={{ background: "rgb(241,232,216)", height: 200, overflow: "hidden" }}>
        <img
          src={item.image}
          alt={item.name}
          loading="eager"
          decoding="async"
          width={540}
          height={540}
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset["retried"]) return;
            img.dataset["retried"] = "1";
            img.src = `${item.image}${item.image.includes("?") ? "&" : "?"}r=1`;
          }}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </div>
      <div style={{ padding: "20px 20px 22px", gap: 10, display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
        <div className="flex items-center justify-between gap-2">
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgb(47,107,63)" }}>{item.category}</span>
          {NEW_MENU_ITEMS.some(entry => entry.id === item.id) && <span className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">New</span>}
          {combo && <span className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">Save ₹{combo.originalPrice - combo.price}</span>}
        </div>
        <h3 style={{ ...display, margin: 0, fontWeight: 700, fontSize: 21, lineHeight: 1.15 }}><VegMark />{item.name}</h3>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: "rgb(90,99,87)", flex: "1 1 0%" }}>{item.description}</p>
        {item.kcal != null && (
          <div aria-label="Nutrition per serving" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
            {[
              { v: item.kcal, l: "kcal", bg: "rgb(31,90,53)", fg: "rgb(255,255,255)" },
              { v: `${item.protein ?? 0}g`, l: "Protein", bg: "rgb(230,239,227)", fg: "rgb(23,48,31)" },
              { v: `${item.carbs ?? 0}g`, l: "Carbs", bg: "rgb(252,241,205)", fg: "rgb(92,64,10)" },
              { v: `${item.fat ?? 0}g`, l: "Good fat", bg: "rgb(246,226,212)", fg: "rgb(120,58,26)" },
            ].map((m) => (
              <div key={m.l} style={{ background: m.bg, color: m.fg, borderRadius: 12, padding: "8px 4px", textAlign: "center" }}>
                <div style={{ ...display, fontWeight: 800, fontSize: 17, lineHeight: 1 }}>{m.v}</div>
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginTop: 4 }}>{m.l}</div>
              </div>
            ))}
          </div>
        )}
        {item.options && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="radiogroup" aria-label="Choose base">
            {item.options.map((o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={option === o}
                onClick={() => setOption(o)}
                style={{
                  cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600, padding: "6px 14px", borderRadius: 999,
                  border: "1px solid rgb(31,90,53)",
                  background: option === o ? "rgb(31,90,53)" : "transparent",
                  color: option === o ? "rgb(255,255,255)" : "rgb(23,48,31)",
                }}
              >
                {o}
              </button>
            ))}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 6 }}>
          <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ ...display, fontWeight: 700, fontSize: 22 }}>₹{item.price}</span>
            {combo && <span style={{ fontSize: 15, color: "rgb(90,99,87)", textDecoration: "line-through" }}>₹{combo.originalPrice}</span>}
          </span>
          <button
            type="button"
            className="bb-btn hover:-translate-y-px"
            onClick={() => add({ id: item.id, name: item.name, price: item.price, kind: "item", option })}
            aria-label={`Add ${item.name} to order`}
            style={{ cursor: "pointer", border: 0, fontFamily: "inherit", fontWeight: 600, fontSize: 15, padding: "10px 18px", borderRadius: 999, minHeight: 44, background: inCart ? "rgb(31,90,53)" : "rgb(230,239,227)", color: inCart ? "rgb(255,255,255)" : "rgb(23,48,31)" }}
          >
            {inCart ? `Added · ${inCart}` : "+ Add"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function MenuSection() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const { menu } = useCatalog();
  const regularItems = menu.filter(item => item.category !== "Combos");
  const combos = getComboItems(menu);
  const items = filter === "All" ? regularItems : filter === "Combos" ? [] : regularItems.filter((m) => m.category === filter);
  const showCombos = filter === "All" || filter === "Combos";
  return (
    <>
      <section className="bb-launches" aria-labelledby="launch-heading">
        <h2 id="launch-heading">New: Jumbo Sandwiches &amp; Wraps</h2>
        <div className="bb-launch-list">
          {getLaunchItems(menu).map(item => (
            <article key={item.id} className="bb-launch-item">
              <img src={item.image} alt={item.name} width={160} height={160} loading="eager" decoding="async" />
              <div>
                <span className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">New</span>
                <h3><VegMark />{item.name}</h3>
                <strong>₹{item.price}</strong>
                <Button asChild variant="link" className="bb-launch-link">
                  <a href={`#menu-item-${item.id}`} onClick={() => setFilter('All')}>See in menu →</a>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    <section id="menu" style={{ maxWidth: 1240, margin: "0 auto", padding: "96px 24px 40px", display: "flex", flexDirection: "column", gap: 36 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 560 }}>
          <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgb(47,107,63)" }}>The menu</span>
          <h2 style={{ ...display, margin: 0, fontWeight: 800, fontSize: "clamp(34px,4vw,52px)", lineHeight: 1.04, letterSpacing: "-0.03em" }}>Fresh bowls, happier moods.</h2>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: "rgb(79,90,76)" }}>Everything is made to order. Macros on every item — eat clean, train hard.</p>
          <p style={{ margin: 0, display: "flex", alignItems: "center", fontSize: 14, fontWeight: 600, color: "rgb(31,90,53)" }}><VegMark />All our food is vegetarian</p>
          <ul aria-label="Our promise" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 8 }}>
            {["0% Preservatives", "No refined sugar", "Macros on every item", "Made fresh daily", "Gym-bag ready"].map((t) => (
              <li key={t} style={{ fontSize: 13, fontWeight: 700, padding: "6px 12px", borderRadius: 999, background: t.startsWith("0%") ? "rgb(31,90,53)" : "rgb(230,239,227)", color: t.startsWith("0%") ? "rgb(255,255,255)" : "rgb(23,48,31)" }}>{t}</li>
            ))}
          </ul>
        </div>
        <div role="group" aria-label="Filter menu" style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 6, borderRadius: 999, background: "rgb(241,232,216)" }}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              style={{ cursor: "pointer", fontFamily: "inherit", fontSize: 15, fontWeight: 600, padding: "10px 18px", minHeight: 44, border: 0, borderRadius: 999, background: filter === f ? "rgb(23,48,31)" : "transparent", color: filter === f ? "rgb(255,255,255)" : "rgb(23,48,31)" }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      {items.length > 0 && <div style={cardGrid}>
        {items.map((i) => (
          <MenuCard key={i.id} item={i} />
        ))}
      </div>}
      {showCombos && <section id="combos" aria-labelledby="combos-heading" style={{ display: "grid", gap: 24 }}>
        <h2 id="combos-heading" style={{ ...display, margin: 0, fontWeight: 800, fontSize: "clamp(30px,3vw,42px)", lineHeight: 1.08, letterSpacing: "-0.03em" }}>Combos</h2>
        {COMBO_GROUPS.map(group => (
          <section key={group} aria-labelledby={`combo-${group.toLowerCase()}-heading`} style={{ display: "grid", gap: 16 }}>
            <h3 id={`combo-${group.toLowerCase()}-heading`} style={{ ...display, margin: 0, fontSize: 24, fontWeight: 700 }}>{group}</h3>
            <div style={cardGrid}>
              {combos.filter(combo => combo.comboGroup === group).map(combo => <MenuCard key={combo.id} item={combo} />)}
            </div>
          </section>
        ))}
      </section>}
      <p style={{ margin: 0, fontSize: 13, color: "rgb(90,99,87)" }}>Nutrition values are approximate.</p>
    </section>
    </>
  );
}

export function AddOnsSection() {
  const { add, lines } = useCart();
  const { addons } = useCatalog();
  return (
    <section id="addons" style={{ padding: "0 24px" }}>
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
              <button
                key={a.id}
                type="button"
                onClick={() => add({ id: a.id, name: a.name, price: a.price, kind: "addon" })}
                aria-label={`Add ${a.name} to order`}
                className="bb-btn hover:-translate-y-px"
                style={{ cursor: "pointer", fontFamily: "inherit", color: "inherit", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, borderRadius: 16, padding: "14px 18px", minHeight: 56, background: qty ? "rgb(47,107,63)" : "rgb(36,69,47)", border: "1px solid rgb(58,95,68)" }}
              >
                <span style={{ fontWeight: 500, fontSize: 16 }}><VegMark />{a.name}{qty ? ` ×${qty}` : ""}{a.protein ? <small style={{ display: "block", fontSize: 12, color: "rgb(201,214,197)" }}>+{a.protein} g protein</small> : null}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong style={{ color: "rgb(244,193,93)" }}>₹{a.price}</strong>
                  <span aria-hidden style={{ width: 26, height: 26, borderRadius: 999, background: "rgb(244,193,93)", color: "rgb(23,48,31)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>+</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CartButton() {
  const { count, total } = useCart();
  if (!count) return null;
  return (
    <Link
      to="/order"
      className="bb-floating-cart"
      style={{ position: "fixed", right: 20, bottom: 20, zIndex: 50, display: "inline-flex", alignItems: "center", gap: 12, padding: "14px 22px", borderRadius: 999, background: "rgb(31,90,53)", color: "rgb(255,255,255)", fontWeight: 600, textDecoration: "none", boxShadow: "rgba(23,48,31,0.3) 0px 10px 30px" }}
    >
      View order · {count} item{count > 1 ? "s" : ""} · ₹{total}
    </Link>
  );
}

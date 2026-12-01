import { Link } from "@tanstack/react-router";
import { INSTAGRAM_URL, OPENING_HOURS, PHONE_DISPLAY, PHONE_E164, WHATSAPP_URL } from "@/lib/public-content";

const display = { fontFamily: '"Bricolage Grotesque", sans-serif' };
const muted = "rgb(90,99,87)";

export function PublicFooter() {
  return (
    <footer style={{ borderTop: "1px solid rgb(228,218,202)" }} id="contact">
      <div style={{ maxWidth: 1240, padding: "48px 24px", margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 320 }}>
          <span style={{ ...display, fontWeight: 800, fontSize: 24, letterSpacing: "-0.02em" }}>Better Bites</span>
          <span style={{ fontSize: 15, color: muted, lineHeight: 1.6 }}>
            Clean food. Good mood. A healthy cloud kitchen serving fresh bowls, rice cakes and sandwiches.
          </span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
          <nav aria-label="Footer" style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 15 }}>
            <strong style={{ fontSize: 13, letterSpacing: "0.1em", textTransform: "uppercase", color: muted }}>Explore</strong>
            <Link to="/" hash="menu">Menu</Link>
            <Link to="/subscription">Gym plans</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
          </nav>
          <address style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 15, fontStyle: "normal" }}>
            <strong style={{ fontSize: 13, letterSpacing: "0.1em", textTransform: "uppercase", color: muted }}>Contact</strong>
            <a href={`tel:${PHONE_E164}`}>Call {PHONE_DISPLAY}</a>
            <a href={`${WHATSAPP_URL}?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20place%20an%20order.`} rel="noopener" target="_blank">
              WhatsApp {PHONE_DISPLAY}
            </a>
            <a href={INSTAGRAM_URL} rel="noopener" target="_blank">Instagram @betterbites_solan</a>
            <span>{OPENING_HOURS}</span>
            <span>Solan, Himachal Pradesh</span>
            <a href="https://zomato.onelink.me/xqzv/dbf351gm" rel="noopener" target="_blank">Zomato: Better Bites, Solan</a>
          </address>
        </div>
      </div>
      <div style={{ maxWidth: 1240, padding: "0 24px 36px", fontSize: 14, color: muted, margin: "0 auto" }}>
        © 2026 Better Bites. All rights reserved.
      </div>
    </footer>
  );
}

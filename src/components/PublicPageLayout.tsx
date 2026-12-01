import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.jpg.asset.json";
import { PublicFooter } from "./PublicFooter";

const display = { fontFamily: '"Bricolage Grotesque", sans-serif' };

export function PublicPageLayout({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "rgb(251,247,239)", color: "rgb(23,48,31)", fontFamily: '"DM Sans", system-ui, sans-serif' }}>
      <header style={{ maxWidth: 1080, margin: "0 auto", padding: "22px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "inherit" }}>
          <img src={logo.url} alt="Better Bites logo" width={56} height={56} style={{ borderRadius: 999, display: "block" }} />
          <span style={{ ...display, fontWeight: 800, fontSize: 24 }}>Better Bites</span>
        </Link>
        <Link to="/" style={{ fontWeight: 600, color: "rgb(31,90,53)" }}>← Back to home</Link>
      </header>
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "64px 24px 88px" }}>
        <span style={{ color: "rgb(47,107,63)", fontSize: 14, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>{eyebrow}</span>
        <h1 style={{ ...display, fontSize: "clamp(38px,6vw,64px)", lineHeight: 1.04, letterSpacing: "-0.03em", margin: "14px 0 32px" }}>{title}</h1>
        <div style={{ display: "grid", gap: 24, fontSize: 17, lineHeight: 1.75 }}>{children}</div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ background: "rgb(255,255,255)", border: "1px solid rgb(236,227,211)", borderRadius: 24, padding: "clamp(22px,4vw,32px)" }}>
      <h2 style={{ ...display, fontSize: 26, margin: "0 0 12px" }}>{title}</h2>
      <div style={{ margin: 0, color: "rgb(79,90,76)" }}>{children}</div>
    </section>
  );
}

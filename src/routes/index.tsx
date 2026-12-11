import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MenuSection, AddOnsSection, CartButton } from "@/components/MenuSection";
import { catalogOptions } from "@/lib/catalog";
import wordmark from "@/assets/logo-wordmark.png.asset.json";
import logo from "@/assets/logo.jpg.asset.json";
import bestProtein from "@/assets/best-protein-bowl.jpg";
import bestChia from "@/assets/best-chia.jpg";
import bestChoco from "@/assets/best-choco-oats.jpg";
import capturedCSS from "../styles/site.css?raw";
import ogPreview from "@/assets/og-preview.mp4.asset.json";
import { HomepageFAQ, MobileOrderBar, VegMark } from "@/components/HomepageAdditions";
import { FAQ_SCHEMA, RESTAURANT_SCHEMA } from "@/lib/homepage";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InstallAppButton } from "@/components/InstallAppButton";
import { GetAppBanner } from "@/components/GetAppBanner";

const ogVideoUrl = `https://dailybetterbites.com${ogPreview.url}`;

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    meta: [
      { title: "Better Bites — Healthy bowls, rice cakes & sandwiches" },
      {
        name: "description",
        content:
          "Order fresh protein bowls, peanut butter rice cakes and sandwiches from Better Bites. Delivery only to Solan, Himachal Pradesh, PIN 173212.",
      },
      { property: "og:title", content: "Better Bites Solan — Fresh bowls, rice cakes & sandwiches" },
      {
        property: "og:description",
        content:
          "Fresh bowls, peanut butter rice cakes and sandwiches from Better Bites, made to order and delivered only to Solan, Himachal Pradesh, PIN 173212.",
      },
      { property: "og:image", content: "https://dailybetterbites.com/better-bites-protein-bowl.jpg" },
      { name: "twitter:image", content: "https://dailybetterbites.com/better-bites-protein-bowl.jpg" },
      { property: "og:video", content: ogVideoUrl },
      { property: "og:video:secure_url", content: ogVideoUrl },
      { property: "og:video:type", content: "video/mp4" },
      { property: "og:video:width", content: "1200" },
      { property: "og:video:height", content: "630" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://dailybetterbites.com/" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify(RESTAURANT_SCHEMA),
    }, { type: "application/ld+json", children: JSON.stringify(FAQ_SCHEMA) }],
  }),
  staticData: { sitemap: true, importedDocument: { html: { lang: "en" }, body: {} } },
  component: Index,
});

function Index() {
  const headerRef = useRef<HTMLElement>(null);
  const [navigationOpen, setNavigationOpen] = useState(false);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const update = () => document.documentElement.style.setProperty('--bb-header-height', `${header.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <style>{capturedCSS}</style>
      <div id="dc-root" className="bb-homepage">
        <div className="sc-host">
          <div
            className="[color:rgb(23,_48,_31)] [min-height:100vh]"
            style={{ fontFamily: '"DM Sans", system-ui, sans-serif', background: "rgb(251, 247, 239)" }}
          >
            <header ref={headerRef}
              className="bb-site-header max-w-[1240px] [padding:22px_24px] flex-wrap items-center justify-between [gap:16px]"
              style={{ margin: "0px auto", display: "flex" }}
            >
              <a
                className="items-center [gap:10px] [text-decoration:none]"
                style={{ display: "flex", color: "rgb(23, 48, 31)" }}
                href="#top"
              >
                <img
                  src={logo.url}
                  alt="Better Bites logo"
                  width="56"
                  height="56"
                  style={{ borderRadius: "999px", display: "block" }}
                />
                <img
                  src={wordmark.url}
                  alt="Better Bites"
                  width="640"
                  height="299"
                  loading="eager"
                  decoding="async"
                  className="bb-wordmark"
                />
              </a>
              <Button className="bb-nav-toggle" variant="ghost" size="icon" aria-label={navigationOpen ? "Close navigation" : "Open navigation"} aria-expanded={navigationOpen} aria-controls="main-navigation" onClick={() => setNavigationOpen(!navigationOpen)}>{navigationOpen ? <X /> : <Menu />}</Button>
              <nav id="main-navigation" data-open={navigationOpen} onClick={() => setNavigationOpen(false)}
                className="bb-nav flex-wrap items-center [gap:28px] [font-size:16px] [font-weight:500]"
                style={{ display: "flex" }}
                aria-label="Main"
              >
                <a className={"[&:hover]:underline-offset-4"} href="#menu">
                  Menu
                </a>
                <a className={"[&:hover]:underline-offset-4"} href="/subscription">
                  Gym Plans
                </a>
                <a className={"[&:hover]:underline-offset-4"} href="#how">
                  How it works
                </a>
                <a className={"[&:hover]:underline-offset-4"} href="#addons">
                  Add-ons
                </a>
                <a className={"[&:hover]:underline-offset-4"} href="#contact">
                  Contact
                </a>
                <a className={"[&:hover]:underline-offset-4"} href="/my-orders">
                  Order updates
                </a>
                <a
                  className={
                    "bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:underline-offset-4 [&:hover]:[transform:translateY(-1px)] [padding:12px_22px] [border-radius:999px] [font-weight:600] min-h-[44px] box-border items-center"
                  }
                  style={{
                    textDecoration: "none",
                    background: "rgb(31, 90, 53)",
                    color: "rgb(255, 255, 255)",
                    display: "inline-flex",
                  }}
                  href="/order"
                >
                  Order now
                </a>
              </nav>
            </header>
            <GetAppBanner />
            <ImportedSectionHealthyFoodThatActually />
            <ImportedSectionOurPromise />
            <section style={{ maxWidth: 1240, margin: "0 auto", padding: "48px 24px 0" }}>
              <a
                href="/subscription"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  background: "rgb(23,48,31)",
                  color: "rgb(251,247,239)",
                  borderRadius: 28,
                  padding: "28px 32px",
                  textDecoration: "none",
                  border: "2px solid rgb(232,163,23)",
                }}
              >
                <div>
                  <div style={{ color: "rgb(232,163,23)", fontWeight: 800, fontSize: 13, letterSpacing: "0.08em" }}>
                    ★ STAR SELLER
                  </div>
                  <div style={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 800, fontSize: 30 }}>
                    Gym Lovers Monthly Plan
                  </div>
                  <div style={{ opacity: 0.8 }}>26 high-protein meals a month from ₹2,999</div>
                </div>
                <span
                  style={{
                    background: "rgb(232,163,23)",
                    color: "rgb(23,48,31)",
                    fontWeight: 700,
                    padding: "14px 24px",
                    borderRadius: 999,
                  }}
                >
                  View plans →
                </span>
              </a>
            </section>
            <MenuSection />
            <ImportedSectionGoodFoodInThree />
            <AddOnsSection />
            <CartButton />
            <HomepageFAQ />
            <ImportedSectionHungryForSomethingBetter />
            <footer className="[border-top:1px_solid_rgb(228,_218,_202)]" id="contact">
              <div
                className="max-w-[1240px] [padding:48px_24px] flex-wrap justify-between [gap:32px]"
                style={{ margin: "0px auto", display: "flex" }}
              >
                <div className="flex-col [gap:10px] max-w-[320px]" style={{ display: "flex" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <img
                      src={logo.url}
                      alt="Better Bites logo"
                      width="56"
                      height="56"
                      style={{ borderRadius: "999px", display: "block" }}
                    />
                    <img
                      src={wordmark.url}
                      alt="Better Bites"
                      width="640"
                      height="299"
                      loading="eager"
                      decoding="async"
                      className="bb-wordmark"
                    />
                  </div>
                  <span className="[font-size:15px] [color:rgb(90,_99,_87)] [line-height:1.6]">
                    Clean food. Good mood. A healthy cloud kitchen serving fresh bowls, rice cakes and sandwiches.
                  </span>
                </div>
                <div className="flex-wrap [gap:56px]" style={{ display: "flex" }}>
                  <div className="flex-col [gap:10px] [font-size:15px]" style={{ display: "flex" }}>
                    <strong className="[font-size:13px] [letter-spacing:0.1em] uppercase [color:rgb(90,_99,_87)]">
                      Explore
                    </strong>
                    <a href="#menu">Menu</a>
                    <a href="#how">How it works</a>
                    <a href="#addons">Add-ons</a>
                    <a href="#faq">FAQ</a>
                  </div>
                  <div className="flex-col [gap:10px] [font-size:15px]" style={{ display: "flex" }}>
                    <strong className="[font-size:13px] [letter-spacing:0.1em] uppercase [color:rgb(90,_99,_87)]">
                      Contact
                    </strong>
                    <a
                      href="https://wa.me/917018614926?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20place%20an%20order."
                      rel="noopener"
                      target="_blank"
                    >
                      WhatsApp +91 70186 14926
                    </a>
                    <a href="https://instagram.com/betterbites_solan" rel="noopener" target="_blank">
                      Instagram @betterbites_solan
                    </a>
                    <a href="https://zomato.onelink.me/xqzv/dbf351gm" rel="noopener" target="_blank">
                      Zomato: Better Bites, Solan
                    </a>
                  </div>
                </div>
              </div>
              <div
                className="max-w-[1240px] [padding:0px_24px_36px] [font-size:14px] [color:rgb(90,_99,_87)]"
                style={{ margin: "0px auto" }}
              >
                <div>© 2026 Better Bites. All rights reserved.</div>
                <div>FSSAI Regd. No. 20926011001401 · GSTIN 02CPGPP0841F1ZA</div>
                <a href="/my-orders" className="mt-3 inline-flex min-h-11 items-center font-medium text-primary">Order updates on WhatsApp</a>
                <InstallAppButton />
              </div>
            </footer>
            <MobileOrderBar />
          </div>
        </div>
      </div>
    </>
  );
}

function ImportedSectionHealthyFoodThatActually() {
  return (
    <section
      className="bb-hero max-w-[1240px] [padding:40px_24px_72px] flex-wrap items-center [gap:56px]"
      style={{ margin: "0px auto", display: "flex" }}
      id="top"
    >
      <div
        className="[min-width:0px] [gap:26px]"
        style={{ flex: "1 1 460px", display: "flex", flexDirection: "column" }}
      >
        <span
          className="self-start items-center [gap:8px] [color:rgb(36,_80,_47)] [font-size:14px] [font-weight:600] [padding:8px_14px] [border-radius:999px]"
          style={{ display: "inline-flex", background: "rgb(230, 239, 227)" }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 12l4 4 10-10" />
          </svg>
          100% Vegetarian Healthy cloud kitchen · Made fresh to order
        </span>
        <h1
          className="[font-weight:800] [font-size:clamp(44px,_6vw,_80px)] [line-height:0.98] [letter-spacing:-0.035em]"
          style={{ margin: "0px", fontFamily: '"Bricolage Grotesque", sans-serif' }}
        >
          Healthy food that actually tastes <span className="[color:rgb(47,_107,_63)]">better.</span>
        </h1>
        <p
          className="[font-size:19px] [line-height:1.6] [color:rgb(79,_90,_76)] max-w-[520px]"
          style={{ margin: "0px" }}
        >
          Fruit bowls, oat bowls, rice cakes and multigrain sandwiches — made with real ingredients, natural sweeteners
          and zero preservatives. Delivered fresh only to Solan, Himachal Pradesh, PIN 173212.
        </p>
        <p className="bb-sparkling-offer">
          <span className="bb-offer-sparkle" aria-hidden="true">✦</span>
          <span>15% off on all orders above ₹200</span>
          <span className="bb-offer-sparkle" aria-hidden="true">✦</span>
        </p>
        <div className="flex-wrap [gap:14px] items-center" style={{ display: "flex" }}>
          <a
            className={
              "bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [padding:16px_30px] [border-radius:999px] [font-weight:600] [font-size:17px] items-center [gap:10px] min-h-[52px] box-border"
            }
            style={{ background: "rgb(31, 90, 53)", color: "rgb(255, 255, 255)", display: "inline-flex" }}
            href="/order"
          >
            Order now
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
          <a
            className={
              "bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [padding:15px_28px] [font-weight:600] [font-size:17px] min-h-[52px] box-border items-center"
            }
            style={{
              color: "rgb(23, 48, 31)",
              borderRadius: "999px",
              border: "1.5px solid rgb(23, 48, 31)",
              display: "inline-flex",
            }}
            href="#menu"
          >
            See the menu
          </a>
        </div>
        <div className="flex-wrap [gap:28px] pt-[8px]" style={{ display: "flex" }}>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <span
              className="[font-weight:700] [font-size:28px]"
              style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
            >
              ₹100+
            </span>
            <span className="[font-size:14px] [color:rgb(90,_99,_87)]">Meals starting at</span>
          </div>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <span
              className="[font-weight:700] [font-size:28px]"
              style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
            >
              20+
            </span>
            <span className="[font-size:14px] [color:rgb(90,_99,_87)]">Bowls, Subs &amp; Sandwiches</span>
          </div>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <span
              className="[font-weight:700] [font-size:28px]"
              style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
            >
              0
            </span>
            <span className="[font-size:14px] [color:rgb(90,_99,_87)]">Preservatives</span>
          </div>
        </div>
      </div>
      <div
        className="bb-hero-media [flex:1_1_460px] [min-width:0px] [grid-template-columns:repeat(2,_minmax(0px,_1fr))] [gap:16px]"
        style={{ display: "grid" }}
      >
        <div
          className="[grid-column:span_2] relative [border-radius:28px] [overflow:hidden]"
          style={{ background: "rgb(241, 232, 216)", height: "340px" }}
        >
          <img
            className="[width:100%] object-cover"
            style={{ height: "100%", display: "block" }}
            width={1024} height={1024} loading="eager" decoding="async" fetchPriority="high"
            src={bestProtein}
            alt="Protein fruit bowl with Greek yogurt, strawberries, blueberries, banana and nuts"
          />
          <div
            className="absolute left-[18px] bottom-[18px] [border-radius:16px] [padding:12px_16px] items-center [gap:14px] [box-shadow:rgba(23,_48,_31,_0.14)_0px_8px_24px]"
            style={{ background: "rgb(255, 255, 255)", display: "flex" }}
          >
            <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
              <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.08em] uppercase [color:rgb(90,_99,_87)]">
                Bestseller
              </span>
              <span
                className="[font-weight:700] [font-size:18px]"
                style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
              >
                <VegMark />Protein Fruit Bowl
              </span>
            </div>
            <span
              className="[color:rgb(23,_48,_31)] [font-weight:700] [padding:6px_12px] [border-radius:999px] [font-size:16px]"
              style={{ background: "rgb(252, 231, 190)" }}
            >
              ₹200
            </span>
          </div>
        </div>
        <div
          className="[border-radius:24px] [overflow:hidden]"
          style={{ background: "rgb(241, 232, 216)", height: "200px" }}
        >
          <img
            className="[width:100%] object-cover"
            style={{ height: "100%", display: "block" }}
            width={1024} height={1024} loading="lazy" decoding="async"
            src={bestChia}
            alt="Chia pudding fruit bowl in a glass jar"
          />
        </div>
        <div
          className="[border-radius:24px] [overflow:hidden]"
          style={{ background: "rgb(241, 232, 216)", height: "200px" }}
        >
          <img
            className="[width:100%] object-cover"
            style={{ height: "100%", display: "block" }}
            width={1024} height={1024} loading="lazy" decoding="async"
            src={bestChoco}
            alt="Chocolate oats fruit bowl with chocolate drizzle"
          />
        </div>
      </div>
    </section>
  );
}

function ImportedSectionOurPromise() {
  return (
    <section className="[color:rgb(251,_247,_239)]" style={{ background: "rgb(23, 48, 31)" }} aria-label="Our promise">
      <div
        className="max-w-[1240px] [padding:36px_24px] grid-cols-[repeat(auto-fit,_minmax(220px,_1fr))] [gap:24px]"
        style={{ margin: "0px auto", display: "grid" }}
      >
        <div className="items-center [gap:14px]" style={{ display: "flex" }}>
          <span
            className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]"
            style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F4C15D"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 1 9.5A7 7 0 0 1 11 20z" />
              <path d="M2 21c0-3 1.9-5.4 5.2-6.1" />
            </svg>
          </span>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <strong className="[font-size:17px]">Fresh ingredients</strong>
            <span className="[font-size:14px] [color:rgb(201,_214,_197)]">Seasonal fruit, prepped daily</span>
          </div>
        </div>
        <div className="items-center [gap:14px]" style={{ display: "flex" }}>
          <span
            className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]"
            style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F4C15D"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" />
            </svg>
          </span>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <strong className="[font-size:17px]">Natural sweeteners</strong>
            <span className="[font-size:14px] [color:rgb(201,_214,_197)]">Honey &amp; fruit, no refined sugar</span>
          </div>
        </div>
        <div className="items-center [gap:14px]" style={{ display: "flex" }}>
          <span
            className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]"
            style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F4C15D"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M5.6 5.6l12.8 12.8" />
            </svg>
          </span>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <strong className="[font-size:17px]">No preservatives</strong>
            <span className="[font-size:14px] [color:rgb(201,_214,_197)]">Made when you order</span>
          </div>
        </div>
        <div className="items-center [gap:14px]" style={{ display: "flex" }}>
          <span
            className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]"
            style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F4C15D"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" />
            </svg>
          </span>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <strong className="[font-size:17px]">Nutritious &amp; filling</strong>
            <span className="[font-size:14px] [color:rgb(201,_214,_197)]">Oats, nuts, seeds &amp; protein</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionGoodFoodInThree() {
  return (
    <section
      className="max-w-[1240px] [padding:80px_24px] flex-col [gap:40px]"
      style={{ margin: "0px auto", display: "flex" }}
      id="how"
    >
      <div className="flex-col [gap:12px] max-w-[560px]" style={{ display: "flex" }}>
        <span className="[font-size:14px] [font-weight:600] [letter-spacing:0.12em] uppercase [color:rgb(47,_107,_63)]">
          How it works
        </span>
        <h2
          className="[font-weight:800] [font-size:clamp(34px,_4vw,_52px)] [line-height:1.04] [letter-spacing:-0.03em]"
          style={{ margin: "0px", fontFamily: '"Bricolage Grotesque", sans-serif' }}
        >
          Good food in three easy steps.
        </h2>
      </div>
      <div className="grid-cols-[repeat(auto-fit,_minmax(260px,_1fr))] [gap:24px]" style={{ display: "grid" }}>
        <div
          className="[border-radius:24px] [padding:32px] flex-col [gap:14px]"
          style={{ background: "rgb(241, 232, 216)", display: "flex" }}
        >
          <span
            className="[font-weight:800] [font-size:44px] [color:rgb(47,_107,_63)] [line-height:1]"
            style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
          >
            01
          </span>
          <h3
            className="[font-weight:700] [font-size:24px]"
            style={{ margin: "0px", fontFamily: '"Bricolage Grotesque", sans-serif' }}
          >
            Pick your bite
          </h3>
          <p className="[font-size:16px] [line-height:1.6] [color:rgb(79,_90,_76)]" style={{ margin: "0px" }}>
            Choose a bowl, rice cake stack or sandwich — and top it up with extra fruit, nuts or peanut butter.
          </p>
        </div>
        <div
          className="[border-radius:24px] [padding:32px] flex-col [gap:14px]"
          style={{ background: "rgb(241, 232, 216)", display: "flex" }}
        >
          <span
            className="[font-weight:800] [font-size:44px] [color:rgb(47,_107,_63)] [line-height:1]"
            style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
          >
            02
          </span>
          <h3
            className="[font-weight:700] [font-size:24px]"
            style={{ margin: "0px", fontFamily: '"Bricolage Grotesque", sans-serif' }}
          >
            We make it fresh
          </h3>
          <p className="[font-size:16px] [line-height:1.6] [color:rgb(79,_90,_76)]" style={{ margin: "0px" }}>
            Your order is prepared in our cloud kitchen only after you place it. Nothing sits on a shelf.
          </p>
        </div>
        <div
          className="[border-radius:24px] [padding:32px] flex-col [gap:14px]"
          style={{ background: "rgb(241, 232, 216)", display: "flex" }}
        >
          <span
            className="[font-weight:800] [font-size:44px] [color:rgb(47,_107,_63)] [line-height:1]"
            style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
          >
            03
          </span>
          <h3
            className="[font-weight:700] [font-size:24px]"
            style={{ margin: "0px", fontFamily: '"Bricolage Grotesque", sans-serif' }}
          >
            Delivered to you
          </h3>
          <p className="[font-size:16px] [line-height:1.6] [color:rgb(79,_90,_76)]" style={{ margin: "0px" }}>
            Packed with care and sent straight to your door, ready to enjoy.
          </p>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionHungryForSomethingBetter() {
  return (
    <section
      className="max-w-[1240px] [padding:112px_24px_96px] flex-col items-center text-center [gap:22px]"
      style={{ margin: "0px auto", display: "flex" }}
      id="order"
    >
      <h2
        className="[font-weight:800] [font-size:clamp(38px,_5vw,_68px)] [line-height:1] [letter-spacing:-0.035em] max-w-[820px]"
        style={{ margin: "0px", fontFamily: '"Bricolage Grotesque", sans-serif' }}
      >
        Hungry for something <span className="[color:rgb(47,_107,_63)]">better?</span>
      </h2>
      <p className="[font-size:18px] [line-height:1.6] [color:rgb(79,_90,_76)] max-w-[560px]" style={{ margin: "0px" }}>
        Order your bowl now — made fresh and delivered only to Solan, Himachal Pradesh, PIN 173212
      </p>
      <div className="flex-wrap justify-center [gap:14px] pt-[6px]" style={{ display: "flex" }}>
        <a
          className={
            "bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [padding:18px_34px] [border-radius:999px] [font-weight:600] [font-size:18px] items-center [gap:10px] min-h-[56px] box-border"
          }
          style={{ background: "rgb(31, 90, 53)", color: "rgb(255, 255, 255)", display: "inline-flex" }}
          href="/order"
        >
          Order now
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
      <p className="text-[16px] font-bold text-destructive" style={{ margin: "0px" }}>
        Open 7:30 AM- 7:30 PM
      </p>
      <div
        className="flex-wrap justify-center items-center [gap:10px] pt-[10px]"
        style={{ display: "flex" }}
        aria-label="Also available on"
      >
        <a
          href="https://zomato.onelink.me/xqzv/dbf351gm"
          rel="noopener"
          target="_blank"
          aria-label="Order Better Bites on Zomato"
          className="bb-btn [&:hover]:[transform:translateY(-2px)] [&:hover]:[box-shadow:rgba(226,55,68,0.45)_0px_10px_28px] items-center [gap:14px] [padding:16px_34px] min-h-[64px] [text-decoration:none] [transition:all_.2s]"
          style={{
            display: "inline-flex",
            background: "rgb(226, 55, 68)",
            color: "rgb(255, 255, 255)",
            borderRadius: "999px",
            boxShadow: "rgba(226,55,68,0.3) 0px 6px 18px",
          }}
        >
          <span className="flex flex-col items-start [line-height:1.1]">
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.08em] uppercase [opacity:0.9]">
              Order on
            </span>
            <span
              className="[font-size:30px] [font-weight:800] [font-style:italic] [letter-spacing:-0.03em]"
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            >
              zomato
            </span>
          </span>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
        <a
          href="https://www.swiggy.com/menu/1482686?source=sharing"
          rel="noopener"
          target="_blank"
          aria-label="Order Better Bites on Swiggy"
          className="bb-btn [&:hover]:[transform:translateY(-2px)] [&:hover]:[box-shadow:rgba(252,128,25,0.45)_0px_10px_28px] items-center [gap:14px] [padding:16px_34px] min-h-[64px] [text-decoration:none] [transition:all_.2s]"
          style={{
            display: "inline-flex",
            background: "rgb(252, 128, 25)",
            color: "rgb(255, 255, 255)",
            borderRadius: "999px",
            boxShadow: "rgba(252,128,25,0.3) 0px 6px 18px",
          }}
        >
          <span className="flex flex-col items-start [line-height:1.1]">
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.08em] uppercase [opacity:0.9]">
              Order on
            </span>
            <span
              className="[font-size:30px] [font-weight:800] [font-style:italic] [letter-spacing:-0.03em]"
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            >
              swiggy
            </span>
          </span>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </section>
  );
}

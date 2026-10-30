import { createFileRoute } from "@tanstack/react-router";
import capturedCSS from "../styles/site.css?raw";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Better Bites — Home" }] }),
  staticData: { importedDocument: { html: { "lang": "en" }, body: {  } } },
  component: Index,
});

function Index() {
  return (
    <>
      <style>{capturedCSS}</style>
      <div id="dc-root">
        <div className="sc-host">
          <div className="[color:rgb(23,_48,_31)] [min-height:100vh]" style={{ fontFamily: "\"DM Sans\", system-ui, sans-serif", background: "rgb(251, 247, 239)" }}>
            <header className="max-w-[1240px] [padding:22px_24px] flex-wrap items-center justify-between [gap:16px]" style={{ margin: "0px auto", display: "flex" }}>
              <a className="items-center [gap:10px] [text-decoration:none]" style={{ display: "flex", color: "rgb(23, 48, 31)" }} href="#top">
                <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
                  <circle cx="17" cy="17" r="17" fill="#17301F" />
                  <path d="M10 21c0-6 5-10 14-10-1 8-5 13-11 13-1.5 0-2.5-.5-3-1" stroke="#F4C15D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M11 23c3-4 6-6 9-7.5" stroke="#F4C15D" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="[font-weight:800] [font-size:24px] [letter-spacing:-0.02em]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Better Bites</span>
              </a>
              <nav className="bb-nav flex-wrap items-center [gap:28px] [font-size:16px] [font-weight:500]" style={{ display: "flex" }} aria-label="Main">
                <a className={"[&:hover]:underline-offset-4"} href="#menu">Menu</a>
                <a className={"[&:hover]:underline-offset-4"} href="#how">How it works</a>
                <a className={"[&:hover]:underline-offset-4"} href="#addons">Add-ons</a>
                <a className={"[&:hover]:underline-offset-4"} href="#contact">Contact</a>
                <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:underline-offset-4 [&:hover]:[transform:translateY(-1px)] [padding:12px_22px] [border-radius:999px] [font-weight:600] min-h-[44px] box-border items-center"} style={{ textDecoration: "none", background: "rgb(31, 90, 53)", color: "rgb(255, 255, 255)", display: "inline-flex" }} href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20place%20an%20order." rel="noopener" target="_blank">Order now</a>
              </nav>
            </header>
            <ImportedSectionHealthyFoodThatActually />
            <ImportedSectionOurPromise />
            <ImportedSectionFreshBowlsHappierMoods />
            <ImportedSectionGoodFoodInThree />
            <ImportedSectionMakeItYours />
            <ImportedSectionHungryForSomethingBetter />
            <footer className="[border-top:1px_solid_rgb(228,_218,_202)]" id="contact">
              <div className="max-w-[1240px] [padding:48px_24px] flex-wrap justify-between [gap:32px]" style={{ margin: "0px auto", display: "flex" }}>
                <div className="flex-col [gap:10px] max-w-[320px]" style={{ display: "flex" }}>
                  <span className="[font-weight:800] [font-size:24px] [letter-spacing:-0.02em]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Better Bites</span>
                  <span className="[font-size:15px] [color:rgb(90,_99,_87)] [line-height:1.6]">Clean food. Good mood. A healthy cloud kitchen serving fresh bowls, rice cakes and sandwiches.</span>
                </div>
                <div className="flex-wrap [gap:56px]" style={{ display: "flex" }}>
                  <div className="flex-col [gap:10px] [font-size:15px]" style={{ display: "flex" }}>
                    <strong className="[font-size:13px] [letter-spacing:0.1em] uppercase [color:rgb(90,_99,_87)]">Explore</strong>
                    <a href="#menu">Menu</a>
                    <a href="#how">How it works</a>
                    <a href="#addons">Add-ons</a>
                  </div>
                  <div className="flex-col [gap:10px] [font-size:15px]" style={{ display: "flex" }}>
                    <strong className="[font-size:13px] [letter-spacing:0.1em] uppercase [color:rgb(90,_99,_87)]">Contact</strong>
                    <a href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20place%20an%20order." rel="noopener" target="_blank">WhatsApp +91 82610 69900</a>
                    <span>[EMAIL]</span>
                    <span>Instagram [@HANDLE]</span>
                  </div>
                </div>
              </div>
              <div className="max-w-[1240px] [padding:0px_24px_36px] [font-size:14px] [color:rgb(90,_99,_87)]" style={{ margin: "0px auto" }}>© 2026 Better Bites. All rights reserved.</div>
            </footer>
          </div>
        </div>
      </div>
    </>
  );
}

function ImportedSectionHealthyFoodThatActually() {
  return (
    <section className="max-w-[1240px] [padding:40px_24px_72px] flex-wrap items-center [gap:56px]" style={{ margin: "0px auto", display: "flex" }} id="top">
      <div className="[min-width:0px] [gap:26px]" style={{ flex: "1 1 460px", display: "flex", flexDirection: "column" }}>
        <span className="self-start items-center [gap:8px] [color:rgb(36,_80,_47)] [font-size:14px] [font-weight:600] [padding:8px_14px] [border-radius:999px]" style={{ display: "inline-flex", background: "rgb(230, 239, 227)" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12l4 4 10-10" /></svg>
    Healthy cloud kitchen · Made fresh to order
    </span>
        <h1 className="[font-weight:800] [font-size:clamp(44px,_6vw,_80px)] [line-height:0.98] [letter-spacing:-0.035em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Healthy food that actually tastes <span className="[color:rgb(47,_107,_63)]">better.</span></h1>
        <p className="[font-size:19px] [line-height:1.6] [color:rgb(79,_90,_76)] max-w-[520px]" style={{ margin: "0px" }}>Fruit bowls, oat bowls, rice cakes and multigrain sandwiches — made with real ingredients, natural sweeteners and zero preservatives. Delivered fresh to your door.</p>
        <div className="flex-wrap [gap:14px] items-center" style={{ display: "flex" }}>
          <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [padding:16px_30px] [border-radius:999px] [font-weight:600] [font-size:17px] items-center [gap:10px] min-h-[52px] box-border"} style={{ background: "rgb(31, 90, 53)", color: "rgb(255, 255, 255)", display: "inline-flex" }} href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20place%20an%20order." rel="noopener" target="_blank">Order now
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
          <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [padding:15px_28px] [font-weight:600] [font-size:17px] min-h-[52px] box-border items-center"} style={{ color: "rgb(23, 48, 31)", borderRadius: "999px", border: "1.5px solid rgb(23, 48, 31)", display: "inline-flex" }} href="#menu">See the menu</a>
        </div>
        <div className="flex-wrap [gap:28px] pt-[8px]" style={{ display: "flex" }}>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <span className="[font-weight:700] [font-size:28px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹130+</span>
            <span className="[font-size:14px] [color:rgb(90,_99,_87)]">Meals starting at</span>
          </div>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <span className="[font-weight:700] [font-size:28px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>13</span>
            <span className="[font-size:14px] [color:rgb(90,_99,_87)]">Bowls, stacks &amp; sandwiches</span>
          </div>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <span className="[font-weight:700] [font-size:28px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>0</span>
            <span className="[font-size:14px] [color:rgb(90,_99,_87)]">Preservatives</span>
          </div>
        </div>
      </div>
      <div className="[flex:1_1_460px] [min-width:0px] [grid-template-columns:repeat(2,_minmax(0px,_1fr))] [gap:16px]" style={{ display: "grid" }}>
        <div className="[grid-column:span_2] relative [border-radius:28px] [overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "340px" }}>
          <img className="[width:100%] object-cover" style={{ height: "100%", display: "block" }} src="/site-assets/e2d79e03ed3899ba.webp" alt="Protein fruit bowl with Greek yogurt, strawberries, blueberries, banana and nuts" />
          <div className="absolute left-[18px] bottom-[18px] [border-radius:16px] [padding:12px_16px] items-center [gap:14px] [box-shadow:rgba(23,_48,_31,_0.14)_0px_8px_24px]" style={{ background: "rgb(255, 255, 255)", display: "flex" }}>
            <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
              <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.08em] uppercase [color:rgb(90,_99,_87)]">Bestseller</span>
              <span className="[font-weight:700] [font-size:18px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Protein Fruit Bowl</span>
            </div>
            <span className="[color:rgb(23,_48,_31)] [font-weight:700] [padding:6px_12px] [border-radius:999px] [font-size:16px]" style={{ background: "rgb(252, 231, 190)" }}>₹230</span>
          </div>
        </div>
        <div className="[border-radius:24px] [overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
          <img className="[width:100%] object-cover" style={{ height: "100%", display: "block" }} src="/site-assets/300daeaffe46c395.webp" alt="Chia pudding fruit bowl in a glass jar" />
        </div>
        <div className="[border-radius:24px] [overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
          <img className="[width:100%] object-cover" style={{ height: "100%", display: "block" }} src="/site-assets/883a5ba0635d6bf2.webp" alt="Chocolate oats fruit bowl with chocolate drizzle" />
        </div>
      </div>
    </section>
  );
}

function ImportedSectionOurPromise() {
  return (
    <section className="[color:rgb(251,_247,_239)]" style={{ background: "rgb(23, 48, 31)" }} aria-label="Our promise">
      <div className="max-w-[1240px] [padding:36px_24px] grid-cols-[repeat(auto-fit,_minmax(220px,_1fr))] [gap:24px]" style={{ margin: "0px auto", display: "grid" }}>
        <div className="items-center [gap:14px]" style={{ display: "flex" }}>
          <span className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]" style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F4C15D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
          <span className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]" style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F4C15D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" />
            </svg>
          </span>
          <div className="flex-col [gap:2px]" style={{ display: "flex" }}>
            <strong className="[font-size:17px]">Natural sweeteners</strong>
            <span className="[font-size:14px] [color:rgb(201,_214,_197)]">Honey &amp; fruit, no refined sugar</span>
          </div>
        </div>
        <div className="items-center [gap:14px]" style={{ display: "flex" }}>
          <span className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]" style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F4C15D" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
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
          <span className="w-[48px] [border-radius:14px] items-center justify-center [flex:0_0_auto]" style={{ height: "48px", background: "rgb(36, 69, 47)", display: "inline-flex" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F4C15D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

function ImportedSectionFreshBowlsHappierMoods() {
  return (
    <section className="max-w-[1240px] [padding:96px_24px_40px] flex-col [gap:36px]" style={{ margin: "0px auto", display: "flex" }} id="menu">
      <div className="flex-wrap items-end justify-between [gap:24px]" style={{ display: "flex" }}>
        <div className="flex-col [gap:12px] max-w-[560px]" style={{ display: "flex" }}>
          <span className="[font-size:14px] [font-weight:600] [letter-spacing:0.12em] uppercase [color:rgb(47,_107,_63)]">The menu</span>
          <h2 className="[font-weight:800] [font-size:clamp(34px,_4vw,_52px)] [line-height:1.04] [letter-spacing:-0.03em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Fresh bowls, happier moods.</h2>
          <p className="[font-size:17px] [line-height:1.6] [color:rgb(79,_90,_76)]" style={{ margin: "0px" }}>Everything is made to order. Pick a favourite, then make it yours with add-ons.</p>
        </div>
        <div className="flex-wrap [gap:8px] [padding:6px] [border-radius:999px]" style={{ display: "flex", background: "rgb(241, 232, 216)" }} role="group" aria-label="Filter menu">
          <button className="[cursor:pointer] [font-family:inherit] [font-size:15px] [font-weight:600] [padding:10px_18px] min-h-[44px] [color:rgb(255,_255,_255)]" style={{ border: "0px", borderRadius: "999px", background: "rgb(23, 48, 31)" }} type="button" aria-pressed="true">
            <span className="sc-interp">All</span>
          </button>
          <button className="[cursor:pointer] [font-family:inherit] [font-size:15px] [font-weight:600] [padding:10px_18px] min-h-[44px] [color:rgb(23,_48,_31)]" style={{ border: "0px", borderRadius: "999px", background: "transparent" }} type="button" aria-pressed="false">
            <span className="sc-interp">Bowls</span>
          </button>
          <button className="[cursor:pointer] [font-family:inherit] [font-size:15px] [font-weight:600] [padding:10px_18px] min-h-[44px] [color:rgb(23,_48,_31)]" style={{ border: "0px", borderRadius: "999px", background: "transparent" }} type="button" aria-pressed="false">
            <span className="sc-interp">Rice cakes</span>
          </button>
          <button className="[cursor:pointer] [font-family:inherit] [font-size:15px] [font-weight:600] [padding:10px_18px] min-h-[44px] [color:rgb(23,_48,_31)]" style={{ border: "0px", borderRadius: "999px", background: "transparent" }} type="button" aria-pressed="false">
            <span className="sc-interp">Sandwiches</span>
          </button>
        </div>
      </div>
      <div className="grid-cols-[repeat(auto-fill,_minmax(260px,_1fr))] [gap:24px]" style={{ display: "grid" }}>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/e2d79e03ed3899ba.webp" alt="Protein Fruit Bowl" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Protein Fruit Bowl</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Greek yogurt, fresh fruits, nuts, seeds &amp; protein-rich toppings.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">230</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Protein Fruit Bowl on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Protein%20Fruit%20Bowl%20(%E2%82%B9230)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/721833e815b710bb.webp" alt="Greek Yogurt Fruit Bowl" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Greek Yogurt Fruit Bowl</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Creamy Greek yogurt topped with fresh fruits, nuts, seeds &amp; honey.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">180</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Greek Yogurt Fruit Bowl on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Greek%20Yogurt%20Fruit%20Bowl%20(%E2%82%B9180)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/883a5ba0635d6bf2.webp" alt="Chocolate Oats Fruit Bowl" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Chocolate Oats Fruit Bowl</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Chocolate oats with fresh fruits, nuts, seeds &amp; a chocolate drizzle.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">170</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Chocolate Oats Fruit Bowl on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Chocolate%20Oats%20Fruit%20Bowl%20(%E2%82%B9170)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/300daeaffe46c395.webp" alt="Chia Pudding Fruit Bowl" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Chia Pudding Fruit Bowl</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Chia pudding topped with seasonal fruits, nuts &amp; seeds.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">170</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Chia Pudding Fruit Bowl on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Chia%20Pudding%20Fruit%20Bowl%20(%E2%82%B9170)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/4e370d43ae7d23bf.webp" alt="Muesli Loaded Fruit Bowl" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Muesli Loaded Fruit Bowl</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Crunchy muesli, fresh fruits, nuts, seeds &amp; honey.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">170</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Muesli Loaded Fruit Bowl on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Muesli%20Loaded%20Fruit%20Bowl%20(%E2%82%B9170)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/cf132c62ee840bdd.webp" alt="Loaded Oats Fruit Bowl" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Loaded Oats Fruit Bowl</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Creamy oats topped with fresh fruits, nuts, seeds &amp; honey.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">160</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Loaded Oats Fruit Bowl on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Loaded%20Oats%20Fruit%20Bowl%20(%E2%82%B9160)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/fe5191e72e07f1b3.webp" alt="Overnight Oats" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Overnight Oats</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Creamy overnight oats with milk, fresh fruits, nuts &amp; seeds.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">160</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Overnight Oats on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Overnight%20Oats%20(%E2%82%B9160)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/cbd1d06e9bfd9a66.webp" alt="Fruit Bowl" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Bowls</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Fruit Bowl</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">A refreshing mix of fresh seasonal fruits.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">140</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Fruit Bowl on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Fruit%20Bowl%20(%E2%82%B9140)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:88%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/26537d71d50bae27.webp" alt="Nutty Banana Rice Cake Stack" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Rice cakes</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Nutty Banana Rice Cake Stack</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Rice cakes layered with peanut butter, banana, nuts &amp; chia seeds.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">160</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Nutty Banana Rice Cake Stack on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Nutty%20Banana%20Rice%20Cake%20Stack%20(%E2%82%B9160)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:12%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/26537d71d50bae27.webp" alt="Peanut Butter Loaded Rice Cakes" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Rice cakes</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Peanut Butter Loaded Rice Cakes</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Crispy rice cakes with creamy peanut butter, banana, seeds &amp; honey.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">150</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Peanut Butter Loaded Rice Cakes on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Peanut%20Butter%20Loaded%20Rice%20Cakes%20(%E2%82%B9150)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:100%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/2ab4d4404beaf7bd.webp" alt="Chocolate Peanut Butter Sandwich" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Sandwiches</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Chocolate Peanut Butter Sandwich</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Peanut butter, banana &amp; chocolate spread on toasted multigrain.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">170</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Chocolate Peanut Butter Sandwich on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Chocolate%20Peanut%20Butter%20Sandwich%20(%E2%82%B9170)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:50%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/2ab4d4404beaf7bd.webp" alt="Banana Peanut Butter Sandwich" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Sandwiches</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Banana Peanut Butter Sandwich</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Multigrain bread with peanut butter, fresh banana &amp; honey.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">150</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Banana Peanut Butter Sandwich on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Banana%20Peanut%20Butter%20Sandwich%20(%E2%82%B9150)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
        <article className={"bb-card [&:hover]:[box-shadow:rgba(23,48,31,0.1)_0px_14px_34px] [&:hover]:[transform:translateY(-3px)] [overflow:hidden] flex-col"} style={{ background: "rgb(255, 255, 255)", borderRadius: "24px", display: "flex", border: "1px solid rgb(236, 227, 211)" }}>
          <div className="[overflow:hidden]" style={{ background: "rgb(241, 232, 216)", height: "200px" }}>
            <img className="[width:100%] object-cover [object-position:0%_50%]" style={{ height: "100%", display: "block" }} src="/site-assets/2ab4d4404beaf7bd.webp" alt="Peanut Butter Sandwich" />
          </div>
          <div className="[padding:20px_20px_22px] [gap:10px]" style={{ display: "flex", flexDirection: "column", flex: "1 1 0%" }}>
            <span className="[font-size:12px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(47,_107,_63)]">
              <span className="sc-interp">Sandwiches</span>
            </span>
            <h3 className="[font-weight:700] [font-size:21px] [line-height:1.15] [letter-spacing:-0.01em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>
              <span className="sc-interp">Peanut Butter Sandwich</span>
            </h3>
            <p className="[font-size:15px] [line-height:1.55] [color:rgb(90,_99,_87)] [flex:1_1_0%]" style={{ margin: "0px" }}>
              <span className="sc-interp">Multigrain bread with creamy peanut butter &amp; a touch of honey.</span>
            </p>
            <div className="items-center justify-between pt-[6px]" style={{ display: "flex" }}>
              <span className="[font-weight:700] [font-size:22px]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>₹<span className="sc-interp">130</span></span>
              <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [font-weight:600] [font-size:15px] [padding:10px_18px] [border-radius:999px] min-h-[44px] box-border items-center [gap:6px]"} style={{ background: "rgb(230, 239, 227)", color: "rgb(23, 48, 31)", display: "inline-flex" }} aria-label="Order Peanut Butter Sandwich on WhatsApp" href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20order%3A%20Peanut%20Butter%20Sandwich%20(%E2%82%B9130)" rel="noopener" target="_blank"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

function ImportedSectionGoodFoodInThree() {
  return (
    <section className="max-w-[1240px] [padding:80px_24px] flex-col [gap:40px]" style={{ margin: "0px auto", display: "flex" }} id="how">
      <div className="flex-col [gap:12px] max-w-[560px]" style={{ display: "flex" }}>
        <span className="[font-size:14px] [font-weight:600] [letter-spacing:0.12em] uppercase [color:rgb(47,_107,_63)]">How it works</span>
        <h2 className="[font-weight:800] [font-size:clamp(34px,_4vw,_52px)] [line-height:1.04] [letter-spacing:-0.03em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Good food in three easy steps.</h2>
      </div>
      <div className="grid-cols-[repeat(auto-fit,_minmax(260px,_1fr))] [gap:24px]" style={{ display: "grid" }}>
        <div className="[border-radius:24px] [padding:32px] flex-col [gap:14px]" style={{ background: "rgb(241, 232, 216)", display: "flex" }}>
          <span className="[font-weight:800] [font-size:44px] [color:rgb(47,_107,_63)] [line-height:1]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>01</span>
          <h3 className="[font-weight:700] [font-size:24px]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Pick your bite</h3>
          <p className="[font-size:16px] [line-height:1.6] [color:rgb(79,_90,_76)]" style={{ margin: "0px" }}>Choose a bowl, rice cake stack or sandwich — and top it up with extra fruit, nuts or peanut butter.</p>
        </div>
        <div className="[border-radius:24px] [padding:32px] flex-col [gap:14px]" style={{ background: "rgb(241, 232, 216)", display: "flex" }}>
          <span className="[font-weight:800] [font-size:44px] [color:rgb(47,_107,_63)] [line-height:1]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>02</span>
          <h3 className="[font-weight:700] [font-size:24px]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>We make it fresh</h3>
          <p className="[font-size:16px] [line-height:1.6] [color:rgb(79,_90,_76)]" style={{ margin: "0px" }}>Your order is prepared in our cloud kitchen only after you place it. Nothing sits on a shelf.</p>
        </div>
        <div className="[border-radius:24px] [padding:32px] flex-col [gap:14px]" style={{ background: "rgb(241, 232, 216)", display: "flex" }}>
          <span className="[font-weight:800] [font-size:44px] [color:rgb(47,_107,_63)] [line-height:1]" style={{ fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>03</span>
          <h3 className="[font-weight:700] [font-size:24px]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Delivered to you</h3>
          <p className="[font-size:16px] [line-height:1.6] [color:rgb(79,_90,_76)]" style={{ margin: "0px" }}>Packed with care and sent straight to your door, ready to enjoy.</p>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionMakeItYours() {
  return (
    <section className="[padding:0px_24px]" id="addons">
      <div className="max-w-[1240px] [color:rgb(251,_247,_239)] [border-radius:32px] [padding:56px_48px] flex-wrap [gap:40px] items-center box-border" style={{ margin: "0px auto", background: "rgb(23, 48, 31)", display: "flex" }}>
        <div className="[min-width:0px] [gap:14px]" style={{ flex: "1 1 340px", display: "flex", flexDirection: "column" }}>
          <span className="[font-size:14px] [font-weight:600] [letter-spacing:0.12em] uppercase [color:rgb(244,_193,_93)]">Add-ons</span>
          <h2 className="[font-weight:800] [font-size:clamp(32px,_3.6vw,_46px)] [line-height:1.05] [letter-spacing:-0.03em]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Make it yours.</h2>
          <p className="[font-size:17px] [line-height:1.6] [color:rgb(201,_214,_197)]" style={{ margin: "0px" }}>Add a little extra to any bowl, stack or sandwich.</p>
        </div>
        <div className="[flex:2_1_520px] [min-width:0px] grid-cols-[repeat(auto-fill,_minmax(200px,_1fr))] [gap:12px]" style={{ display: "grid" }}>
          <div className="justify-between items-center [border-radius:16px] [padding:16px_20px]" style={{ display: "flex", background: "rgb(36, 69, 47)" }}>
            <span className="[font-weight:500] [font-size:16px]">Extra peanut butter</span>
            <strong className="[color:rgb(244,_193,_93)]">₹30</strong>
          </div>
          <div className="justify-between items-center [border-radius:16px] [padding:16px_20px]" style={{ display: "flex", background: "rgb(36, 69, 47)" }}>
            <span className="[font-weight:500] [font-size:16px]">Extra fruits</span>
            <strong className="[color:rgb(244,_193,_93)]">₹30</strong>
          </div>
          <div className="justify-between items-center [border-radius:16px] [padding:16px_20px]" style={{ display: "flex", background: "rgb(36, 69, 47)" }}>
            <span className="[font-weight:500] [font-size:16px]">Extra muesli</span>
            <strong className="[color:rgb(244,_193,_93)]">₹30</strong>
          </div>
          <div className="justify-between items-center [border-radius:16px] [padding:16px_20px]" style={{ display: "flex", background: "rgb(36, 69, 47)" }}>
            <span className="[font-weight:500] [font-size:16px]">Mixed nuts &amp; seeds</span>
            <strong className="[color:rgb(244,_193,_93)]">₹30</strong>
          </div>
          <div className="justify-between items-center [border-radius:16px] [padding:16px_20px]" style={{ display: "flex", background: "rgb(36, 69, 47)" }}>
            <span className="[font-weight:500] [font-size:16px]">Chia seeds</span>
            <strong className="[color:rgb(244,_193,_93)]">₹20</strong>
          </div>
          <div className="justify-between items-center [border-radius:16px] [padding:16px_20px]" style={{ display: "flex", background: "rgb(36, 69, 47)" }}>
            <span className="[font-weight:500] [font-size:16px]">Honey</span>
            <strong className="[color:rgb(244,_193,_93)]">₹20</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionHungryForSomethingBetter() {
  return (
    <section className="max-w-[1240px] [padding:112px_24px_96px] flex-col items-center text-center [gap:22px]" style={{ margin: "0px auto", display: "flex" }} id="order">
      <h2 className="[font-weight:800] [font-size:clamp(38px,_5vw,_68px)] [line-height:1] [letter-spacing:-0.035em] max-w-[820px]" style={{ margin: "0px", fontFamily: "\"Bricolage Grotesque\", sans-serif" }}>Hungry for something <span className="[color:rgb(47,_107,_63)]">better?</span></h2>
      <p className="[font-size:18px] [line-height:1.6] [color:rgb(79,_90,_76)] max-w-[560px]" style={{ margin: "0px" }}>Order your bowl now — made fresh and delivered across [YOUR DELIVERY AREA].</p>
      <div className="flex-wrap justify-center [gap:14px] pt-[6px]" style={{ display: "flex" }}>
        <a className={"bb-btn [&:hover]:[box-shadow:rgba(23,48,31,0.18)_0px_6px_18px] [&:hover]:[transform:translateY(-1px)] [text-decoration:none] [padding:18px_34px] [border-radius:999px] [font-weight:600] [font-size:18px] items-center [gap:10px] min-h-[56px] box-border"} style={{ background: "rgb(31, 90, 53)", color: "rgb(255, 255, 255)", display: "inline-flex" }} href="https://wa.me/918261069900?text=Hi%20Better%20Bites!%20I%20would%20like%20to%20place%20an%20order." rel="noopener" target="_blank">Order on WhatsApp
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
      </div>
      <p className="[font-size:15px] [color:rgb(90,_99,_87)]" style={{ margin: "0px" }}>WhatsApp +91 82610 69900 · Open [OPENING HOURS]</p>
      <div className="flex-wrap justify-center items-center [gap:10px] pt-[10px]" style={{ display: "flex" }} aria-label="Coming soon">
        <span className="[font-size:13px] [font-weight:600] [letter-spacing:0.1em] uppercase [color:rgb(90,_99,_87)]">Coming soon</span>
        <span className="items-center [gap:8px] [color:rgb(23,_48,_31)] [font-size:15px] [font-weight:600] [padding:8px_16px]" style={{ display: "inline-flex", border: "1.5px dashed rgb(185, 174, 153)", borderRadius: "999px" }}>Zomato</span>
        <span className="items-center [gap:8px] [color:rgb(23,_48,_31)] [font-size:15px] [font-weight:600] [padding:8px_16px]" style={{ display: "inline-flex", border: "1.5px dashed rgb(185, 174, 153)", borderRadius: "999px" }}>Swiggy</span>
        <span className="items-center [gap:8px] [color:rgb(23,_48,_31)] [font-size:15px] [font-weight:600] [padding:8px_16px]" style={{ display: "inline-flex", border: "1.5px dashed rgb(185, 174, 153)", borderRadius: "999px" }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></svg>Pay online with UPI &amp; cards</span>
      </div>
    </section>
  );
}

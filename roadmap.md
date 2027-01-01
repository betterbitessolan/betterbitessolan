- [x] Secure username-only admin access and password change
- [x] Live menu and add-on management
- [x] Coupon management and service charges in checkout and saved orders
- [x] Verify admin edits, checkout pricing, and access controls
- [x] Merge orders into the admin panel using admin login for everyone
- [x] Remove public website panel links and redirect the old staff URL
- [x] Verify merged panel access and order review
- [x] Fix homepage social preview location
- [x] Add and verify a router-derived public sitemap and robots reference
- [x] Generate and attach an animated Apple Messages sharing preview
- [x] Remove invented ratings, subscriber count and testimonials
- [x] Correct and verify sitemap and crawler instructions for dailybetterbites.com

- [x] Add five vegetarian sandwiches/wraps with cropped photos and exact prices
- [x] Verify customer cart/checkout, confirm live catalog availability for admin, and request publishing
- [ ] Browser-check the signed-in admin menu manager — blocked: no matching editor account; temporary test-account access was previously declined
- [x] Add supplied nutrition for five new items and the approximate-values note
- [x] Add FSSAI/GSTIN to customer footers, order summaries/confirmations, and printed labels
- [x] Correct all WhatsApp order links to +91 70186 14926
- [x] Update homepage sharing metadata, canonical URL, favicon, and Restaurant structured data
- [x] Test and browser-check the requested updates
- [x] Publish the requested updates
- [x] Add homepage-only mobile order bar and content clearance
- [x] Add live-catalog launch strip, menu jump links and five-item veg marks
- [x] Update hero count and add matching visible FAQ / FAQPage data
- [x] Verify homepage additions and request publishing
- [x] Add manifest, round-logo app icons and iOS head tags without offline caching
- [x] Add footer installation prompt / iPhone tip and installed-app hiding
- [x] Test installation states and request publishing
- [x] Add the vegetarian mark to every listed food item and add the menu legend
- [x] Add VegetarianDiet to Restaurant structured data
- [x] Verify all requested surfaces and request publishing
- [x] Add four live-catalog combos with Breakfast/Snacking groups, exact prices, savings and calculated nutrition
- [x] Add the Combos homepage section/filter and verify cart and server-priced checkout
- [x] Run tests/build checks, browser-check the combos, and request publishing
- [x] Polish all pages for phone, tablet and desktop without changing content/pricing
- [x] Add mobile sticky category tabs, search, grouped lists and item detail sheets
- [x] Add swipeable launches/combos and thumb-friendly cart/checkout controls
- [x] Verify public pages at 360px, 390px, 768px and 1280px; search, meal options, cart, quantity and totals; all 40 tests pass
- [x] Requested publishing after the responsive checks

- [x] Restrict regular and meal-plan checkout to Solan, Himachal Pradesh, PIN 173212, before saving orders or starting payments
- [x] Update delivery notices and structured data; verify valid saved delivery address, outside-area rejection and all 53 tests
- [x] Add authenticated, idempotent mobile-app order created/cancelled sync
- [x] Show app orders, item details, delivery statuses, refund flags and sync retries in the admin panel
- [x] Send admin status updates to the mobile app and alert admins to new website/app orders
- [x] Configure the shared mobile-app secret and app status URL through the secure form
- [x] Publish the externally accessible bearer-protected mobile-order receiving address — live POST rejects missing credentials with 401 and validates the saved credential with a non-writing 400 response
- [x] Provide app-side setup instructions for the mobile-app developer
- [ ] Verify live app order import and status round-trip — blocked: mobile-app developer must configure matching server secret, order destination and status receiver, then send a test order; 68 tests and basic security checks passed

- [x] Add a homepage Get the app banner linking the uploaded Android APK
- [x] Add the owner’s exact app-only offer: ₹50 off the first app order (advertising only, no website checkout changes)
- [x] Verify the APK download and banner at 390px, 862px and 1280px — downloaded APK matches the uploaded size; no overflow or browser errors; 8 relevant tests pass
- [x] Replace the APK banner with the existing manifest-only mobile app installation flow
- [x] Require confirmed phone OTP for cart, food and meal-plan checkout, payment confirmation and private customer order tracking
- [x] Extend owner-only order reads with matching phone/OTP session checks and preserve blocked direct writes
- [x] Add focused access-rule tests and browser-check public browsing, gated cart, staff login and customer tracking; simulated OTP resumes the selected cart item, unsigned order creation is rejected, and 92 tests pass
- [x] Fix customer order-policy phone matching for digit-only JWT phone claims and verify empty-phone denial; normalized numbers match, empty-phone rows remain 0, and all 92 tests pass
- [x] Customer OTP activation is no longer needed because the owner chose ordering without customer login
- [x] Add and browser-verify the admin business dashboard, paid-cancellation refund flags and permanent false/test-order deletion; dashboard totals refresh immediately after admin changes
- [x] Remove the Ready order status from the database constraint, admin status list, customer tracking timeline, dashboard counts and mobile-app sync; 92 tests pass and the live site serves 200
- [x] Check whether the current app connection sends new website orders — it only pushes status updates for existing mobile-app orders
- [x] Keep the existing app status connection without adding website-order submission; the owner chose direct guest website ordering instead
- [x] Remove customer login from cart, food checkout and meal plans; validate guest phone and delivery details on the server
- [x] Replace private customer order history with WhatsApp order updates while preserving staff login and admin protection
- [x] Add guest-checkout rule tests and browser-verify a real unsigned cash/UPI order; normalized phone saved, guest ownership was NULL, test order removed, and all 88 tests pass

## Current draft upgrade (do not publish)
- [x] Unify WhatsApp number and saved-order sharing, admin customer/rider links
- [x] Apply shared automatic food offer with coupon non-stacking and plan exclusion
- [x] Upgrade live-catalog hero, goals, sorting, steppers, repeat ordering and single mobile bar
- [x] Add public menu and bearer-protected minimal app status endpoints
- [x] Run all tests, build and browser checks at 360/390/768/1280px — 113 tests passed; build clean; saved draft WhatsApp test order verified and removed; admin reference/customer/rider links verified; no publishing, migrations, RLS or secret changes

## Draft polish (do not publish)
- [x] Fast card adding, shared sheet steppers and photographed goal tiles
- [x] Hero buttons/photo, page order, plan cards and consistent headers
- [x] Safe WhatsApp opening and failed-payment recovery without duplicate kitchen orders
- [x] Check address-review background support — retained awaited review because no verified safe waitUntil API is documented
- [x] Browser checks at 390/1280px and hero at 1150x687; saved WhatsApp draft orders and admin exclusions verified, test orders and grant removed
- [x] Final full tests and build after polish — 121 tests passed and full build passed; no publishing, migrations, secrets or price changes

## Offer removal
- [x] Remove the 15% off above ₹200 offer from the homepage badge, mobile cart bar, checkout summary, staff WhatsApp order entry and public menu feed; coupons still apply and all 155 tests pass

## Admin WhatsApp orders (draft only; do not publish)
- [x] Add the small WhatsApp source/payment-link migration
- [x] Add admin-only live-priced form, deterministic paste parser and confirmation
- [x] Add verified payment-link lifecycle, retries, cancellation and list checks
- [x] Add order-card payment controls and waiting filter
- [x] Run mocked tests, full build and 390/1280px browser checks; remove draft test order — mocked payment lifecycle verified; one read-only Razorpay GET returned 200; no real payment links or publishing

## Monthly plans and menu updates
- [x] Remove Order Updates from main navigation and Gym Lovers monthly-plan cards from the homepage
- [x] Add live Additional Strawberry ₹20 and Additional Blue Berry ₹35 add-ons
- [x] Set gym plans to ₹3,499 / ₹4,999 / ₹7,999 and update related pricing displays
- [x] Show everyday monthly-plan previews at ₹2,399 / ₹3,299 / ₹4,599 on the monthly-plan page
- [ ] Finalize everyday daily meal rotations and open purchases — owner confirmed one meal a day for 26 days in all tiers
- [ ] Verify everyday plan price, 26-day entitlement, daily variation and guest checkout on desktop/mobile
- [x] Run pricing tests and browser-check navigation, add-ons and monthly plans — 161 tests pass; desktop/mobile removals, berry cart additions and all three gym checkout totals verified; no real online payment attempted

## Kitchen CRM
- [x] Import all 36 private reference menu/costing entries and channel commissions without overwriting public prices
- [x] Add admin-only sales, expenses, customers and profitability with saved historical breakdowns
- [x] Verify financial rules, access controls and desktop/mobile CRM — 177 tests passed; temporary admin saved a Zomato sale and expense, verified ₹27 net profit after reload, customer records and mobile layout; test entries/grant removed; review clean

## CRM admin connections
- [x] Show CRM sales, payouts, expenses and profit on the admin dashboard without mixing duplicate order revenue
- [x] Connect live Menu items to private CRM costing with two-way navigation and price comparison
- [x] Verify dashboard/menu connections, refresh behaviour and financial mapping tests — 180 tests passed; temporary admin verified expense refresh/cleanup, two-way costing links, section reloads and mobile dashboard

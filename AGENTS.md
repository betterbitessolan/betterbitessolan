<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The live menu and add-ons are stored in menu_items; the static menu module is only initial catalog/reference data. Customer displays and server-side pricing use the live catalog so admin edits affect purchases.
- New-item badges use the launch-item IDs in the catalog reference; live item names, pricing, availability and nutrition remain database-driven so admin edits still govern purchases.
- The homepage launch strip selects reference launch IDs from the live catalog and shares menu filter state for jump links; FAQ text and FAQPage structured data share one source to prevent drift.
- Admin access uses a confirmed username-derived Auth account and a separate server-validated user_roles admin grant; no browser credential checks or public signup can grant admin privileges.
- Checkout discounts reduce item subtotal, then flat service charges are added before the existing GST calculation; save the breakdown on each order so later settings edits cannot change historical labels.

- Orders and store management share the authenticated /admin panel; legacy /staff redirects there. Order RPCs independently require a server-validated admin role, with no PIN fallback.

- Sitemap URLs derive from required route-level sitemap decisions; exclude the authenticated subtree, sign-in, redirects, and checkout, and omit lastmod without authoritative page timestamps.
- App installation is manifest-only, with a shared footer install control and no service worker or offline cache; live menus and prices must not be served from an app-shell cache.
- Responsive menu browsing uses a shared MenuItemCard and global semantic styles; mobile detail sheets reuse the same live item and cart actions so alternate layouts cannot drift in pricing or options.
- Regular and plan checkout share delivery validation in their server input schemas and customer forms; validate before saving or starting payment and persist the validated region in the order address so direct calls cannot bypass delivery restrictions.
- Razorpay calls go only through the linked connector via src/lib/razorpay.server.ts; an order is marked paid only after reading it back from Razorpay as paid for the saved total, because browser-sent payment data is untrusted and no key secret lives in the app.
- External mobile-app orders use /api/public/mobile-orders with the same bearer-protected handler as legacy /api/mobile-orders, because the public prefix allows published external callers without a site login; app_order_id deduplicates orders and server-only status helpers save errors for retry.
- Homepage app promotion uses the shared manifest-only install control for Android and iPhone; do not restore the removed native APK banner or imply offline support.
- Website food and meal-plan ordering is public guest checkout with server-normalized Indian phone validation and no customer account; admin/staff RPCs remain authenticated, payment confirmation requires the matching Razorpay order ID, and private order history is never publicly readable.

- All business WhatsApp URLs use the shared WHATSAPP_NUMBER through whatsappLink; customer and rider destinations are explicit exceptions so business number changes cannot drift.
- Food pricing applies only an explicitly applied coupon; the automatic 15% offer was removed at the owner's request, and the public menu feed still publishes the offer field as disabled so existing app consumers keep working; shared client/server calculation prevents advertised and charged discounts diverging.
- Gym and everyday plans share one purchasable catalog and server input validation; everyday calendars derive from each tier's rotation and entitlement, so displayed packages and charged prices cannot drift.
- WhatsApp checkout retains a separately validated customer request and server-added channel marker, opens a detached blank tab during the tap and navigates it only after saving, and keeps its send URL on confirmation so blocked popups never lose orders.
- Public menu reads use the publishable catalog client; app status GET authenticates with the existing bearer helper and projects only status fields, preventing private customer data exposure.
- Menu goals, category, search and sort use optional homepage URL state; live catalog drives hero selection, counts and repeat-order repricing to honor admin changes.

- Kitchen notifications and attention filters share a paid-or-delivery eligibility helper; unpaid online attempts cannot be confirmed, and retiring an attempt requires its matching Razorpay order ID to prevent duplicate kitchen orders.
- Address review remains awaited because the documented server runtime exposes no verified request-scoped waitUntil API; detached promises must not risk losing saved reviews.
- Staff WhatsApp entry uses separate admin-validated server functions and shared live-menu pricing; public checkout is unchanged so guest ordering remains independent.
- WhatsApp payment-link actions use a conditional reservation and last-check timestamp in the staff order's unused ai_summary, not process memory; this serializes retries across workers without adding schema beyond the requested two link fields.
- CRM uses private reference menu/channel tables, admin-validated server functions and admin-only RLS; sale breakdowns are saved at entry and summaries aggregate in SQL, so reference pricing and later cost edits cannot alter website checkout or historical margins.

- Admin CRM connections use shared private report reads and explicit live-menu/reference matching; show ledger totals separately from website order receipts to avoid double counting, and never overwrite public prices from reference costing.

# Phone OTP audit and access plan

## 1. Does OTP sending work now?

**No.** The live backend's public Auth settings currently report:

- `phone: false`
- `phone_autoconfirm: false`

Therefore `supabase.auth.signInWithOtp({ phone })` cannot currently send a login code; Auth rejects it because the phone provider is disabled. The exact error wording can vary, so the existing UI also handles “unsupported provider” wording.

There is effectively **no active SMS provider for customer OTP while phone sign-in is disabled**. The public configuration does not reveal which vendor, if any, has saved credentials, so I cannot truthfully name a currently selected vendor. This was a read-only configuration check; no SMS was sent.

## 2. Supported SMS providers and owner settings

Lovable Cloud documents these five phone-auth choices:

| Provider | Settings required |
|---|---|
| Twilio | Account SID, Auth Token, Message Service SID; optional Content SID |
| Twilio Verify | Account SID, Auth Token, Verify Service SID |
| TextLocal | API Key, Sender (up to 6 characters) |
| Vonage | API Key, API Secret, From sender number |
| MessageBird | Access Key, Originator (up to 11 characters) |

The owner enters them under **More → Users → Settings → Phone**: enable phone sign-in, choose **Active SMS provider**, enter that provider's credentials, and save. Obtain credentials from the chosen provider's own console; SMS usage is billed by that provider. Credentials must stay out of chat and browser code.

**MSG91 is not a documented Lovable Cloud phone-auth provider, and a custom Supabase Send SMS hook for MSG91 is not available through the documented Cloud settings.** MSG91 approval alone therefore cannot activate this website's OTP login.

Source: [Lovable Cloud phone authentication](https://docs.lovable.dev/features/phone-auth).

## 3. Current server enforcement and gaps

### Already protected

- Food cash/UPI orders (`saveOrder`), food online-payment initiation (`startOnlinePayment`), and meal-plan payment initiation (`startPlanPayment`) all require an authenticated session and call `verifiedCustomer`.
- `verifiedCustomer` derives the customer ID from Auth, reads the Auth user's phone with `getUser()`, and requires it to match the submitted phone. The browser cannot supply an arbitrary `customer_id` (`src/lib/orders.functions.ts:17-24,112-172`).
- Meal plans are saved as orders; there is no separate subscription table or unprotected subscription-creation path.
- Payment confirmation requires authentication, filters by the authenticated customer ID, and independently verifies Razorpay payment state and amount (`src/lib/orders.functions.ts:175-217`).
- The live database has RLS enabled on `orders`. Its only customer policy is owner-scoped SELECT: `customer_id = auth.uid()`. There are no customer INSERT, UPDATE, or DELETE policies, so direct browser/database writes are blocked despite broad table grants.
- Admin operations separately require a server-validated admin role. Staff username/password login does not need to change.

### Gaps to close

1. **Creation/payment initiation checks do not prove phone confirmation.** `verifiedCustomer` checks that a phone exists and matches, but not `phone_confirmed_at` or the session's OTP authentication method. `requireSupabaseAuth` validates the bearer token but does not itself prove phone verification.
2. **Customer order history requires ownership, not phone verification.** `listCustomerOrders` accepts any authenticated session and filters by user ID; it does not call `verifiedCustomer` (`src/lib/orders.functions.ts:231-241`). The owner-only RLS policy likewise has no phone/OTP condition. A direct authenticated table read can bypass the server function's selected columns and 50-row limit, though not the owner boundary.
3. **Online-payment confirmation has no phone-verification check.** It currently enforces authentication and order ownership only.
4. **Restored browser sessions are treated as verified too loosely.** `useCustomerSession` accepts any Auth user with a parseable phone without checking confirmation (`src/components/CustomerPhoneAuth.tsx:17-24`).
5. **The cart is public.** Anonymous users can add items, change quantities/add-ons, and open checkout; only final order/payment submission is gated (`src/lib/cart.tsx:30-56`, `src/routes/order.tsx`, `src/routes/subscription.tsx`).
6. **Tests cover phone normalization, not these access rules.** There are no server tests proving rejection of missing, unconfirmed, mismatched, or non-OTP customer sessions.

Intentional exceptions: staff/admin actions use admin credentials and roles, not customer OTP. Mobile-app imports use the separate shared-secret bearer endpoint, not a customer session; imported orders currently have no `customer_id`, so they do not appear in website My Orders.

## 4. Plan to close the gaps

1. **Activate one supported SMS provider.** After the owner chooses Twilio, Twilio Verify, TextLocal, Vonage, or MessageBird and enters its credentials in Cloud phone settings, test a real OTP to a controlled Indian mobile number. Keep phone auto-confirm disabled.
2. **Create one strict customer-verification rule.** Require an Auth user, a normalized Indian phone matching the submitted/order phone, and `phone_confirmed_at`; validate the session's OTP authentication claim where available. Reuse it for food orders, online food payments, meal-plan payments, payment confirmation, and My Orders.
3. **Close direct-read and session-restoration gaps.** Extend owner-only RLS with the session phone/OTP claims so direct reads follow the same boundary, retain the owner filter, and make restored customer state require confirmed-phone status. Do not add public order-write policies.
4. **Gate the customer experience, not browsing.** Require CustomerPhoneAuth before the first cart action/opening the cart, checkout submission, meal-plan purchase, and My Orders; preserve the intended action after successful verification. Keep the home page and menu browsing public, and leave `/auth` staff login unchanged.
5. **Verify enforcement end to end.** Add tests for missing sessions, unconfirmed/mismatched phones, customer A cannot read customer B, direct table writes remain denied, and admin/mobile exceptions remain intact. Browser-check cart gating and preserved public browsing, then perform one real SMS OTP sign-in and track a test order through its admin statuses.

No source code or settings were changed for this audit.

# Neeraj Essential Oil — Cloudflare Workers and Razorpay

## Current status and release gate

The repository contains Razorpay order creation, server-side catalogue pricing,
Checkout signature verification, captured-payment confirmation, a signed webhook,
and the payment/receipt pages. WhatsApp remains a separate contact option.
The existing order tables and RPCs are reused; do not rerun their migrations.

**Nothing is deployed by these instructions. Start with an isolated Test Mode
Worker. Do not connect live keys or switch the public store until the checklist
below passes.** Automated tests are not a real Razorpay Test Mode transaction.

## 1. Cloudflare build and deployment configuration

In the hosting provider's Cloudflare account, import the synced Git repository
under **Workers & Pages**. Use:

| Setting | Value |
| --- | --- |
| Framework | None (or Vite) |
| Root directory | Repository root (`./`) |
| Install | `bun install` |
| Build command | `bun run build` |
| Deploy command | `bunx wrangler deploy` |

The build must finish before deployment in the same job. `bun run deploy` combines
both commands for a later, explicitly approved deployment; it is **not** a test.
For a configuration check without deployment, run the build, then
`bunx wrangler deploy --dry-run --outdir .wrangler/dry-run`.

Keep the existing `wrangler.jsonc`: Worker name `neeraj-essential-oils`,
compatibility date `2026-12-06`, flag `nodejs_compat`, and entry
`@tanstack/react-start/server-entry`. Vite's Cloudflare plugin runs before the
Lovable configuration with Nitro disabled. No static-hosting conversion is needed.

Vite generates `dist/server/index.js` and `dist/server/wrangler.json`, whose
asset directory is `../client`. A production ZIP must retain both `dist/server`
and `dist/client`; deploy using the generated server configuration, not an
unbuilt root configuration or only `dist/client`. All 82 website images are
local under `public/images/` and are copied into the client assets.

For a separate test Worker, the provider must give that deployment a distinct
Worker name and hostname. Do not overwrite the live Worker to test payments.

## 2. Public backend settings

Add these in Cloudflare before building. Use the **existing production Lovable
Cloud backend**, not the sandbox/preview proxy address.

| Name | Where needed | Value |
| --- | --- | --- |
| `SUPABASE_URL` | Worker runtime | Existing production backend URL |
| `SUPABASE_PUBLISHABLE_KEY` | Worker runtime | Existing publishable backend key |
| `VITE_SUPABASE_URL` | Build environment | Same production backend URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build environment | Same publishable backend key |

The `VITE_` values are intentionally public and are embedded during the build;
rebuild after changing them. Runtime settings alone do not update that bundle.
Never supply a service-role key or database password to the Worker or repository.
The generated `.env` is platform-managed and currently tracked; it contains
publishable settings only. The platform prevents untracking or ignoring it.
Never put private payment credentials in that file.

## 3. Four Worker secrets

In **Workers & Pages → the test Worker → Settings → Variables and secrets**, add
these as **Secrets**, not plaintext build variables or `VITE_` variables:

| Secret name | Value and purpose |
| --- | --- |
| `RAZORPAY_KEY_ID` | Merchant's Test Mode Key ID (`rzp_test_…`) |
| `RAZORPAY_KEY_SECRET` | Matching Test Mode Key Secret; server API calls and Checkout HMAC verification |
| `RAZORPAY_WEBHOOK_SECRET` | Private passphrase also configured on the Test Mode Razorpay webhook |
| `ORDER_SERVER_TOKEN` | Private token registered with existing order storage for this Worker |

Only the Key ID is deliberately returned to the browser when preparing payment;
Razorpay Checkout requires it. The other three values never belong in browser
requests, frontend code, GitHub, screenshots or chat. Enter values directly in
the provider's Cloudflare account. Do not enter live credentials in Lovable.

These secrets must remain attached to the intended Worker across releases.
The `nodejs_compat` flag and current compatibility date support the application's
runtime `process.env` reads. No secret values belong in `wrangler.jsonc`.

### ORDER_SERVER_TOKEN registration — outstanding handoff

The previous stage registered a token for this project's environment. Setting a
new token in the provider's Worker does **not** register it with order storage,
and a Lovable secret is not automatically copied to that Cloudflare account.

Before testing, arrange a secure provider-specific token registration through
Lovable's privileged backend access. The existing
`register_order_server_token(_label, _token)` function is restricted to the
service role; the publishable key cannot call it. It stores a hash, not plaintext.
Use a separate label for the provider's Worker so an existing environment's
registration is not overwritten. Do not expose an anonymous registration endpoint,
weaken permissions, or ask the provider for a Lovable Cloud service-role key.

**This handoff remains blocked until the provider's token is supplied through an
approved secure channel and registered. No additional token has been generated
or registered as part of this documentation update.**

## 4. Razorpay Test Mode webhook

In the merchant's Razorpay dashboard, select **Test Mode**, then configure:

- URL: the test Worker's full HTTPS hostname followed by
  `/api/public/razorpay-webhook`.
- Secret: exactly the passphrase entered as `RAZORPAY_WEBHOOK_SECRET`.
- Events: `payment.captured` and `order.paid`.

The endpoint must be reachable by Razorpay without an interactive login, preview
wall or Cloudflare Access challenge. Do not bypass signature checking. The handler
checks the exact raw-body HMAC before reading the order, then asks Razorpay for a
captured payment matching the stored amount and currency. Repeated notifications
only transition an order from pending to paid once. Temporary failures return an
error so Razorpay can retry.

Available payment methods depend on the merchant's Razorpay account and Test Mode
support. UPI/app/QR options and cards are offered inside Razorpay Checkout when
available; the store no longer generates its own UPI QR or requests screenshots.
A working sandbox payment does not establish that live UPI/QR is enabled.

## 5. Test Mode acceptance checklist

Run this on the isolated test Worker with the merchant's Test Mode credentials;
do not use real payment credentials or pay real money.

- [ ] Confirm the provider token is registered and all four Worker secrets are set.
- [ ] Add a catalogue bottle, fill all customer/address fields, and prepare payment.
- [ ] Read back the pending order in Lovable Cloud: customer, items, sequential
      number, Razorpay order ID, and server-calculated amount must match.
- [ ] Check every discount boundary and ₹100 shipping below a ₹3,000 product
      subtotal; shipping remains free at/above ₹3,000 before discount.
- [ ] Complete a supported successful test payment on desktop and mobile. Confirm
      the database changes to paid, the receipt shows the same amount, and the
      cart clears only after verification.
- [ ] Exercise failure and cancellation. Confirm the order stays pending, the
      cart/customer details remain, and retry is possible without a false receipt.
- [ ] Close Checkout after payment; reopen the saved order and use “Check payment
      status”. Confirm it reads the trusted result rather than asking to pay again.
- [ ] Test a delayed payment/webhook and retry the same webhook. Confirm one paid
      transition and no duplicate payment record.
- [ ] Verify invalid Checkout/webhook signatures and wrong amounts cannot mark an
      order paid; check status access rejects an incorrect request token.
- [ ] Check rapid/repeated order submissions and edits while an order is pending.
      Same-request reuse exists, but concurrent external Razorpay order creation
      and amount-changing edits need real integration testing before release.
- [ ] Confirm merchant-enabled UPI/QR and other methods on appropriate devices;
      document methods not supported in Test Mode rather than calling them tested.
- [ ] Check WhatsApp remains contact-only, all images load, and catalogue prices,
      design, cart, customer fields and discount/shipping rules are unchanged.

The unit suite covers pricing and pure signature/payment matching rules. It does
not prove real Razorpay transactions, webhook delivery, concurrent API behavior,
or database settlement end-to-end. Keep these items open until observed.

## 6. Later production release — separate approval required

Only after all acceptance checks pass and the owner approves live payments:

1. Configure the approved production Worker and domain in the provider's account.
2. Add the merchant's matching live Key ID/Secret directly as Worker secrets.
3. Register the production server token if it differs from the test token.
4. Configure a **Live Mode** webhook with the production HTTPS URL and its own
   matching webhook secret; do not assume Test Mode settings carry over.
5. Deploy the built Worker and client assets together with the four public backend
   settings available at the correct build/runtime stages.
6. With explicit owner permission, verify one small live payment, the receipt,
   stored paid status and webhook delivery; handle any refund through Razorpay.

The current code does not enforce a Test Mode-only key prefix. Isolation and
using only Test Mode credentials are therefore essential until live approval.
Never add live keys merely to make an unconfigured preview work.

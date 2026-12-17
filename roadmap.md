# Roadmap

- [x] Remove disease claims and spray-pen certificate feature; restrict handkerchief instructions to Eucalyptus, Double Distilled and Camphor.
- [x] Apply revised discount/shipping tiers, progress milestones and all policy copy.
- [x] Use only 30 ml variants, images and prices for curated/custom gift boxes; exclude oils without 30 ml.
- [x] Replace random order references with a shared sequential allocator.
- [x] Test rules and checkout/payment flow on mobile and desktop; commit changes.

## Final oil price update
- [x] Apply exact prices to the eight named oils and correct Heena names without changing unrelated prices.
- [x] Refresh saved cart and gift-box prices while preserving started payment orders.
- [x] Test all 40 variants and verify selection, cart, checkout and payment summary; commit changes.

## Bottle photo alignment
- [x] Inspect existing bottle photos and the eleven newly supplied photos; straighten tilted cutouts without changing labels or backgrounds.
- [x] Connect all supplied Rosemary, Almond and Olive sizes using the existing photo presentation.
- [x] Verify photo selection and alignment on phone and desktop; run regression tests and commit changes.

## Two replacement bottle photos
- [x] Straighten and connect the newly supplied Gaultheria 30 ml and Citriodora 60 ml photos, preserving prices and backgrounds.
- [x] Verify both replacements on phone and desktop and run photo regression tests (38 passed); preview has stale initial server-rendered imagery until size switching refreshes it.

## Gaultheria 500 ml and oil names
- [x] Replace the Gaultheria 500 ml photo and append Oil only to bottled oil names missing it.
- [x] Verify photo and names on phone and desktop; run regression tests (91 passed) and commit.

## Official gift-box packaging
- [x] Show the official box front with each kit's own three 30 ml bottles on kit cards, the box builder and cart previews; verify on phone and desktop.

## Cloudflare Worker deployment audit
- [x] Audit Wrangler, Vite, package scripts, workflow, backend settings and production images.
- [x] Clarify build-before-deploy and generated Worker paths; validate the workflow without deploying.
- [x] Confirm only publishable backend settings are present, preserve the platform-managed environment file, and verify the final production build, tests and runtime preview.
- [ ] Add `.env` to the managed ignore rules and untrack it per owner approval (blocked: the platform refuses both changes and requires its generated `.env` to stay tracked).

## Razorpay checkout
- [x] Stage 1: trusted server pricing, server-side Razorpay order creation, server key registered with order storage.
- [x] Stage 2: Razorpay Checkout on the payment page, server signature verification, webhook, paid receipt; replace UPI/screenshot steps.
- [x] Stage 3 documentation: payment wording already updated; document Cloudflare build/runtime settings, four Worker secrets, signed webhook and release checklist.
- [ ] Provider token handoff and registration (blocked: provider-specific ORDER_SERVER_TOKEN must be securely supplied and registered through privileged backend access).
- [ ] Real Razorpay Test Mode acceptance: successful, failed, cancelled, delayed and duplicate flows on mobile/desktop, including database readback (blocked: isolated provider Worker, registered token and merchant Test Mode keys are not available here).
- [ ] Production deployment/live verification (blocked: explicit owner approval after Test Mode acceptance; intentionally not deployed).

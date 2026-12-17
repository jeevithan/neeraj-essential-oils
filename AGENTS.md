<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- All catalogue, prices, combos and contact details live in src/data/catalog.ts so the owner's data is edited in one place; discount tiers and shipping fees live in src/lib/order.ts.
- Product-specific image-form metadata, artwork, and instruction imagery live on catalogue records; the shared ProductImage renderer preserves backdrops and applies consistent composition across cards, detail pages, combos, and cart previews.
- Variant bottle photos, brand emblem, gift-box and Rose Water artwork are plain files under `public/images/` referenced by `/images/...` paths keyed by size on catalogue records, so the build works on any host without a hosting-specific asset service; shared product views select the active cutout while preserving each ingredient backdrop.
- Straighten bottle tilt in the source cutout before upload and trim transparent margins with balanced padding; keep rotations out of shared layouts so size scaling and original ingredient backgrounds remain consistent.
- Cart and pending payment previews remain browser-local; customer/order details are also stored through token-guarded payment RPCs, and WhatsApp is contact-only because payment confirmation must come from server verification. A narrow public reservation RPC supplies atomic, idempotent global order references.
- Resolve gift-box variants by explicit volume rather than array position so catalogue display order cannot change box contents, photos or pricing.
- Reconcile legacy gift-box cart lines through the dedicated gift-box helper while leaving individual product lines untouched, preventing obsolete box contents from reaching payment.
- Refresh the owner's explicitly repriced bottled oils from catalogue variants on cart restore, and refresh custom-box totals through the gift-box helper; preserve pending payment snapshots and unrelated product prices to avoid stale checkout charges or altering started payments.
- Share bottled Eucalyptus usage fields between both distillations so their guidance stays aligned while descriptions and prices remain independent.
- Generate reward milestones and policy copy from order-rule exports to keep cart promises, checkout charges and shipping terms consistent.
- tsconfig has noUncheckedIndexedAccess and exactOptionalPropertyTypes off to keep catalogue code simple.
- Build for Cloudflare Workers with `@cloudflare/vite-plugin` prepended ahead of `@lovable.dev/vite-tanstack-config` (`nitro: false`) and `wrangler.jsonc` targeting `@tanstack/react-start/server-entry` to prevent Nitro/Cloudflare adapter conflicts while preserving Lovable dev tooling.
- Payment amounts are computed on the server from cart line keys and quantities via `src/lib/order-pricing.ts`; browser-sent prices or totals are never trusted, and Razorpay is called directly with the merchant's own Worker secrets (no SDK, no connector gateway) because the live store runs on the owner's Cloudflare account.

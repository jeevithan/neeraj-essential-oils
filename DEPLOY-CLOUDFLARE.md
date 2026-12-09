# Connecting this store to Cloudflare (free)

This store uses `@cloudflare/vite-plugin` and `wrangler.jsonc` to build directly
for Cloudflare Workers.

## 1. Put the store on Cloudflare

1. Go to <https://dash.cloudflare.com> and sign in (or create a free account).
2. Open **Workers & Pages** → **Create application** → **Import from Git**.
3. Pick the repository Lovable synced for this project.
4. Build settings:
   - **Framework preset**: None (or "Vite")
   - **Root directory**: the repository root (leave empty or use `./`)
   - **Build command**: `bun run build` (or `npm run build`)
   - **Deploy command**: `bunx wrangler deploy` (or `npx wrangler deploy`)
5. Press **Deploy** and wait about two minutes.

The build command must finish before the deploy command runs in the same job.
Do not run `wrangler deploy` by itself against a clean checkout: the root
configuration intentionally points to TanStack Start's server entry, which the
Vite build resolves into `dist/server/index.js` and
`dist/server/wrangler.json`.

For a manual upload from the GitHub Actions production ZIP, use `dist/server`
as the Worker directory and `dist/server/wrangler.json` as its configuration.
That generated configuration points to `../client` for the static assets. Do
not upload only `dist/client`, and do not use the root `wrangler.jsonc` with a
standalone `wrangler deploy` before building.

Cloudflare gives you a temporary address ending in `.workers.dev`.

## 2. Give the Worker its backend settings

The order-number feature reads the two server variables below at run time. The
browser also needs the two `VITE_` versions when the production bundle is
built. Add all four in Cloudflare before building; none is a service-role key.

Open **Workers & Pages** → your worker → **Settings** → **Variables and
secrets** → **Edit**, and add:

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Existing Lovable Cloud backend URL |
| `SUPABASE_PUBLISHABLE_KEY` | Existing publishable backend key |
| `VITE_SUPABASE_URL` | Same backend URL, embedded in the browser bundle at build time |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Same publishable key, embedded in the browser bundle at build time |

Save and rebuild after changing either `VITE_` variable. Never add a
service-role key or database password to this Worker or to Git.

## 3. Test before your domain points here

On the `.workers.dev` address, add a bottle to the cart, fill the checkout
details and press the pay button. You should see:

- a real order number (0001, 0002, …), not an error about order numbering,
- the UPI app button or QR with the right amount,
- the "I have paid" screen that opens WhatsApp with your order details.

## 4. Put your own domain on it

1. In the worker's page, open **Settings** → **Domains and routes** → **Add** →
   **Custom domain**.
2. Type your domain. If the domain's nameservers already sit with Cloudflare,
   it connects in one click. Otherwise Cloudflare shows the DNS records to add
   at the company where you bought the domain.
3. HTTPS is issued automatically.

## Notes

- Free plan: unlimited bandwidth, and the Worker's code runs stop after
  100,000 requests a day — far past what this store needs.
- Cloudflare bars collecting card payment details on free services. This store
  takes UPI in the customer's own app and proof on WhatsApp, so nothing on the
  site collects card data.
- Every later change: sync from Lovable to GitHub, and Cloudflare rebuilds on
  its own.

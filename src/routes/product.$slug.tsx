import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag, MessageCircle } from "lucide-react";
import { PRODUCTS, SPRAY_PEN_MODE_LABELS, bestValueIndex, bottleImageForSize, getProduct, inr, perMl, safetyForProduct, savingVsSmallest, waLink, NEEDS } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { ProductImage } from "@/components/ProductImage";
import { ProductCard, SectionTitle } from "@/components/ProductCard";
import { ProductUsesDialog } from "@/components/UsesGuideDialog";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const p = getProduct(params.slug);
    if (!p) throw notFound();
    return { slug: p.slug };
  },
  head: ({ loaderData, params }) => {
    const p = loaderData ? getProduct(loaderData.slug) : undefined;
    if (!p) return { meta: [{ title: "Product unavailable — Neeraj Essential Oil" }, { name: "robots", content: "noindex" }] };
    const title = `${p.name}${p.subtitle ? ` (${p.subtitle})` : ""} — Neeraj Essential Oil`;
    const prices = p.sizes.map((s) => s.price).filter((x): x is number => x != null);
    const cover = bottleImageForSize(p) ?? p.backdrop;
    return {
      meta: [
        { title }, { name: "description", content: p.description },
        { property: "og:title", content: title }, { property: "og:description", content: p.description }, { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
        ...(/^https:\/\//.test(cover) ? [{ property: "og:image", content: cover }, { name: "twitter:image", content: cover }] : []),
      ],
      links: [{ rel: "canonical", href: `/product/${params.slug}` }],
      scripts: prices.length ? [{ type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, brand: { "@type": "Brand", name: "Neeraj Essential Oil" },
        offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, availability: "https://schema.org/InStock" },
      }) }] : [],
    };
  },
  component: ProductPage,
  notFoundComponent: () => <div className="container-x py-20 text-center"><h1 className="text-2xl">Product not found</h1><Link to="/shop" className="btn btn-primary mt-4">Back to shop</Link></div>,
});

const TABS = ["Uses & Where to Use", "Applications", "Safety & Terms", "Description"] as const;

function ProductPage() {
  const { slug } = Route.useLoaderData();
  const p = getProduct(slug)!;
  const { add } = useCart();
  const [si, setSi] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Uses & Where to Use");
  const size = p.sizes[si];
  const best = bestValueIndex(p);
  const steps = p.applications && p.applications.length > 0 ? p.applications : [p.howTo];
  const productSafety = safetyForProduct(p);
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && x.category === p.category && x.needs.some((n) => p.needs.includes(n))).slice(0, 4);
  const acc = PRODUCTS.filter((x) => (x.oilSlug === p.slug || x.slug === "essential-oil-diffuser") && x.slug !== p.slug);
  const msg = `Hello, I would like to order:\n${p.name} (${size.label}) × ${qty}${size.price != null ? ` — ${inr(size.price * qty)}` : ""}`;

  return (
    <div className="container-x py-6 sm:py-10">
      <nav className="mb-4 text-xs text-muted-foreground"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</nav>
      <div className="grid gap-6 md:grid-cols-2 lg:gap-12">
        <ProductImage p={p} sizeMl={size.ml} eager className="rounded-2xl shadow-soft" />
        <div className="min-w-0">
          {p.badge && (
            <span className="mb-2 inline-block rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-wide text-forest-deep">
              {p.badge}
            </span>
          )}
          {p.mood && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{p.mood}</p>}
          <h1 className="mt-1 text-3xl sm:text-4xl">{p.name}</h1>
          {p.subtitle && <p className="text-muted-foreground">{p.subtitle}</p>}
          {p.note && <p className="mt-2 text-sm font-medium text-forest">{p.note}</p>}
          <p className="mt-4 text-foreground/80">{p.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.needs.map((n) => { const l = NEEDS.find((x) => x.id === n)?.label; return l ? <span key={n} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-forest">{l}</span> : null; })}
          </div>

          <div className="mt-5 rounded-2xl border border-gold/70 bg-gold-soft/30 p-3.5">
            <ProductUsesDialog p={p} triggerLabel="Important: Check Uses, Applications & Where to Use" />
            <p className="mt-2 text-center text-xs text-forest/85">
              Please check where and how to use before ordering —{" "}
              <Link to="/terms" className="font-semibold underline decoration-gold underline-offset-2">
                Terms &amp; Conditions
              </Link>{" "}
              apply.
            </p>
          </div>

          {p.sizes.length > 1 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-forest">Choose size</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-3 lg:grid-cols-5">
                {p.sizes.map((s, i) => (
                  <button key={s.label} onClick={() => setSi(i)} data-active={i === si} className="relative rounded-xl border bg-card p-2 text-center text-sm transition data-[active=true]:border-forest data-[active=true]:ring-2 data-[active=true]:ring-forest/30">
                    {i === best && <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold px-1.5 text-[9px] font-bold uppercase text-forest-deep">Best value</span>}
                    <span className="block font-semibold">{s.label}</span>
                    <span className="block text-xs text-muted-foreground">{s.price != null ? inr(s.price) : "Ask"}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 rounded-xl bg-secondary/70 p-4">
            <p className="text-2xl font-semibold text-forest">{size.price != null ? inr(size.price * qty) : "Ask on WhatsApp"}{size.compareAt && <s className="ml-2 text-base font-normal text-muted-foreground">{inr(size.compareAt * qty)}</s>}</p>
            {size.compareAt && size.price != null && <p className="text-sm font-semibold text-gold">Offer: you save {inr((size.compareAt - size.price) * qty)}</p>}
            {perMl(size) != null && (
              <p className="text-sm text-muted-foreground">₹{perMl(size)!.toFixed(2)}/ml{si > 0 && savingVsSmallest(p, si) > 0 && <span className="ml-2 font-semibold text-gold">Save {savingVsSmallest(p, si)}% per ml vs {p.sizes[0].label}</span>}</p>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:flex-col lg:flex-row">
            <div className="flex h-12 w-fit items-center rounded-full border bg-card">
              <button aria-label="Decrease quantity" className="grid h-12 w-12 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center font-semibold">{qty}</span>
              <button aria-label="Increase quantity" className="grid h-12 w-12 place-items-center" onClick={() => setQty((q) => Math.min(99, q + 1))}><Plus className="h-4 w-4" /></button>
            </div>
            {size.price != null && (
              <button className="btn btn-primary flex-1" onClick={() => { add({ key: `${p.slug}|${size.label}`, slug: p.slug, name: p.name, variant: size.label, unitPrice: size.price, image: bottleImageForSize(p, size.ml) ?? p.backdrop, kind: "product" }, qty); toast.success(`${p.name} ${size.label} × ${qty} added`); }}>
                <ShoppingBag className="h-4 w-4" />Add to Cart
              </button>
            )}
            {size.price == null && (
              <a className="btn btn-wa flex-1" href={waLink(msg)} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />Ask on WhatsApp</a>
            )}
          </div>

          {p.sizes.length > 1 && p.sizes[0].ml > 0 && p.sizes.some((s) => s.price != null) && (
            <div className="mt-6 overflow-x-auto"><table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 font-medium">Size</th><th className="font-medium">Price</th><th className="font-medium">Per ml</th><th className="font-medium">Saving</th></tr></thead>
              <tbody>{p.sizes.map((s, i) => (
                <tr key={s.label} className="border-b"><td className="py-2">{s.label}</td><td>{s.price != null ? inr(s.price) : "—"}</td><td>{perMl(s) != null ? `₹${perMl(s)!.toFixed(2)}` : "—"}</td><td className="text-gold">{i > 0 && savingVsSmallest(p, i) > 0 ? `${savingVsSmallest(p, i)}%` : "—"}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
      </div>

      <div className="mt-10">
        <div className="-mx-4 flex gap-1 overflow-x-auto border-b px-4 no-scrollbar sm:mx-0 sm:px-0">
          {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium ${tab === t ? "border-gold text-forest" : "border-transparent text-muted-foreground"}`}>{t}</button>)}
        </div>
        <div className="max-w-3xl py-5 text-sm leading-relaxed text-foreground/85">
          {tab === "Uses & Where to Use" && (
            <div className="space-y-4">
              {p.whereToUse && (
                <div className="rounded-xl border border-gold/60 bg-gold-soft/30 p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest">Where to Use</p>
                  <p className="mt-1 font-medium text-forest-deep">{p.whereToUse}</p>
                  {p.sprayPenMode && <p className="mt-2 text-xs font-bold uppercase tracking-wide text-gold">{SPRAY_PEN_MODE_LABELS[p.sprayPenMode]}</p>}
                </div>
              )}
              <div>
                <p className="mb-2 font-semibold text-forest">Traditionally used for</p>
                <ul className="list-disc space-y-1.5 pl-5">{p.uses.map((u) => <li key={u}>{u}</li>)}</ul>
              </div>
            </div>
          )}
          {tab === "Applications" && (
            <>
              <p className="mb-2 font-semibold text-forest">Applications (How to Use)</p>
              <ol className="list-decimal space-y-2 pl-5">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
              {p.howToImage && <img src={p.howToImage} alt={`How to use ${p.name}`} loading="lazy" className="mt-4 h-auto max-h-[420px] max-w-full rounded-xl object-contain" />}
            </>
          )}
          {tab === "Safety & Terms" && (
            <div className="space-y-3">
              <ul className="list-disc space-y-1.5 pl-5">{productSafety.map((u) => <li key={u}>{u}</li>)}</ul>
              <p className="text-xs text-muted-foreground">
                Read our full{" "}
                <Link to="/terms" className="font-semibold text-forest underline decoration-gold underline-offset-2">
                  Terms &amp; Conditions
                </Link>{" "}
                before use.
              </p>
            </div>
          )}
          {tab === "Description" && <p>{p.description}</p>}
        </div>
      </div>

      {acc.length > 0 && (<section className="mt-6"><SectionTitle title="Accessories" /><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{acc.map((x) => <ProductCard key={x.slug} p={x} />)}</div></section>)}
      {related.length > 0 && (<section className="mt-10"><SectionTitle title="You May Also Like" /><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{related.map((x) => <ProductCard key={x.slug} p={x} />)}</div></section>)}
    </div>
  );
}

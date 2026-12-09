import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Flower2,
  Gift,
  Leaf,
  MessageCircle,
  RefreshCw,
  ShoppingBag,
  Smartphone,
  Sparkles,
  SprayCan,
  Wind,
  type LucideIcon,
} from "lucide-react";
import {
  PRODUCTS,
  SPRAY_PEN_FEATURES,
  SPRAY_PEN_SAFETY,
  waLink,
} from "@/data/catalog";
import { ProductCard, SectionTitle } from "@/components/ProductCard";
import { PageHeader } from "@/components/Layout";

export const Route = createFileRoute("/spray-pens")({
  head: () => ({ meta: [{ title: "Spray Pens & Accessories — Neeraj Essential Oil" }, { name: "description", content: "Pocket-size fragrance. Spray and go. 11 essential-oil spray pens, oil droppers, a Eucalyptus roll-on and a ₹150 diffuser." }, { property: "og:title", content: "Spray Pens & Accessories — Neeraj Essential Oil" }, { property: "og:description", content: "Pocket-size fragrance. Spray and go." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }], links: [{ rel: "canonical", href: "/spray-pens" }] }),
  component: Pens,
});

const FEATURE_ICONS: Record<string, LucideIcon> = {
  refill: RefreshCw,
  carry: ShoppingBag,
  portable: SprayCan,
  powerful: Wind,
  pure: Leaf,
  gift: Gift,
  multi: Sparkles,
  mobile: Smartphone,
  odour: Flower2,
};

function Pens() {
  const pens = PRODUCTS.filter((p) => p.category === "pens");
  const acc = PRODUCTS.filter((p) => p.category === "accessories");
  const aromaticPens = pens.filter((p) => p.sprayPenMode === "aromatic");

  return (
    <>
      <PageHeader title="Spray Pens & Accessories" sub="Pocket-size fragrance. Spray and go." />
      <div className="container-x space-y-12 py-8">
        <section>
          <SectionTitle title="Spray Pens" sub="All 10 ml. Each pen matches one of our oils. Open its Uses & Where to Use guide before ordering." />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{pens.map((p) => (
            <div key={p.slug} className="flex min-w-0 flex-col gap-1"><ProductCard p={p} />{p.oilSlug && <Link to="/product/$slug" params={{ slug: p.oilSlug }} className="text-center text-xs text-forest underline">See the full-size oil</Link>}</div>
          ))}</div>
        </section>

        <section aria-labelledby="spray-pen-features">
          <SectionTitle title="Spray Pen Features" sub="Shared features from the supplied product poster." />
          <div id="spray-pen-features" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {SPRAY_PEN_FEATURES.map((feature) => {
              const Icon = FEATURE_ICONS[feature.id] ?? Sparkles;
              return (
                <article key={feature.id} className="rounded-2xl border border-gold/35 bg-card p-4 text-center shadow-soft">
                  <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-secondary text-forest">
                    <Icon className="h-5 w-5 text-gold" strokeWidth={1.7} />
                  </span>
                  <h3 className="mt-3 font-sans text-sm font-semibold leading-snug">{feature.label}</h3>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="spray-pen-application-guide" className="space-y-5">
          <SectionTitle title="Application & Safety" sub="Use each spray pen only in the places specified below." />
          <div id="spray-pen-application-guide" className="grid gap-4">
            <article className="rounded-2xl border border-forest/20 bg-secondary/60 p-5 sm:p-6">
              <h3 className="flex items-center gap-2 text-xl"><Wind className="h-5 w-5 text-gold" />Aromatic surroundings</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">All spray pens may be used in room air. Handkerchief use is limited to Eucalyptus and Camphor spray pens. Do not spray any pen directly onto skin, hair, face or body.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {aromaticPens.map((p) => (
                  <Link key={p.slug} to="/product/$slug" params={{ slug: p.slug }} className="rounded-full border border-forest/20 bg-card px-3 py-1.5 text-xs font-medium text-forest hover:border-gold">
                    {p.name}
                  </Link>
                ))}
              </div>
            </article>

          </div>

          <div className="rounded-2xl border border-destructive/30 bg-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 text-xl"><AlertTriangle className="h-5 w-5 text-gold" />Safety & precautions</h3>
            <ul className="mt-4 grid gap-x-6 gap-y-3 text-sm leading-relaxed text-foreground/85 sm:grid-cols-2">
              {SPRAY_PEN_SAFETY.map((warning) => (
                <li key={warning} className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{warning}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-2xl bg-secondary/70 p-6 text-center">
          <h2 className="text-2xl">Pocket Kit — any three pens</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose three spray pens for your bag, desk or car. We'll confirm the price on WhatsApp.</p>
          <a className="btn btn-wa mt-4" href={waLink("Hello, I'd like a Pocket Kit of three spray pens: ")} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />Ask for a Pocket Kit</a>
        </section>
        <section>
          <SectionTitle title="Roll-On, Droppers & Diffuser" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{acc.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        </section>
        <section>
          <SectionTitle title="Travel & Gifting Shelf" sub="Small sizes and pens that travel well." />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{["lavender-spray-pen", "eucalyptus-spray-pen", "peppermint", "lavender"].map((s) => <ProductCard key={s} p={PRODUCTS.find((p) => p.slug === s) ?? PRODUCTS[0]} />)}</div>
          <div className="mt-4 text-center"><Link to="/combos" className="btn btn-outline">See Gift Boxes</Link></div>
        </section>
      </div>
    </>
  );
}

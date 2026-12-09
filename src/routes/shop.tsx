import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { NEEDS, PRODUCTS, minPrice, type Product } from "@/data/catalog";
import { ProductCard, UsesHintBanner } from "@/components/ProductCard";
import { PageHeader } from "@/components/Layout";

type S = { q?: string; cat?: string; need?: string };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: { [k: string]: unknown } & { q?: unknown; cat?: unknown; need?: unknown }): S => ({
    q: typeof s.q === "string" && s.q ? s.q : undefined,
    cat: typeof s.cat === "string" && s.cat ? s.cat : undefined,
    need: typeof s.need === "string" && s.need ? s.need : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop Essential, Aroma & Carrier Oils — Neeraj Essential Oil" },
      { name: "description", content: "Browse all Neeraj essential oils, aroma oils, spray pens and accessories with sizes from 10 ml to 500 ml and prices in INR." },
      { property: "og:title", content: "Shop — Neeraj Essential Oil" },
      { property: "og:description", content: "Essential, aroma and carrier oils from Coonoor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/shop" }],
  }),
  component: Shop,
});

const CATS = [
  { id: undefined, label: "All" },
  { id: "essential", label: "Essential Oils" },
  { id: "aroma", label: "Aroma Oils" },
  { id: "carrier", label: "Carrier Oils" },
  { id: "wellness", label: "Herbal & Wellness" },
  { id: "pens", label: "Spray Pens & Accessories" },
];

const matchCat = (p: Product, c?: string) => {
  if (!c) return true;
  if (c === "carrier") return !!p.carrier;
  if (c === "wellness") return p.category === "wellness" || ["gaultheria", "heena", "clove", "camphor", "eucalyptus"].includes(p.slug);
  if (c === "pens") return p.category === "pens" || p.category === "accessories";
  return p.category === c;
};

function Shop() {
  const { q, cat, need } = Route.useSearch();
  const nav = Route.useNavigate();
  const [sort, setSort] = useState("featured");
  const list = useMemo(() => {
    const t = (q ?? "").toLowerCase();
    let r = PRODUCTS.filter((p) => matchCat(p, cat) && (!need || p.needs.includes(need as any)) &&
      (!t || `${p.name} ${p.subtitle ?? ""} ${p.description} ${p.mood ?? ""}`.toLowerCase().includes(t)));
    const mp = (p: Product) => minPrice(p) ?? Infinity;
    if (sort === "low") r = [...r].sort((a, b) => mp(a) - mp(b));
    if (sort === "high") r = [...r].sort((a, b) => (minPrice(b) ?? -1) - (minPrice(a) ?? -1));
    if (sort === "name") r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    return r;
  }, [q, cat, need, sort]);

  return (
    <>
      <PageHeader title="Shop" sub="Pure oils from the Nilgiris — choose your size at checkout." />
      <div className="container-x py-6 sm:py-8">
        <div className="space-y-3">
          <input value={q ?? ""} onChange={(e) => nav({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} placeholder="Search products…" className="field" aria-label="Search products" />
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
            {CATS.map((c) => (
              <button key={c.label} data-active={cat === c.id} onClick={() => nav({ search: (p) => ({ ...p, cat: c.id }) })} className="chip shrink-0">{c.label}</button>
            ))}
            <Link to="/combos" className="chip shrink-0">Combos & Gift Boxes</Link>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <select value={need ?? ""} onChange={(e) => nav({ search: (p) => ({ ...p, need: e.target.value || undefined }) })} className="field !min-h-10 !py-2 text-sm" aria-label="Filter by need">
              <option value="">All needs</option>
              {NEEDS.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="field !min-h-10 !w-auto !py-2 text-sm" aria-label="Sort">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
          <p className="text-sm text-muted-foreground">{list.length} products</p>
        </div>
        <div className="mt-4">
          <UsesHintBanner />
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {list.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
        {list.length === 0 && <p className="py-16 text-center text-muted-foreground">No products found. Try a different search.</p>}
      </div>
    </>
  );
}

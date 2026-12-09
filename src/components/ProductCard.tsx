import { Link } from "@tanstack/react-router";
import { ShoppingBag, MessageCircle, Info } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { bottleImageForSize, inr, waLink, type Product } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { ProductImage } from "./ProductImage";
import { AllOilsGuideDialog, ProductUsesDialog } from "./UsesGuideDialog";

export function UsesHintBanner() {
  return (
    <div className="mb-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-gold/60 bg-secondary/80 px-4 py-3 text-center sm:flex-row sm:text-left">
      <p className="flex items-center gap-2 text-xs font-medium text-forest sm:text-sm">
        <Info className="h-4 w-4 shrink-0 text-gold" />
        <span>Important: Check uses, applications &amp; where to use before ordering (see Terms &amp; Conditions).</span>
      </p>
      <AllOilsGuideDialog
        label="Important: Uses & Where to Use"
        className="btn btn-gold shrink-0 !min-h-10 !px-4 !py-2 !text-xs sm:!text-sm"
      />
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const [si, setSi] = useState<number>(0);
  const size = p.sizes[si] ?? p.sizes[0];
  const allUnpriced = p.sizes.every((s) => s.price == null);
  const waPrompt = `Hello, what is the price of ${p.name} (${size.label})?`;

  return (
    <div className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition hover:-translate-y-0.5">
      <Link to="/product/$slug" params={{ slug: p.slug }} className="relative block overflow-hidden">
        <ProductImage p={p} sizeMl={size?.ml} className="product-image-zoom" />
        {p.badge && (
          <span className="absolute left-2 top-2 z-[2] rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-forest-deep shadow-sm">
            {p.badge}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <Link to="/product/$slug" params={{ slug: p.slug }} className="min-w-0">
          <h3 className="text-base leading-tight sm:text-lg">{p.name}</h3>
          {p.subtitle && <p className="truncate text-xs text-muted-foreground">({p.subtitle})</p>}
        </Link>
        <ProductUsesDialog p={p} compact triggerLabel="Uses & Where to Use" />
        {p.note && <p className="text-xs text-muted-foreground">{p.note}</p>}
        {p.mood && <p className="text-[11px] font-medium uppercase tracking-wider text-gold">{p.mood}</p>}
        {p.sizes.length > 1 && (
          <div className="flex flex-wrap gap-1">
            {p.sizes.map((s, i) => (
              <button key={s.label} onClick={() => setSi(i)} data-active={i === si} className="chip !px-2 !py-0.5 !text-[11px]">
                {s.compareAt ? `Pack of ${Math.round(s.ml / (p.sizes[0].ml || 1))}` : `${s.ml}ml`}
              </button>
            ))}
          </div>
        )}
        <div className="mt-auto pt-1">
          {allUnpriced || size.price == null ? (
            <p className="text-sm text-muted-foreground">Ask on WhatsApp · {size.label}</p>
          ) : (
            <p className="font-semibold text-forest">
              {inr(size.price)} {size.compareAt && <s className="text-xs font-normal text-muted-foreground">{inr(size.compareAt)}</s>}{" "}
              {p.sizes.length > 1 && <span className="text-xs font-normal text-muted-foreground">· {size.label}</span>}
            </p>
          )}
          {size.compareAt && size.price != null && <p className="text-xs font-semibold text-gold">Save {inr(size.compareAt - size.price)}</p>}
        </div>
        {allUnpriced || size.price == null ? (
          <a className="btn btn-wa w-full !py-2 !text-sm" href={waLink(waPrompt)} target="_blank" rel="noreferrer">
            <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
          </a>
        ) : (
          <button
            className="btn btn-primary w-full !py-2 !text-sm"
            onClick={() => {
              add({ key: `${p.slug}|${size.label}`, slug: p.slug, name: p.name, variant: size.label, unitPrice: size.price, image: bottleImageForSize(p, size.ml) ?? p.backdrop, kind: "product" });
              toast.success(`${p.name} ${size.label} added to cart`);
            }}
          >
            <ShoppingBag className="h-4 w-4" /> Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}

export function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6 text-center sm:mb-8">
      <h2 className="gold-rule text-2xl sm:text-3xl">{title}</h2>
      {sub && <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

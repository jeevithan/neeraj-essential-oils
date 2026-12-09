import { Gift, ShoppingBag, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { GIFT_BOX_ARTWORK, comboOriginal, comboPrice, comboProducts, inr, waLink, type Combo } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { GiftBoxImage } from "./GiftBoxImage";
import { Button } from "@/components/ui/button";

export function ComboCard({ c }: { c: Combo }) {
  const { add } = useCart();
  const prods = comboProducts(c);
  const orig = comboOriginal(c.items);
  const price = comboPrice(c);
  const first = prods[0];
  if (!first || prods.length !== c.items.length) return null;
  return (
    <div className="flex w-[78vw] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border bg-card shadow-soft sm:w-auto sm:max-w-none">
      <div className="bg-gold-soft px-6 py-5">
        <GiftBoxImage products={prods.map(({ product }) => product)} name={c.name} className="gift-box-shadow mx-auto w-full max-w-[280px]" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-gold"><Gift className="h-4 w-4 shrink-0" /><span className="text-xs font-semibold uppercase tracking-wider">{c.note}</span></div>
        <h3 className="text-lg">{c.name}</h3>
        <ul className="text-sm text-muted-foreground">
          {prods.map(({ product, size }) => <li key={product.slug}>• {product.name} {size.label}</li>)}
        </ul>
        <div className="mt-auto">
          {price != null ? (
            <p><span className="text-lg font-semibold text-forest">{inr(price)}</span> <s className="text-sm text-muted-foreground">{inr(orig)}</s> <span className="text-sm font-semibold text-gold">Save {inr(orig - price)}</span></p>
          ) : (
            <p className="text-sm text-muted-foreground">Bundle price confirmed on WhatsApp</p>
          )}
        </div>
        <Button className="btn btn-primary h-auto w-full !text-sm" onClick={() => {
          add({ key: `combo|${c.slug}|30ml-v2`, slug: c.slug, name: c.name, variant: "30 ml gift box", unitPrice: price ?? orig, image: GIFT_BOX_ARTWORK.url, kind: "combo", contents: prods.map(({ product, size }) => `${product.name} ${size.label}`) });
          toast.success(`${c.name} added to cart`);
        }}>
          <ShoppingBag className="h-4 w-4" /> Add Combo to Cart
        </Button>
        <a className="text-center text-xs text-forest underline" href={waLink(`Hello, I'd like the ${c.name}. Please share the bundle price.`)} target="_blank" rel="noreferrer"><MessageCircle className="mr-1 inline h-3 w-3" />Ask about this gift box</a>
      </div>
    </div>
  );
}

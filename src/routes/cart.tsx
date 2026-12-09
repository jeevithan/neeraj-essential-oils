import { GiftBoxImage } from "@/components/GiftBoxImage";
import { giftBoxItemProducts } from "@/lib/gift-box";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, Gift, AlertTriangle } from "lucide-react";
import { getProduct, inr } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { orderTotals } from "@/lib/order";
import { PageHeader } from "@/components/Layout";
import { ProductImage } from "@/components/ProductImage";
import { CartProgressBar } from "@/components/CartProgressBar";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Cart — Neeraj Essential Oil" }, { name: "description", content: "Review the oils in your cart before checkout." }, { property: "og:title", content: "Cart — Neeraj Essential Oil" }, { property: "og:description", content: "Your shopping cart." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, subtotal, hasUnpriced, gift, setGift } = useCart();
  const totals = orderTotals(subtotal);
  if (!items.length)
    return (<><PageHeader title="Your Cart" /><div className="container-x py-16 text-center"><p className="text-muted-foreground">Your cart is empty.</p><Link to="/shop" className="btn btn-primary mt-4">Explore Our Collection</Link></div></>);
  return (
    <>
      <PageHeader title="Your Cart" />
      <div className="container-x space-y-5 py-6 lg:py-10">
        <CartProgressBar subtotal={subtotal} />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <ul className="space-y-3">
          {items.map((i) => {
            const product = i.kind === "product" ? getProduct(i.slug) : undefined;
            const matchingSize = product?.sizes.find((s) => s.label === i.variant);
            return (
            <li key={i.key} className="grid grid-cols-[72px_minmax(0,1fr)] gap-3 rounded-2xl border bg-card p-3 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center">
              {i.kind === "combo" ? (
                <GiftBoxImage products={giftBoxItemProducts(i)} name={i.name} className="w-[72px] shrink-0 self-start rounded-md sm:w-24" />
              ) : product && product.imagePresentation !== "full-artwork" ? (
                <ProductImage p={product} sizeMl={matchingSize?.ml} className="h-[72px] w-[72px] shrink-0 rounded-xl sm:h-24 sm:w-24" />
              ) : (
                <img src={i.image} alt={i.name} className="h-18 w-18 rounded-xl object-cover sm:h-24 sm:w-24" />
              )}
              <div className="min-w-0">
                <p className="font-semibold text-forest">{i.name}</p>
                <p className="text-xs text-muted-foreground">{i.kind === "combo" ? "Combo" : "Product"} · {i.variant}</p>
                {i.contents && <p className="text-xs text-muted-foreground">{i.contents.join(", ")}</p>}
                <p className="mt-1 text-sm">{i.unitPrice != null ? `${inr(i.unitPrice)} each` : "Price to confirm"}</p>
              </div>
              <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                <div className="flex items-center rounded-full border">
                  <button aria-label="Decrease" className="grid h-10 w-10 place-items-center" onClick={() => setQty(i.key, i.qty - 1)}><Minus className="h-4 w-4" /></button>
                  <span className="w-7 text-center text-sm font-semibold">{i.qty}</span>
                  <button aria-label="Increase" className="grid h-10 w-10 place-items-center" onClick={() => setQty(i.key, i.qty + 1)}><Plus className="h-4 w-4" /></button>
                </div>
                <p className="font-semibold">{i.unitPrice != null ? inr(i.unitPrice * i.qty) : "—"}</p>
                <button onClick={() => remove(i.key)} className="flex items-center gap-1 text-xs text-destructive"><Trash2 className="h-3.5 w-3.5" />Remove</button>
              </div>
            </li>
            );
          })}
          </ul>
          <aside className="h-fit space-y-4 rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={gift.on} onChange={(e) => setGift({ ...gift, on: e.target.checked })} className="h-5 w-5 accent-[var(--forest)]" /><Gift className="h-4 w-4 text-gold" />This is a gift</label>
            {gift.on && <textarea value={gift.message} onChange={(e) => setGift({ ...gift, message: e.target.value.slice(0, 300) })} placeholder="Your gift message" className="field min-h-20" />}
            <div className="space-y-1.5 border-t pt-3 text-sm">
              <div className="flex justify-between"><span>Product subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="flex justify-between text-forest">
                <span>{totals.percent > 0 ? `Discount (${totals.percent}%)` : "Discount"}</span>
                <span>{totals.discount > 0 ? `-${inr(totals.discount)}` : "₹0"}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className={totals.shipping === 0 ? "font-semibold text-forest" : ""}>{totals.shipping === 0 ? "FREE" : inr(totals.shipping)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-semibold text-forest">
                <span>Final payable</span>
                <span>{inr(totals.payable)}{hasUnpriced && " + TBC"}</span>
              </div>
              {hasUnpriced && <p className="text-xs text-muted-foreground">Some items are priced on confirmation.</p>}
            </div>
            <p className="flex gap-2 rounded-lg bg-secondary p-3 text-xs"><AlertTriangle className="h-4 w-4 shrink-0 text-gold" />Essential and aromatherapy oils cannot be returned or exchanged.</p>
            <Link to="/checkout" className="btn btn-primary w-full">Proceed to Checkout</Link>
            <Link to="/shop" className="block text-center text-sm text-forest underline">Continue shopping</Link>
          </aside>
        </div>
      </div>
    </>
  );
}

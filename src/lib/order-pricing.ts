import { COMBOS, comboPrice, comboProducts, getProduct, giftBoxProducts, giftBoxSize } from "@/data/catalog";
import { orderTotals } from "@/lib/order";

/** What the browser is allowed to say about a cart line: which item and how many. Never a price. */
export type CartLineRequest = { key: string; qty: number };

export type PricedItem = {
  key: string;
  slug: string;
  name: string;
  variant: string;
  unitPrice: number;
  qty: number;
  kind: "product" | "combo";
  contents?: string[];
};

export class CartPricingError extends Error {}

const MAX_LINES = 50;
const MAX_QTY = 99;
const GIFT_BOX_VARIANT = "30 ml gift box";

function priceLine(key: string): Omit<PricedItem, "qty"> {
  const parts = key.split("|");
  if (parts[0] === "combo") {
    const combo = COMBOS.find((c) => c.slug === parts[1]);
    const contents = combo ? comboProducts(combo) : [];
    if (!combo || parts[2] !== "30ml-v2" || parts.length !== 3 || contents.length !== combo.items.length || contents.some(({ size }) => size.price == null)) {
      throw new CartPricingError("A gift box in your cart is no longer available.");
    }
    const unitPrice = comboPrice(combo) ?? contents.reduce((sum, { size }) => sum + (size.price ?? 0), 0);
    return { key, slug: combo.slug, name: combo.name, variant: GIFT_BOX_VARIANT, unitPrice, kind: "combo", contents: contents.map(({ product }) => `${product.name} 30 ml`) };
  }
  if (parts[0] === "box") {
    const slugs = (parts[2] ?? "").split("+");
    const eligible = giftBoxProducts();
    const chosen = slugs.map((slug) => eligible.find((p) => p.slug === slug));
    if (parts[1] !== "30ml-v2" || parts.length !== 3 || slugs.length !== 3 || new Set(slugs).size !== 3 || chosen.some((p) => !p || giftBoxSize(p)?.price == null)) {
      throw new CartPricingError("A custom gift box in your cart needs rebuilding.");
    }
    const products = chosen.map((p) => p!);
    return {
      key: `box|30ml-v2|${[...slugs].sort().join("+")}`, slug: "build-your-own-box", name: "Build Your Own Box", variant: GIFT_BOX_VARIANT,
      unitPrice: products.reduce((sum, p) => sum + (giftBoxSize(p)?.price ?? 0), 0), kind: "combo", contents: products.map((p) => `${p.name} 30 ml`),
    };
  }
  const split = key.indexOf("|");
  const product = split > 0 ? getProduct(key.slice(0, split)) : undefined;
  const size = product?.sizes.find((s) => s.label === key.slice(split + 1));
  if (!product || !size) throw new CartPricingError("An item in your cart is no longer available.");
  if (size.price == null) throw new CartPricingError(`${product.name} ${size.label} cannot be paid for online yet. Please ask us on WhatsApp.`);
  return { key, slug: product.slug, name: product.name, variant: size.label, unitPrice: size.price, kind: "product" };
}

/**
 * Prices a cart from the catalogue only. Anything else the browser sends (prices, totals,
 * discounts, shipping) is ignored, so a tampered request cannot change the amount charged.
 */
export function priceOrder(lines: CartLineRequest[]) {
  if (!Array.isArray(lines) || lines.length === 0) throw new CartPricingError("Your cart is empty.");
  if (lines.length > MAX_LINES) throw new CartPricingError("Your cart has too many different items.");
  const merged = new Map<string, PricedItem>();
  for (const line of lines) {
    if (typeof line?.key !== "string" || !Number.isInteger(line.qty) || line.qty < 1 || line.qty > MAX_QTY) {
      throw new CartPricingError("An item in your cart has an invalid quantity.");
    }
    const priced = priceLine(line.key);
    const qty = (merged.get(priced.key)?.qty ?? 0) + line.qty;
    if (qty > MAX_QTY) throw new CartPricingError("An item in your cart has an invalid quantity.");
    merged.set(priced.key, { ...priced, qty });
  }
  const items = [...merged.values()];
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const totals = orderTotals(subtotal);
  return { items, ...totals, amountPaise: Math.round(totals.payable * 100) };
}

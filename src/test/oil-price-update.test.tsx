import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

import { PRODUCTS, getProduct, inr } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";
import { CartProvider, cartSubtotal, reconcileOilPrices, useCart, type CartItem } from "@/lib/cart";
import { reconcileGiftBoxes } from "@/lib/gift-box";
import { buildOrderMessage, loadPendingOrder, orderTotals, savePendingOrder } from "@/lib/order";

const expected = [
  ["eucalyptus", [120, 200, 300, 570, 1300]],
  ["eucalyptus-double-distilled", [140, 240, 380, 720, 1600]],
  ["gaultheria", [100, 180, 220, 400, 800]],
  ["lemon-grass", [140, 240, 400, 760, 1700]],
  ["clove", [140, 240, 400, 760, 1700]],
  ["citriodora", [140, 240, 400, 760, 1700]],
  ["java-citronella", [140, 240, 400, 760, 1700]],
  ["heena", [140, 240, 400, 760, 1700]],
] as const;
const volumes = [30, 60, 100, 200, 500] as const;
const variants = expected.flatMap(([slug, prices]) => volumes.map((ml, index) => ({ slug, ml, price: prices[index] })));
const customer = { name: "Price Test", mobile: "9876543210", house: "1", street: "Test Street", area: "Test Area", city: "Coonoor", state: "Tamil Nadu", pin: "643102" };
const line = (slug: string, ml: number, price: number): CartItem => ({ key: `${slug}|${ml} ml`, slug, name: getProduct(slug)?.name ?? slug, variant: `${ml} ml`, unitPrice: price, qty: 1, image: "", kind: "product" });

function CartReadback() {
  const { items, subtotal } = useCart();
  return <output data-testid="cart-value">{JSON.stringify({ items, subtotal })}</output>;
}

afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); });

describe("final bottled oil prices", () => {
  it.each(expected)("%s has exactly five unique variants in the requested order", (slug, prices) => {
    const matches = PRODUCTS.filter((p) => p.slug === slug);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.sizes.map((s) => s.ml)).toEqual(volumes);
    expect(matches[0]?.sizes.map((s) => s.price)).toEqual(prices);
  });

  it.each(variants)("$slug $ml ml carries ₹$price through selection, cart and order details", ({ slug, ml, price }) => {
    if (price === undefined) throw new Error("Missing expected price");
    const product = getProduct(slug);
    if (!product) throw new Error(`Missing ${slug}`);
    render(<CartProvider><ProductCard p={product} /><CartReadback /></CartProvider>);
    fireEvent.click(screen.getByRole("button", { name: `${ml}ml` }));
    expect(screen.getByText(inr(price))).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Add to Cart/i }));
    const saved = JSON.parse(screen.getByTestId("cart-value").textContent ?? "{}") as { items: CartItem[]; subtotal: number };
    expect(saved.items).toHaveLength(1);
    expect(saved.items[0]).toMatchObject({ slug, variant: `${ml} ml`, unitPrice: price, qty: 1 });
    expect(saved.subtotal).toBe(price);
    const totals = orderTotals(saved.subtotal);
    const message = buildOrderMessage({ id: "0001", c: customer, items: saved.items, subtotal: saved.subtotal, hasUnpriced: false });
    expect(message).toContain(`${inr(price)} each = ${inr(price)}`);
    expect(message).toContain(`Final paid: ${inr(totals.payable)}`);
    expect(reconcileOilPrices([line(slug, ml, 9999)])[0]?.unitPrice).toBe(price);
  });

  it("reprices saved bottles before merging an additional unit", () => {
    localStorage.setItem("ne-cart-v1", JSON.stringify({ items: [line("eucalyptus", 30, 130)] }));
    const product = getProduct("eucalyptus");
    if (!product) throw new Error("Missing Eucalyptus");
    render(<CartProvider><ProductCard p={product} /><CartReadback /></CartProvider>);
    fireEvent.click(screen.getByRole("button", { name: /Add to Cart/i }));
    const saved = JSON.parse(screen.getByTestId("cart-value").textContent ?? "{}");
    expect(saved.items).toHaveLength(1);
    expect(saved.items[0]).toMatchObject({ unitPrice: 120, qty: 2 });
    expect(saved.subtotal).toBe(240);
  });

  it("uses current prices for saved curated and custom 30 ml boxes", () => {
    const custom: CartItem = { ...line("build-your-own-box", 30, 420), kind: "combo", key: "box|30ml-v2|eucalyptus+gaultheria+heena" };
    expect(reconcileGiftBoxes([custom])[0]?.unitPrice).toBe(360);
    expect(reconcileGiftBoxes([{ ...custom, key: "combo|cold-headache-kit|30ml-v2", slug: "cold-headache-kit" }])[0]?.unitPrice).toBe(360);
    expect(reconcileGiftBoxes([{ ...custom, key: "combo|joint-pain-kit|30ml-v2", slug: "joint-pain-kit" }])[0]?.unitPrice).toBe(320);
  });

  it("keeps spray pen and unrelated bottle prices unchanged", () => {
    const unchanged = [
      ["camphor", [100, 160, 210, 400, 700]], ["almond", [160, 210, 400, 700]], ["olive", [160, 210, 400, 700]],
      ["tea-tree", [170, 480, 900, 1500, 2800]], ["peppermint", [170, 480, 900, 1500, 2800]],
      ["sandalwood", [170, 480, 900, 1500, 2800]], ["rosemary", [170, 480, 900, 1500, 2800]], ["lavender", [150, 420, 800, 1300, 2400]],
      ["rose-water", [200]], ["eucalyptus-oil-roll-on", [80, 350]], ["eucalyptus-oil-dropper", [80]], ["gaultheria-oil-dropper", [80]], ["essential-oil-diffuser", [150]],
    ] as const;
    for (const [slug, prices] of unchanged) {
      expect(getProduct(slug)?.sizes.map((s) => s.price)).toEqual(prices);
      expect(reconcileOilPrices([line(slug, 30, 123)])[0]?.unitPrice).toBe(123);
    }
    const pens = [80, 110, 110, 80, 80, 110, 170, 110, 170, 170, 170];
    expect(PRODUCTS.filter((p) => p.category === "pens").map((p) => p.sizes[0]?.price)).toEqual(pens);
  });

  it("does not reprice an order already awaiting payment", () => {
    const items = [line("eucalyptus", 30, 130)];
    savePendingOrder({ id: "0001", c: customer, items, subtotal: cartSubtotal(items), hasUnpriced: false });
    expect(loadPendingOrder("0001")?.subtotal).toBe(130);
    expect(loadPendingOrder("0001")?.items[0]?.unitPrice).toBe(130);
  });
});
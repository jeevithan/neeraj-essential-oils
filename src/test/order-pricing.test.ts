import { describe, expect, it } from "vitest";
import { CartPricingError, priceOrder } from "@/lib/order-pricing";

describe("server-side order pricing", () => {
  it("charges the catalogue price and ignores any price the browser sends", () => {
    const tampered = [{ key: "eucalyptus-double-distilled|30 ml", qty: 2, unitPrice: 1, subtotal: 1, payable: 1 }] as never;
    const order = priceOrder(tampered);
    expect(order.items[0]).toMatchObject({ name: "Eucalyptus Double Distilled Oil", unitPrice: 140, qty: 2 });
    // ₹280 subtotal → 5% off (₹14) + ₹100 shipping
    expect(order).toMatchObject({ subtotal: 280, percent: 5, discount: 14, shipping: 100, payable: 366, amountPaise: 36600 });
  });

  it("applies 20% off and free shipping from ₹3,000", () => {
    const order = priceOrder([{ key: "eucalyptus-double-distilled|500 ml", qty: 2 }]);
    expect(order).toMatchObject({ subtotal: 3200, percent: 20, discount: 640, shipping: 0, payable: 2560, amountPaise: 256000 });
  });

  it("prices the roll-on pack of five at ₹350 and the diffuser at ₹150", () => {
    const order = priceOrder([{ key: "eucalyptus-oil-roll-on|Pack of 5 (10 ml each)", qty: 1 }, { key: "essential-oil-diffuser|Diffuser", qty: 1 }]);
    expect(order.items.map((item) => item.unitPrice)).toEqual([350, 150]);
    // ₹500 subtotal → 10% off (₹50) + ₹100 shipping
    expect(order).toMatchObject({ subtotal: 500, percent: 10, discount: 50, shipping: 100, payable: 550 });
  });

  it("prices gift boxes from their three 30 ml oils", () => {
    const kit = priceOrder([{ key: "combo|hair-care-kit|30ml-v2", qty: 1 }]);
    expect(kit.items[0]).toMatchObject({ name: "Hair Care Kit", unitPrice: 1100, kind: "combo" });
    const custom = priceOrder([{ key: "box|30ml-v2|lavender+peppermint+tea-tree", qty: 1 }]);
    expect(custom.items[0]).toMatchObject({ unitPrice: 1380, contents: ["Lavender Oil 30 ml", "Peppermint Oil 30 ml", "Tea Tree Oil 30 ml"] });
  });

  it("merges repeated lines and rejects unknown items, bad quantities and invalid boxes", () => {
    expect(priceOrder([{ key: "eucalyptus-double-distilled|30 ml", qty: 1 }, { key: "eucalyptus-double-distilled|30 ml", qty: 2 }]).items[0].qty).toBe(3);
    for (const lines of [
      [], [{ key: "not-a-product|30 ml", qty: 1 }], [{ key: "eucalyptus-double-distilled|999 ml", qty: 1 }],
      [{ key: "eucalyptus-double-distilled|30 ml", qty: 0 }], [{ key: "eucalyptus-double-distilled|30 ml", qty: 1.5 }],
      [{ key: "eucalyptus-double-distilled|30 ml", qty: 100 }], [{ key: "box|30ml-v2|lavender+lavender+tea-tree", qty: 1 }],
      [{ key: "box|30ml-v2|almond+lavender+tea-tree", qty: 1 }], [{ key: "combo|made-up-kit|30ml-v2", qty: 1 }],
    ]) expect(() => priceOrder(lines)).toThrow(CartPricingError);
  });
});

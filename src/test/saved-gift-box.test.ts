import { describe, expect, it } from "vitest";
import { reconcileGiftBoxes } from "@/lib/gift-box";
import type { CartItem } from "@/lib/cart";
import { buildOrderMessage } from "@/lib/order";

const oldBox: CartItem = { key: "combo|relax-set", slug: "relax-set", name: "Relax Set", variant: "Gift box", unitPrice: 490, qty: 1, image: "", kind: "combo", contents: ["Lavender 10 ml", "Peppermint 10 ml", "Tea Tree 10 ml"] };

describe("saved gift-box compatibility", () => {
  it("upgrades old 10 ml curated boxes to 30 ml and their actual prices", () => {
    const items = reconcileGiftBoxes([oldBox]);
    expect(items[0]).toMatchObject({ variant: "30 ml gift box", unitPrice: 1380, contents: ["Lavender Oil 30 ml", "Peppermint Oil 30 ml", "Tea Tree Oil 30 ml"] });
    expect(reconcileGiftBoxes(items)).toEqual(items);
  });
  it("updates legacy and 2-bottle saved Hair Care Kits to the 3-bottle 30 ml set at ₹1,100", () => {
    const fromLegacy = reconcileGiftBoxes([{ ...oldBox, slug: "hair-care-kit", key: "combo|hair-care-kit" }]);
    expect(fromLegacy[0]?.contents).toEqual(["Citriodora Oil 30 ml", "Rosemary Oil 30 ml", "Tea Tree Oil 30 ml"]);
    expect(fromLegacy[0]?.unitPrice).toBe(1100);

    const fromTwoBottle = reconcileGiftBoxes([{ ...oldBox, slug: "hair-care-kit", key: "combo|hair-care-kit|30ml-v2", variant: "30 ml gift box", unitPrice: 620, contents: ["Citriodora 30 ml", "Rosemary 30 ml"] }]);
    expect(fromTwoBottle[0]?.contents).toEqual(["Citriodora Oil 30 ml", "Rosemary Oil 30 ml", "Tea Tree Oil 30 ml"]);
    expect(fromTwoBottle[0]?.unitPrice).toBe(1100);
  });
  it("updates eligible custom boxes and rejects ones with unavailable 30 ml oils", () => {
    expect(reconcileGiftBoxes([{ ...oldBox, slug: "build-your-own-box", key: "box|lavender+peppermint+tea-tree" }])[0]?.unitPrice).toBe(1380);
    expect(reconcileGiftBoxes([{ ...oldBox, slug: "build-your-own-box", key: "box|almond+lavender+peppermint" }])).toEqual([]);
  });
  it("does not change ordinary bottles or already-updated boxes", () => {
    const ordinary: CartItem = { ...oldBox, kind: "product", slug: "lavender", key: "lavender|10 ml", variant: "10 ml", unitPrice: 150 };
    expect(reconcileGiftBoxes([ordinary])).toEqual([ordinary]);
  });
  it("shares the actual 30 ml gift contents and revised totals with the merchant", () => {
    const items = reconcileGiftBoxes([oldBox]);
    const message = buildOrderMessage({ id: "0001", c: { name: "Store Test", mobile: "9876543210", house: "1", street: "Test Street", area: "Test Area", city: "Coonoor", state: "Tamil Nadu", pin: "643102" }, items, subtotal: 1380, hasUnpriced: false });
    expect(message).toContain("Lavender Oil 30 ml");
    expect(message).toContain("Peppermint Oil 30 ml");
    expect(message).toContain("Tea Tree Oil 30 ml");
    expect(message).toContain("Final paid: ₹1,273");
  });
});
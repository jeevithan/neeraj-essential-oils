import { describe, expect, it } from "vitest";
import { COMBOS, comboProducts, comboOriginal, giftBoxProducts, giftBoxSize, getProduct, bottleImageForSize } from "@/data/catalog";

describe("30 ml-only gift boxes", () => {
  it("excludes Almond and Olive and every oil without a 30 ml variant", () => {
    const eligible = giftBoxProducts();
    expect(eligible.length).toBeGreaterThan(0);
    expect(eligible.some((p) => ["almond", "olive"].includes(p.slug))).toBe(false);
    expect(eligible.every((p) => giftBoxSize(p)?.ml === 30)).toBe(true);
  });

  it.each(COMBOS)("$name contains only actual 30 ml variants", (combo) => {
    const contents = comboProducts(combo);
    expect(contents).toHaveLength(3);
    expect(contents.every(({ size }) => size.ml === 30)).toBe(true);
    expect(comboOriginal(combo.items)).toBe(contents.reduce((sum, { size }) => sum + (size.price ?? 0), 0));
  });

  it("includes Citriodora, Rosemary and Tea Tree 30 ml in the Hair Care Kit at ₹1,100", () => {
    const hairKit = COMBOS.find((c) => c.slug === "hair-care-kit");
    if (!hairKit) throw new Error("Missing Hair Care Kit");
    expect(hairKit.items).toEqual(["citriodora", "rosemary", "tea-tree"]);
    expect(comboOriginal(hairKit.items)).toBe(1100);
  });

  it("uses Lavender 30 ml at ₹420 and its 30 ml owner photo rather than 10 ml", () => {
    const lavender = getProduct("lavender");
    if (!lavender) throw new Error("Missing Lavender");
    expect(giftBoxSize(lavender)).toMatchObject({ ml: 30, price: 420 });
    expect(bottleImageForSize(lavender, 30)).toBe(lavender.variantImages?.[30]);
    expect(bottleImageForSize(lavender, 30)).not.toBe(lavender.variantImages?.[10]);
    expect(comboOriginal(["lavender", "peppermint", "tea-tree"])).toBe(1380);
    expect(lavender.sizes.some((size) => size.ml === 10 && size.price === 150)).toBe(true);
  });
});
import { describe, expect, it } from "vitest";
import { bottleImageForSize, getProduct } from "@/data/catalog";

describe("owner-supplied bottle photos", () => {
  it("selects the replacement Gaultheria photo only for 500 ml", () => {
    const product = getProduct("gaultheria");
    if (!product) throw new Error("Missing Gaultheria");
    expect(bottleImageForSize(product, 500)?.endsWith("gaultheria_500ml-replacement.png")).toBe(true);
    expect(bottleImageForSize(product, 500)).not.toBe(bottleImageForSize(product, 200));
    expect(product.sizes.find((size) => size.ml === 500)?.price).toBe(800);
  });
  it.each([
    ["rosemary", [10, 30, 60, 100, 200]],
    ["almond", [60, 100, 200, 500]],
    ["olive", [60, 100, 200, 500]],
  ] as const)("selects the exact %s photo for every catalogue size", (slug, sizes) => {
    const product = getProduct(slug);
    if (!product) throw new Error(`Missing ${slug}`);
    expect(product.sizes.map((size) => size.ml)).toEqual(sizes);
    for (const ml of sizes) {
      const photo = bottleImageForSize(product, ml);
      expect(photo?.endsWith(`${slug}_${ml}ml.png`)).toBe(true);
      expect(photo).toBe(product.variantImages?.[ml]);
    }
    expect(new Set(sizes.map((ml) => bottleImageForSize(product, ml))).size).toBe(sizes.length);
  });
});
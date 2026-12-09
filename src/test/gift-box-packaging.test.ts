import { describe, expect, it } from "vitest";
import { COMBOS, bottleImageForSize, getProduct } from "@/data/catalog";
import { giftBoxItemProducts } from "@/lib/gift-box";

describe("official gift-box packaging contents", () => {
  it.each(COMBOS.map((c) => [c.slug, c] as const))("%s shows exactly its own three oils as 30 ml bottles", (_slug, combo) => {
    const shown = giftBoxItemProducts({ kind: "combo", slug: combo.slug, key: `combo|${combo.slug}|30ml-v2` });
    expect(shown.map((p) => p.slug)).toEqual(combo.items);
    expect(shown).toHaveLength(3);
    for (const p of shown) {
      expect(p.sizes.some((s) => s.ml === 30)).toBe(true);
      expect(bottleImageForSize(p, 30)).toBe(p.variantImages?.[30]);
      expect(p.variantImages?.[30]).toBeTruthy();
    }
  });

  it("shows the three chosen oils for a custom box", () => {
    const shown = giftBoxItemProducts({ kind: "combo", slug: "build-your-own-box", key: "box|30ml-v2|clove+lavender+tea-tree" });
    expect(shown.map((p) => p.slug).sort()).toEqual(["clove", "lavender", "tea-tree"]);
  });

  it("shows no box for ordinary bottles", () => {
    expect(giftBoxItemProducts({ kind: "product", slug: "clove", key: "clove|30 ml" })).toEqual([]);
    expect(getProduct("clove")).toBeTruthy();
  });
});

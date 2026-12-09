import { describe, expect, it } from "vitest";
import { PRODUCTS, SPRAY_PEN_FEATURES, SPRAY_PEN_SAFETY, getProduct, safetyForProduct } from "@/data/catalog";

describe("owner-approved oil guidance", () => {
  it("removes disease claims instead of replacing them with cure disclaimers", () => {
    const content = PRODUCTS.map((p) => [p.name, p.description, ...p.uses, p.howTo, ...(p.applications ?? []), p.whereToUse].join(" ")).join(" ");
    expect(content).not.toMatch(/rheumat|asthma|arthrit|dengue|spondyl|migraine|sinus|depression|fever|anti-inflammatory|\bcures?\b/i);
  });

  it("permits handkerchief aromatic use only for Eucalyptus, Double Distilled and Camphor", () => {
    const allowed = ["eucalyptus", "eucalyptus-double-distilled", "camphor", "eucalyptus-spray-pen", "camphor-spray-pen"];
    for (const slug of allowed) {
      const p = getProduct(slug);
      expect(p?.whereToUse).toMatch(/handkerchief/i);
      expect(p?.applications?.join(" ")).toMatch(/handkerchief/i);
    }
    for (const p of PRODUCTS.filter((product) => !allowed.includes(product.slug))) {
      expect([p.howTo, p.whereToUse, ...(p.applications ?? [])].join(" ")).not.toMatch(/handkerchief/i);
    }
  });

  it("restricts every other spray pen to room air, not body application", () => {
    const pens = PRODUCTS.filter((p) => p.category === "pens");
    expect(pens).toHaveLength(11);
    for (const p of pens) {
      expect(p.sprayPenMode).toBe("aromatic");
      expect(p.applications?.join(" ")).toMatch(/room air/i);
      expect(p.applications?.join(" ")).toMatch(/Do not spray directly onto skin/i);
      if (!["eucalyptus", "camphor"].includes(p.oilSlug ?? "")) {
        expect(p.whereToUse).toMatch(/Room air only/i);
      }
    }
  });

  it("removes the spray-pen quality and certificates feature entirely", () => {
    expect(SPRAY_PEN_FEATURES.some((feature) => feature.id === ("quality" as string))).toBe(false);
    expect(JSON.stringify(SPRAY_PEN_FEATURES)).not.toMatch(/certificat/i);
  });

  it("retains inflammable and child safety warnings without a cure disclaimer", () => {
    expect(SPRAY_PEN_SAFETY.join(" ")).toMatch(/Inflammable/i);
    expect(SPRAY_PEN_SAFETY.join(" ")).toMatch(/Keep away from children/i);
    expect(SPRAY_PEN_SAFETY.join(" ")).not.toMatch(/cure|treatment/i);
    const camphor = getProduct("camphor-spray-pen");
    if (!camphor) throw new Error("Missing Camphor spray pen");
    expect(safetyForProduct(camphor)).toEqual(SPRAY_PEN_SAFETY);
  });
});
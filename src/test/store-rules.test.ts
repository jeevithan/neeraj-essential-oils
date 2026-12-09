import { describe, expect, it } from "vitest";
import { getProduct, perMl, savingVsSmallest, bestValueIndex, minPrice } from "@/data/catalog";
import { cartSubtotal } from "@/lib/cart";
import { makeOrderId, isValidMobile, isValidPin, upiUri } from "@/lib/order";

describe("store rules", () => {
  it("eucalyptus prices match the catalogue", () => {
    expect(getProduct("eucalyptus")?.sizes.map((s) => s.price)).toEqual([120, 200, 300, 570, 1300]);
  });
  it("lavender 10 ml is ₹150", () => {
    expect(getProduct("lavender")!.sizes[0]).toMatchObject({ ml: 10, price: 150 });
  });
  it("lavender maps all five bottle sizes to their uploaded photos", () => {
    const lavender = getProduct("lavender")!;
    for (const ml of [10, 30, 60, 100, 200]) {
      expect(lavender.variantImages?.[ml]?.endsWith(`lavender_${ml}ml.png`)).toBe(true);
    }
  });
  it("lemon grass 200 ml shows its own bottle photo", () => {
    const lg = getProduct("lemon-grass")!;
    expect(lg.variantImages?.[200]?.endsWith("lemon-grass_200ml_v2.png")).toBe(true);
  });
  it("eucalyptus per-ml and 500 ml saving", () => {
    const p = getProduct("eucalyptus");
    if (!p) throw new Error("Missing eucalyptus");
    expect(perMl(p.sizes[0])?.toFixed(2)).toBe("4.00");
    expect(perMl(p.sizes[2])).toBe(3);
    expect(perMl(p.sizes[4])).toBe(2.6);
    expect(savingVsSmallest(p, 4)).toBe(35);
    expect(bestValueIndex(p)).toBe(4);
  });
  it("diffuser is ₹150", () => {
    expect(minPrice(getProduct("essential-oil-diffuser")!)).toBe(150);
  });
  it("Natural Rose Water is listed as 120 ml for ₹200", () => {
    expect(getProduct("rose-water")).toMatchObject({
      name: "Natural Rose Water",
      category: "wellness",
      sizes: [{ label: "120 ml", ml: 120, price: 200 }],
      imagePresentation: "full-artwork",
    });
  });
  it("maps supplied 50 ml cutouts to the existing 60 ml variants", () => {
    const matches = [
      ["camphor", "camphor_60ml.png"],
      ["citriodora", "citriodora_60ml.png"],
      ["java-citronella", "citronella_60ml.png"],
      ["clove", "clove_60ml.png"],
      ["eucalyptus", "eucalyptus_60ml.png"],
      ["gaultheria", "gaultheria_60ml.png"],
      ["heena", "heena_60ml.png"],
      ["lemon-grass", "lemon-grass_60ml.png"],
    ] as const;
    for (const [slug, filename] of matches) {
      expect(getProduct(slug)?.variantImages?.[60]?.endsWith(filename)).toBe(true);
    }
  });
  it("spray pen prices", () => {
    const pr = (s: string) => getProduct(`${s}-spray-pen`)!.sizes[0];
    expect(pr("camphor")).toMatchObject({ ml: 10, price: 80 });
    expect(pr("citriodora").price).toBe(110);
    expect(pr("java-citronella").price).toBe(110);
    expect(pr("eucalyptus").price).toBe(80);
    expect(pr("gaultheria").price).toBe(80);
    expect(pr("heena").price).toBe(110);
    expect(pr("lavender").price).toBe(170);
    expect(pr("lemon-grass").price).toBe(110);
    expect(pr("peppermint").price).toBe(170);
    expect(pr("rosemary").price).toBe(170);
    expect(pr("tea-tree").price).toBe(170);
  });
  it("droppers are ₹80", () => {
    expect(minPrice(getProduct("eucalyptus-oil-dropper")!)).toBe(80);
    expect(minPrice(getProduct("gaultheria-oil-dropper")!)).toBe(80);
  });
  it("roll-on: single ₹80, five for ₹350 saving ₹50, no double discount", () => {
    const [one, five] = getProduct("eucalyptus-oil-roll-on")!.sizes;
    expect(one.price).toBe(80);
    expect(five.price).toBe(350);
    expect(five.compareAt! - five.price!).toBe(50);
    const items = [
      { key: "a", slug: "r", name: "r", variant: one.label, unitPrice: one.price, qty: 2, image: "", kind: "product" as const },
      { key: "b", slug: "r", name: "r", variant: five.label, unitPrice: five.price, qty: 1, image: "", kind: "product" as const },
    ];
    expect(cartSubtotal(items)).toBe(510);
  });
  it("formats sequential order numbers without random or date suffixes", () => {
    expect([1, 2, 3].map(makeOrderId)).toEqual(["0001", "0002", "0003"]);
    expect(makeOrderId(10000)).toBe("10000");
    expect(() => makeOrderId(0)).toThrow();
  });
  it("validates mobile and PIN", () => {
    expect(isValidMobile("9842294831")).toBe(true);
    expect(isValidMobile("12345")).toBe(false);
    expect(isValidPin("643102")).toBe(true);
    expect(isValidPin("04310")).toBe(false);
  });
  it("UPI link uses owner UPI id and order", () => {
    expect(upiUri("a@okicici", "Neeraj Essential Oil", "350", "NE-1")).toBe(
      "upi://pay?pa=a%40okicici&pn=Neeraj%20Essential%20Oil&am=350&tn=NE-1&cu=INR",
    );
  });
});

import { buildOrderMessage, cartRewardProgress, discountPercent, orderTotals } from "@/lib/order";
import { BUSINESS, INSTAGRAM_POSTS, PRODUCTS as P2 } from "@/data/catalog";
import { FAQS } from "@/data/faqs";
describe("checkout pricing", () => {
  it.each([[0, 0], [0.01, 5], [499.99, 5], [500, 10], [500.01, 10], [999.99, 10], [1000, 15], [1000.01, 15], [1999.99, 15], [2000, 20], [2000.01, 20], [3000, 20]])("subtotal %s receives %s percent discount", (subtotal, percent) => {
    expect(discountPercent(subtotal)).toBe(percent);
  });
  it("charges ₹100 shipping below ₹3000, including after 20 percent discount", () => {
    expect(orderTotals(2999).shipping).toBe(100);
    expect(orderTotals(2999.99).shipping).toBe(100);
    expect(orderTotals(2400)).toEqual({ subtotal: 2400, percent: 20, discount: 480, shipping: 100, payable: 2020 });
  });
  it("offers free shipping from exactly ₹3000 before discount", () => {
    expect(orderTotals(3000)).toEqual({ subtotal: 3000, percent: 20, discount: 600, shipping: 0, payable: 2400 });
    expect(orderTotals(3000.01).shipping).toBe(0);
    expect(orderTotals(0).payable).toBe(0);
  });
  it("offers 5 percent below ₹500 and calculates whole-rupee discounts", () => {
    expect(orderTotals(450)).toEqual({ subtotal: 450, percent: 5, discount: 23, shipping: 100, payable: 527 });
    expect(orderTotals(800).payable).toBe(820);
    expect(orderTotals(1500).payable).toBe(1375);
    expect(orderTotals(2000).payable).toBe(1700);
  });
  it("tracks discount and shipping milestones independently at inclusive boundaries", () => {
    expect(cartRewardProgress(400)).toMatchObject({ currentPercent: 5, freeShipping: false, nextTier: { at: 500, percent: 10, needed: 100, unlocksFreeShipping: false } });
    expect(cartRewardProgress(500).nextTier?.at).toBe(1000);
    expect(cartRewardProgress(1500)).toMatchObject({ currentPercent: 15, nextTier: { at: 2000, percent: 20, needed: 500, unlocksFreeShipping: false } });
    expect(cartRewardProgress(2000)).toMatchObject({ currentPercent: 20, freeShipping: false, nextTier: { at: 3000, needed: 1000, unlocksFreeShipping: true } });
    expect(cartRewardProgress(2999.99).nextTier?.needed).toBe(0.01);
    expect(cartRewardProgress(3000)).toMatchObject({ currentPercent: 20, freeShipping: true, nextTier: null, progressPercent: 100 });
  });
  it("almond has no 30ml", () => {
    const a = P2.find((p) => p.slug === "almond")!;
    expect(a.sizes.map((s) => s.price)).toEqual([160, 210, 400, 700]);
  });
});

describe("store updates", () => {
  it("places Eucalyptus Double Distilled Oil right after Eucalyptus Oil with confirmed prices, process description and all 5 photos", () => {
    const eucIdx = P2.findIndex((p) => p.slug === "eucalyptus");
    const ddIdx = P2.findIndex((p) => p.slug === "eucalyptus-double-distilled");
    expect(ddIdx).toBe(eucIdx + 1);
    const euc = P2[eucIdx];
    const dd = P2[ddIdx];
    expect(dd).toMatchObject({
      name: "Eucalyptus Double Distilled Oil",
      category: "essential",
      badge: "Double Distilled",
      uses: euc.uses,
      howTo: euc.howTo,
      applications: euc.applications,
      whereToUse: euc.whereToUse,
    });
    expect(dd.description).toMatch(/distillation fractionating unit.*colourless.*stronger aroma/i);
    expect(dd.sizes.map((s) => s.ml)).toEqual([30, 60, 100, 200, 500]);
    expect(dd.sizes.map((s) => s.price)).toEqual([140, 240, 380, 720, 1600]);
    for (const ml of [30, 60, 100, 200, 500]) {
      expect(dd.variantImages?.[ml]?.endsWith(`eucalyptus-dd_${ml}ml.png`)).toBe(true);
    }
  });

  it("updates payment FAQ and removes Pay after delivery from order message", () => {
    const payFaq = FAQS.find((f) => f.q === "How do I pay?");
    expect(payFaq?.a).toMatch(/UPI app at checkout.*payment screenshot on WhatsApp/i);
    expect(FAQS.some((f) => /pay after/i.test(`${f.q} ${f.a}`))).toBe(false);
    const msg = buildOrderMessage({
      id: "NE-20261203-1234",
      c: { name: "Test", mobile: "9842294831", house: "1", street: "Main", area: "Coonoor", city: "Coonoor", state: "Tamil Nadu", pin: "643102" },
      items: [{ key: "eucalyptus|30 ml", slug: "eucalyptus", name: "Eucalyptus", variant: "30 ml", unitPrice: 130, qty: 1, image: "", kind: "product" }],
      subtotal: 130,
      hasUnpriced: false,
    });
    expect(msg).not.toMatch(/pay after delivery/i);
    expect(msg).toMatch(/Payment screenshot attached below/i);
  });

  it("configures Instagram link and 6 gallery posts while keeping existing Google review & UPI details", () => {
    expect(BUSINESS.instagram).toBe("https://www.instagram.com/neerajessentialoil");
    expect(INSTAGRAM_POSTS).toHaveLength(6);
    expect(BUSINESS.googleReviewUrl).toBe("https://share.google/edmICxOfJvDRivvFF");
    expect(BUSINESS.upiId).toBe("neerajessentialoil4433@okicici");
  });

  it("populates authentic uses, applications and whereToUse for all essential and aroma oils without cure claims", () => {
    const slugs = [
      "eucalyptus", "eucalyptus-double-distilled", "gaultheria", "lemon-grass", "citriodora",
      "almond", "java-citronella", "clove", "heena", "olive", "camphor",
      "tea-tree", "peppermint", "sandalwood", "rosemary", "lavender",
    ];
    for (const slug of slugs) {
      const p = getProduct(slug)!;
      expect(p.uses.length).toBeGreaterThanOrEqual(2);
      expect(p.applications && p.applications.length).toBeGreaterThanOrEqual(1);
      expect(p.whereToUse && p.whereToUse.length).toBeGreaterThan(15);
      const combined = `${p.uses.join(" ")} ${p.howTo} ${(p.applications ?? []).join(" ")} ${p.whereToUse ?? ""}`;
      expect(combined).not.toMatch(/alzheimer|\bcures?\b|rheumat|arthrit|asthma|dengue|spondyl|migraine|sinus|depression|fever/i);
    }
    expect(getProduct("gaultheria")!.applications?.join(" ")).toMatch(/2 to 3 drops.*coconut oil/i);
    expect(getProduct("citriodora")!.applications?.join(" ")).toMatch(/100 ml/i);
    expect(getProduct("rosemary")!.applications?.join(" ")).toMatch(/5 drops/i);
    expect(getProduct("peppermint")!.applications?.join(" ")).toMatch(/lavender/i);
    expect(getProduct("lavender")!.applications?.join(" ")).toMatch(/mattress/i);
  });
});

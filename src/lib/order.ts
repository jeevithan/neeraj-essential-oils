import { inr } from "@/data/catalog";
import type { CartItem } from "@/lib/cart";

export type Customer = {
  name: string; mobile: string; house: string; street: string; area: string; city: string; state: string; pin: string;
  landmark?: string; email?: string; notes?: string; giftMessage?: string;
};

export type PendingOrder = {
  id: string;
  c: Customer;
  items: CartItem[];
  subtotal: number;
  code?: string;
  hasUnpriced: boolean;
  /** One-time token that ties this browser to the stored order. */
  requestToken?: string;
  /** Set by the server when the Razorpay order is created; the amount is never taken from the browser. */
  payment?: { razorpayOrderId: string; amountPaise: number; currency: string; keyId: string };
  /** True only after the server has verified the payment. */
  paid?: boolean;
};

const PENDING_KEY = "ne-pending-order-v1";

export function savePendingOrder(order: PendingOrder) {
  try {
    const raw = JSON.stringify(order);
    sessionStorage.setItem(PENDING_KEY, raw);
    localStorage.setItem(PENDING_KEY, raw);
  } catch {}
}

export function loadPendingOrder(orderId?: string): PendingOrder | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY) ?? localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingOrder;
    if (!parsed?.id || !Array.isArray(parsed.items)) return null;
    if (orderId && parsed.id !== orderId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function makeOrderId(sequence: number) {
  if (!Number.isSafeInteger(sequence) || sequence < 1) throw new Error("Invalid order number");
  return String(sequence).padStart(4, "0");
}

export const isValidMobile = (m: string) => /^[6-9]\d{9}$/.test(m.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""));
export const isValidPin = (p: string) => /^[1-9]\d{5}$/.test(p.trim());

export function buildOrderMessage(o: {
  id: string; c: Customer; items: CartItem[]; subtotal: number; discountNote?: string; code?: string; hasUnpriced: boolean;
}) {
  const { c } = o;
  const totals = orderTotals(o.subtotal);
  const lines = [
    `*Order & Payment Details — Neeraj Essential Oil*`,
    `Order ID: ${o.id}`,
    ``,
    `*Customer*`,
    `Name: ${c.name}`,
    `Phone: ${c.mobile}`,
    c.email ? `Email: ${c.email}` : "",
    ``,
    `*Delivery Address*`,
    `${c.house}, ${c.street}`,
    `${c.area}${c.landmark ? `, near ${c.landmark}` : ""}`,
    `${c.city}, ${c.state} – ${c.pin}`,
    `PIN: ${c.pin}`,
    ``,
    `*Items*`,
    ...o.items.flatMap((i, n) => [
      `${n + 1}. ${i.name} (${i.variant}) × ${i.qty} — ${i.unitPrice != null ? `${inr(i.unitPrice)} each = ${inr(i.unitPrice * i.qty)}` : "price to confirm"}`,
      ...(i.contents ?? []).map((content) => `   • ${content}`),
    ]),
    ``,
    `Subtotal: ${inr(o.subtotal)}${o.hasUnpriced ? " + items priced on confirmation" : ""}`,
    totals.percent > 0
      ? `Discount (${totals.percent}%): -${inr(totals.discount)}${o.code ? ` (code ${o.code})` : ""}`
      : `Discount: ₹0${o.code ? ` (code ${o.code})` : ""}`,
    `Shipping: ${totals.shipping === 0 && o.subtotal > 0 ? "FREE" : inr(totals.shipping)}`,
    `Final paid: ${inr(totals.payable)}${o.hasUnpriced ? " + TBC" : ""}`,
    c.giftMessage ? `\nGift message: ${c.giftMessage}` : "",
    c.notes ? `Order notes: ${c.notes}` : "",
    ``,
    `Payment: online via Razorpay`,
  ];
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).filter((l) => l !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");
}

export const SHIPPING_FEE = 100;
export const FREE_SHIPPING_AT = 3000;
export const DISCOUNT_TIERS = [
  { at: 0, percent: 5 },
  { at: 500, percent: 10 },
  { at: 1000, percent: 15 },
  { at: 2000, percent: 20 },
] as const;

export const DISCOUNT_OFFER_TEXT = "Below ₹500: 5% off · ₹500–₹999.99: 10% off · ₹1,000–₹1,999.99: 15% off · ₹2,000 and above: 20% off";
export const SHIPPING_OFFER_TEXT = "Shipping: ₹100 below ₹3,000 · FREE shipping from ₹3,000 (product subtotal before discount)";
export const REWARD_MILESTONES = [
  ...DISCOUNT_TIERS.slice(1).map((tier) => ({ ...tier, label: `${tier.percent}% off`, shipping: false })),
  { at: FREE_SHIPPING_AT, percent: 20, label: "Free shipping", shipping: true },
];

export function discountPercent(subtotal: number) {
  if (subtotal >= 2000) return 20;
  if (subtotal >= 1000) return 15;
  if (subtotal >= 500) return 10;
  if (subtotal > 0) return 5;
  return 0;
}

export function orderTotals(subtotal: number) {
  const percent = discountPercent(subtotal);
  const discount = Math.round((subtotal * percent) / 100);
  const shipping = subtotal > 0 && subtotal < FREE_SHIPPING_AT ? SHIPPING_FEE : 0;
  return { subtotal, percent, discount, shipping, payable: subtotal - discount + shipping };
}

export function cartRewardProgress(subtotal: number) {
  const currentPercent = discountPercent(subtotal);
  const freeShipping = subtotal >= FREE_SHIPPING_AT;
  const nextTier = REWARD_MILESTONES.find((tier) => subtotal < tier.at) ?? null;
  const needed = nextTier ? (Math.round(nextTier.at * 100) - Math.round(subtotal * 100)) / 100 : 0;
  const rounded = Math.min(100, Math.max(0, Math.round((subtotal / FREE_SHIPPING_AT) * 100)));
  return {
    currentPercent,
    freeShipping,
    nextTier: nextTier ? { ...nextTier, needed, unlocksFreeShipping: nextTier.shipping } : null,
    progressPercent: nextTier ? Math.min(99, rounded) : 100,
  };
}

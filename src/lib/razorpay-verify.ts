/** Pure payment checks (Web Crypto only, so they run on Cloudflare Workers and in tests). */
const encoder = new TextEncoder();

async function hmacSha256Hex(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares without stopping at the first difference, so timing reveals nothing about the expected value. */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Razorpay Checkout signature: HMAC-SHA256 of "<razorpay order id>|<payment id>" with the Key Secret. */
export async function verifyPaymentSignature(o: { razorpayOrderId: string; razorpayPaymentId: string; signature: string; keySecret: string }) {
  if (!o.keySecret || !o.signature || !o.razorpayOrderId || !o.razorpayPaymentId) return false;
  return safeEqual(await hmacSha256Hex(o.keySecret, `${o.razorpayOrderId}|${o.razorpayPaymentId}`), o.signature.toLowerCase());
}

/** Razorpay webhook signature: HMAC-SHA256 of the exact raw request body with the webhook secret. */
export async function verifyWebhookSignature(rawBody: string, signature: string, webhookSecret: string) {
  if (!webhookSecret || !signature) return false;
  return safeEqual(await hmacSha256Hex(webhookSecret, rawBody), signature.toLowerCase());
}

export type RazorpayPayment = { id: string; status: string; amount: number; currency: string };

/** A payment only counts when it is for exactly the stored amount and currency. */
export function findPayment(payments: RazorpayPayment[], status: "captured" | "authorized", amountPaise: number, currency: string) {
  return payments.find((p) => p.status === status && p.amount === amountPaise && p.currency === currency) ?? null;
}

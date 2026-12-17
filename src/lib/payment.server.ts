import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { findPayment, type RazorpayPayment } from "@/lib/razorpay-verify";

/** Server-only payment settings. Read at call time; the Key Secret and server token never leave the server. */
export function paymentEnv() {
  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  const serverToken = process.env["ORDER_SERVER_TOKEN"];
  if (!keyId || !keySecret || !serverToken) return null;
  return { keyId, keySecret, serverToken };
}

export function orderDb() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Order storage is not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export type StoredOrder = {
  id: string;
  request_token: string;
  status: "pending" | "paid";
  amount_paise: number;
  currency: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
};

/** Calls the Razorpay REST API directly with the merchant's own keys (no SDK: it does not run on Workers). */
export async function razorpayRequest<T>(env: { keyId: string; keySecret: string }, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Basic ${btoa(`${env.keyId}:${env.keySecret}`)}`, "Content-Type": "application/json" },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    console.error(`Razorpay ${path} failed [${response.status}]: ${await response.text()}`);
    throw new Error(`Razorpay request failed [${response.status}]`);
  }
  return (await response.json()) as T;
}

type PaymentEnv = NonNullable<ReturnType<typeof paymentEnv>>;

export async function loadOrder(env: PaymentEnv, by: { orderId?: string; razorpayOrderId?: string }): Promise<StoredOrder | null> {
  const { data, error } = await orderDb().rpc("get_order_for_server", {
    _server_token: env.serverToken,
    ...(by.orderId ? { _order_id: by.orderId } : {}),
    ...(by.razorpayOrderId ? { _razorpay_order_id: by.razorpayOrderId } : {}),
  });
  if (error) throw new Error("Could not read the order");
  return (data as unknown as StoredOrder | null) ?? null;
}

/**
 * The only code that marks an order paid. It asks Razorpay what was actually paid for the stored
 * Razorpay order and only accepts a captured payment of exactly the stored amount. Safe to call
 * repeatedly (browser + webhook): the database update only changes a pending order once.
 */
export async function settleOrder(env: PaymentEnv, order: StoredOrder): Promise<"paid" | "pending"> {
  if (order.status === "paid") return "paid";
  if (!order.razorpay_order_id) return "pending";
  const { items } = await razorpayRequest<{ items: RazorpayPayment[] }>(env, `orders/${order.razorpay_order_id}/payments`);
  let payment = findPayment(items ?? [], "captured", order.amount_paise, order.currency);
  if (!payment) {
    const authorized = findPayment(items ?? [], "authorized", order.amount_paise, order.currency);
    if (authorized) {
      const captured = await razorpayRequest<RazorpayPayment>(env, `payments/${authorized.id}/capture`, {
        method: "POST", body: { amount: order.amount_paise, currency: order.currency },
      });
      payment = findPayment([captured], "captured", order.amount_paise, order.currency);
    }
  }
  if (!payment) return "pending";
  const { data: changed, error } = await orderDb().rpc("mark_order_paid", {
    _server_token: env.serverToken, _order_id: order.id, _razorpay_order_id: order.razorpay_order_id,
    _razorpay_payment_id: payment.id, _amount_paise: order.amount_paise,
  });
  if (error) throw new Error("Could not record the payment");
  if (changed) return "paid";
  // Nothing changed: another request (webhook or browser) recorded it first, or the order no longer matches.
  return (await loadOrder(env, { orderId: order.id }))?.status === "paid" ? "paid" : "pending";
}

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import { isValidMobile, isValidPin, makeOrderId } from "@/lib/order";
import { CartPricingError, priceOrder } from "@/lib/order-pricing";
import { loadOrder, orderDb, paymentEnv, razorpayRequest, settleOrder, type StoredOrder } from "@/lib/payment.server";
import { verifyPaymentSignature } from "@/lib/razorpay-verify";

const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional();
const customerSchema = z.object({
  name: text(120), mobile: text(20).refine(isValidMobile), house: text(120), street: text(120), area: text(120),
  city: text(120), state: text(120), pin: text(10).refine(isValidPin),
  landmark: optionalText(120), email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional(),
  notes: optionalText(500), giftMessage: optionalText(500),
});

const inputSchema = z.object({
  requestToken: z.string().uuid(),
  customer: customerSchema,
  // Only the item and quantity are accepted; prices and totals are worked out on the server.
  lines: z.array(z.object({ key: z.string().min(1).max(200), qty: z.number().int().min(1).max(99) })).min(1).max(50),
});

export type PaymentOrderResult =
  | { ok: true; orderId: string; status: "pending" | "paid"; razorpayOrderId: string | null; amountPaise: number; currency: string; keyId: string }
  | { ok: false; error: string };

/**
 * Public by design (guest checkout). Safe because the amount comes from the catalogue, the order is
 * stored before Razorpay is called, and repeating the same request reuses the same order.
 */
export const createRazorpayOrder = createServerFn({ method: "POST" })
  .inputValidator(inputSchema)
  .handler(async ({ data }): Promise<PaymentOrderResult> => {
    const env = paymentEnv();
    if (!env) return { ok: false, error: "Online payment is not set up yet. Please contact us on WhatsApp." };

    let priced: ReturnType<typeof priceOrder>;
    try {
      priced = priceOrder(data.lines);
    } catch (error) {
      if (error instanceof CartPricingError) return { ok: false, error: error.message };
      throw error;
    }

    const db = orderDb();
    const { data: sequence, error: referenceError } = await db.rpc("reserve_order_reference", { p_request_token: data.requestToken });
    if (referenceError || sequence == null) throw new Error("Could not reserve an order number");
    const orderId = makeOrderId(Number(sequence));

    const { data: saved, error: saveError } = await db.rpc("save_pending_order", {
      _server_token: env.serverToken,
      _order: {
        id: orderId, request_token: data.requestToken, customer: data.customer, items: priced.items,
        subtotal: priced.subtotal, discount_percent: priced.percent, discount: priced.discount,
        shipping: priced.shipping, payable: priced.payable, amount_paise: priced.amountPaise,
      } as unknown as Json,
    });
    if (saveError || !saved) {
      console.error("save_pending_order failed", saveError?.message);
      throw new Error("Could not save the order");
    }
    let order = saved as unknown as StoredOrder;
    const result = (o: StoredOrder): PaymentOrderResult => ({
      ok: true, orderId: o.id, status: o.status, razorpayOrderId: o.razorpay_order_id, amountPaise: o.amount_paise, currency: o.currency, keyId: env.keyId,
    });
    // Already paid, or an unpaid Razorpay order for this exact amount already exists: reuse it.
    if (order.status === "paid" || order.razorpay_order_id) return result(order);

    const created = await razorpayRequest<{ id: string; amount: number; currency: string }>(env, "orders", {
      method: "POST",
      body: { amount: order.amount_paise, currency: order.currency, receipt: order.id, notes: { order_id: order.id } },
    });
    if (created.amount !== order.amount_paise || created.currency !== order.currency) throw new Error("Razorpay order amount mismatch");

    const { data: attached, error: attachError } = await db.rpc("attach_razorpay_order", {
      _server_token: env.serverToken, _order_id: order.id, _razorpay_order_id: created.id,
    });
    if (attachError || !attached) {
      console.error("attach_razorpay_order failed", attachError?.message);
      throw new Error("Could not link the payment to the order");
    }
    order = attached as unknown as StoredOrder;
    return result(order);
  });

export type PaymentStatusResult = { ok: true; status: "pending" | "paid" } | { ok: false; error: string };

const orderRef = z.object({ orderId: z.string().regex(/^\d{4,12}$/), requestToken: z.string().uuid() });
const NOT_SET_UP = "Online payment is not set up yet. Please contact us on WhatsApp.";
const NOT_FOUND = "We could not find this order. Please start again from your cart.";

/** Checks the Razorpay Checkout signature on the server, then confirms the captured amount with Razorpay before marking the order paid. */
export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .inputValidator(orderRef.extend({
    razorpayOrderId: z.string().min(1).max(64), razorpayPaymentId: z.string().min(1).max(64), razorpaySignature: z.string().regex(/^[0-9a-fA-F]{64}$/),
  }))
  .handler(async ({ data }): Promise<PaymentStatusResult> => {
    const env = paymentEnv();
    if (!env) return { ok: false, error: NOT_SET_UP };
    const order = await loadOrder(env, { orderId: data.orderId });
    // The one-time request token ties the caller to the order they created; order numbers alone are guessable.
    if (!order || order.request_token !== data.requestToken) return { ok: false, error: NOT_FOUND };
    if (order.status === "paid") return { ok: true, status: "paid" };
    const genuine = order.razorpay_order_id === data.razorpayOrderId && (await verifyPaymentSignature({
      razorpayOrderId: order.razorpay_order_id, razorpayPaymentId: data.razorpayPaymentId, signature: data.razorpaySignature, keySecret: env.keySecret,
    }));
    if (!genuine) return { ok: false, error: "This payment could not be verified. If money was deducted, please contact us on WhatsApp." };
    return { ok: true, status: await settleOrder(env, order) };
  });

/** For shoppers who closed the payment window or paid in a UPI app and came back: asks Razorpay what was actually paid. */
export const checkPaymentStatus = createServerFn({ method: "POST" })
  .inputValidator(orderRef)
  .handler(async ({ data }): Promise<PaymentStatusResult> => {
    const env = paymentEnv();
    if (!env) return { ok: false, error: NOT_SET_UP };
    const order = await loadOrder(env, { orderId: data.orderId });
    if (!order || order.request_token !== data.requestToken) return { ok: false, error: NOT_FOUND };
    return { ok: true, status: await settleOrder(env, order) };
  });

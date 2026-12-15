import { createFileRoute } from "@tanstack/react-router";
import { verifyWebhookSignature } from "@/lib/razorpay-verify";

/**
 * Razorpay calls this when a payment is captured, including when the shopper never returns to the site.
 * Public by necessity, so nothing is done until the signature over the exact raw body is verified, and
 * even then the order is only marked paid after Razorpay itself confirms the captured amount.
 */
export const Route = createFileRoute("/api/public/razorpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { paymentEnv, loadOrder, settleOrder } = await import("@/lib/payment.server");
        const env = paymentEnv();
        const secret = process.env["RAZORPAY_WEBHOOK_SECRET"];
        if (!env || !secret) return new Response("Payments are not configured", { status: 503 });

        const raw = await request.text();
        if (raw.length > 200_000) return new Response("Payload too large", { status: 413 });
        if (!(await verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature") ?? "", secret))) {
          return new Response("Invalid signature", { status: 401 });
        }

        let razorpayOrderId: unknown;
        try {
          const event = JSON.parse(raw) as { payload?: { payment?: { entity?: { order_id?: unknown } }; order?: { entity?: { id?: unknown } } } };
          razorpayOrderId = event.payload?.payment?.entity?.order_id ?? event.payload?.order?.entity?.id;
        } catch {
          return new Response("Invalid body", { status: 400 });
        }
        if (typeof razorpayOrderId !== "string" || !/^order_[A-Za-z0-9]{1,40}$/.test(razorpayOrderId)) return new Response("ignored");

        try {
          const order = await loadOrder(env, { razorpayOrderId });
          if (!order) return new Response("ignored"); // not one of ours
          await settleOrder(env, order); // repeated events are harmless: an order is marked paid once
          return new Response("ok");
        } catch (error) {
          console.error("razorpay webhook failed", error instanceof Error ? error.message : error);
          return new Response("Temporary failure", { status: 500 }); // Razorpay will deliver the event again
        }
      },
    },
  },
});

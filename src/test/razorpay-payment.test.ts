import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { findPayment, verifyPaymentSignature, verifyWebhookSignature } from "@/lib/razorpay-verify";

const sign = (secret: string, message: string) => createHmac("sha256", secret).update(message).digest("hex");

describe("Razorpay payment verification", () => {
  const keySecret = "test_key_secret";
  const base = { razorpayOrderId: "order_ABC123", razorpayPaymentId: "pay_XYZ789", keySecret };

  it("accepts a payment signature made with the Key Secret", async () => {
    expect(await verifyPaymentSignature({ ...base, signature: sign(keySecret, "order_ABC123|pay_XYZ789") })).toBe(true);
  });
  it("rejects a signature for a different payment, a different order, or a wrong secret", async () => {
    const signature = sign(keySecret, "order_ABC123|pay_XYZ789");
    expect(await verifyPaymentSignature({ ...base, razorpayPaymentId: "pay_OTHER", signature })).toBe(false);
    expect(await verifyPaymentSignature({ ...base, razorpayOrderId: "order_OTHER", signature })).toBe(false);
    expect(await verifyPaymentSignature({ ...base, signature: sign("wrong", "order_ABC123|pay_XYZ789") })).toBe(false);
    expect(await verifyPaymentSignature({ ...base, signature: "" })).toBe(false);
  });
  it("accepts a webhook only when the raw body matches its signature", async () => {
    const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { order_id: "order_ABC123" } } } });
    expect(await verifyWebhookSignature(body, sign("whsec", body), "whsec")).toBe(true);
    expect(await verifyWebhookSignature(body.replace("ABC123", "ABC124"), sign("whsec", body), "whsec")).toBe(false);
    expect(await verifyWebhookSignature(body, sign("other", body), "whsec")).toBe(false);
    expect(await verifyWebhookSignature(body, "", "whsec")).toBe(false);
  });
  it("counts a payment only when captured for exactly the stored amount", () => {
    const payments = [
      { id: "pay_low", status: "captured", amount: 100, currency: "INR" },
      { id: "pay_failed", status: "failed", amount: 57000, currency: "INR" },
    ];
    expect(findPayment(payments, "captured", 57000, "INR")).toBeNull();
    expect(findPayment([...payments, { id: "pay_ok", status: "captured", amount: 57000, currency: "INR" }], "captured", 57000, "INR")?.id).toBe("pay_ok");
  });
});

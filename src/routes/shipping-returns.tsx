import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/Layout";
import { metaFor } from "@/components/InfoPage";
import { SHIPPING_OFFER_TEXT } from "@/lib/order";

export const Route = createFileRoute("/shipping-returns")({
  head: () => metaFor("/shipping-returns", "Shipping & Returns — Neeraj Essential Oil", "India Post delivery in about 7–10 days, dispatch in 2–3 days, and no returns on essential oils."),
  component: () => (
    <>
      <PageHeader title="Shipping & Returns" />
      <div className="container-x max-w-3xl space-y-6 py-8 leading-relaxed">
        <section><h2 className="text-xl">Shipping</h2><ul className="mt-2 list-disc space-y-1 pl-5"><li>{SHIPPING_OFFER_TEXT}.</li><li>Orders are dispatched within 2–3 days of payment confirmation.</li><li>We ship through India Post and professional courier services.</li><li>Estimated delivery is about 7–10 days, depending on your destination.</li><li>We ship across India. There is no minimum order.</li></ul></section>
        <section><h2 className="text-xl">Returns & Exchanges</h2><p className="mt-2 rounded-xl bg-secondary p-4 font-medium">Essential and aromatherapy oils cannot be returned or exchanged.</p><p className="mt-2">If your parcel arrives damaged, please contact us on WhatsApp with photos as soon as you receive it.</p></section>
        <section><h2 className="text-xl">Payment</h2><p className="mt-2">Pay directly by UPI at checkout, then share your order details and payment screenshot on WhatsApp. Neeraj Essential Oil verifies your payment and sends a confirmation message on WhatsApp.</p></section>
      </div>
    </>
  ),
});

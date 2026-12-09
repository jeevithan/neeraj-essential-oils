import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS } from "@/data/catalog";
import { PageHeader } from "@/components/Layout";
import { metaFor } from "@/components/InfoPage";
import { AllOilsGuideDialog } from "@/components/UsesGuideDialog";

export const Route = createFileRoute("/terms")({
  head: () => metaFor("/terms", "Terms & Conditions — Neeraj Essential Oil", "Terms for ordering from Neeraj Essential Oil, governed by the laws of India with jurisdiction in Tamil Nadu."),
  component: () => (
    <>
      <PageHeader title="Terms & Conditions" />
      <div className="container-x max-w-3xl space-y-4 py-8 text-sm leading-relaxed">
        {[
          ["Orders", "Orders are placed through this website. An order is confirmed only after Neeraj Essential Oil verifies your UPI payment and sends an order confirmation message on WhatsApp."],
          ["Payment", "Pay directly by UPI at checkout, then share your order details and payment screenshot on WhatsApp for verification and confirmation."],
          ["Prices & descriptions", "Prices and product descriptions may change without notice."],
          ["Order acceptance", "We may refuse, limit or cancel any order, including orders placed by resellers."],
          ["Returns", "Essential and aromatherapy oils cannot be returned or exchanged."],
          ["Delivery", "Parcels are sent by India Post; estimated delivery is about 7–10 days. Delivery times are estimates and not guaranteed."],
          ["Product use", "Follow each product’s application and safety guidance: patch test and dilute before permitted skin use, avoid eyes, and keep away from children. Spray pens are for room air only, with handkerchief use permitted only for Eucalyptus and Camphor. Do not ingest unless a qualified professional specifically advises it."],
          ["Website use", "Scraping, copying or automated collection of content from this website is prohibited."],
          ["Limitation of liability", "To the extent permitted by law, Neeraj Essential Oil is not liable for indirect or consequential loss arising from use of the products or this website. Our total liability is limited to the amount paid for the product concerned."],
          ["Governing law", "These terms are governed by the laws of India, and courts in Tamil Nadu have jurisdiction."],
          ["Contact", `${BUSINESS.legalName}, ${BUSINESS.address}. Email: ${BUSINESS.email}`],
        ].map(([h, t]) => (
          <section key={h}>
            <h2 className="text-lg">{h}</h2>
            <p className="mt-1">{t}</p>
            {h === "Product use" && (
              <div className="mt-3">
                <AllOilsGuideDialog label="Important: Check Uses, Applications & Where to Use for All Oils" />
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  ),
});

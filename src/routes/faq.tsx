import { createFileRoute } from "@tanstack/react-router";
import { FAQS } from "@/data/faqs";
import { PageHeader } from "@/components/Layout";
import { metaFor } from "@/components/InfoPage";

export const Route = createFileRoute("/faq")({
  head: () => metaFor("/faq", "FAQ — Ordering, Payment & Delivery | NEERAJ ESSENTIAL OIL", "Answers about secure online payment, order confirmation, India Post shipping, discounts, returns and bulk orders."),
  component: () => (
    <>
      <PageHeader title="Frequently Asked Questions" />
      <div className="container-x max-w-3xl py-8">
        <div className="divide-y rounded-2xl border bg-card">
          {FAQS.map((f) => (<details key={f.q} className="p-4 sm:p-5"><summary className="cursor-pointer font-medium text-forest">{f.q}</summary><p className="mt-2 text-sm text-muted-foreground">{f.a}</p></details>))}
        </div>
      </div>
    </>
  ),
});

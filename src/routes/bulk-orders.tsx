import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { PRODUCTS, waLink } from "@/data/catalog";
import { isValidMobile } from "@/lib/order";
import { PageHeader } from "@/components/Layout";
import { metaFor } from "@/components/InfoPage";

export const Route = createFileRoute("/bulk-orders")({
  head: () => metaFor("/bulk-orders", "Bulk Essential Oil Orders — 5 kg to 30 kg+ | Neeraj Essential Oil", "Wholesale and bulk supply of eucalyptus and other essential oils from Coonoor. Prices on enquiry."),
  component: Bulk,
});

function Bulk() {
  const [f, setF] = useState({ name: "", phone: "", product: "Eucalyptus", qty: "5 kg", city: "" });
  const [err, setErr] = useState("");
  const msg = `*Bulk Enquiry*\nName: ${f.name}\nPhone: ${f.phone}\nProduct: ${f.product}\nQuantity: ${f.qty}\nCity: ${f.city}`;
  const ok = f.name.trim() && isValidMobile(f.phone) && f.city.trim();
  return (
    <>
      <PageHeader title="Bulk Orders" sub="5 kg, 10 kg, 30 kg or more. Prices on enquiry." />
      <div className="container-x max-w-xl py-8">
        <div className="space-y-4 rounded-2xl border bg-card p-5">
          {(["name", "phone", "city"] as const).map((k) => (
            <label key={k} className="block text-sm"><span className="font-medium capitalize text-forest">{k === "phone" ? "Phone number" : k}</span>
              <input value={f[k]} inputMode={k === "phone" ? "numeric" : undefined} onChange={(e) => setF({ ...f, [k]: e.target.value.slice(0, 80) })} className="field mt-1" /></label>
          ))}
          <label className="block text-sm"><span className="font-medium text-forest">Product</span>
            <select value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} className="field mt-1">{PRODUCTS.filter((p) => p.category === "essential" || p.category === "aroma").map((p) => <option key={p.slug}>{p.name}</option>)}</select></label>
          <div className="text-sm"><span className="font-medium text-forest">Quantity</span>
            <div className="mt-1 flex flex-wrap gap-2">{["5 kg", "10 kg", "30 kg", "More than 30 kg"].map((q) => <button key={q} type="button" data-active={f.qty === q} onClick={() => setF({ ...f, qty: q })} className="chip !py-2">{q}</button>)}</div></div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <a className="btn btn-wa w-full" href={ok ? waLink(msg) : undefined} target="_blank" rel="noreferrer" onClick={(e) => { if (!ok) { e.preventDefault(); setErr("Please enter your name, a valid 10-digit mobile number and city."); } }}><MessageCircle className="h-4 w-4" />Send Enquiry on WhatsApp</a>
        </div>
      </div>
    </>
  );
}

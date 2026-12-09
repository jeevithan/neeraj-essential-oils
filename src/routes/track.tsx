import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/Layout";
import { metaFor } from "@/components/InfoPage";

export const Route = createFileRoute("/track")({
  head: () => metaFor("/track", "Track My Parcel — India Post | Neeraj Essential Oil", "Track your Neeraj Essential Oil parcel using your India Post tracking number."),
  component: () => {
    const [n, setN] = useState("");
    return (
      <>
        <PageHeader title="Track My Parcel" sub="All orders are shipped by India Post." />
        <div className="container-x max-w-xl space-y-4 py-8">
          <div className="rounded-2xl border bg-card p-5">
            <label className="block text-sm"><span className="font-medium text-forest">India Post tracking number</span>
              <input value={n} onChange={(e) => setN(e.target.value.toUpperCase().slice(0, 20))} placeholder="e.g. EK123456789IN" className="field mt-1" /></label>
            <button className="btn btn-primary mt-4 w-full" onClick={async () => { if (n) { await navigator.clipboard.writeText(n).catch(() => {}); toast.success("Tracking number copied — paste it on India Post."); } window.open("https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx", "_blank", "noopener"); }}>Track on India Post</button>
          </div>
          <p className="text-sm text-muted-foreground">Delivery usually takes about 7–10 days depending on your destination. We share the tracking number on WhatsApp after dispatch.</p>
        </div>
      </>
    );
  },
});

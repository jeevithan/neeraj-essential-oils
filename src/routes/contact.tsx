import { createFileRoute } from "@tanstack/react-router";
import { Phone, Mail, MapPin, MessageCircle, Facebook, Instagram, Star } from "lucide-react";
import { BUSINESS, waLink } from "@/data/catalog";
import { PageHeader } from "@/components/Layout";
import { metaFor } from "@/components/InfoPage";

export const Route = createFileRoute("/contact")({
  head: () => metaFor("/contact", "Contact Neeraj Essential Oil — Coonoor, The Nilgiris", "Call, WhatsApp or email Neeraj Essential Oil at 51 Mount Pleasant Road, Coonoor 643 102."),
  component: () => (
    <>
      <PageHeader title="Contact Us" sub="We're happy to help with orders and questions." />
      <div className="container-x grid gap-6 py-8 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border bg-card p-5 text-sm">
          <p className="font-semibold text-forest">{BUSINESS.legalName}</p>
          <p className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-gold" />{BUSINESS.address}</p>
          {BUSINESS.mobiles.map((m) => <a key={m} href={`tel:${m.replace(/\s/g, "")}`} className="flex gap-2"><Phone className="h-4 w-4 text-gold" />Mobile: {m}</a>)}
          <a href="tel:04232206868" className="flex gap-2"><Phone className="h-4 w-4 text-gold" />Office: {BUSINESS.office}</a>
          <a href={`mailto:${BUSINESS.email}`} className="flex gap-2 break-all"><Mail className="h-4 w-4 shrink-0 text-gold" />{BUSINESS.email}</a>
          <div className="flex flex-wrap gap-2 pt-2">
            <a className="btn btn-wa" href={waLink("Hello Neeraj Essential Oil")} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />WhatsApp {BUSINESS.whatsappDisplay}</a>
            <a className="btn btn-outline" href={BUSINESS.googleReviewUrl} target="_blank" rel="noreferrer"><Star className="h-4 w-4 fill-gold text-gold" />Google reviews</a>
            <a className="btn btn-outline" href={BUSINESS.instagram} target="_blank" rel="noreferrer"><Instagram className="h-4 w-4" />Instagram</a>
            <a className="btn btn-outline" href={BUSINESS.facebook} target="_blank" rel="noreferrer"><Facebook className="h-4 w-4" />Facebook</a>
          </div>
        </div>
        <iframe title="Map of Neeraj Essential Oil, Coonoor" loading="lazy" className="h-72 w-full rounded-2xl border lg:h-full" src="https://www.google.com/maps?q=51+Mount+Pleasant+Road,+Coonoor,+Tamil+Nadu+643102&output=embed" />
      </div>
    </>
  ),
});

import { createFileRoute, Link } from "@tanstack/react-router";
import nilgiris from "@/assets/nilgiris.jpg";
import { BUSINESS } from "@/data/catalog";
import { PageHeader } from "@/components/Layout";
import { metaFor } from "@/components/InfoPage";

export const Route = createFileRoute("/about")({
  head: () => metaFor("/about", "About Us — Neeraj Essential Oil, Coonoor", "Decades of supplying pure, steam-distilled essential oils from Coonoor in the Nilgiris across India."),
  component: () => {
    const years = BUSINESS.foundedYear ? new Date().getFullYear() - BUSINESS.foundedYear : null;
    return (
      <>
        <PageHeader title="About Neeraj Essential Oil" sub={BUSINESS.supporting} />
        <div className="container-x grid gap-8 py-8 lg:grid-cols-2 lg:py-12">
          <img src={nilgiris} alt="Hills and tea gardens around Coonoor" loading="lazy" className="w-full rounded-2xl object-cover shadow-soft" />
          <div className="space-y-4 leading-relaxed">
            <blockquote className="border-l-2 border-gold pl-4 font-display text-xl italic text-forest">“{BUSINESS.quote1}”</blockquote>
            <p>{BUSINESS.quote2}</p>
            <p>From our home in Coonoor, The Nilgiris, our oils are steam-distilled, quality tested and dispatched to customers across India — individual bottles and bulk quantities alike.</p>
            {years != null && <p className="text-4xl font-display text-gold">{years}+ <span className="text-base text-forest">years in business</span></p>}
            <div className="rounded-xl bg-secondary/70 p-4 text-sm"><b>{BUSINESS.legalName}</b><br />{BUSINESS.address}</div>
            <Link to="/shop" className="btn btn-primary">Explore Our Collection</Link>
          </div>
        </div>
      </>
    );
  },
});

import mist from "@/assets/nilgiris-mist.webp";
import mistSm from "@/assets/nilgiris-mist-sm.webp";
import { Link, useNavigate } from "@tanstack/react-router";
import { MapPin, Phone, Mail, Facebook, Instagram, Star, Search, ShoppingCart, Menu, X, MessageCircle, Store } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BUSINESS, waLink } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { Logo } from "./Logo";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/combos", label: "Gift Boxes" },
  { to: "/spray-pens", label: "Spray Pens" },
  { to: "/about", label: "About" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

function TopBar() {
  return (
    <div className="bg-forest-deep text-xs text-cream/90">
      <div className="container-x flex items-center justify-between gap-4 py-2">
        <div className="flex min-w-0 items-center gap-4 overflow-x-auto no-scrollbar">
          <span className="hidden shrink-0 items-center gap-1 lg:flex"><MapPin className="h-3.5 w-3.5 text-gold" />{BUSINESS.shortAddress}</span>
          <a href="tel:+919842294831" className="flex shrink-0 items-center gap-1"><Phone className="h-3.5 w-3.5 text-gold" />{BUSINESS.mobiles.join(" | ")}</a>
          <a href={`mailto:${BUSINESS.email}`} className="hidden shrink-0 items-center gap-1 md:flex"><Mail className="h-3.5 w-3.5 text-gold" />{BUSINESS.email}</a>
        </div>
        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          <a href={BUSINESS.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="flex items-center gap-1"><Facebook className="h-3.5 w-3.5" /></a>
          <a href={BUSINESS.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex items-center gap-1"><Instagram className="h-3.5 w-3.5" /></a>
        </div>
      </div>
    </div>
  );
}

function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const nav = useNavigate();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    nav({ to: "/shop", search: { q, cat: undefined, need: undefined } });
    setShowSearch(false); setOpen(false);
  };
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="container-x grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-1.5 lg:flex lg:justify-between lg:gap-4">
        <Link to="/" aria-label="NEERAJ ESSENTIAL OIL home" className="min-w-0 shrink-0"><Logo size="header" /></Link>
        <nav className="hidden items-center gap-4 xl:gap-5 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className="whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-forest hover:border-gold data-[status=active]:border-gold">{n.label}</Link>
          ))}
          <a
            href={BUSINESS.googleReviewUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/60 bg-secondary/70 px-3 py-1 text-xs font-semibold text-forest transition hover:border-gold hover:bg-secondary"
          >
            <Star className="h-3.5 w-3.5 fill-gold text-gold" />Google reviews
          </a>
        </nav>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <a href={BUSINESS.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid h-8 w-8 place-items-center rounded-full text-forest hover:bg-secondary sm:h-10 sm:w-10"><Instagram className="h-[18px] w-[18px] sm:h-5 sm:w-5" /></a>
          <button aria-label="Search" onClick={() => setShowSearch((s) => !s)} className="grid h-8 w-8 place-items-center rounded-full text-forest hover:bg-secondary sm:h-10 sm:w-10"><Search className="h-[18px] w-[18px] sm:h-5 sm:w-5" /></button>
          <Link to="/cart" aria-label={`Cart, ${count} items`} className="relative grid h-8 w-8 place-items-center rounded-full text-forest hover:bg-secondary sm:h-10 sm:w-10">
            <ShoppingCart className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            {count > 0 && <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-forest-deep">{count}</span>}
          </Link>
          <button aria-label="Menu" onClick={() => setOpen((o) => !o)} className="grid h-8 w-8 place-items-center rounded-full text-forest hover:bg-secondary sm:h-10 sm:w-10 lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {showSearch && (
        <form onSubmit={submit} className="container-x flex gap-2 pb-3">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search oils, e.g. eucalyptus, hair care…" className="field" aria-label="Search products" />
          <button className="btn btn-primary shrink-0">Search</button>
        </form>
      )}
      {open && (
        <nav className="border-t bg-background lg:hidden">
          <div className="container-x grid grid-cols-2 gap-1 py-3">
            {[...NAV, { to: "/bulk-orders", label: "Bulk Orders" }, { to: "/track", label: "Track Parcel" }, { to: "/pay", label: "Pay by UPI" }].map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-forest hover:bg-secondary">{n.label}</Link>
            ))}
            <a href={BUSINESS.googleReviewUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-forest hover:bg-secondary">
              <Star className="h-4 w-4 fill-gold text-gold" />Google reviews
            </a>
            <a href={BUSINESS.instagram} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-forest hover:bg-secondary">
              <Instagram className="h-4 w-4 text-forest" />Instagram
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-forest-deep pb-20 text-cream/85 lg:pb-0">
      <div className="h-px bg-gold/60" />
      <div className="container-x grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2 lg:col-span-2">
          <Logo light size="footer" />
          <p className="mt-4 text-sm">{BUSINESS.tagline}<br />{BUSINESS.supporting}</p>
        </div>
        <div>
          <h4 className="mb-3 text-cream">Quick Links</h4>
          <ul className="grid grid-cols-2 gap-y-1.5 text-sm sm:grid-cols-1">
            {[["/shop", "Shop"], ["/combos", "Gift Boxes"], ["/spray-pens", "Spray Pens"], ["/bulk-orders", "Bulk Orders"], ["/track", "Track My Parcel"], ["/pay", "Pay by UPI"], ["/about", "About"], ["/faq", "FAQ"]].map(([to, l]) => (
              <li key={to}><Link to={to} className="hover:text-gold">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-2">
          <h4 className="mb-3 text-cream">Contact Us</h4>
          <ul className="space-y-1.5 text-sm">
            <li>{BUSINESS.legalName}</li>
            <li>{BUSINESS.address}</li>
            <li>Mobile: {BUSINESS.mobiles.join(" / ")}</li>
            <li>WhatsApp: {BUSINESS.whatsappDisplay} · Office: {BUSINESS.office}</li>
            <li className="break-all">{BUSINESS.email}</li>
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <a href={BUSINESS.googleReviewUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 px-3.5 py-2 text-sm font-medium text-cream hover:border-gold">
              <Star className="h-4 w-4 fill-gold text-gold" />Google reviews
            </a>
            <a href={BUSINESS.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-cream/30 hover:border-gold"><Instagram className="h-4 w-4" /></a>
            <a href={BUSINESS.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-cream/30 hover:border-gold"><Facebook className="h-4 w-4" /></a>
          </div>
        </div>
        <div>
          <h4 className="mb-3 text-cream">Legal</h4>
          <ul className="space-y-1.5 text-sm">
            <li><Link to="/terms" className="hover:text-gold">Terms & Conditions</Link></li>
            <li><Link to="/shipping-returns" className="hover:text-gold">Shipping & Returns</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
          </ul>
          <p className="mt-4 text-sm"><span className="text-gold">UPI:</span> <span className="break-all">{BUSINESS.upiId}</span><br />Pay by UPI at checkout, then share your payment screenshot on WhatsApp for confirmation.</p>
        </div>
      </div>
      <div className="border-t border-cream/15">
        <div className="container-x space-y-2 py-5 text-xs text-cream/70">
          <p>These products are not a substitute for medical advice. Do a patch test before first use. External use only where stated. Keep away from children and eyes.</p>
          <p>© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved. Governed by the laws of India; jurisdiction Tamil Nadu.</p>
        </div>
      </div>
    </footer>
  );
}

function BottomNav() {
  const { count } = useCart();
  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-forest";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background/95 backdrop-blur lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <Link to="/shop" className={item}><Store className="h-5 w-5" />Shop</Link>
      <Link to="/cart" className={`${item} relative`}><ShoppingCart className="h-5 w-5" />Cart{count > 0 && <span className="absolute left-1/2 top-1 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-bold text-forest-deep">{count}</span>}</Link>
      <a href={waLink("Hello Neeraj Essential Oil, I have a query.")} target="_blank" rel="noreferrer" className={item}><MessageCircle className="h-5 w-5 text-whatsapp" />WhatsApp</a>
      <a href={BUSINESS.googleReviewUrl} target="_blank" rel="noreferrer" className={item}><Star className="h-5 w-5 text-gold" />Reviews</a>
    </nav>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <Header />
      <main className="nilgiri-mist flex-1">{children}</main>
      <HillsBand />
      <Footer />
      <BottomNav />
      <a href={waLink("Hello Neeraj Essential Oil, I have a query.")} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="btn btn-wa fixed bottom-6 right-6 z-40 hidden !h-14 !w-14 !p-0 shadow-soft lg:inline-flex"><MessageCircle className="h-6 w-6" /></a>
    </div>
  );
}

export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="relative overflow-hidden border-b">
      <picture>
        <source media="(max-width: 767px)" srcSet={mistSm} />
        <img src={mist} alt="" aria-hidden width={1920} height={640} className="absolute inset-0 h-full w-full object-cover object-[50%_70%] opacity-45" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-r from-cream via-cream/85 to-cream/30" />
      <div className="container-x relative py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-foreground/75">{sub}</p>}
      </div>
    </div>
  );
}

/** Soft misty-hills strip that leads into the footer on every page. */
function HillsBand() {
  return (
    <div aria-hidden className="pointer-events-none relative h-28 overflow-hidden sm:h-40 lg:h-52">
      <picture>
        <source media="(max-width: 767px)" srcSet={mistSm} />
        <img src={mist} alt="" loading="lazy" width={1920} height={640} className="h-full w-full object-cover object-[50%_75%] opacity-70" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/30 to-forest-deep/60" />
    </div>
  );
}

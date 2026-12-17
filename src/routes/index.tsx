import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, IndianRupee, Truck, Handshake, Star, PenLine, MapPin, FlaskConical, PackageCheck, Leaf, Wind, Instagram } from "lucide-react";
import hero from "@/assets/hero.jpg";
import nilgiris from "@/assets/nilgiris.jpg";
import eucalyptus from "@/assets/ing-eucalyptus.jpg";
import lavender from "@/assets/ing-lavender.jpg";
import almond from "@/assets/ing-almond.jpg";
import herbs from "@/assets/ing-heena.jpg";
import { BUSINESS, COMBOS, INSTAGRAM_POSTS, NEEDS, getProduct, waLink } from "@/data/catalog";
import { Logo } from "@/components/Logo";
import { ProductCard, SectionTitle, UsesHintBanner } from "@/components/ProductCard";
import { ComboCard } from "@/components/ComboCard";
import { FAQS } from "@/data/faqs";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NEERAJ ESSENTIAL OIL — Pure Oils from the Nilgiris, Coonoor" },
      { name: "description", content: "Shop steam-distilled Eucalyptus, Lemon Grass, Lavender and more from Coonoor. Secure online checkout with 5–20% subtotal discounts and free shipping from ₹3,000. Dispatch in 2–3 days, pan-India shipping." },
      { property: "og:title", content: "NEERAJ ESSENTIAL OIL — Pure Oils from the Nilgiris" },
      { property: "og:description", content: "Steam-distilled in Coonoor. Trusted for decades. Order online or on WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

const pick = (s: string[]) => s.map((x) => getProduct(x)!);

function Home() {
  return (
    <>
      {/* C. Hero */}
      <section className="relative overflow-hidden bg-forest-deep">
        <img src={hero} alt="Amber essential-oil bottles with fresh leaves and white flowers in warm light" width={1920} height={800} className="absolute inset-0 h-full w-full object-cover object-[70%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest-deep/70 to-transparent sm:via-forest-deep/50" />
        <div className="container-x relative flex min-h-[340px] items-center py-10 sm:min-h-[420px] lg:min-h-[480px]">
          <div className="max-w-xl">
            <div className="mb-5">
              <Logo light size="hero" />
            </div>
            <p className="flex items-center gap-3 text-[11px] font-medium tracking-[0.18em] text-gold sm:text-sm sm:tracking-[0.25em]"><span className="h-px w-6 shrink-0 bg-gold sm:w-8" />PURE • NATURAL • TIMELESS<span className="hidden h-px w-8 bg-gold sm:block" /></p>
            <h1 className="mt-4 text-[2rem] font-medium leading-[1.08] !text-cream sm:text-5xl lg:text-6xl">The Natural Goodness of Essential Oils</h1>
            <p className="mt-4 font-display text-lg italic text-cream/90 sm:text-2xl">Trusted for decades, now at your fingertips.</p>
            <Link to="/shop" className="btn btn-hero mt-7">Explore Our Collection <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* D. Trust highlights */}
      <section className="border-b bg-card">
        <div className="container-x grid grid-cols-2 gap-4 py-5 lg:grid-cols-4 lg:divide-x lg:divide-gold/40">
          {[
            [ShieldCheck, "Quality Assured", "with Certificates"],
            [IndianRupee, "Best Price Guarantee", "Compare & Save"],
            [Truck, "Fast Dispatch", "Within 2–3 Days"],
            [Handshake, "Secure Online Payment", "Pay safely at checkout through Razorpay."],
          ].map(([Icon, t, s]: any) => (
            <div key={t} className="flex min-w-0 items-center gap-3 lg:justify-center">
              <Icon className="h-7 w-7 shrink-0 text-forest" strokeWidth={1.5} />
              <div className="min-w-0 text-sm leading-tight"><p className="font-semibold text-forest">{t}</p><p className="text-muted-foreground">{s}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* E. Categories */}
      <section className="container-x py-10 sm:py-14">
        <SectionTitle title="Our Products" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {[
            ["Essential Oils", "Pure & Traditional", eucalyptus, "essential"],
            ["Aroma Oils", "For a Calming Ambience", lavender, "aroma"],
            ["Carrier Oils", "For Gentle Care", almond, "carrier"],
            ["Herbal & Wellness Oils", "Nature's Touch", herbs, "wellness"],
          ].map(([t, s, img, cat]) => (
            <Link key={t} to="/shop" search={{ cat }} className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-soft">
              <img src={img} alt={`${t} category`} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4">
                <div className="min-w-0"><h3 className="text-base leading-tight !text-cream sm:text-xl">{t}</h3><p className="text-xs text-cream/80 sm:text-sm">{s}</p></div>
                <ArrowRight className="h-7 w-7 shrink-0 rounded-full border border-cream/70 p-1 text-cream" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* F. Popular */}
      <section className="container-x pb-10 sm:pb-14">
        <SectionTitle title="Popular Essential Oils" />
        <UsesHintBanner />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {pick(["eucalyptus", "lemon-grass", "citriodora", "almond", "camphor"]).map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      {/* G. Combos */}
      <section className="bg-secondary/60 py-10 sm:py-14">
        <div className="container-x">
          <SectionTitle title="Gift Boxes & Combos" sub="Thoughtful sets of 30 ml oils, with an optional gift message." />
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
            {COMBOS.map((c) => <ComboCard key={c.slug} c={c} />)}
          </div>
          <div className="mt-6 flex flex-col items-center gap-2 text-center">
            <Link to="/combos" className="btn btn-gold">Build Your Own Box <ArrowRight className="h-4 w-4" /></Link>
            <p className="text-xs text-muted-foreground">Choose any three 30 ml oils · add a gift message at checkout</p>
          </div>
        </div>
      </section>

      {/* H. Shop by need */}
      <section className="container-x py-10 sm:py-14">
        <SectionTitle title="Shop by Need" sub="Oils traditionally used for everyday comfort." />
        <div className="flex flex-wrap justify-center gap-2">
          {NEEDS.map((n) => (
            <Link key={n.id} to="/shop" search={{ need: n.id }} className="rounded-full border border-forest/30 bg-card px-4 py-2.5 text-sm font-medium text-forest transition hover:bg-forest hover:text-cream">{n.label}</Link>
          ))}
        </div>
      </section>

      {/* I. Bestsellers */}
      <section className="container-x pb-10 sm:pb-14">
        <SectionTitle title="Bestsellers" />
        <UsesHintBanner />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {pick(["eucalyptus", "lavender", "tea-tree", "rosemary"]).map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      <section className="border-y bg-card py-10 sm:py-14">
        <div className="container-x grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-10">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">From Coonoor, The Nilgiris</p>
            <h2 className="mt-2 text-2xl sm:text-3xl">Neeraj Essential Oil on YouTube</h2>
            <p className="mt-3 text-sm text-muted-foreground">Watch our latest video from the Neeraj Essential Oil channel.</p>
          </div>
          <div className="overflow-hidden rounded-lg bg-forest-deep shadow-soft">
            <div className="aspect-video">
              <iframe
                className="h-full w-full"
                src="https://www.youtube-nocookie.com/embed/89CKRqj3ykk?rel=0"
                title="Neeraj Essential Oil YouTube video"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* J. Purity of place */}
      <section className="bg-card">
        <div className="grid lg:grid-cols-2">
          <img src={nilgiris} alt="Tea estates and misty hills of Coonoor in the Nilgiris" loading="lazy" width={1280} height={768} className="h-56 w-full object-cover sm:h-72 lg:h-full" />
          <div className="container-x py-10 lg:max-w-xl lg:px-12 lg:py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Purity of Place</p>
            <h2 className="mt-2 text-2xl sm:text-3xl">From the hills of Coonoor</h2>
            <p className="mt-4 text-muted-foreground">{BUSINESS.quote2}</p>
            <blockquote className="mt-4 border-l-2 border-gold pl-4 font-display italic text-forest">“{BUSINESS.quote1}”</blockquote>
            <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
              {["Decades of experience", "Steam-distilled oils", "Quality tested, with certificates", "Trusted across India"].map((x) => <li key={x} className="flex items-center gap-2"><Leaf className="h-4 w-4 shrink-0 text-gold" />{x}</li>)}
            </ul>
            <p className="mt-5 flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />{BUSINESS.address}</p>
            <Link to="/about" className="btn btn-primary mt-6">Know More <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* K. Home fragrance */}
      <section className="container-x py-10 sm:py-14">
        <SectionTitle title="Fragrance for Your Home" sub="Diffuse, spray and freshen every room." />
        <UsesHintBanner />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
          {pick(["lavender", "sandalwood", "java-citronella", "lemon-grass", "peppermint", "tea-tree", "essential-oil-diffuser", "lavender-spray-pen"]).map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
        <div className="mt-6 text-center"><Link to="/spray-pens" className="btn btn-outline"><Wind className="h-4 w-4" />All Spray Pens & Accessories</Link></div>
      </section>

      {/* L. Trust */}
      <section className="bg-forest py-10 text-cream sm:py-14">
        <div className="container-x">
          <h2 className="gold-rule text-center text-2xl !text-cream sm:text-3xl">Why Customers Trust Us</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              [Leaf, "Decades of experience"], [FlaskConical, "Quality testing"], [Handshake, "Secure online payment"],
              [Truck, "Pan-India shipping"], [PackageCheck, "No minimum order"], [ShieldCheck, "Dispatch in 2–3 days"],
            ].map(([Icon, t]: any) => (
              <div key={t} className="flex flex-col items-center gap-2 rounded-xl border border-cream/15 p-4 text-center text-sm">
                <Icon className="h-7 w-7 text-gold" strokeWidth={1.5} />{t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* M. Reviews */}
      <section className="container-x py-10 text-center sm:py-14">
        <SectionTitle title="What Our Customers Say" sub="Read genuine reviews from our customers on Google, or share your own experience." />
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <a href={BUSINESS.googleReviewUrl} target="_blank" rel="noreferrer" className="btn btn-primary"><Star className="h-4 w-4 fill-gold text-gold" />Google reviews</a>
          <a href={BUSINESS.googleReviewUrl} target="_blank" rel="noreferrer" className="btn btn-outline"><PenLine className="h-4 w-4" />Write a Review</a>
        </div>
      </section>

      {/* Follow us on Instagram */}
      <section className="border-y bg-secondary/40 py-10 sm:py-14">
        <div className="container-x">
          <SectionTitle title="Follow us on Instagram" sub="Fresh batches, Nilgiris stories and oil care tips." />
          <div className="mb-6 text-center">
            <a href={BUSINESS.instagram} target="_blank" rel="noreferrer" className="btn btn-primary">
              <Instagram className="h-4 w-4" />{BUSINESS.instagramHandle}
            </a>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {INSTAGRAM_POSTS.map((post, idx) => (
              <a
                key={idx}
                href={BUSINESS.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label={`${post.alt} on Instagram`}
                className="group relative aspect-square overflow-hidden rounded-xl border bg-card shadow-soft"
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  loading="lazy"
                  className="product-image-zoom h-full w-full object-cover"
                />
                <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-forest/80 text-cream">
                  <Instagram className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* N. Bulk */}
      <section className="container-x py-10 sm:py-14">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-gradient-to-r from-forest to-forest-deep p-6 text-cream shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-2xl !text-cream">Bulk & Wholesale Orders</h2>
            <p className="mt-1 text-cream/80">5 kg, 10 kg, 30 kg or more. Prices on enquiry.</p>
          </div>
          <Link to="/bulk-orders" className="btn btn-gold shrink-0">Send Bulk Enquiry <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* O. FAQ preview */}
      <section className="container-x max-w-3xl pb-12 sm:pb-16">
        <SectionTitle title="Frequently Asked Questions" />
        <div className="divide-y rounded-2xl border bg-card">
          {FAQS.slice(0, 4).map((f) => (
            <details key={f.q} className="group p-4">
              <summary className="cursor-pointer list-none font-medium text-forest">{f.q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-4 text-center"><Link to="/faq" className="text-sm font-semibold text-forest underline">View all FAQs</Link> · <a className="text-sm font-semibold text-forest underline" href={waLink("Hello, I have a question.")} target="_blank" rel="noreferrer">Ask on WhatsApp</a></div>
      </section>
    </>
  );
}

import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, MapPin, ShieldAlert } from "lucide-react";
import { PRODUCTS, SPRAY_PEN_MODE_LABELS, safetyForProduct, type Product } from "@/data/catalog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const GUIDE_OILS = PRODUCTS.filter((p) => p.category === "essential" || p.category === "aroma" || p.category === "wellness");

function OilGuideBody({ p, onClose }: { p: Product; onClose?: () => void }) {
  const steps = p.applications && p.applications.length > 0 ? p.applications : [p.howTo];
  const productSafety = safetyForProduct(p);
  return (
    <div className="space-y-4 text-sm leading-relaxed text-foreground/90">
      {p.whereToUse && (
        <div className="rounded-xl border border-gold/60 bg-gold-soft/35 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-deep">
            <MapPin className="h-4 w-4 shrink-0 text-gold" />
            Where to Use
          </p>
          <p className="mt-1 font-medium text-forest-deep">{p.whereToUse}</p>
          {p.sprayPenMode && <p className="mt-2 text-xs font-bold uppercase tracking-wide text-gold">{SPRAY_PEN_MODE_LABELS[p.sprayPenMode]}</p>}
        </div>
      )}

      <div>
        <h4 className="flex items-center gap-1.5 text-sm font-bold text-forest">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-gold" />
          Traditionally Used For
        </h4>
        <ul className="mt-1.5 list-disc space-y-1 pl-5">
          {p.uses.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="flex items-center gap-1.5 text-sm font-bold text-forest">
          <BookOpen className="h-4 w-4 shrink-0 text-gold" />
          Applications (How to Use)
        </h4>
        <ol className="mt-1.5 list-decimal space-y-1.5 pl-5">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {p.howToImage && (
          <img
            src={p.howToImage}
            alt={`How to use ${p.name}`}
            loading="lazy"
            className="mt-3 h-auto max-h-[300px] max-w-full rounded-xl object-contain"
          />
        )}
      </div>

      <div className="rounded-xl border border-forest/25 bg-secondary/75 p-3.5 text-xs">
        <p className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-forest">
          <AlertTriangle className="h-4 w-4 shrink-0 text-gold" />
          Important Safety &amp; Terms Notice
        </p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-foreground/85">
          {productSafety.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="mt-2 font-medium text-forest">
          By using our products, you agree to our{" "}
          <Link to="/terms" onClick={onClose} className="underline decoration-gold underline-offset-2 hover:text-forest-deep">
            Terms &amp; Conditions
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export function ProductUsesDialog({
  p,
  triggerLabel = "Important: Check Uses, Applications & Where to Use",
  triggerClassName,
  compact = false,
}: {
  p: Product;
  triggerLabel?: string;
  triggerClassName?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={
            triggerClassName ??
            (compact
              ? "inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-gold bg-gold-soft/40 px-2.5 py-2 text-xs font-semibold text-forest-deep transition hover:bg-gold-soft/75"
              : "btn btn-gold w-full justify-center shadow-sm")
          }
        >
          <ShieldAlert className={compact ? "h-3.5 w-3.5 shrink-0 text-forest" : "h-4 w-4 shrink-0"} />
          <span className="text-left leading-tight">{triggerLabel}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-2xl border-gold/50 bg-card p-5 shadow-2xl sm:p-6">
        <DialogHeader className="pr-7 text-left">
          <p className="inline-flex w-fit items-center gap-1 rounded-full bg-gold/25 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-forest-deep">
            <ShieldAlert className="h-3.5 w-3.5 text-forest" />
            Important · Read Before Use
          </p>
          <DialogTitle className="pt-1 font-display text-xl text-forest sm:text-2xl">
            {p.name}
            {p.subtitle ? ` (${p.subtitle})` : ""}
          </DialogTitle>
          <DialogDescription>
            Uses, applications &amp; where to use — please read as part of our Terms &amp; Conditions.
          </DialogDescription>
        </DialogHeader>
        <OilGuideBody p={p} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

export function AllOilsGuideDialog({
  label = "Important: Check Oil Uses, Applications & Where to Use",
  initialSlug = "eucalyptus",
  className,
}: {
  label?: string;
  initialSlug?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const current = GUIDE_OILS.find((o) => o.slug === selectedSlug) ?? GUIDE_OILS[0];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={className ?? "btn btn-gold shadow-sm"}>
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{label}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[88vh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-2xl border-gold/50 bg-card p-5 shadow-2xl sm:p-6">
        <DialogHeader className="pr-7 text-left">
          <p className="inline-flex w-fit items-center gap-1 rounded-full bg-gold/25 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-forest-deep">
            <ShieldAlert className="h-3.5 w-3.5 text-forest" />
            Important · Terms &amp; Conditions Usage Guide
          </p>
          <DialogTitle className="pt-1 font-display text-xl text-forest sm:text-2xl">
            Oil Uses, Applications &amp; Where to Use
          </DialogTitle>
          <DialogDescription>
            Select any oil below to check where to use it, traditional uses, step-by-step applications, and safety terms.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-forest">Choose an oil</span>
            <select
              value={current.slug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="field !min-h-11 !py-2 text-sm font-medium"
              aria-label="Choose an oil to view uses and applications"
            >
              {GUIDE_OILS.map((oil) => (
                <option key={oil.slug} value={oil.slug}>
                  {oil.name}
                  {oil.subtitle ? ` (${oil.subtitle})` : ""}
                </option>
              ))}
            </select>
          </label>

          <OilGuideBody p={current} onClose={() => setOpen(false)} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
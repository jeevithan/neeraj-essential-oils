import { Leaf } from "lucide-react";
import { bottleImageForSize, type Product } from "@/data/catalog";

const BOTTLE_HEIGHT_BY_SIZE: Record<number, string> = {
  10: "h-[62%]",
  30: "h-[67%]",
  60: "h-[71%]",
  100: "h-[75%]",
  200: "h-[79%]",
  500: "h-[83%]",
};

const FORM_LAYOUTS: Record<NonNullable<Product["imageForm"]>, string> = {
  "oil-bottle": "bottom-[5%] w-[78%]",
  "spray-pen": "bottom-[7%] h-[72%] w-[82%]",
  "roll-on": "bottom-[6%] h-[74%] w-[78%]",
  dropper: "bottom-[7%] h-[70%] w-[86%]",
  diffuser: "bottom-[8%] h-[66%] w-[86%]",
};

/** Preserve each backdrop and original cutout while framing each product form consistently. */
export function ProductImage({ p, className = "", eager = false, sizeMl }: { p: Product; className?: string; eager?: boolean; sizeMl?: number }) {
  if (p.imagePresentation === "full-artwork" && p.image) {
    return (
      <div className={`relative aspect-square overflow-hidden bg-secondary ${className}`}>
        <img src={p.image} alt={`${p.name} original product artwork`} loading={eager ? "eager" : "lazy"} width={816} height={816} className="absolute inset-0 h-full w-full object-contain" />
      </div>
    );
  }
  const bottleImage = bottleImageForSize(p, sizeMl);
  const imageForm = p.imageForm ?? "oil-bottle";
  const selectedSize = sizeMl ?? p.sizes[0]?.ml;
  const bottleHeight = imageForm === "oil-bottle" && selectedSize != null
    ? BOTTLE_HEIGHT_BY_SIZE[selectedSize] ?? "h-[76%]"
    : "";
  return (
    <div className={`relative aspect-square overflow-hidden bg-secondary ${className}`}>
      <img src={p.backdrop} alt={`${p.name} ingredients with golden oil droplets`} loading={eager ? "eager" : "lazy"} width={816} height={816} className="absolute inset-0 h-full w-full object-cover" />
      {bottleImage ? (
        <img src={bottleImage} alt={`${p.name}${sizeMl ? ` ${sizeMl} ml` : ""} bottle by Neeraj Essential Oil`} loading={eager ? "eager" : "lazy"} className={`product-image-subject absolute left-1/2 z-[1] -translate-x-1/2 object-contain ${FORM_LAYOUTS[imageForm]} ${bottleHeight}`} />
      ) : p.placeholderIcon === "leaf" ? (
        <div className="absolute inset-0 grid place-items-center bg-forest-deep/25 backdrop-blur-[1px]">
          <div className="mx-3 flex flex-col items-center gap-1.5 rounded-2xl border border-gold/60 bg-cream/90 px-3 py-2.5 text-center shadow-soft sm:gap-2 sm:px-5 sm:py-4">
            <Leaf className="h-7 w-7 text-forest sm:h-10 sm:w-10" strokeWidth={1.6} />
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-forest sm:text-[10px]">Photo coming soon</span>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex h-[52%] w-[26%] flex-col items-center justify-end rounded-t-[40%] rounded-b-lg border-2 border-dashed border-gold/70 bg-card/40 pb-2 backdrop-blur-[1px]">
            <span className="px-1 text-center text-[9px] font-medium uppercase leading-tight tracking-wider text-forest/70 sm:text-[10px]">Bottle photo soon</span>
          </div>
        </div>
      )}
    </div>
  );
}

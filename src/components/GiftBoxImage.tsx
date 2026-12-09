import { GIFT_BOX_ARTWORK, bottleImageForSize, type Product } from "@/data/catalog";

const { width, height, window: win } = GIFT_BOX_ARTWORK;
const pct = (value: number, total: number) => `${(value / total) * 100}%`;
const WINDOW_STYLE = {
  left: pct(win.left, width),
  top: pct(win.top, height),
  width: pct(win.width, width),
  height: pct(win.height, height),
};

/** Official gift-box front with the kit's own 30 ml bottles standing behind the window. */
export function GiftBoxImage({ products, name, className = "", eager = false }: { products: Product[]; name: string; className?: string; eager?: boolean }) {
  const bottles = products.slice(0, 3);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${width} / ${height}` }} data-gift-box={bottles.map((p) => p.slug).join("+")}>
      <img src={GIFT_BOX_ARTWORK.url} alt={`${name} — Neeraj Essential Oil gift box`} width={width} height={height} loading={eager ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-contain" />
      <div className="absolute flex items-end justify-evenly px-[3%] pb-[1.5%]" style={WINDOW_STYLE}>
        {bottles.map((p) => {
          const src = bottleImageForSize(p, 30);
          return src ? (
            <img key={p.slug} src={src} alt={`${p.name} 30 ml bottle`} data-bottle={p.slug} loading={eager ? "eager" : "lazy"} className="gift-box-bottle h-[90%] w-[29%] object-contain object-bottom" />
          ) : null;
        })}
      </div>
      <div aria-hidden className="gift-box-window-sheen pointer-events-none absolute" style={WINDOW_STYLE} />
    </div>
  );
}

const emblem = { url: "/images/brand/neeraj-emblem.png" };

type LogoSize = "header" | "footer" | "hero";

const EMBLEM_SIZE: Record<LogoSize, string> = {
  header: "h-[72px] w-[72px] md:h-[96px] md:w-[96px]",
  footer: "h-[144px] w-[144px]",
  hero: "h-[140px] w-[140px] sm:h-[156px] sm:w-[156px]",
};

const TITLE_SIZE: Record<LogoSize, string> = {
  header: "text-[11px] leading-[1.2] sm:text-base lg:text-lg",
  footer: "text-base leading-tight sm:text-lg",
  hero: "text-lg leading-tight sm:text-2xl",
};

export function Logo({ light = false, size = "header" }: { light?: boolean; size?: LogoSize }) {
  const dim = size === "header" ? 96 : 156;
  const stacked = size === "footer";
  return (
    <span className={`flex min-w-0 items-center gap-2.5 sm:gap-3.5 ${stacked ? "flex-col items-start sm:flex-row sm:items-center" : ""}`}>
      <img
        src={emblem.url}
        alt="NEERAJ ESSENTIAL OIL official emblem"
        width={dim}
        height={dim}
        className={`${EMBLEM_SIZE[size]} shrink-0 rounded-md border border-gold/60 bg-cream object-contain p-1 shadow-soft`}
      />
      <span className="flex min-w-0 flex-col items-start">
        <span
          className={`font-brand font-bold uppercase tracking-[0.12em] border-b border-gold pb-0.5 sm:pb-1 ${TITLE_SIZE[size]} ${light ? "text-cream" : "text-forest"}`}
        >
          NEERAJ ESSENTIAL OIL
        </span>
        <span className={`mt-0.5 whitespace-nowrap text-[10px] font-medium tracking-[0.12em] sm:mt-1 sm:text-xs ${light ? "text-gold-soft" : "text-forest/80"}`}>
          Coonoor, Nilgiris
        </span>
      </span>
    </span>
  );
}

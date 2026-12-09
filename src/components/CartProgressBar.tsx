import { CheckCircle2, Sparkles, Truck } from "lucide-react";
import { inr } from "@/data/catalog";
import { cartRewardProgress, REWARD_MILESTONES } from "@/lib/order";

export function CartProgressBar({ subtotal, compact = false }: { subtotal: number; compact?: boolean }) {
  const { currentPercent, freeShipping, nextTier, progressPercent } = cartRewardProgress(subtotal);

  return (
    <div className={`rounded-2xl border border-gold/40 bg-secondary/70 ${compact ? "p-3.5" : "p-4 sm:p-5"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2 text-sm font-medium text-forest">
          {nextTier ? (
            <>
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                Add <b className="text-forest">{inr(nextTier.needed)}</b> more to unlock{" "}
                <b>{nextTier.unlocksFreeShipping ? "FREE shipping" : `${nextTier.percent}% off`}</b>!
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <span>Maximum reward unlocked: <b>20% off + FREE shipping</b>!</span>
            </>
          )}
        </div>
        {(currentPercent > 0 || freeShipping) && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            {currentPercent > 0 && (
              <span className="rounded-full bg-forest px-2.5 py-0.5 text-cream">{currentPercent}% off active</span>
            )}
            {freeShipping && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-2.5 py-0.5 text-forest">
                <Truck className="h-3 w-3" />Free shipping
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-3">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Order discount and free shipping progress"
        >
          <div
            className="h-full rounded-full bg-forest transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="mt-2 grid grid-cols-4 gap-1 text-center text-[11px] leading-tight">
          {REWARD_MILESTONES.map((m) => {
            const reached = subtotal >= m.at;
            return (
              <div key={m.at} className={reached ? "font-semibold text-forest" : "text-muted-foreground"}>
                <span className="block">{m.label}</span>
                <span className="text-[10px] opacity-80">{inr(m.at)}+</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
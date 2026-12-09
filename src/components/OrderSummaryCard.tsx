import { Link } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { inr } from "@/data/catalog";
import { orderTotals, type PendingOrder } from "@/lib/order";

export function OrderSummaryCard({ o, allowEdit }: { o: PendingOrder; allowEdit?: boolean }) {
  const totals = orderTotals(o.subtotal);
  const { c } = o;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg">Delivery details</h2>
          {allowEdit && (
            <Link to="/checkout" className="flex items-center gap-1 text-sm text-forest underline">
              <Pencil className="h-3.5 w-3.5" />Edit
            </Link>
          )}
        </div>
        <p className="mt-2 text-sm leading-relaxed">
          {c.name} · {c.mobile}{c.email && ` · ${c.email}`}<br />
          {c.house}, {c.street}, {c.area}{c.landmark && `, near ${c.landmark}`}<br />
          {c.city}, {c.state} – {c.pin}
        </p>
        {c.giftMessage && <p className="mt-2 text-sm"><b>Gift message:</b> {c.giftMessage}</p>}
        {c.notes && <p className="mt-1 text-sm"><b>Notes:</b> {c.notes}</p>}
      </div>
      <div className="rounded-2xl border bg-card p-5">
        <h2 className="text-lg">Order items</h2>
        <ul className="mt-2 divide-y text-sm">
          {o.items.map((i) => (
            <li key={i.key} className="flex justify-between gap-3 py-2">
              <span className="min-w-0">{i.name} ({i.variant}) × {i.qty}{i.contents && <span className="mt-1 block text-xs text-muted-foreground">{i.contents.join(" · ")}</span>}</span>
              <span className="shrink-0">{i.unitPrice != null ? inr(i.unitPrice * i.qty) : "TBC"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 space-y-1.5 border-t pt-2 text-sm">
          <div className="flex justify-between"><span>Product subtotal</span><span>{inr(o.subtotal)}</span></div>
          <div className="flex justify-between text-forest">
            <span>{totals.percent > 0 ? `Discount (${totals.percent}%)` : "Discount"}</span>
            <span>{totals.discount > 0 ? `-${inr(totals.discount)}` : "₹0"}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span className={totals.shipping === 0 ? "font-semibold text-forest" : ""}>{totals.shipping === 0 ? "FREE" : inr(totals.shipping)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-semibold text-forest">
            <span>Final payable</span>
            <span>{inr(totals.payable)}{o.hasUnpriced && " + TBC"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
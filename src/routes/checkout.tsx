import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { BUSINESS, inr } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { orderTotals, isValidMobile, isValidPin, savePendingOrder, type Customer } from "@/lib/order";
import { createRazorpayOrder } from "@/lib/payment.functions";
import { PageHeader } from "@/components/Layout";
import { CartProgressBar } from "@/components/CartProgressBar";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Neeraj Essential Oil" }, { name: "description", content: "Enter your delivery address and pay securely online." }, { property: "og:title", content: "Checkout — Neeraj Essential Oil" }, { property: "og:description", content: "Complete your order and pay securely online." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: Checkout,
});

const SAVE_KEY = "ne-customer-v1";
const STATES = ["Andaman and Nicobar Islands","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chandigarh","Chhattisgarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jammu and Kashmir","Jharkhand","Karnataka","Kerala","Ladakh","Lakshadweep","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"];
const empty: Customer = { name: "", mobile: "", house: "", street: "", area: "", city: "", state: "Tamil Nadu", pin: "", landmark: "", email: "", notes: "", giftMessage: "" };
const REQ: [keyof Customer, string][] = [["name", "Full name"], ["mobile", "Mobile number"], ["house", "House / flat number"], ["street", "Street name"], ["area", "Area / locality"], ["city", "City"], ["state", "State"], ["pin", "PIN code"]];

function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, hasUnpriced, gift, code } = useCart();
  const [c, setC] = useState<Customer>(empty);
  const [errs, setErrs] = useState<Partial<Record<keyof Customer, string>>>({});
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const requestToken = useRef<string | null>(null);
  const submitLock = useRef(false);
  const createOrder = useServerFn(createRazorpayOrder);

  useEffect(() => {
    try { const s = localStorage.getItem(SAVE_KEY); if (s) setC((p) => ({ ...p, ...JSON.parse(s) })); } catch {}
  }, []);
  useEffect(() => { if (gift.on && gift.message) setC((p) => ({ ...p, giftMessage: p.giftMessage || gift.message })); }, [gift]);

  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setC({ ...c, [k]: e.target.value.slice(0, k === "notes" || k === "giftMessage" ? 500 : 120) });

  const validate = () => {
    const e: typeof errs = {};
    for (const [k, l] of REQ) if (!String(c[k] ?? "").trim()) e[k] = `${l} is required`;
    if (c.mobile && !isValidMobile(c.mobile)) e.mobile = "Enter a valid 10-digit Indian mobile number";
    if (c.pin && !isValidPin(c.pin)) e.pin = "Enter a valid 6-digit PIN code";
    if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) e.email = "Enter a valid email";
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  if (!items.length) return (<><PageHeader title="Checkout" /><div className="container-x py-16 text-center"><p className="text-muted-foreground">Your cart is empty.</p><Link to="/shop" className="btn btn-primary mt-4">Shop now</Link></div></>);

  const totals = orderTotals(subtotal);

  const F = ({ k, label, type = "text", req = true, mode }: { k: keyof Customer; label: string; type?: string; req?: boolean; mode?: any }) => (
    <label className="block min-w-0 text-sm">
      <span className="font-medium text-forest">{label}{req && <span className="text-destructive"> *</span>}</span>
      <input type={type} inputMode={mode} value={String(c[k] ?? "")} onChange={set(k)} className="field mt-1" aria-invalid={!!errs[k]} />
      {errs[k] && <span className="mt-1 block text-xs text-destructive">{errs[k]}</span>}
    </label>
  );

  return (
    <>
      <PageHeader title="Checkout" sub="Delivery across India by India Post." />
      <div className="container-x pt-6 lg:pt-8">
        <CartProgressBar subtotal={subtotal} compact />
      </div>
      <form className="container-x grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:py-8" onSubmit={async (e) => {
        e.preventDefault();
        if (submitLock.current) return;
        if (!validate()) { toast.error("Please fix the highlighted fields."); return; }
        submitLock.current = true;
        setSubmitting(true);
        try {
          if (hasUnpriced) { toast.error("An item in your cart needs its price confirmed on WhatsApp before online payment."); return; }
          requestToken.current ??= crypto.randomUUID();
          const result = await createOrder({ data: { requestToken: requestToken.current, customer: c, lines: items.map((i) => ({ key: i.key, qty: i.qty })) } });
          if (!result.ok) { toast.error(result.error); return; }
          if (remember) { const { notes, giftMessage, ...rest } = c; localStorage.setItem(SAVE_KEY, JSON.stringify(rest)); } else localStorage.removeItem(SAVE_KEY);
          savePendingOrder({
            id: result.orderId, c, items, subtotal, code: code || undefined, hasUnpriced: false, requestToken: requestToken.current, paid: result.status === "paid",
            ...(result.razorpayOrderId ? { payment: { razorpayOrderId: result.razorpayOrderId, amountPaise: result.amountPaise, currency: result.currency, keyId: result.keyId } } : {}),
          });
          window.scrollTo({ top: 0 });
          await navigate({ to: "/pay", search: { order: result.orderId } });
        } catch {
          toast.error("Could not prepare your payment. Your cart is safe — please try again.");
        } finally {
          submitLock.current = false;
          setSubmitting(false);
        }
      }} noValidate>
        <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {F({ k: "name", label: "Full name" })}
            {F({ k: "mobile", label: "Mobile number", type: "tel", mode: "numeric" })}
            {F({ k: "house", label: "House / flat number" })}
            {F({ k: "street", label: "Street name" })}
            {F({ k: "area", label: "Area / locality" })}
            {F({ k: "landmark", label: "Landmark", req: false })}
            {F({ k: "city", label: "City" })}
            <label className="block min-w-0 text-sm"><span className="font-medium text-forest">State<span className="text-destructive"> *</span></span>
              <select value={c.state} onChange={set("state")} className="field mt-1">{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
            {F({ k: "pin", label: "PIN code", mode: "numeric" })}
            {F({ k: "email", label: "Email", type: "email", req: false })}
          </div>
          <label className="block text-sm"><span className="font-medium text-forest">Order notes</span><textarea value={c.notes} onChange={set("notes")} className="field mt-1 min-h-20" /></label>
          <label className="block text-sm"><span className="font-medium text-forest">Gift message</span><textarea value={c.giftMessage} onChange={set("giftMessage")} className="field mt-1 min-h-16" /></label>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--forest)]" />Save my details on this device for faster repeat orders</label>
        </div>
        <aside className="h-fit space-y-3 rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
          <h2 className="text-lg">Summary</h2>
          <ul className="divide-y text-sm">{items.map((i) => <li key={i.key} className="flex justify-between gap-2 py-1.5"><span className="min-w-0 truncate">{i.name} {i.variant} × {i.qty}</span><span className="shrink-0">{i.unitPrice != null ? inr(i.unitPrice * i.qty) : "TBC"}</span></li>)}</ul>
          <div className="space-y-1.5 border-t pt-2 text-sm">
            <div className="flex justify-between"><span>Product subtotal</span><span>{inr(subtotal)}</span></div>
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
              <span>{inr(totals.payable)}{hasUnpriced && " + TBC"}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">No returns or exchanges on essential and aromatherapy oils. Dispatched in 2–3 days via India Post or professional courier.</p>
          <Button type="submit" disabled={submitting} className="btn btn-primary h-auto w-full">
            {submitting ? "Preparing payment…" : `Proceed to Pay ${inr(totals.payable)}`} <ArrowRight className="h-4 w-4" />
          </Button>
          <p className="text-center text-xs text-muted-foreground">Questions? WhatsApp {BUSINESS.whatsappDisplay}</p>
        </aside>
      </form>
    </>
  );
}

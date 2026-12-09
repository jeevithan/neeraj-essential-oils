import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Camera, CheckCircle2, Clock, Copy, MessageCircle, QrCode, Smartphone } from "lucide-react";
import { BUSINESS, inr, waLink } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { buildOrderMessage, DISCOUNT_OFFER_TEXT, SHIPPING_OFFER_TEXT, loadPendingOrder, orderTotals, savePendingOrder, upiUri, type PendingOrder } from "@/lib/order";
import { PageHeader } from "@/components/Layout";
import { OrderSummaryCard } from "@/components/OrderSummaryCard";

export const Route = createFileRoute("/pay")({
  validateSearch: (s: { order?: unknown; amount?: unknown }): { order?: string; amount?: string } => ({
    order: typeof s.order === "string" ? s.order : undefined,
    amount: typeof s.amount === "number" ? String(s.amount) : typeof s.amount === "string" ? s.amount.replace(/^"|"$/g, "") : undefined,
  }),
  head: () => ({ meta: [{ title: "Pay by UPI — NEERAJ ESSENTIAL OIL" }, { name: "description", content: "Complete your UPI payment and share your payment screenshot with Neeraj Essential Oil for confirmation." }, { property: "og:title", content: "Pay by UPI — NEERAJ ESSENTIAL OIL" }, { property: "og:description", content: "Direct UPI payment and order confirmation for Neeraj Essential Oil." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }], links: [{ rel: "canonical", href: "/pay" }] }),
  component: Pay,
});

function Pay() {
  const s = Route.useSearch();
  const { clear } = useCart();
  const [pending, setPending] = useState<PendingOrder | null>(null);
  const [order, setOrder] = useState(s.order ?? "");
  const [amount, setAmount] = useState(s.amount ?? "");
  const [qr, setQr] = useState("");
  const [showMobileQr, setShowMobileQr] = useState(false);
  const [view, setView] = useState<"pay" | "confirmed">("pay");

  useEffect(() => {
    const loaded = loadPendingOrder(s.order);
    if (loaded) {
      setPending(loaded);
      setOrder(loaded.id);
      setAmount(String(orderTotals(loaded.subtotal).payable));
      if (loaded.paidConfirmed) setView("confirmed");
    }
  }, [s.order]);

  const amt = /^\d+(\.\d{1,2})?$/.test(amount) && Number(amount) > 0 ? amount : "";
  const uri = upiUri(BUSINESS.upiId, BUSINESS.upiPayee, amt, order.trim());
  useEffect(() => { QRCode.toDataURL(uri, { width: 320, margin: 1, color: { dark: "#1F3D2B", light: "#FFFFFF" } }).then(setQr); }, [uri]);

  const copyUpi = async () => {
    await navigator.clipboard.writeText(BUSINESS.upiId).catch(() => {});
    toast.success("UPI ID copied");
  };

  if (pending && view === "confirmed") {
    const totals = orderTotals(pending.subtotal);
    const message = buildOrderMessage({
      id: pending.id,
      c: pending.c,
      items: pending.items,
      subtotal: pending.subtotal,
      code: pending.code,
      hasUnpriced: pending.hasUnpriced,
    });
    return (
      <>
        <PageHeader title="Share Order & Payment Proof" sub={`Order ID: ${pending.id}`} />
        <div className="container-x grid gap-6 py-6 lg:grid-cols-2 lg:py-10">
          <div className="space-y-4">
            <div className="rounded-2xl border border-gold/50 bg-secondary/70 p-5">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-forest">Status: Awaiting Payment Verification</p>
                  <p className="text-muted-foreground">
                    Share your order details below on WhatsApp and attach your UPI payment screenshot. Once Neeraj Essential Oil verifies your payment of <b>{inr(totals.payable)}</b>, we will send you a confirmation message on WhatsApp.
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-4 rounded-2xl border bg-card p-5">
              <div className="flex items-start gap-3 rounded-xl bg-secondary p-3.5 text-sm">
                <Camera className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <div>
                  <p className="font-semibold text-forest">Attach your payment screenshot in WhatsApp</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Tap below to open WhatsApp with your full delivery address and items pre-filled, then attach your UPI payment screenshot before sending.</p>
                </div>
              </div>
              <a className="btn btn-wa w-full text-base" href={waLink(message)} target="_blank" rel="noreferrer">
                <MessageCircle className="h-5 w-5" />Share Order & Screenshot on WhatsApp
              </a>
              <button
                className="btn btn-outline w-full"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    toast.success("Order details copied! Paste in WhatsApp with your payment screenshot.");
                  } catch {
                    toast.error("Could not copy — please select and copy the text below.");
                  }
                }}
              >
                <Copy className="h-4 w-4" />Copy Order Details
              </button>
              <details className="rounded-lg bg-secondary/60 p-3 text-xs">
                <summary className="cursor-pointer font-medium text-forest">Preview WhatsApp message</summary>
                <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap">{message}</pre>
              </details>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm">
                <button onClick={() => setView("pay")} className="text-forest underline">Back to UPI payment</button>
                <Link to="/shop" className="text-forest underline">Continue shopping</Link>
              </div>
            </div>
          </div>
          <OrderSummaryCard o={pending} />
        </div>
      </>
    );
  }

  if (pending) {
    const totals = orderTotals(pending.subtotal);
    return (
      <>
        <PageHeader title="Complete UPI Payment" sub={`Order ID: ${pending.id}`} />
        <div className="container-x grid gap-6 py-6 lg:grid-cols-2 lg:py-10">
          <div className="space-y-4">
            <div className="space-y-4 rounded-2xl border bg-card p-5">
              <div className="rounded-xl bg-secondary/70 p-4 text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Payable</p>
                <p className="mt-1 font-display text-3xl font-semibold text-forest">{inr(totals.payable)}{pending.hasUnpriced && " + TBC"}</p>
                <p className="mt-1 text-xs text-muted-foreground">Paying to <b>{BUSINESS.upiPayee}</b> ({BUSINESS.upiId})</p>
              </div>
              <a className="btn btn-primary w-full text-base" href={uri}>
                <Smartphone className="h-5 w-5" />Pay {inr(totals.payable)} with UPI App
              </a>
              <p className="text-center text-xs text-muted-foreground">
                Opens Google Pay, PhonePe, Paytm or any UPI app with Neeraj Essential Oil and {inr(totals.payable)} pre-filled.
              </p>
              <div className={showMobileQr ? "block" : "hidden md:block"}>
                <div className="mx-auto w-fit rounded-2xl border bg-card p-3">
                  {qr && <img src={qr} alt="UPI payment QR code for Neeraj Essential Oil" width={220} height={220} className="h-56 w-56" />}
                </div>
                <p className="mt-2 text-center text-xs text-muted-foreground">Scan with any UPI app on your phone</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button className="btn btn-outline" onClick={copyUpi}><Copy className="h-4 w-4" />Copy UPI ID</button>
                <button type="button" className="btn btn-outline md:hidden" onClick={() => setShowMobileQr((v) => !v)}>
                  <QrCode className="h-4 w-4" />{showMobileQr ? "Hide QR Code" : "Paying from another phone? Show QR"}
                </button>
              </div>
            </div>
            <div className="space-y-3 rounded-2xl border border-forest/25 bg-secondary/60 p-5">
              <h2 className="text-lg">Completed payment in your UPI app?</h2>
              <p className="text-sm text-muted-foreground">
                Take a screenshot of the payment receipt, then tap below to share your order details and payment screenshot on WhatsApp so Neeraj can verify and confirm your order.
              </p>
              <button
                className="btn btn-wa w-full"
                onClick={() => {
                  const updated: PendingOrder = { ...pending, paidConfirmed: true };
                  savePendingOrder(updated);
                  setPending(updated);
                  clear();
                  setView("confirmed");
                  window.scrollTo({ top: 0 });
                }}
              >
                <CheckCircle2 className="h-5 w-5" />I Have Paid — Share Order & Screenshot
              </button>
            </div>
          </div>
          <OrderSummaryCard o={pending} allowEdit />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Pay by UPI" sub="Pay directly via UPI, then share your payment screenshot on WhatsApp for order confirmation." />
      <div className="container-x grid gap-6 py-6 md:grid-cols-2 lg:py-10">
        <div className="space-y-4 rounded-2xl border bg-card p-5">
          <label className="block text-sm"><span className="font-medium text-forest">Order ID</span><input value={order} onChange={(e) => setOrder(e.target.value.slice(0, 30))} placeholder="0001" className="field mt-1" /></label>
          <label className="block text-sm"><span className="font-medium text-forest">Amount (₹)</span><input value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder="Enter order amount" className="field mt-1" /></label>
          <a className="btn btn-primary w-full" href={uri}><Smartphone className="h-4 w-4" />{amt ? `Pay ₹${amt} with UPI App` : "Pay with UPI App"}</a>
          <div className={showMobileQr ? "block" : "hidden md:block"}>
            <div className="mx-auto w-fit rounded-2xl border bg-card p-3">{qr && <img src={qr} alt="UPI payment QR code for Neeraj Essential Oil" width={240} height={240} className="h-60 w-60" />}</div>
          </div>
          <p className="text-center text-sm">UPI ID: <b className="break-all">{BUSINESS.upiId}</b></p>
          <div className="flex flex-wrap justify-center gap-2">
            <button className="btn btn-outline" onClick={copyUpi}><Copy className="h-4 w-4" />Copy UPI ID</button>
            <button type="button" className="btn btn-outline md:hidden" onClick={() => setShowMobileQr((v) => !v)}>
              <QrCode className="h-4 w-4" />{showMobileQr ? "Hide QR Code" : "Show QR Code"}
            </button>
          </div>
          <a className="btn btn-wa w-full" target="_blank" rel="noreferrer" href={waLink(`Hello, I have made a UPI payment.\nOrder ID: ${order || "-"}\nAmount: ₹${amt || "-"}\nPlease find the payment screenshot attached below:`)}><MessageCircle className="h-4 w-4" />Share Payment Screenshot on WhatsApp</a>
        </div>
        <div className="space-y-4 text-sm leading-relaxed">
          <div className="rounded-2xl bg-secondary/70 p-5">
            <h2 className="text-lg">How to pay</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Add items to your cart and enter your delivery details at checkout.</li>
              <li>Tap "Pay with UPI App" on your phone (or scan the QR on desktop) to pay {BUSINESS.upiPayee}.</li>
              <li>Share your order details and payment screenshot with us on WhatsApp.</li>
              <li>Neeraj Essential Oil verifies your payment and sends a WhatsApp message confirming your order.</li>
            </ol>
            <p className="mt-3 text-muted-foreground">Orders are confirmed only after Neeraj Essential Oil verifies the payment in our bank account.</p>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <h2 className="text-lg">Discounts & Shipping</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>{DISCOUNT_OFFER_TEXT}</li>
              <li>{SHIPPING_OFFER_TEXT}</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

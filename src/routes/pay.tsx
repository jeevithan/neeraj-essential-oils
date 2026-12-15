import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Lock, MessageCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { BUSINESS, inr, waLink } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { DISCOUNT_OFFER_TEXT, SHIPPING_OFFER_TEXT, loadPendingOrder, savePendingOrder, type PendingOrder } from "@/lib/order";
import { checkPaymentStatus, verifyRazorpayPayment } from "@/lib/payment.functions";
import { PageHeader } from "@/components/Layout";
import { OrderSummaryCard } from "@/components/OrderSummaryCard";

type CheckoutResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type CheckoutInstance = { open(): void; on(event: "payment.failed", cb: (r: { error?: { description?: string } }) => void): void };
declare global {
  interface Window { Razorpay?: new (options: Record<string, unknown>) => CheckoutInstance }
}

const CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
function loadCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SCRIPT;
    script.onload = () => resolve(!!window.Razorpay);
    script.onerror = () => { script.remove(); resolve(false); };
    document.head.appendChild(script);
  });
}

export const Route = createFileRoute("/pay")({
  validateSearch: (s: { order?: unknown }): { order?: string } => ({ order: typeof s.order === "string" ? s.order : typeof s.order === "number" ? String(s.order) : undefined }),
  head: () => ({ meta: [{ title: "Secure Payment — NEERAJ ESSENTIAL OIL" }, { name: "description", content: "Complete your Neeraj Essential Oil order with secure online payment through Razorpay." }, { property: "og:title", content: "Secure Payment — NEERAJ ESSENTIAL OIL" }, { property: "og:description", content: "Secure online payment and automatic order confirmation for Neeraj Essential Oil." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: Pay,
});

function HelpLink({ orderId }: { orderId?: string }) {
  return (
    <a className="btn btn-wa w-full" target="_blank" rel="noreferrer" href={waLink(orderId ? `Hello, I need help with my order ${orderId}.` : "Hello, I need help with my order.")}>
      <MessageCircle className="h-4 w-4" />Need help? WhatsApp {BUSINESS.whatsappDisplay}
    </a>
  );
}

function Pay() {
  const s = Route.useSearch();
  const { clear } = useCart();
  const verify = useServerFn(verifyRazorpayPayment);
  const check = useServerFn(checkPaymentStatus);
  const [pending, setPending] = useState<PendingOrder | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<"" | "opening" | "checking">("");
  const [note, setNote] = useState("");

  // The cart is emptied only here, after the server has verified the payment.
  const markPaid = (o: PendingOrder) => {
    const done = { ...o, paid: true };
    savePendingOrder(done);
    setPending(done);
    clear();
    setNote("");
    window.scrollTo({ top: 0 });
  };

  const recheck = async (o: PendingOrder, ifUnpaid: string) => {
    if (!o.requestToken) return;
    setBusy("checking");
    try {
      const r = await check({ data: { orderId: o.id, requestToken: o.requestToken } });
      if (r.ok && r.status === "paid") markPaid(o);
      else setNote(r.ok ? ifUnpaid : r.error);
    } catch {
      setNote(ifUnpaid || "We could not check your payment just now. Please try again in a moment.");
    } finally {
      setBusy("");
    }
  };

  useEffect(() => {
    const o = loadPendingOrder(s.order);
    setPending(o);
    setLoaded(true);
    // Shoppers who paid in a UPI app may come back without the payment window telling us.
    if (o && !o.paid && o.payment) void recheck(o, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.order]);

  const pay = async (o: PendingOrder) => {
    if (!o.payment || !o.requestToken) return;
    const { payment, requestToken } = o;
    setNote("");
    setBusy("opening");
    if (!(await loadCheckout()) || !window.Razorpay) {
      setBusy("");
      setNote("The payment window could not be loaded. Please check your connection and try again.");
      return;
    }
    const rzp = new window.Razorpay({
      key: payment.keyId, order_id: payment.razorpayOrderId, amount: payment.amountPaise, currency: payment.currency,
      name: "Neeraj Essential Oil", description: `Order ${o.id}`,
      prefill: { name: o.c.name, contact: o.c.mobile, ...(o.c.email ? { email: o.c.email } : {}) },
      notes: { order_id: o.id },
      theme: { color: "#1F3D2B" },
      handler: async (r: CheckoutResponse) => {
        setBusy("checking");
        try {
          const result = await verify({ data: { orderId: o.id, requestToken, razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature } });
          if (result.ok && result.status === "paid") markPaid(o);
          else setNote(result.ok ? "Your payment is still being processed. Tap “Check payment status” in a minute — you do not need to pay again." : result.error);
        } catch {
          setNote("We could not confirm your payment just now. Tap “Check payment status” — you do not need to pay again.");
        } finally {
          setBusy("");
        }
      },
      modal: { ondismiss: () => void recheck(o, "Payment was not completed. Your order is saved — you can try again.") },
    });
    rzp.on("payment.failed", (r) => setNote(r.error?.description || "The payment failed. No order has been confirmed — please try again."));
    setBusy("");
    rzp.open();
  };

  if (!loaded) return <PageHeader title="Secure Payment" />;

  if (pending?.paid) {
    return (
      <>
        <PageHeader title="Order Confirmed" sub={`Order ID: ${pending.id}`} />
        <div className="container-x grid gap-6 py-6 lg:grid-cols-2 lg:py-10">
          <div className="space-y-4">
            <div className="rounded-2xl border border-forest/30 bg-secondary/70 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-forest" />
                <div className="space-y-1 text-sm">
                  <p className="text-base font-semibold text-forest">Payment received — thank you!</p>
                  <p className="text-muted-foreground">
                    {pending.payment ? <>Your payment of <b>{inr(pending.payment.amountPaise / 100)}</b> is verified and </> : "Your payment is verified and "}
                    order <b>{pending.id}</b> is confirmed. Please keep this order number. We dispatch within 2–3 days.
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-3 rounded-2xl border bg-card p-5">
              <HelpLink orderId={pending.id} />
              <Link to="/shop" className="btn btn-outline w-full">Continue shopping</Link>
            </div>
          </div>
          <OrderSummaryCard o={pending} />
        </div>
      </>
    );
  }

  if (pending) {
    const amount = pending.payment ? inr(pending.payment.amountPaise / 100) : "";
    return (
      <>
        <PageHeader title="Complete Your Payment" sub={`Order ID: ${pending.id}`} />
        <div className="container-x grid gap-6 py-6 lg:grid-cols-2 lg:py-10">
          <div className="space-y-4">
            <div className="space-y-4 rounded-2xl border bg-card p-5">
              {pending.payment ? (
                <>
                  <div className="rounded-xl bg-secondary/70 p-4 text-center">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Payable</p>
                    <p className="mt-1 font-display text-3xl font-semibold text-forest">{amount}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Paying to <b>Neeraj Essential Oil</b></p>
                  </div>
                  <button type="button" className="btn btn-primary w-full text-base" disabled={busy !== ""} onClick={() => void pay(pending)}>
                    <Lock className="h-5 w-5" />{busy === "opening" ? "Opening secure payment…" : busy === "checking" ? "Checking payment…" : `Pay ${amount} Securely`}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />Secure payment by Razorpay. Choose your payment method in the next step.
                  </p>
                  {note && <p role="alert" className="rounded-xl border border-gold/50 bg-secondary/70 p-3 text-sm text-forest">{note}</p>}
                  <button type="button" className="btn btn-outline w-full" disabled={busy !== ""} onClick={() => void recheck(pending, "No payment has been received for this order yet.")}>
                    <RefreshCw className="h-4 w-4" />Already paid? Check payment status
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">This order needs to be prepared again for online payment. Your cart and details are safe.</p>
                  <Link to="/checkout" className="btn btn-primary w-full">Return to checkout</Link>
                </>
              )}
            </div>
            <div className="space-y-3 rounded-2xl border border-forest/25 bg-secondary/60 p-5">
              <p className="text-sm text-muted-foreground">Your order is confirmed automatically as soon as your payment is verified. Your cart stays saved until then.</p>
              <HelpLink orderId={pending.id} />
            </div>
          </div>
          <OrderSummaryCard o={pending} allowEdit />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Secure Payment" sub="Pay online at checkout. Your order is confirmed as soon as the payment is verified." />
      <div className="container-x grid gap-6 py-6 md:grid-cols-2 lg:py-10">
        <div className="space-y-4 rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">There is no order waiting for payment on this device. Add items to your cart and continue to checkout to pay.</p>
          <Link to="/cart" className="btn btn-primary w-full">Go to cart</Link>
          <Link to="/shop" className="btn btn-outline w-full">Shop now</Link>
          <HelpLink />
        </div>
        <div className="space-y-4 text-sm leading-relaxed">
          <div className="rounded-2xl bg-secondary/70 p-5">
            <h2 className="text-lg">How to pay</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Add items to your cart and enter your delivery details at checkout.</li>
              <li>Tap the pay button and choose your payment method in the secure Razorpay window.</li>
              <li>Your order is confirmed on screen as soon as the payment is verified.</li>
            </ol>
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

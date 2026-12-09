import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { reconcileGiftBoxes } from "@/lib/gift-box";
import { getProduct } from "@/data/catalog";

export type CartItem = {
  key: string;
  slug: string;
  name: string;
  variant: string;
  unitPrice: number | null;
  qty: number;
  image: string;
  kind: "product" | "combo";
  contents?: string[];
};

type Ctx = {
  items: CartItem[];
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  hasUnpriced: boolean;
  gift: { on: boolean; message: string };
  setGift: (g: { on: boolean; message: string }) => void;
  code: string;
  setCode: (c: string) => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "ne-cart-v1";

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((s, i) => s + (i.unitPrice ?? 0) * i.qty, 0);
}

/** Refresh only the owner's repriced oils; pending payment orders remain snapshots. */
export function reconcileOilPrices(items: CartItem[]) {
  const repriced = new Set(["eucalyptus", "eucalyptus-double-distilled", "gaultheria", "lemon-grass", "clove", "citriodora", "java-citronella", "heena"]);
  return items.map((item) => {
    if (item.kind !== "product") return item;
    if (item.slug === "heena-spray-pen") {
      const pen = getProduct(item.slug);
      return pen ? { ...item, name: pen.name } : item;
    }
    if (!repriced.has(item.slug)) return item;
    const product = getProduct(item.slug);
    const size = product?.sizes.find((variant) => variant.label === item.variant);
    if (!product || !size) return item;
    return { ...item, name: product.name, unitPrice: size.price };
  });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [gift, setGift] = useState({ on: false, message: "" });
  const [code, setCode] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        const savedItems: CartItem[] = Array.isArray(d.items) ? d.items : [];
        const updatedBoxes = reconcileGiftBoxes(savedItems);
        const updatedItems = reconcileOilPrices(updatedBoxes);
        setItems(updatedItems);
        if (JSON.stringify(savedItems) !== JSON.stringify(updatedBoxes)) {
          toast.info(updatedBoxes.length < savedItems.length ? "A saved gift box needs rebuilding with three available 30 ml oils." : "Your saved gift boxes now use the current 30 ml bottles and prices. Please review the updated total.");
        } else if (JSON.stringify(savedItems) !== JSON.stringify(updatedItems)) {
          toast.info("Your saved cart now uses the current oil prices. Please review the updated total.");
        }
        setGift(d.gift ?? { on: false, message: "" });
        setCode(d.code ?? "");
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ items, gift, code }));
  }, [items, gift, code, loaded]);

  const add: Ctx["add"] = (item, qty = 1) =>
    setItems((prev) => {
      const ex = prev.find((p) => p.key === item.key);
      if (ex) return reconcileOilPrices(prev.map((p) => (p.key === item.key ? { ...p, qty: p.qty + qty } : p)));
      return [...prev, { ...item, qty }];
    });
  const setQty = (key: string, qty: number) =>
    setItems((prev) => prev.map((p) => (p.key === key ? { ...p, qty: Math.max(1, Math.min(99, qty)) } : p)));
  const remove = (key: string) => setItems((prev) => prev.filter((p) => p.key !== key));

  return (
    <CartCtx.Provider
      value={{
        items, add, setQty, remove, clear: () => setItems([]),
        count: items.reduce((s, i) => s + i.qty, 0),
        subtotal: cartSubtotal(items),
        hasUnpriced: items.some((i) => i.unitPrice == null),
        gift, setGift, code, setCode,
      }}
    >
      {children}
    </CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

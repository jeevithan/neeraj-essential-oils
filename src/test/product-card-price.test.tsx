import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

// The card only needs an anchor for its links; a real router would run loaders.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...rest }: { children: ReactNode; to: string }) => (
    <a href={String(to)} {...rest}>
      {children}
    </a>
  ),
}));

import { CartProvider } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
import { getProduct } from "@/data/catalog";

const card = () =>
  render(
    <CartProvider>
      <ProductCard p={getProduct("peppermint")!} />
    </CartProvider>
  );

describe("Product card pricing", () => {
  it("shows the smallest size price on load, before any size is tapped", () => {
    card();

    expect(screen.getByText("₹170")).toBeInTheDocument();
    expect(screen.getByText("· 10 ml")).toBeInTheDocument();
  });

  it("offers Add to Cart straight away instead of asking for a size", () => {
    card();

    expect(screen.getByRole("button", { name: /Add to Cart/i })).toBeInTheDocument();
    expect(screen.queryByText(/select a size/i)).not.toBeInTheDocument();
  });

  it("never shows a lowest-price 'from' label", () => {
    card();

    expect(screen.queryByText(/from\s*₹/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^from/i)).not.toBeInTheDocument();
  });

  it("switches the price when another size chip is tapped", () => {
    card();

    fireEvent.click(screen.getByText("60ml"));

    expect(screen.getByText("₹900")).toBeInTheDocument();
    expect(screen.getByText("· 60 ml")).toBeInTheDocument();
    expect(screen.queryByText("₹170")).not.toBeInTheDocument();
  });

  it("opens the important Uses, Applications & Where to Use guide with Terms notice", () => {
    card();

    fireEvent.click(screen.getByRole("button", { name: /Uses & Where to Use/i }));

    expect(screen.getByText(/^Where to Use$/)).toBeInTheDocument();
    expect(screen.getByText(/Applications \(How to Use\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Important Safety & Terms Notice/i)).toBeInTheDocument();
    expect(screen.getByText(/warm water bath/i)).toBeInTheDocument();
  });

  it("keeps the bottle image clean of the uses pill overlay", () => {
    card();

    expect(screen.queryByText(/Uses & how to use/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^View uses$/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Uses & Where to Use/i })).toBeInTheDocument();
  });
});

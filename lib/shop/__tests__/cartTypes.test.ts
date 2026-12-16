// The cart keeps two types of one product as two lines (docs/plans/v2.1/shop-variants.md), and every line a cart
// held before types existed (a slug and no type) keeps working by its slug, as each cart screen passed it.

import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
vi.stubGlobal("window", {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  },
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
});

const { addToCart, getCart, lineKey, removeFromCart, setCartQuantity } = await import("../cart");

const line = (over: Record<string, unknown> = {}) => ({ slug: "christ-flag", title: "Christ Flag", priceCents: 2499, currency: "usd", ...over });

beforeEach(() => store.clear());

describe("the cart with types", () => {
  it("keeps two types of one product as two lines, and adds to the right one", () => {
    addToCart(line({ variantId: "g60", title: "Christ Flag · Greek · 60 x 90 cm" }));
    addToCart(line({ variantId: "r60", title: "Christ Flag · Russian · 60 x 90 cm" }));
    addToCart(line({ variantId: "g60", title: "Christ Flag · Greek · 60 x 90 cm" }));
    expect(getCart().map((i) => [i.variantId, i.quantity])).toEqual([
      ["g60", 2],
      ["r60", 1],
    ]);
    setCartQuantity(lineKey({ slug: "christ-flag", variantId: "r60" }), 3);
    removeFromCart(lineKey({ slug: "christ-flag", variantId: "g60" }));
    expect(getCart().map((i) => [i.variantId, i.quantity])).toEqual([["r60", 3]]);
  });

  it("keeps a line held before types by its slug, as the cart screens pass it", () => {
    store.set("purify:shop.cart", JSON.stringify([line({ quantity: 1 })]));
    expect(lineKey(getCart()[0])).toBe("christ-flag");
    setCartQuantity("christ-flag", 2);
    expect(getCart()[0].quantity).toBe(2);
    removeFromCart("christ-flag");
    expect(getCart()).toEqual([]);
  });
});

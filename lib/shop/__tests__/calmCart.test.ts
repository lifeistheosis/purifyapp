import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { nearestOffer, type Ladder } from "../promotions";

const read = (f: string) => readFileSync(path.join(process.cwd(), f), "utf8");

// The calm cart (2.1, suggestions round 7, item 2; his yes of 2026-12-18): one offer at a time, the nearest; one place
// to add a piece, the row; the terms box kept, which checkout needs. Every test fails on the old cart.
const ladder = (shipAway: number | null, multiNeed: number | null): Ladder => ({
  shipping: shipAway == null ? { kind: "off" } : { kind: "away", thresholdCents: 5000, awayCents: shipAway, progress: 0.5 },
  multiBuy: multiNeed == null ? { kind: "off" } : { kind: "away", have: 1, need: multiNeed, minItems: 3, percent: 10 },
  set: { kind: "none" },
});

describe("the calm cart", () => {
  it("names the nearest offer alone", () => {
    // $20.01 from free shipping, or two more pieces of about $25 for the multi-buy: shipping is nearer.
    expect(nearestOffer(ladder(2001, 2), 2499)).toBe("shipping");
    // $45 from free shipping, or one more $25 piece for 10% off: the piece is nearer.
    expect(nearestOffer(ladder(4500, 1), 2499)).toBe("multi");
    expect(nearestOffer(ladder(null, 2), 2499)).toBe("multi");
    expect(nearestOffer(ladder(1500, null), 2499)).toBe("shipping");
    expect(nearestOffer(ladder(null, null), 2499)).toBeNull();
  });

  it("asks the cart and the drawer for the nearest offer, and keeps one place to add a piece", () => {
    const cart = read("components/shop/CartClient.tsx");
    expect(cart).toContain("nearestFor={avgUnitCents}");
    expect(cart).not.toContain("<OrderBump");
    expect(cart).not.toContain("<SetFinish");
    expect(cart).not.toContain('t("shop.freeShippingOnEveryOrder")');
    expect(cart).toContain('<ProductRail title={t("shop.pairsWellWith")} products={pairs} />');
    const drawer = read("components/shop/CartDrawer.tsx");
    expect(drawer).toContain("nearestFor={avgUnitCents}");
    expect(drawer).not.toContain("<SetFinish");
  });

  it("keeps the terms box, which checkout needs", () => {
    const cart = read("components/shop/CartClient.tsx");
    expect(cart).toContain('<LegalLink doc="terms"');
    expect(cart).toContain("checked={agreed}");
  });
});

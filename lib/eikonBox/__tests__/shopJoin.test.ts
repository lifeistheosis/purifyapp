import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { boughtByItem, withCosts } from "../costs";
import type { StockItem } from "../stock";

// The EIKON Box joined to the shop's stock (his word, 2026-12-19: "join it to what exists (the EIKON Box stock and
// purchases, orders, the product pages)"; docs/plans/shop/stock.md): one shelf, one count for a shop piece.
const ROUTE = readFileSync(path.join(process.cwd(), "app/api/admin/eikon-box/packing/route.ts"), "utf8");
const SHELF = readFileSync(path.join(process.cwd(), "components/admin/eikonBox/BoxShelf.tsx"), "utf8");

describe("the box and the shop, one shelf", () => {
  it("stands the shop's pieces on the box's shelf at the shop's own count, name, picture and cost", () => {
    expect(ROUTE).toContain("const linked = await linkedPieces(admin, true);");
    expect(ROUTE).toContain("on_hand: piece.count, unit_cost_cents: piece.unit_cost_cents, linked: true");
  });

  it("packs a shop piece from the shop's count, written against the member's box, never below none", () => {
    expect(ROUTE).toContain('{ reason: "box", claim_id: p.claim_id }, { refuseBelowZero: true }');
    // Unpacked, it goes back where it came from.
    expect(ROUTE).toContain('{ reason: "unbox", claim_id: claimId }');
  });

  it("counts a shop piece on the shop's count, and buys it only in the Catalogue's Stock", () => {
    expect(ROUTE).toContain('moveShopCount(admin, link.product_id, link.variant_id, () => p.on_hand, { reason: "set" })');
    expect(ROUTE).toContain("A shop piece is bought in the Catalogue's Stock");
    expect(SHELF).toContain("From the shop&apos;s stock");
  });

  it("keeps a shop piece's cost when the box has bought none of it, and a box thing's own purchases", () => {
    const items: StockItem[] = [
      { id: "cross", name: "Wall cross", kind: "goods", photo_url: null, on_hand: 3, unit_cost_cents: 420, linked: true },
      { id: "tape", name: "Tape", kind: "packaging", photo_url: null, on_hand: 1, unit_cost_cents: 999 },
    ];
    const costed = withCosts(items, boughtByItem([{ item_id: "tape", delta: 3, paid_cents: 1200 }]));
    expect(costed.find((i) => i.id === "cross")?.unit_cost_cents).toBe(420);
    expect(costed.find((i) => i.id === "tape")?.unit_cost_cents).toBe(400);
  });
});

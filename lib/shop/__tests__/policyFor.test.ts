import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { policyForPiece, WHOLE_POLICY_HREF } from "../policyFor";

// The store's own shipping policy, as its first migration wrote it (the text the live store row holds).
const SQL = readFileSync(path.join(process.cwd(), "supabase/migrations/20260704000000_shop_phase1.sql"), "utf8");
const POLICY = (SQL.match(/E'(\*\*Ready to ship\*\*[^']*)'/)?.[1] ?? "").replace(/\\n/g, "\n");

describe("the shipping policy, as much as one piece needs", () => {
  it("is read from the store's own words", () => {
    expect(POLICY).toContain("**Ready to ship** items normally dispatch within 1–2 business days.");
    expect(POLICY).toContain("**Special order** items are first obtained from our suppliers");
  });

  it("gives a special order its own paragraph, not the promise made for a piece in hand", () => {
    const r = policyForPiece(POLICY, "special_order");
    expect(r.text).toContain("**Special order** items are first obtained");
    expect(r.text).not.toContain("1–2 business days");
    expect(r.trimmed).toBe(true);
  });

  it("gives a piece in hand its own paragraph", () => {
    const r = policyForPiece(POLICY, "ready_to_ship");
    expect(r.text).toContain("1–2 business days");
    expect(r.text).not.toContain("first obtained from our suppliers");
  });

  it("keeps a paragraph meant for all, and a piece that cannot be ordered keeps only those", () => {
    const md = `${POLICY}\n\nEvery parcel is tracked.`;
    expect(policyForPiece(md, "special_order").text).toContain("Every parcel is tracked.");
    expect(policyForPiece(md, "out_of_stock").text).toBe("Every parcel is tracked.");
  });

  it("shows a policy that names neither kind whole, unchanged", () => {
    const md = "We ship within a week.\n\nAll parcels are insured.";
    expect(policyForPiece(md, "special_order")).toEqual({ text: md, trimmed: false });
  });

  it("is drawn on the piece's page with a link to the whole", () => {
    const page = readFileSync(path.join(process.cwd(), "components/shop/ProductDetailClient.tsx"), "utf8");
    expect(page).toContain("policyForPiece(storeShippingMd, inventoryStatus)");
    expect(page).toContain("href={WHOLE_POLICY_HREF}");
    expect(WHOLE_POLICY_HREF).toBe("/shop/policies");
  });
});

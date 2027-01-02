// The plans page redrawn for 2.0 (his calls of 2026-11-29, docs/plans/v2.0/pricing-revamp.md): a
// Monthly or Yearly switch over three cards of one build, "ensure the plus shows all of its features"
// with "Plus wider, 2 columns", and Studio Audio, still coming, "Move it out until it ships".

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { PRO_ROWS, PRO_SOLD_ROWS } from "@/lib/premium/plusRows";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("Pro as it is sold", () => {
  it("is every live row and no coming one", () => {
    expect(PRO_SOLD_ROWS.every((r) => !r.soon)).toBe(true);
    expect(PRO_SOLD_ROWS.map((r) => r.id)).toEqual(PRO_ROWS.filter((r) => !r.soon).map((r) => r.id));
    expect(PRO_ROWS.find((r) => r.id === "studio-audio")?.soon).toBe(true);
  });

  it("is what both paywalls sell, while the member's own plan screen still shows what is coming", () => {
    expect(read("components/billing/PlusPaywall.tsx")).toContain("<ProRows rows={PRO_SOLD_ROWS} />");
    expect(read("components/premium/PlanCards.tsx")).toContain("PRO_SOLD_ROWS.map((r) => ({ id: r.id, title: r.name, sub: r.body }))");
    expect(read("components/premium/PlanScreen.tsx")).toContain("<ProRows rows={PRO_ROWS} />");
    // A coming one says so, wherever it is shown.
    expect(read("components/billing/KeptPaywall.tsx")).toContain("{row.soon ? <SoonPill label={t(SOON_LABEL)} /> : null}");
  });
});

describe("the plans page", () => {
  const page = read("app/(app)/premium/page.tsx");
  const cards = read("components/premium/PlanCards.tsx");

  it("is the switch and the cards, with no second free list and no section of leftovers", () => {
    expect(page).toContain("<PlanCards />");
    expect(page).not.toContain("PlanMore");
    expect(page).not.toContain("premium.freeHeading");
  });

  it("says one price a card, for the period chosen, from the checkout's own figures", () => {
    expect(cards).toContain('{ id: "monthly", label: t("plus.plan.monthly") }');
    expect(cards).toContain('{ id: "yearly", label: t("plus.plan.yearly") }');
    expect(cards).toContain('t(yearly ? "plus.plan.billedYearly" : "plus.plan.billedMonthly")');
    expect(cards).toContain("price(PLAN_PRICE_CENTS.plusMonthly, PLAN_PRICE_CENTS.plusYearly)");
    expect(cards).toContain("price(PLAN_PRICE_CENTS.proMonthly, PLAN_PRICE_CENTS.proYearly)");
    // The saving and the trial, said once, under Plus's button.
    expect(cards.match(/<PlusTrialLine \/>/g)).toHaveLength(1);
    const plus = cards.slice(cards.indexOf("{/* Plus */}"), cards.indexOf("{/* Pro:"));
    expect(plus.indexOf("<PlanUpgradeCta")).toBeLessThan(plus.indexOf("<PlusTrialLine />"));
  });

  it("puts each card's button under its price and over its features, level across the row", () => {
    for (const [from, to] of [
      ["{/* Standard */}", "{/* Plus */}"],
      ["{/* Plus */}", "{/* Pro:"],
      ["{/* Pro:", "/* ── A card's parts"],
    ]) {
      const card = cards.slice(cards.indexOf(from), cards.indexOf(to));
      const priceAt = card.indexOf("<PriceBlock");
      const buttonAt = Math.max(card.indexOf("<PlanUpgradeCta"), card.indexOf('href="/prayers/today"'));
      const listAt = Math.max(card.indexOf("<TileList"), card.indexOf("<CheckList"));
      expect(priceAt, from).toBeGreaterThan(-1);
      expect(priceAt, from).toBeLessThan(buttonAt);
      expect(buttonAt, from).toBeLessThan(listAt);
    }
    expect(cards).toContain("lg:row-span-4 lg:grid lg:grid-rows-subgrid");
  });

  it("shows every feature on its own card: Plus wider in the middle, its thirteen in two columns", () => {
    expect(cards).toContain("lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)]");
    expect(cards).toContain("<CheckList keys={freeKeys()} />");
    expect(cards).toContain("<TileList columns={2} items={PLUS_ITEM_KEYS.map((k) => ({ id: k.id, title: k.title }))} />");
    expect(cards).not.toMatch(/\.slice\(0, /);
    // Studio Audio, while coming, on no card.
    expect(cards).not.toContain("PRO_ROWS");
  });
});

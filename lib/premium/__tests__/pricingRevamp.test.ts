// The plans page redrawn for 2.0 (his calls of 2026-11-29, docs/plans/v2.0/pricing-revamp.md):
// "Short cards + compare", and Studio Audio, still coming, "Move it out until it ships".

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CARD_REASONS, PLUS_ITEM_KEYS, freeKeys } from "@/lib/premium/planWords";
import { PRO_ROWS, PRO_SOLD_ROWS } from "@/lib/premium/plusRows";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("Pro as it is sold", () => {
  it("is every live row and no coming one", () => {
    expect(PRO_SOLD_ROWS.every((r) => !r.soon)).toBe(true);
    expect(PRO_SOLD_ROWS.map((r) => r.id)).toEqual(PRO_ROWS.filter((r) => !r.soon).map((r) => r.id));
    expect(PRO_ROWS.find((r) => r.id === "studio-audio")?.soon).toBe(true);
  });

  it("is what both paywalls sell, while the member's own plan screen still shows what is coming", () => {
    expect(read("components/billing/PlusPaywall.tsx")).toContain("{PRO_SOLD_ROWS.map((row) => (");
    expect(read("components/premium/PlanCards.tsx")).toContain("PRO_SOLD_ROWS.slice(0, CARD_REASONS)");
    expect(read("components/premium/PlanScreen.tsx")).toContain("? PRO_ROWS.map((r) =>");
  });
});

describe("the plans page", () => {
  const page = read("app/(app)/premium/page.tsx");
  const cards = read("components/premium/PlanCards.tsx");
  const more = read("components/premium/PlanMore.tsx");

  it("is the switch and the cards, then the rest of each plan, and no second free list", () => {
    expect(page).toContain("<PlanCards />");
    expect(page).toContain("<PlanMore />");
    expect(page).not.toContain("premium.freeHeading");
    expect(page.indexOf("<PlanCards />")).toBeLessThan(page.indexOf("<PlanMore />"));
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

  it("puts each card's button under its price and over its reasons", () => {
    for (const [from, to] of [
      ['data-plan-card="free"', "{/* Plus */}"],
      ["{/* Plus */}", "{/* Pro:"],
      ["{/* Pro:", "/* ── A card's parts"],
    ]) {
      const card = cards.slice(cards.indexOf(from === 'data-plan-card="free"' ? "{/* Standard */}" : from), cards.indexOf(to));
      const priceAt = card.indexOf("<PriceBlock");
      const buttonAt = Math.max(card.indexOf("<PlanUpgradeCta"), card.indexOf('href="/prayers/today"'));
      const reasonsAt = Math.max(card.indexOf("<TileList"), card.indexOf("<CheckList"));
      expect(priceAt, from).toBeGreaterThan(-1);
      expect(priceAt, from).toBeLessThan(buttonAt);
      expect(buttonAt, from).toBeLessThan(reasonsAt);
    }
    // The parts stand level across the three on a computer.
    expect(cards).toContain("lg:row-span-4 lg:grid lg:grid-rows-subgrid");
  });

  it("names every feature once: the first on the cards, the rest under them", () => {
    const onCards = [
      ...freeKeys().slice(0, CARD_REASONS),
      ...PLUS_ITEM_KEYS.slice(0, CARD_REASONS).map((k) => k.title),
      ...PRO_SOLD_ROWS.slice(0, CARD_REASONS).map((r) => r.name),
    ];
    const proOnCard = new Set(PRO_SOLD_ROWS.slice(0, CARD_REASONS).map((r) => r.id));
    const below = [
      ...freeKeys().slice(CARD_REASONS),
      ...PLUS_ITEM_KEYS.slice(CARD_REASONS).map((k) => k.title),
      ...PRO_ROWS.filter((r) => !proOnCard.has(r.id)).map((r) => r.name),
    ];
    const every = [...freeKeys(), ...PLUS_ITEM_KEYS.map((k) => k.title), ...PRO_ROWS.map((r) => r.name)];
    expect([...onCards, ...below].sort()).toEqual([...every].sort());
    expect(onCards.filter((k) => below.includes(k))).toEqual([]);
    // Studio Audio stands below, marked as coming, and on no card.
    expect(below).toContain("plus.pro.studioAudio.name");
    expect(onCards).not.toContain("plus.pro.studioAudio.name");
    expect(more).toContain("soon: r.soon");
    // The code reads the same slices the count above does.
    expect(more).toContain("freeKeys().slice(CARD_REASONS)");
    expect(more).toContain("PLUS_ITEM_KEYS.slice(CARD_REASONS)");
    expect(cards).toContain("freeKeys().slice(0, CARD_REASONS)");
    expect(cards).toContain("PLUS_ITEM_KEYS.slice(0, CARD_REASONS)");
  });
});

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import { PRAYER_ROPE_GUIDE, SHOP_KINDS, isPrayerRope } from "../kinds";

// A prayer rope's page leads to the prayer it is for (2.1, suggestions round 1, item 4; his yes of 2026-12-18: "I like
// 4"): the shop's best seller and Prayers' Jesus Prayer had no way between them. Every test fails on the old page.
describe("a prayer rope's page, to the Jesus Prayer", () => {
  it("knows a rope by the classification its kind files under, and nothing else", () => {
    expect(SHOP_KINDS.prayer_rope.classification).toBe("prayer_rope");
    expect(isPrayerRope({ classification: "prayer_rope" })).toBe(true);
    for (const other of ["beaded", "wooden", "jewelry", "textile", "cross"]) expect(isPrayerRope({ classification: other })).toBe(false);
  });

  it("leads to the lesson Prayers' own Learn how to pray it opens", () => {
    expect(PRAYER_ROPE_GUIDE).toBe("/prayers/learning/jesus-prayer");
    // Prayers on a computer says it beside the Jesus Prayer; on a phone, from 2.1 (round 12, 5), the lesson is in
    // Learn to pray among the Ways to pray, and the Jesus Prayer's tile opens the rope.
    const prayers = readFileSync(path.join(process.cwd(), "components/prayers/PrayersDesktop.tsx"), "utf8");
    expect(prayers).toContain(`href="${PRAYER_ROPE_GUIDE}"`);
    expect(existsSync(path.join(process.cwd(), "app/(app)/prayers/learning"))).toBe(true);
  });

  it("says it in one line on the product page, under the rope's own words", () => {
    expect((en as Record<string, string>)["shop.howToPrayWithIt"]).toBe("How to pray with it");
    const page = readFileSync(path.join(process.cwd(), "components/shop/ProductDetailClient.tsx"), "utf8");
    const at = page.indexOf("{isPrayerRope(product) ? (");
    expect(at).toBeGreaterThan(page.indexOf('<section aria-label={t("shop.description")}'));
    expect(page.slice(at, at + 500)).toContain("href={PRAYER_ROPE_GUIDE}");
    expect(page.slice(at, at + 500)).toContain('{t("shop.howToPrayWithIt")}');
  });
});

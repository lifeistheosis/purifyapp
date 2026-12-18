import { describe, expect, it } from "vitest";

import { feastCard } from "../feasts";
import type { ShopProductFull } from "../types";

// The shop home's feast card (2.1, suggestions round 1, item 3; his yes of 2026-12-18, "fix 3"): each piece once on
// the screen, and on the website in its season the Nativity's gift of Plus. Every test here fails on the old card,
// which had no rule for either.
const piece = (slug: string, title: string, over: Partial<ShopProductFull> = {}) =>
  ({
    id: slug,
    slug,
    title,
    category: "theotokos",
    classification: "wooden",
    inventory_status: "special_order",
    subjects: [],
    media: [],
    price_cents: 5599,
    currency: "usd",
    ...over,
  }) as unknown as ShopProductFull;

// The shop's own Nativity piece today, which New in shows too.
const ICON = piece("hodegetria-pantocrator", "Hodegetria & Pantocrator Icon");
const WEEK_BEFORE_CHRISTMAS = new Date("2026-12-18T19:00:00Z");

describe("the feast card", () => {
  it("leaves out a piece the home already shows, and on the website carries the gift of Plus in its place", () => {
    const card = feastCard(WEEK_BEFORE_CHRISTMAS, [ICON], [ICON.slug], true);
    expect(card?.banner.feast.key).toBe("nativity-of-christ");
    expect(card?.pieces).toEqual([]);
    expect(card?.gift).toBe(true);
  });

  it("in the apps never carries the gift: with nothing new to show, there is no card", () => {
    expect(feastCard(WEEK_BEFORE_CHRISTMAS, [ICON], [ICON.slug], false)).toBeNull();
    const own = piece("nativity-icon", "Icon of the Nativity of Christ", { subjects: [{ subject_type: "feast", subject_slug: "nativity-of-christ" }] as ShopProductFull["subjects"] });
    const inApps = feastCard(WEEK_BEFORE_CHRISTMAS, [ICON, own], [ICON.slug], false);
    expect(inApps?.pieces.map((p) => p.slug)).toEqual(["nativity-icon"]);
    expect(inApps?.gift).toBe(false);
  });

  it("shows a piece nothing above it shows, beside the gift on the website", () => {
    const card = feastCard(WEEK_BEFORE_CHRISTMAS, [ICON], [], true);
    expect(card?.pieces.map((p) => p.slug)).toEqual([ICON.slug]);
    expect(card?.gift).toBe(true);
  });

  it("carries the gift for the Nativity alone, in the gift's season", () => {
    const theotokos = piece("vladimir", "Virgin of Vladimir Icon");
    const beforeDormition = new Date("2027-08-05T12:00:00Z");
    const card = feastCard(beforeDormition, [theotokos], [], true);
    expect(card?.banner.feast.key).not.toBe("nativity-of-christ");
    expect(card?.gift).toBe(false);
  });
});

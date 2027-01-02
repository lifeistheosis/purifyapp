// The door to the gift of Plus (2.1, suggestions round 1, item 1; his yes of 2026-12-18: the door on the pricing page,
// "website only, till Jan 7", and the same in the website's bell). The gift page was selling, and the one way to it
// in the whole site was a line of the FAQ. These hold where the door stands, when, and that the apps never show it:
// the stores bill a digital good themselves, and a door from inside an app to a card payment for one breaks their rules.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { GiftDoor } from "@/components/billing/GiftDoor";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { GIFT_CARD as CHECKOUT_CARD } from "@/lib/gifts/card";
import { christmasSeason, GIFT_CARD, giftPrice, giftSeasonYear } from "@/lib/gifts/season";
import { getMessages } from "@/lib/i18n";
import { buildFeed } from "@/lib/notifications/feed";
import { giftItems } from "@/lib/notifications/sources";

const ROOT = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const day = (y: number, m: number, d: number, h = 12) => new Date(Date.UTC(y, m - 1, d, h));

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const render = (el: ReactElement) =>
  renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as ProviderProps, el));

describe("the gift's Christmas season", () => {
  it("runs from 1 November while Christmas or the Nativity on 7 January can still be chosen", () => {
    expect(christmasSeason(day(2026, 10, 31))).toBe(false);
    expect(christmasSeason(day(2026, 11, 1))).toBe(true);
    expect(christmasSeason(day(2026, 12, 18))).toBe(true);
    expect(christmasSeason(day(2026, 12, 25))).toBe(true);
    expect(christmasSeason(day(2027, 1, 6))).toBe(true);
    expect(christmasSeason(day(2027, 1, 7))).toBe(false);
    expect(christmasSeason(day(2027, 3, 1))).toBe(false);
  });

  it("names the season by its December, so January stands in the season before", () => {
    expect(giftSeasonYear(day(2026, 12, 18))).toBe(2026);
    expect(giftSeasonYear(day(2027, 1, 3))).toBe(2026);
    expect(giftSeasonYear(day(2027, 11, 2))).toBe(2027);
  });

  it("is the checkout's own gift and price, $59.99 for a year", () => {
    expect(CHECKOUT_CARD).toBe(GIFT_CARD);
    expect(GIFT_CARD).toEqual({ cents: 5999, currency: "usd", days: 365 });
    expect(giftPrice("en-US")).toBe("$59.99");
  });
});

describe("the gift in the bell", () => {
  const now = day(2026, 12, 18, 20);

  it("is one row on the website in its season, opening the gift page, once a season", () => {
    const rows = giftItems(now, false);
    expect(rows).toEqual([{ key: "gift:2026", kind: "gift", at: "2026-12-18T12:00:00.000Z", href: "/give", fresh: false }]);
    // The same row, by the same key, on 3 January: a reader who swiped it away does not meet it again.
    expect(giftItems(day(2027, 1, 3), false).map((r) => r.key)).toEqual(["gift:2026"]);
  });

  it("is never in the apps, and gone when the season ends", () => {
    expect(giftItems(now, true)).toEqual([]);
    expect(giftItems(day(2027, 1, 7), false)).toEqual([]);
    expect(giftItems(day(2027, 6, 1), false)).toEqual([]);
  });

  it("does not stand before its day, and the bell's list keeps it, or leaves it out once swiped", () => {
    expect(giftItems(day(2027, 11, 20), false)).toEqual([]);
    const kept = buildFeed({ pinned: [], items: giftItems(now, false), removed: new Set(), now });
    expect(kept.days.flatMap((d) => d.items.map((i) => i.key))).toEqual(["gift:2026"]);
    const swiped = buildFeed({ pinned: [], items: giftItems(now, false), removed: new Set(["gift:2026"]), now });
    expect(swiped.days).toEqual([]);
  });

  it("is said in the gift page's own words, with the house's gift box, and gathered on the website alone", () => {
    const rows = read("components/nav/bell/BellRows.tsx");
    expect(rows).toMatch(/item\.kind === "gift" \? \(\s*<Gift size=\{17\} \/>/);
    expect(rows).toContain('if (item.kind === "gift") return <>{t("giveGift.eyebrowChristmas")}</>;');
    expect(rows).toMatch(/item\.kind === "gift"\s*\?\s*t\("giveGift\.give", \{ price: giftPrice\(dateLocale\(locale\)\) \}\)/);
    const sheet = read("components/nav/NotificationsSheet.tsx");
    expect(sheet).toContain("...giftItems(now, native)");
    expect(sheet).toMatch(/const native = useIsNative\(\);/);
  });
});

describe("the door on the pricing page", () => {
  it("is one quiet row to the gift page with its price, in its season, under the house's gift box", () => {
    const html = render(createElement(GiftDoor, { now: day(2026, 12, 18) }));
    // The one gift box of the set, the inbox's mark for a gift of Plus (components/ui/icons/Gift).
    expect(html).toContain('<rect x="4" y="10" width="16" height="10" rx="1.5"></rect>');
    expect(html).toContain('href="/give"');
    expect(html).toContain("data-gift-door");
    expect(html).toContain("Give a year · $59.99");
    expect(html).toContain("A gift for Christmas");
  });

  it("is not drawn out of its season", () => {
    expect(render(createElement(GiftDoor, { now: day(2027, 1, 7) }))).toBe("");
    expect(render(createElement(GiftDoor, { now: day(2027, 6, 1) }))).toBe("");
  });

  it("stands under Plus's own title on the website alone, never in the apps' screen or on Pro", () => {
    const paywall = read("components/billing/PlusPaywall.tsx");
    const doors = paywall.match(/<GiftDoor\b/g) ?? [];
    expect(doors).toHaveLength(1);
    expect(paywall).toMatch(/\{place === "web" && tier === "plus" \? <GiftDoor\b/);
    expect(paywall.indexOf("<GiftDoor")).toBeGreaterThan(paywall.indexOf("<PlusHead\n"));
    expect(paywall.indexOf("<GiftDoor")).toBeLessThan(paywall.indexOf("<PlusParts onTry"));
    // Nowhere else in the app draws it.
    for (const f of ["components/billing/KeptPaywall.tsx", "components/billing/PlusParts.tsx"]) {
      expect(read(f)).not.toContain("GiftDoor");
    }
  });
});

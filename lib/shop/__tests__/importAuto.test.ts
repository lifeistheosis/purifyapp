import { describe, expect, it } from "vitest";

import { centsOf, cleanTitle, hidByTemu, hostOf, inferKind, priceTiers, SALE_PERCENT, shopDomain, suggestPrice, usualMargin, usualShipping } from "../importAuto";
import { unitEconomics } from "../pricing";

/**
 * The import fills a product in by itself (his word, 2026-12-12: "make it more minimalist and easier,
 * and more i say automatic"). His own Temu import is the first case: it came up named as Temu sells it,
 * filed under Saints as Printed & Mounted, and priced at half the margin his listings keep.
 */

const HIS = "vintage orthodox cross pendant necklace men women silvery - Temu";

describe("the name", () => {
  it("is the thing itself: no marketplace, no audience, no age it does not have, the finish as the variant", () => {
    expect(cleanTitle(HIS, "temu.com")).toEqual({ title: "Orthodox Cross Pendant Necklace, Silver-tone", dropped: ["Temu", "vintage", "men", "women"] });
  });

  it("leaves a name already clean as it is, and keeps the names of things", () => {
    expect(cleanTitle("St. Nicholas the Wonderworker Icon", "temu.com")).toEqual({ title: "St. Nicholas the Wonderworker Icon", dropped: [] });
    expect(cleanTitle("Icon of the Holy New Martyrs of Russia").title).toBe("Icon of the Holy New Martyrs of Russia");
  });

  it("drops a selling phrase whole, and the joiner it leaves", () => {
    expect(cleanTitle("Retro Style Wooden Cross for Men and Women | AliExpress", "aliexpress.com").title).toBe("Wooden Cross");
    expect(cleanTitle("925 sterling silver cross pendant 1pc").title).toBe("925 Sterling Silver Cross Pendant");
  });

  it("never comes back empty", () => {
    expect(cleanTitle("vintage - Temu", "temu.com").title).toBe("vintage - Temu");
  });
});

describe("the section, and what it is", () => {
  it("files his necklace with the crosses, as a cross on a chain", () => {
    expect(inferKind(HIS)).toEqual({ category: "crosses", classification: "cross" });
  });

  it("reads the common goods", () => {
    expect(inferKind("Komboskini 100 knots wool")).toEqual({ category: "prayer_ropes", classification: "prayer_rope" });
    expect(inferKind("Frankincense resin 200g")).toEqual({ category: "incense", classification: "incense" });
    expect(inferKind("Wooden icon of the Theotokos of Kazan")).toEqual({ category: "theotokos", classification: "wooden" });
    expect(inferKind("Christ Pantocrator icon, laminated")).toEqual({ category: "christ", classification: "laminated" });
    expect(inferKind("Orthodox beanie hat")).toEqual({ category: "apparel", classification: "apparel" });
    expect(inferKind("Resin statue of St. George")).toEqual({ category: "home_decor", classification: "home_decor" });
  });

  it("leaves what the words do not say for him to pick", () => {
    expect(inferKind("Brass item 12cm")).toEqual({ category: null, classification: null });
    expect(inferKind("Orthodox cross 3 bar")).toEqual({ category: "crosses", classification: null });
  });
});

describe("the price", () => {
  const at = (price: number, cost: number) => ({ priceCents: price, costCents: cost });

  it("keeps the margin his listings keep: the middle one, once there are three", () => {
    const listings = [at(2499, 450), at(2999, 480), at(2999, 300), at(2499, null as unknown as number)];
    const m = usualMargin(listings);
    expect(m).not.toBeNull();
    expect(m).toBeCloseTo(unitEconomics(2999, 480).marginPct as number, 5);
    expect(usualMargin(listings.slice(0, 2))).toBeNull();
  });

  it("ends in .99 and keeps at least that margin", () => {
    const p = suggestPrice(429, 0.8) as number;
    expect(p % 100).toBe(99);
    expect(unitEconomics(p, 429).marginPct as number).toBeGreaterThanOrEqual(0.8);
    expect(suggestPrice(429, 0.8)).toBe(2699);
  });
});

describe("the shipping time", () => {
  it("is the one he gives that seller most often, and none for a new seller", () => {
    const rows = [
      { host: "temu.com", min: 10, max: 20 },
      { host: "temu.com", min: 10, max: 20 },
      { host: "temu.com", min: 14, max: 28 },
      { host: "etsy.com", min: 5, max: 9 },
    ];
    expect(usualShipping(rows, "temu.com")).toEqual({ min: 10, max: 20 });
    expect(usualShipping(rows, "shein.com")).toBeNull();
    expect(hostOf("https://www.temu.com/goods.html?x=1")).toBe("temu.com");
    expect(hostOf("not a link")).toBeNull();
  });
});

describe("three prices from his cost", () => {
  // His second import (2026-12-12): Temu hid its price, so he typed his cost with shipping, $3.31.
  it("gives a moderate, a standard and a premium price, each ending in .99 and keeping at least its margin", () => {
    const tiers = priceTiers(331, 0.8);
    expect(tiers.map((t) => [t.id, t.priceCents])).toEqual([
      ["moderate", 1399],
      ["standard", 2199],
      ["premium", 2999],
    ]);
    for (const t of tiers) {
      expect(t.priceCents % 100).toBe(99);
      expect(t.keeps).toBeGreaterThanOrEqual(Math.round(t.margin * 100));
    }
  });

  it("shows each at the sale it would face, and what it still keeps there", () => {
    const standard = priceTiers(331, 0.8).find((t) => t.id === "standard")!;
    expect(SALE_PERCENT).toBe(20);
    expect(standard.sale.priceCents).toBe(1759);
    expect(standard.sale.keeps).toBe(Math.round((unitEconomics(1759, 331).marginPct as number) * 100));
    expect(standard.sale.keeps).toBeGreaterThan(70);
  });

  it("follows his usual margin, and has nothing to say without a cost", () => {
    expect(priceTiers(331, 0.83).find((t) => t.id === "standard")!.margin).toBeCloseTo(0.83, 5);
    expect(priceTiers(0, 0.8)).toEqual([]);
    expect(centsOf("$3.31")).toBe(331);
    expect(centsOf("abc")).toBeNull();
  });
});

// His Temu share link (2026-12-12): the card read the seller as "Share", missed his Temu shipping times, and took
// Temu's sign-in page (a title and its cover) for the whole listing, so it offered nothing to bring the rest.
describe("a Temu share link", () => {
  it("is Temu, under any subdomain", () => {
    expect(shopDomain("share.temu.com")).toBe("temu.com");
    expect(shopDomain("www.temu.com")).toBe("temu.com");
    expect(shopDomain("temu.com")).toBe("temu.com");
    expect(shopDomain("www.amazon.co.uk")).toBe("amazon.co.uk");
    expect(shopDomain("m.aliexpress.us")).toBe("aliexpress.us");
    expect(hostOf("https://share.temu.com/abc123")).toBe("temu.com");
  });

  it("matches his Temu shipping times", () => {
    const rows = [
      { host: hostOf("https://www.temu.com/a-g-1.html"), min: 14, max: 28 },
      { host: hostOf("https://www.temu.com/b-g-2.html"), min: 14, max: 28 },
    ];
    expect(usualShipping(rows, shopDomain("share.temu.com"))).toEqual({ min: 14, max: 28 });
  });

  it("reads Temu's sign-in page as hidden even when its cover came through", () => {
    expect(hidByTemu("share.temu.com", null, 1)).toBe(true);
    expect(hidByTemu("temu.com", null, 0)).toBe(true);
    expect(hidByTemu("temu.com", 341, 6)).toBe(false);
    expect(hidByTemu("temu.com", null, 6)).toBe(false);
    expect(hidByTemu("aliexpress.us", null, 1)).toBe(false);
  });
});

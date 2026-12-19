import { describe, expect, it } from "vitest";

import { christmasDelivery, deliveryLine, spokenName, type DeliveryPiece } from "../christmasDelivery";
import en from "@/lib/i18n/messages/en.json";

// The shop's Christmas delivery note (his word, 2026-12-19): nothing before December 25, and which pieces may come by
// January 7, worked out from each piece's own window. The live pieces' windows on 2026-12-19.
const p = (slug: string, min: number, max: number, status: DeliveryPiece["inventory_status"] = "special_order"): DeliveryPiece => ({
  slug,
  title: slug,
  inventory_status: status,
  dispatch_min_days: min,
  dispatch_max_days: max,
});
const LIVE = [p("Greek flag", 7, 14), p("Beanie", 7, 14), p("Wall cross", 10, 21), p("Russian flag", 14, 28), p("Ring", 10, 21, "out_of_stock")];
const DEC19 = new Date(Date.UTC(2026, 11, 19, 15));

describe("the Christmas delivery note", () => {
  it("says nothing ordered on December 19 arrives by December 25", () => {
    const [dec25] = christmasDelivery(DEC19, LIVE) ?? [];
    expect(dec25.which).toBe("dec25");
    expect(deliveryLine(dec25)).toEqual({ key: "shop.deliveryNone", names: null, count: 0 });
  });

  it("names the pieces that may come by January 7, and claims none whose window only grazes it", () => {
    const [, jan7] = christmasDelivery(DEC19, LIVE) ?? [];
    expect(jan7.which).toBe("jan7");
    // Dec 30 to Jan 11: most of it before the day. Dec 31 to Jan 18 and Jan 6 to Jan 25: not.
    expect(deliveryLine(jan7)).toEqual({ key: "shop.deliveryMayTwo", names: ["Greek flag", "Beanie"], count: 2 });
    // Out of stock is never counted.
    expect([...jan7.sure, ...jan7.may].some((x) => x.slug === "Ring")).toBe(false);
  });

  it("says in time when a whole window ends before the day, and counts more than two", () => {
    const quick = [p("a", 1, 2, "ready_to_ship"), p("b", 1, 2, "ready_to_ship"), p("c", 1, 2, "ready_to_ship")];
    const [dec25] = christmasDelivery(new Date(Date.UTC(2026, 11, 10, 12)), quick) ?? [];
    expect(deliveryLine(dec25)).toEqual({ key: "shop.deliverySureCount", names: null, count: 3 });
  });

  it("says not likely, rather than nothing, when a window grazes the day", () => {
    const [, jan7] = christmasDelivery(DEC19, [p("Russian flag", 14, 28)]) ?? [];
    expect(deliveryLine(jan7).key).toBe("shop.deliveryUnlikely");
  });

  it("says two pieces as two, the shop's \"Christ Flag, Greek\" as the Greek Christ Flag (the overseer's wording fix, at his yes)", () => {
    expect(spokenName("Christ Flag, Greek")).toBe("Greek Christ Flag");
    expect(spokenName("Christ Flag, Russian")).toBe("Russian Christ Flag");
    // Any other title is said as it stands.
    expect(spokenName("Orthodox Cross Beanie")).toBe("Orthodox Cross Beanie");
    expect(spokenName("Prayer Rope with Cross & Tassel")).toBe("Prayer Rope with Cross & Tassel");
    expect(spokenName("Icon, Hand Painted, Framed")).toBe("Icon, Hand Painted, Framed");

    const live = [
      { ...p("christ-flag-greek", 7, 14), title: "Christ Flag, Greek" },
      { ...p("orthodox-cross-beanie", 7, 14), title: "Orthodox Cross Beanie" },
      { ...p("three-beam-cross", 10, 21), title: "Three-Beam Byzantine Wall Cross" },
    ];
    const [, jan7] = christmasDelivery(DEC19, live) ?? [];
    const line = deliveryLine(jan7);
    const words = (en as Record<string, string>)[line.key]
      .replace("{a}", line.names?.[0] ?? "")
      .replace("{b}", line.names?.[1] ?? "")
      .replace("{day}", "January 7");
    expect(words).toBe("The Greek Christ Flag and the Orthodox Cross Beanie may arrive by January 7; the rest most likely after");
    // No comma inside the names, so nothing reads as a list of three.
    expect(words.split(";")[0]).not.toContain(",");

    // One piece has a sentence of its own, and so does each kind's one and two.
    const [, one] = christmasDelivery(DEC19, live.slice(0, 1)) ?? [];
    expect(deliveryLine(one)).toEqual({ key: "shop.deliveryMayOne", names: ["Greek Christ Flag"], count: 1 });
    for (const key of ["shop.deliverySureOne", "shop.deliverySureTwo", "shop.deliveryMayOne", "shop.deliveryMayTwo"]) {
      expect((en as Record<string, string>)[key], key).toContain("{a}");
    }
  });

  it("keeps January 7 after December 25, and is gone after January 7", () => {
    const dec27 = christmasDelivery(new Date(Date.UTC(2026, 11, 27, 12)), LIVE) ?? [];
    expect(dec27.map((d) => d.which)).toEqual(["jan7"]);
    expect(christmasDelivery(new Date(Date.UTC(2027, 0, 8, 12)), LIVE)).toBeNull();
  });
});

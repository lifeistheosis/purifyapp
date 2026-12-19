import { describe, expect, it } from "vitest";

import { christmasDelivery, deliveryLine, type DeliveryPiece } from "../christmasDelivery";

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
    expect(deliveryLine(jan7)).toEqual({ key: "shop.deliveryMay", names: ["Greek flag", "Beanie"], count: 2 });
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

  it("keeps January 7 after December 25, and is gone after January 7", () => {
    const dec27 = christmasDelivery(new Date(Date.UTC(2026, 11, 27, 12)), LIVE) ?? [];
    expect(dec27.map((d) => d.which)).toEqual(["jan7"]);
    expect(christmasDelivery(new Date(Date.UTC(2027, 0, 8, 12)), LIVE)).toBeNull();
  });
});

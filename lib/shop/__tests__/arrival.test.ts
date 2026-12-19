import { describe, expect, it } from "vitest";

import { POST_BUSINESS_DAYS, addWorkdays, arrives, arrivalWindow, christmasNote, christmasNoteKey, nativityAhead } from "../arrival";

// Arrival dates, honest about Christmas (2.1, suggestions round 7, item 1; his yes of 2026-12-18).
const iso = (d: Date) => d.toISOString().slice(0, 10);
const DEC_18 = new Date("2026-12-18T19:00:00Z"); // a Friday

describe("arrival dates", () => {
  it("counts the post in working days, past weekends and Christmas Day", () => {
    expect(POST_BUSINESS_DAYS).toEqual({ min: 2, max: 5 });
    // Friday the 18th, two working days: Monday 21, Tuesday 22.
    expect(iso(addWorkdays(DEC_18, 2))).toBe("2026-12-22");
    // Thursday the 24th, one working day: not Friday the 25th, Monday the 28th.
    expect(iso(addWorkdays(new Date("2026-12-24T12:00:00Z"), 1))).toBe("2026-12-28");
  });

  it("reads a special order's weeks as calendar days, then the post: the flag ordered on December 18 comes in January", () => {
    const flag = arrivalWindow(DEC_18, 14, 28);
    // Fourteen days on is January 1, when the post does not move: it leaves Monday the 4th, then two working days.
    expect(iso(flag.from)).toBe("2027-01-06");
    expect(iso(flag.to)).toBe("2027-01-22");
  });

  it("reads a short window as working days, as the page does", () => {
    const ready = arrivalWindow(DEC_18, 1, 2);
    // Leaves Monday 21 to Tuesday 22, then 2 to 5 working days (Christmas Day skipped).
    expect(iso(ready.from)).toBe("2026-12-23");
    expect(iso(ready.to)).toBe("2026-12-30");
  });

  it("says plainly whether it comes before Christmas, may not, or comes after", () => {
    expect(christmasNote(DEC_18, arrivalWindow(DEC_18, 14, 28))).toEqual({ note: "after", which: "dec25" });
    expect(christmasNote(DEC_18, arrivalWindow(DEC_18, 1, 2))).toEqual({ note: "may-miss", which: "dec25" });
    const early = new Date("2026-12-01T12:00:00Z");
    expect(christmasNote(early, arrivalWindow(early, 1, 2))?.note).toBe("in-time");
  });

  it("after Christmas Day, until January 7, speaks of the Nativity on the old calendar, and nothing after it", () => {
    const dec28 = new Date("2026-12-28T12:00:00Z");
    expect(nativityAhead(dec28)?.which).toBe("jan7");
    // Leaving the same day, it is there by January 5; leaving in one or two days, it could land on the 7th itself.
    expect(christmasNote(dec28, arrivalWindow(dec28, 0, 0))).toEqual({ note: "in-time", which: "jan7" });
    expect(christmasNote(dec28, arrivalWindow(dec28, 1, 2))).toEqual({ note: "may-miss", which: "jan7" });
    expect(christmasNote(new Date("2027-01-08T12:00:00Z"), arrivalWindow(new Date("2027-01-08T12:00:00Z"), 1, 2))).toBeNull();
    expect(christmasNote(new Date("2027-06-01T12:00:00Z"), arrivalWindow(new Date("2027-06-01T12:00:00Z"), 1, 2))).toBeNull();
  });

  it("names each note's words", () => {
    expect(christmasNoteKey({ note: "after", which: "dec25" })).toBe("shop.christmasAfterDec25");
    expect(christmasNoteKey({ note: "may-miss", which: "jan7" })).toBe("shop.christmasMayMissJan7");
    expect(christmasNoteKey({ note: "in-time", which: "dec25" })).toBe("shop.christmasInTimeDec25");
  });

  it("says an arrival only for a piece that can be ordered now", () => {
    expect(arrives("ready_to_ship")).toBe(true);
    expect(arrives("special_order")).toBe(true);
    expect(arrives("coming_soon")).toBe(false);
    expect(arrives("out_of_stock")).toBe(false);
  });
});

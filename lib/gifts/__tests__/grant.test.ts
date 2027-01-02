// Gift grant math. This is money-adjacent: a wrong answer here either steals
// paid time from a subscriber or hands out a longer subscription than gifted.

import { describe, it, expect } from "vitest";
import { computeGiftGrant, giftColumns, mayBeThere } from "@/lib/gifts/grant";

const NOW = new Date("2026-07-18T00:00:00.000Z");
const iso = (s: string) => new Date(s).toISOString();

describe("computeGiftGrant — a gift extends, never truncates", () => {
  it("grants from now when the reader has nothing", () => {
    const g = computeGiftGrant(null, "plus", 30, NOW);
    expect(g.plusUntil).toBe(iso("2026-08-17T00:00:00Z"));
    expect(g.proUntil).toBeNull();
  });

  it("stacks on top of remaining Plus time instead of overwriting it", () => {
    const g = computeGiftGrant(
      { plus_until: "2027-01-01T00:00:00Z" },
      "plus",
      30,
      NOW,
    );
    expect(g.plusUntil).toBe(iso("2027-01-31T00:00:00Z"));
  });

  it("ignores expired time and grants from now", () => {
    const g = computeGiftGrant(
      { plus_until: "2020-01-01T00:00:00Z" },
      "plus",
      7,
      NOW,
    );
    expect(g.plusUntil).toBe(iso("2026-07-25T00:00:00Z"));
  });

  it("a Plus gift says nothing of Pro (no silent demotion)", () => {
    const row = { plus_until: null, pro_until: "2027-06-01T00:00:00Z" };
    const g = computeGiftGrant(row, "plus", 30, NOW);
    expect(g.proUntil).toBeNull();
    expect(giftColumns(g, row)).toEqual({ plus_until: g.plusUntil, plus_source: "gift" });
  });

  it("a Plus gift begins after a Pro that runs, and after a Plus that runs longer (audit F-53)", () => {
    const day = (n: number) => new Date(NOW.getTime() + n * 86_400_000).toISOString();
    const given = (row: { plus_until: string | null; pro_until: string | null }) => computeGiftGrant(row, "plus", 30, NOW).plusUntil;
    // They turned their Pro off, 52 days of it are left, and the Plus they had before it is over.
    expect(given({ plus_until: day(-9), pro_until: day(52) })).toBe(day(82));
    expect(given({ plus_until: null, pro_until: day(52) })).toBe(day(82));
    expect(given({ plus_until: day(52), pro_until: day(52) })).toBe(day(82));
    expect(given({ plus_until: day(80), pro_until: day(52) })).toBe(day(110));
    expect(given({ plus_until: day(-9), pro_until: day(-1) })).toBe(day(30));
  });

  it("a Pro gift stacks on remaining Pro time and carries Plus with it", () => {
    const g = computeGiftGrant(
      { plus_until: "2026-08-01T00:00:00Z", pro_until: "2026-09-01T00:00:00Z" },
      "pro",
      30,
      NOW,
    );
    expect(g.proUntil).toBe(iso("2026-10-01T00:00:00Z"));
    // Plus was shorter than the new Pro window, so it follows Pro up.
    expect(g.plusUntil).toBe(iso("2026-10-01T00:00:00Z"));
  });

  it("a Pro gift never pulls an already-longer Plus window backwards, and does not take it for its own", () => {
    const row = { plus_until: "2030-01-01T00:00:00Z", pro_until: null };
    const g = computeGiftGrant(row, "pro", 30, NOW);
    expect(g).toEqual({ proUntil: iso("2026-08-17T00:00:00Z"), plusUntil: iso("2026-08-17T00:00:00Z") });
    expect(giftColumns(g, row)).toEqual({ pro_until: g.proUntil, plus_source: "gift" });
  });

  it("writes a day only where it is later than the one that stands, and its name only with a day (audit F-66)", () => {
    const [soon, late] = ["2026-08-17T00:00:00.000Z", "2027-08-17T00:00:00.000Z"];
    const plus = { plusUntil: soon, proUntil: null };
    expect(giftColumns(plus, { plus_until: null, pro_until: null })).toEqual({ plus_until: soon, plus_source: "gift" });
    expect(giftColumns(plus, { plus_until: late, pro_until: null })).toEqual({});
    // The same day in the database's own spelling: it is there already.
    expect(giftColumns(plus, { plus_until: "2026-08-17T00:00:00+00:00", pro_until: null })).toEqual({});
    const pro = { plusUntil: soon, proUntil: soon };
    expect(giftColumns(pro, { plus_until: null, pro_until: null })).toEqual({ plus_until: soon, pro_until: soon, plus_source: "gift" });
    expect(giftColumns(pro, { plus_until: late, pro_until: null })).toEqual({ pro_until: soon, plus_source: "gift" });
    expect(giftColumns(pro, { plus_until: late, pro_until: late })).toEqual({});
  });

  it("may be on the row already when its day there is not an earlier one, and no store is named over a gift of Plus", () => {
    const day = "2026-10-01T00:00:00.000Z";
    const [plus, pro] = [{ plusUntil: day, proUntil: null }, { plusUntil: day, proUntil: day }];
    const row = (plus_until: string | null, plus_source: string | null, pro_until: string | null) => ({ plus_until, plus_source, pro_until, updated_at: null });
    // The same day in the database's own spelling, and a later one: another gift may have gone on top.
    for (const there of [day, "2026-10-01T00:00:00+00:00", "2027-01-01T00:00:00+00:00"]) {
      expect(mayBeThere(plus, row(there, "gift", null))).toBe(true);
      expect(mayBeThere(plus, row(there, "google", null))).toBe(false);
      expect(mayBeThere(pro, row(null, "google", there))).toBe(true);
    }
    // Another gift of one length, opened a second before, is not this one.
    for (const not of [null, "2026-09-30T23:59:59+00:00", "2020-01-01T00:00:00+00:00"]) {
      expect(mayBeThere(plus, row(not, "gift", day))).toBe(false);
      expect(mayBeThere(pro, row(day, "gift", not))).toBe(false);
    }
    // Plus given for good: a word of Pro leaves it where it stands, and puts its own store's name beside it.
    const good = { plusUntil: "2100-03-31T00:00:00.000Z", proUntil: null };
    expect(mayBeThere(good, row("2100-03-31T00:00:00+00:00", "google", day))).toBe(true);
    expect(mayBeThere(good, row("2099-12-31T00:00:00+00:00", "google", day))).toBe(false);
  });

  it("treats an unparseable stored date as no time left", () => {
    const g = computeGiftGrant({ plus_until: "not-a-date" }, "plus", 10, NOW);
    expect(g.plusUntil).toBe(iso("2026-07-28T00:00:00Z"));
  });

  it("clamps a nonsense length rather than producing an invalid date", () => {
    const g = computeGiftGrant(null, "plus", -5, NOW);
    expect(g.plusUntil).toBe(iso("2026-07-18T00:00:00Z"));
  });
});

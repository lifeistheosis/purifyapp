import { describe, expect, it } from "vitest";

import { checkEmailCopy } from "@/lib/email/doctrine";

import { communityDay, feastHeadline, feastShownTo, feastThreadText } from "../feastText";

describe("communityDay", () => {
  it("turns at midnight in New York, not in London", () => {
    // 03:30 UTC on Oct 3 is still Oct 2 in New York (EDT, UTC-4).
    expect(communityDay(new Date("2026-10-03T03:30:00Z"))).toBe("2026-10-02");
    expect(communityDay(new Date("2026-10-03T04:30:00Z"))).toBe("2026-10-03");
    // And in winter (EST, UTC-5).
    expect(communityDay(new Date("2027-01-07T04:30:00Z"))).toBe("2027-01-06");
  });
});

describe("feastThreadText", () => {
  it("names a feast as itself and a saint as remembered", () => {
    expect(feastThreadText({ name: "The Elevation of the Cross", kind: "feast" }).title).toBe("The Elevation of the Cross");
    const saint = feastThreadText({ name: "St. Dionysius", kind: "saint", saint: { name: "St. Dionysius the Areopagite", slug: "dionysius" } as never });
    expect(saint.title).toBe("Today we remember St. Dionysius the Areopagite");
    expect(saint.slug).toBe("dionysius");
  });

  it("asks for the readers' words and says nothing a moderator or the editors would need to check", () => {
    for (const kind of ["feast", "saint"] as const) {
      const t = feastThreadText({ name: "X", kind });
      expect(checkEmailCopy({ subject: t.title, body: t.body })).toEqual([]);
      expect(t.body).not.toMatch(/—/);
    }
  });
});

describe("feastHeadline: what the feed's card names (2.0)", () => {
  it("names the saint after the thread's opening words, and a feast by its own name", () => {
    expect(feastHeadline("Today we remember St. Sabbas the Sanctified")).toEqual({ name: "St. Sabbas the Sanctified", saint: true });
    expect(feastHeadline("The Entry of the Theotokos into the Temple")).toEqual({ name: "The Entry of the Theotokos into the Temple", saint: false });
    expect(feastHeadline(null)).toEqual({ name: "", saint: false });
  });

  it("reads back exactly what feastThreadText writes", () => {
    const t = feastThreadText({ name: "St. X", kind: "saint", saint: { name: "St. Sabbas", slug: "sabbas" } as never });
    expect(feastHeadline(t.title)).toEqual({ name: "St. Sabbas", saint: true });
  });
});

describe("feastShownTo: each reader the saint of their own calendar, staff both (2.0)", () => {
  const newOne = { category: "feast", feast_calendar: "new" as const };
  const oldOne = { category: "feast", feast_calendar: "old" as const };
  const before = { category: "feast" };
  const ordinary = { category: null };

  it("shows a reader only their calendar's thread", () => {
    expect(feastShownTo(newOne, "new", false)).toBe(true);
    expect(feastShownTo(oldOne, "new", false)).toBe(false);
    expect(feastShownTo(oldOne, "old", false)).toBe(true);
    expect(feastShownTo(newOne, "old", false)).toBe(false);
  });

  it("shows Purify's staff both", () => {
    expect(feastShownTo(newOne, "old", true)).toBe(true);
    expect(feastShownTo(oldOne, "new", true)).toBe(true);
  });

  it("counts a thread from before there were two as the New Calendar's, and every other post as everyone's", () => {
    expect(feastShownTo(before, "new", false)).toBe(true);
    expect(feastShownTo(before, "old", false)).toBe(false);
    expect(feastShownTo(ordinary, "old", false)).toBe(true);
  });
});

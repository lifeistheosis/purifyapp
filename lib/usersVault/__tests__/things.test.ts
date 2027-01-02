// What stands in the users' Vault, and in which order (N86).
//
// What a reader would notice if this broke: something they earned or read that is not there, a thing shown as still to come
// that they have, or a count of what is missing.

import { describe, expect, it } from "vitest";

import type { EarnedPalettes } from "@/lib/reader/earned";
import { BOOK_CHAPTERS, WALKTHROUGHS } from "@/lib/walkthroughs";

import { bookKeys } from "../books";
import { AHEAD_HAS_ALL, heldOn, newest, things, type Found } from "../things";
import { WALKS } from "../walks";

const earned = (councils: boolean, cappadocian: boolean) => ({ councils: { earned: councils }, cappadocian: { earned: cappadocian } }) as unknown as EarnedPalettes;
const NOTHING: Found = { badges: [], best: 0, books: [], plans: [], walks: [], kept: [], earned: earned(false, false) };
const found = (over: Partial<Found>): Found => ({ ...NOTHING, ...over });
const keys = (f: Found, pick: (t: ReturnType<typeof things>[number]) => boolean = () => true) => things(f).filter(pick).map((t) => t.key);

describe("the things of the users' Vault", () => {
  it("are the newest first, and what can still come after all of them, faint", () => {
    const all = things(found({ badges: [{ id: "gospels", since: "2026-11-01T00:00:00Z" }, { id: "early_reader", since: null }, { id: "psalter", since: "2026-12-24T00:00:00Z" }] }));
    expect(all.filter((t) => t.shelf === "badges").map((t) => t.key)).toEqual(["badge:psalter", "badge:gospels", "badge:early_reader", "badge:streak_7", "badge:first_share", "badge:streak_40", "badge:lent", "badge:streak_100"]);
    expect(all.filter((t) => t.shelf === "badges").map((t) => !!t.ahead)).toEqual([false, false, false, true, true, true, true, true]);
    // What is theirs is counted, and never what is missing.
    expect(heldOn(all, "badges")).toBe(3);
  });

  it("show who has the higher run of days the lower one as well, and never ask for it again", () => {
    // A profile shows the highest alone (lib/profile/badges.ts), so that is all the account says.
    const forty = found({ badges: [{ id: "streak_40", since: "2026-10-01T00:00:00Z" }], best: 57 });
    expect(keys(forty, (t) => t.kind === "badge" && !t.ahead)).toEqual(["badge:streak_40", "badge:streak_7"]);
    expect(keys(forty, (t) => t.kind === "badge" && !!t.ahead)).not.toContain("badge:streak_7");
    // Signed out, the run itself says it.
    expect(keys(found({ best: 12 }), (t) => t.kind === "badge" && !t.ahead)).toEqual(["badge:streak_7"]);
  });

  it("put books, plans and walks on one shelf, by the day they were read to their end", () => {
    const f = found({
      books: [{ book: "a/one", day: "2026-12-30" }, { book: "b/two", day: null }],
      plans: [{ plan: "psalter", day: "2026-12-31" }],
      walks: [{ walk: "job", day: "2026-11-02" }],
    });
    expect(keys(f, (t) => t.shelf === "read")).toEqual(["plan:psalter", "book:a/one", "walk:job", "book:b/two"]);
  });

  it("show a look kept for good, one earned by reading, and one that reading can still bring", () => {
    const all = things(found({ kept: [{ look: "christmas2026", day: "2026-12-25" }], earned: earned(true, false) })).filter((t) => t.shelf === "looks");
    expect(all.map((t) => [t.key, !!t.ahead])).toEqual([["look:christmas2026", false], ["look:councils", false], ["look:cappadocian", true]]);
  });

  it("stand the newest thing they have in the arch, never what they pay for", () => {
    const all = things(found({ badges: [{ id: "plus", since: "2027-01-01T00:00:00Z" }, { id: "gospels", since: "2026-11-01T00:00:00Z" }], books: [{ book: "a/one", day: "2026-12-30" }] }));
    expect(newest(all)?.key).toBe("book:a/one");
    // With no day known, the first they have; with nothing yet, the nearest to come, which is faint and says how.
    expect(newest(things(found({ badges: [{ id: "early_reader", since: null }] })))?.key).toBe("badge:early_reader");
    const first = newest(things(NOTHING));
    expect(first?.key).toBe("badge:streak_7");
    expect(first?.ahead).toBe(true);
    expect(newest([])).toBeNull();
  });

  it("leave out no badge that practice brings", () => {
    expect(AHEAD_HAS_ALL).toBe(true);
  });

  it("hold what is written of each walk to the walk itself", () => {
    expect(WALKS.map((w) => w.walk).sort()).toEqual(Object.keys(WALKTHROUGHS).sort());
    for (const w of WALKS) expect({ title: w.title, chapters: w.chapters, cover: w.cover }).toEqual({ title: WALKTHROUGHS[w.walk].title, chapters: BOOK_CHAPTERS[w.walk], cover: WALKTHROUGHS[w.walk].cover });
  });
});

describe("the books of the users' Vault", () => {
  const at = (n: number) => ({ n: 9, i: 2, of: 9, f: 0.3, at: n }) as never;
  it("are those read to their end, the last first, and those begun, each once", () => {
    const { finished, begun } = bookKeys({
      history: [{ kind: "work", href: "/saints/basil-the-great/hexaemeron/", at: 50 }, { kind: "saint", href: "/saints/basil-the-great/", at: 60 }, { kind: "work", href: "/saints/a/one/", at: 70 }] as never,
      progress: { "a/one": at(40), "basil-the-great/hexaemeron": at(45), "c/three": at(10) } as never,
      ended: ["c/three", "a/one"],
      finished: (key) => key === "a/one" || key === "c/three",
    });
    expect(finished).toEqual([{ book: "a/one", at: 40 }, { book: "c/three", at: 10 }]);
    // A book that is read to its end is no longer one begun, though it was opened again since.
    expect(begun).toEqual([{ book: "basil-the-great/hexaemeron", at: 50 }]);
  });
});

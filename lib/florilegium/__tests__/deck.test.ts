// The lines the Florilegium opens on (lib/florilegium/deck.ts). What a reader would notice if this broke: another line here
// than the one Today shows; one Father eight times over; a kept psalm taking every card.

import { describe, expect, it } from "vitest";

import { DECK_MOST, deckLines } from "@/lib/florilegium/deck";
import { lineForDay } from "@/lib/florilegium/todayLine";

import { father, gathering, keptPassage, verse } from "./made-up";

const DAYS = Array.from({ length: 12 }, (_, i) => `2027-01-${String(i + 1).padStart(2, "0")}`);
const a = (days: number) => father("john-chrysostom", "St John Chrysostom", `words ${days}`, days);
const b = (days: number) => father("basil-the-great", "St Basil the Great", `words ${days}`, days);

describe("the lines the page opens on", () => {
  it("begin with the line Today shows that day", () => {
    const all = [gathering("one", "One", [a(1), b(2), verse(3)]), gathering("two", "Two", [a(4), b(5)])];
    for (const day of DAYS) {
      const [first, ...rest] = deckLines(all, day);
      expect(first.item.id, day).toBe(lineForDay(all, day)?.item.id);
      expect(first.today, day).toBe(true);
      expect(rest.every((l) => !l.today), day).toBe(true);
    }
  });

  it("let every voice speak before one speaks twice, the newest first", () => {
    const all = [gathering("one", "One", [a(1), a(2), a(3), b(4), verse(5)])];
    for (const day of DAYS) {
      const ids = deckLines(all, day).map((l) => (l.item.kind === "father" ? l.item.saintSlug : l.item.book));
      expect(new Set(ids.slice(0, 3)).size, day).toBe(3);
      expect(ids, day).toHaveLength(5);
    }
  });

  it("show each line once, in the gathering it is from, and never more than a hand can go through", () => {
    const all = [gathering("one", "One", Array.from({ length: 30 }, (_, i) => a(i + 1))), gathering("two", "Two", [b(2)])];
    for (const day of DAYS) {
      const lines = deckLines(all, day);
      expect(lines).toHaveLength(DECK_MOST);
      expect(new Set(lines.map((l) => l.item.id)).size).toBe(DECK_MOST);
      for (const l of lines) expect(l.florilegium.items).toContain(l.item);
    }
  });

  it("leave a passage kept whole in its own gathering, and its line of the day to Today's choice", () => {
    for (const day of DAYS) {
      const lines = deckLines([keptPassage(), gathering("one", "One", [a(1), b(2)])], day);
      expect(lines.map((l) => l.florilegium.id)).toEqual(["one", "one"]);
      // Nothing of the reader's own yet: the one line Today shows, and not the other nine.
      expect(deckLines([keptPassage()], day)).toHaveLength(1);
    }
  });

  it("are none for a reader who has gathered none", () => {
    expect(deckLines([], DAYS[0])).toEqual([]);
    expect(deckLines([gathering("new", "New", [])], DAYS[0])).toEqual([]);
  });
});

// Nothing moves under a reader who comes back to the Library (January 2, 2027; seen in Android 130): back from a book of the
// card "The Nativity", that book had gone from the first row to the third, since the card puts last what lies on the table
// above, and an opened book is on it at once.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildRoom } from "../cards";
import { besideTheTable, onTheTable } from "../deck";
import { seasonRow, type Card, type ThemePick } from "../select";
import { asItStood, closeForTests } from "../visit";

const room = buildRoom(true);
const TODAY = new Date(2026, 11, 30, 9);
const TOMORROW = new Date(2026, 11, 31, 9);
const nothing = () => false;
const read = (f: string) => readFileSync(join(__dirname, "..", "..", "..", f), "utf8");

beforeEach(closeForTests);

describe("a list keeps its order for the visit", () => {
  const keyOf = (x: string) => x;

  it("whatever its order would be now", () => {
    expect(asItStood("a", TODAY, ["1", "2", "3"], keyOf)).toEqual(["1", "2", "3"]);
    expect(asItStood("a", TODAY, ["2", "3", "1"], keyOf)).toEqual(["1", "2", "3"]);
    // Another list is its own.
    expect(asItStood("b", TODAY, ["3", "1"], keyOf)).toEqual(["3", "1"]);
  });

  it("and what is new to it stands where it comes", () => {
    asItStood("a", TODAY, ["1", "2", "3"], keyOf);
    expect(asItStood("a", TODAY, ["new", "3", "1", "2"], keyOf)).toEqual(["new", "1", "2", "3"]);
    expect(asItStood("a", TODAY, ["3", "new", "1", "late"], keyOf)).toEqual(["new", "1", "3", "late"]);
  });

  it("until another day, or the next opening of the app", () => {
    asItStood("a", TODAY, ["1", "2", "3"], keyOf);
    expect(asItStood("a", TOMORROW, ["2", "3", "1"], keyOf)).toEqual(["2", "3", "1"]);
    closeForTests();
    expect(asItStood("a", TOMORROW, ["3", "2", "1"], keyOf)).toEqual(["3", "2", "1"]);
  });
});

describe("back in the Library from a book", () => {
  /** The front page's two lists that follow what has been read, as ReadingRoom and useDesk make them. */
  const open = (inHand: readonly Card[], today = TODAY) => {
    const table = onTheTable(room, { inHand, day: null, season: "nativity", finished: nothing, today });
    const lying = asItStood("table", today, table, (l) => l.card.key).map((l) => l.card.key);
    const season = asItStood("season nativity", today, besideTheTable(seasonRow(room, "nativity"), new Set(lying)), (p: ThemePick) => `${p.key} ${p.href}`).map((p) => p.key);
    return { lying, first: table[0].card.key, season };
  };
  const cardOf = (key: string) => room.cards.find((c) => c.key === key)!;

  it("the season's card has its readings where they were, the one that was read among them", () => {
    const before = open([]);
    expect(before.season.length).toBeGreaterThanOrEqual(3);
    const back = open([cardOf(before.season[0])]);
    expect(back.season).toEqual(before.season);
    // On another day what was read has moved down.
    const later = open([cardOf(before.season[0])], TOMORROW);
    expect(later.season.indexOf(before.season[0])).toBeGreaterThan(0);
  });

  it("the row under the open book is as it was, and the book that was read lies open in its own place", () => {
    const before = open([]);
    const third = before.lying[2];
    const back = open([cardOf(third)]);
    expect(back.lying).toEqual(before.lying);
    expect(back.first).toBe(third);
    // A book from elsewhere comes to the front of it, and the others follow as they stood.
    const other = room.cards.find((c) => c.cover && !before.lying.includes(c.key))!;
    const again = open([other, cardOf(third)]);
    expect(again.lying[0]).toBe(other.key);
    expect(again.lying.slice(1)).toEqual(before.lying.filter((key) => again.lying.includes(key)));
  });

  it("is what the page draws", () => {
    const page = read("components/reading/ReadingRoom.tsx");
    expect(page).toContain("return asItStood(`season ${seasonId}`, today, besideTheTable(seasonRow(room, seasonId), onTable), (p) => `${p.key} ${p.href}`);");
    expect(page).toContain("<OpenBook books={leaves} first={first} onTouch={touch} />");
    const desk = read("components/reading/useDesk.ts");
    expect(desk).toContain('const lying = asItStood("table", today, table, (l) => l.card.key);');
    expect(desk).toContain("first: Math.max(0, lying.indexOf(table[0]))");
    expect(read("components/reading/OpenBook.tsx")).toContain("const open = Math.min(at ?? first, Math.max(0, leaves.length - 1));");
  });
});

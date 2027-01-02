// Verses kept one after another are one passage (lib/florilegium/groupLines.ts). What a reader would notice if this broke:
// nineteen cards for one psalm, a psalm read from its last verse up, or a card of two verses that do not follow each other.

import { describe, expect, it } from "vitest";

import { groupLines, passageReference, type VerseItem } from "@/lib/florilegium/groupLines";
import { starterItems, STARTERS } from "@/lib/florilegium/starters";

import { father, verse } from "./made-up";

const shape = (items: Parameters<typeof groupLines>[0]) => groupLines(items).map((g) => (g.kind === "line" ? g.item.id : g.verses.map((v) => v.verse)));
const his = father("john-chrysostom", "St John Chrysostom", "words", 1);

describe("the cards of a gathering", () => {
  it("are one for each line, and one for verses that follow each other", () => {
    expect(shape([])).toEqual([]);
    expect(shape([his])).toEqual([his.id]);
    expect(shape([verse(3), verse(2), verse(1), his])).toEqual([[1, 2, 3], his.id]);
  });

  it("are read from the first verse down, whichever way they were gathered", () => {
    expect(shape([verse(3), verse(2), verse(1)])).toEqual([[1, 2, 3]]);
    expect(shape([verse(1), verse(2), verse(3)])).toEqual([[1, 2, 3]]);
  });

  it("do not join what does not follow: a verse left out, another voice between, another chapter, another book", () => {
    expect(shape([verse(5), verse(3)])).toEqual(["john-5", "john-3"]);
    expect(shape([verse(2), his, verse(1)])).toEqual(["john-2", his.id, "john-1"]);
    expect(shape([verse(2), { ...verse(1), chapter: 2 }])).toHaveLength(2);
    expect(shape([verse(2), { ...verse(1), book: "luke" }])).toHaveLength(2);
    // The same verse gathered twice is two lines of the reader's, and both are kept.
    expect(shape([verse(2), { ...verse(2), id: "again" }])).toHaveLength(2);
  });

  it("turn once: up and then down again is two passages, and no verse is lost or told twice", () => {
    const items = [verse(1), verse(2), verse(3), { ...verse(2), id: "two-again" }, { ...verse(1), id: "one-again" }];
    expect(shape(items)).toEqual([[1, 2, 3], [1, 2]]);
  });

  it("keep a whole passage whole, under the name the Bible gives it", () => {
    for (const s of STARTERS) {
      const items = starterItems(s, "John").map((item, i) => ({ ...item, id: `${s.id}-${i}`, addedAt: i }) as VerseItem);
      const [only, ...rest] = groupLines(items);
      expect(rest, s.id).toEqual([]);
      if (only.kind !== "passage") throw new Error(s.id);
      expect(only.verses.map((v) => v.verse), s.id).toEqual(s.lines.map((l) => l.verse));
      expect(passageReference(only.verses), s.id).toBe(`John ${s.chapter}:${s.lines[0].verse}-${s.lines.at(-1)?.verse}`);
    }
  });

  it("name a passage in the words its verses were kept in", () => {
    const kata = (n: number): VerseItem => ({ ...verse(n), reference: `Κατὰ Ἰωάννην 1:${n}` });
    expect(passageReference([kata(1), kata(2)])).toBe("Κατὰ Ἰωάννην 1:1-2");
  });
});

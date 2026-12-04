// Build 102 note 4, the owner, 2026-12-04: "the patristic commentary, when it
// does come up, it's also buggy and not smooth." John 1:1's 27 cards were all
// drawn inside the tap, and the sheet stood still for 0.4s at a phone's speed
// before it rose. It now rises with the cards a screen can show, and the rest
// are drawn once it has risen (lib/bible/sheetCards.ts). Each test here fails
// on the code of build 102.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { CARD_LEAST_PX, drawnCounts, firstCards } from "../sheetCards";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("the cards a sheet rises with", () => {
  it("fill the tallest the sheet can stand on the screen, never fewer than four", () => {
    // A phone of 844 points: the sheet is at most 92% of it, and a card is never under CARD_LEAST_PX.
    expect(firstCards(844) * CARD_LEAST_PX).toBeGreaterThanOrEqual(844);
    expect(firstCards(844)).toBe(8);
    // A tablet in the apps opens the Fathers in the same sheet, taller.
    expect(firstCards(1180)).toBe(11);
    expect(firstCards(0)).toBe(4);
  });

  it("are the verse's first in order, Father by Father, and then all of them", () => {
    // John 1:1: St Gregory 1, St John Chrysostom 3, St Augustine 7, St Cyril 16.
    const john = [1, 3, 7, 16].map((n) => ({ items: Array.from({ length: n }) }));
    expect(drawnCounts(john, 8)).toEqual([1, 3, 4, 0]);
    expect(drawnCounts(john, Infinity)).toEqual([1, 3, 7, 16]);
    expect(drawnCounts([], 8)).toEqual([]);
  });
});

describe("the phone's commentary sheet", () => {
  const sheet = read("components/bible/MobileCommentarySheet.tsx");

  it("draws its first cards in the tap and the rest once it has risen, as a transition", () => {
    expect(sheet).toMatch(/const risen = window\.setTimeout\(\(\) => startTransition\(\(\) => setWholeFor\(verse\)\), SHEET_RISE_MS\);/);
    expect(sheet).toContain("drawnCounts(fathers, wholeFor !== null && wholeFor === shownVerse ? Infinity : firstCards(window.innerHeight))");
    expect(sheet).toContain("items.slice(0, drawn).map(");
    // Each opening rises with its first cards again.
    expect(sheet).toContain("if (!mounted && wholeFor !== null) setWholeFor(null);");
  });

  it("counts every card in a Father's header, drawn or not yet", () => {
    expect(sheet).toContain('{shared ?? tn("bible.commentariesCount", items.length)}');
    expect(sheet).toMatch(/\{notes\.length\}/);
  });
});

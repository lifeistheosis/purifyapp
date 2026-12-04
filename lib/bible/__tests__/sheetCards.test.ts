// Build 102 note 4, the owner, 2026-12-04: "the patristic commentary, when it
// does come up, it's also buggy and not smooth." John 1:1's 27 cards were all
// drawn inside the tap, and the sheet stood still for 0.4s at a phone's speed
// before it rose. It now rises with the cards a screen can show, and the rest
// are drawn once it has risen, a screen's worth at a time, each once the last
// is drawn and the phone is free: all of them in one drawing held the risen
// sheet still for 0.39s at a phone's speed (lib/bible/sheetCards.ts). Each
// test here fails on the code of build 102.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { CARD_LEAST_PX, drawnCounts, firstCards, GROW_WITHIN_MS, whenFree } from "../sheetCards";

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

describe("the next screen's worth, when the phone is free", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("is asked of the browser's idle time, within GROW_WITHIN_MS, and can be called off", () => {
    const asked: { timeout?: number }[] = [];
    const cancelled: number[] = [];
    let run: (() => void) | null = null;
    vi.stubGlobal("window", {
      requestIdleCallback: (cb: () => void, opts: { timeout?: number }) => {
        asked.push(opts);
        run = cb;
        return 7;
      },
      cancelIdleCallback: (id: number) => cancelled.push(id),
    });
    const work = vi.fn();
    const off = whenFree(work);
    expect(asked).toEqual([{ timeout: GROW_WITHIN_MS }]);
    expect(work).not.toHaveBeenCalled();
    run!();
    expect(work).toHaveBeenCalledOnce();
    off();
    expect(cancelled).toEqual([7]);
  });

  it("where a browser cannot say (Safari), a frame from now", () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { setTimeout, clearTimeout });
    const work = vi.fn();
    whenFree(work);
    vi.advanceTimersByTime(15);
    expect(work).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(work).toHaveBeenCalledOnce();
    const never = vi.fn();
    whenFree(never)();
    vi.advanceTimersByTime(100);
    expect(never).not.toHaveBeenCalled();
  });
});

describe("the phone's commentary sheet", () => {
  const sheet = read("components/bible/MobileCommentarySheet.tsx");

  it("draws its first cards in the tap, then once risen the rest a screen's worth at a time, each a transition", () => {
    expect(sheet).toMatch(/const risen = window\.setTimeout\(\(\) => startTransition\(\(\) => setGrown\(\{ verse, limit: 2 \* firstCards\(window\.innerHeight\) \}\)\), SHEET_RISE_MS\);/);
    // The next only once the last is drawn (an effect on what was drawn) and the phone is free, until all are.
    expect(sheet).toMatch(/useEffect\(\(\) => \{\s*if \(!grown \|\| grown\.verse !== verse \|\| grown\.limit >= total\) return;\s*return whenFree\(\(\) => startTransition\(\(\) => setGrown\(\{ verse: grown\.verse, limit: grown\.limit \+ firstCards\(window\.innerHeight\) \}\)\)\);\s*\}, \[grown, verse, total\]\);/);
    expect(sheet).toContain("drawnCounts(fathers, grown !== null && grown.verse === shownVerse ? grown.limit : firstCards(window.innerHeight))");
    expect(sheet).toContain("items.slice(0, drawn).map(");
    // Each opening rises with its first cards again.
    expect(sheet).toContain("if (!mounted && grown !== null) setGrown(null);");
  });

  it("counts every card in a Father's header, drawn or not yet", () => {
    expect(sheet).toContain('{shared ?? tn("bible.commentariesCount", items.length)}');
    expect(sheet).toMatch(/\{notes\.length\}/);
  });
});

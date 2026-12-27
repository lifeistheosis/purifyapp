// The tour's bar at the phone's larger letters (lib/whatsNew/tourBarFit.ts): Skip, "2 of 3", Back and Next whole inside
// the screen, never smaller than at ordinary letters, and nothing touched at ordinary letters. Until 2.1's last build
// Next ran out past the edge: by 51px in German at half again and 360 wide.
//
// vitest runs with no page, so a bar is stood in here with the widths measured on the export in each language; the same
// bar is walked in a browser in all 21 languages, at 320, 360 and 390, by scripts/herald-walk.mjs, its fifth part.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { barSize, fitTourBar } from "@/lib/whatsNew/tourBarFit";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const CSS = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** What stays whatever the letters: the row's sides, the gaps between its parts, and the least its buttons keep at theirs. */
const REST = 71;
/** All four words together at ordinary letters, with "1 of 3" and with the widest count: measured in the browser, 2026-12-27. */
const WORDS: Record<string, [number, number]> = { de: [232.3, 235.8], el: [223.5, 227], ka: [224.1, 227.5], id: [221.7, 225.1], ar: [136, 139.5], en: [132.8, 136.3] };

/** A bar of these words on a phone `room` wide with letters `phone` times as large; `uneven` widens small letters, as Apple's own do. */
function bar({ words, room, phone, uneven = 0 }: { words: [number, number]; room: number; phone: number; uneven?: number }) {
  const count = { nodeValue: "1 of 3" };
  const next = {};
  let share = 1;
  const writes: number[] = [];
  const letters = () => {
    const wide = count.nodeValue === "1 of 3" ? words[0] : words[1];
    return wide * phone * share * (1 + uneven * (1 - share));
  };
  const style = {
    width: "",
    fontSize: "",
    setProperty: (_: string, v: string) => void writes.push((share = Number(v))),
    removeProperty: () => void (share = 1),
  };
  const row = {
    style,
    getBoundingClientRect: () => ({ width: style.width === "min-content" ? REST + letters() : room }),
    querySelector: (s: string) => (s === ".tour-next" ? next : s === ".tour-count" ? { firstChild: count } : null),
  };
  vi.stubGlobal("getComputedStyle", (el: unknown) => ({ fontSize: `${el === next ? 15 * phone * share : style.fontSize === "100px" ? 100 * phone : 16}px` }));
  return { row: row as unknown as HTMLElement, writes, count, needsAt: (said: string) => ((count.nodeValue = said), REST + letters()), size: () => 15 * phone * share };
}
const COUNTS = ["1 of 3", "2 of 3", "3 of 3"];

beforeEach(() => {
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("document", { fonts: new EventTarget() });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});
afterEach(() => {
  for (const stop of stops.splice(0)) stop();
  vi.unstubAllGlobals();
});
const stops: (() => void)[] = [];
const fit = (row: HTMLElement) => void stops.push(fitTourBar(row, COUNTS));

describe("the tour's bar at the phone's larger letters", () => {
  const all = Object.keys(WORDS).flatMap((lang) => [1.15, 1.3, 1.5].flatMap((phone) => [360, 390].map((room) => ({ lang, phone, room }))));

  it.each(all)("$lang, letters $phone, $room wide: every stop fits, and no word is smaller than at ordinary letters", ({ lang, phone, room }) => {
    const b = bar({ words: WORDS[lang], room, phone });
    fit(b.row);
    expect(b.count.nodeValue, "what the bar says is put back").toBe("1 of 3");
    const size = b.size();
    for (const said of COUNTS) expect(b.needsAt(said)).toBeLessThanOrEqual(room);
    expect(size).toBeGreaterThanOrEqual(15 - 1e-6);
    // And no smaller than it must be: half a step more would not fit, unless the letters are whole.
    if (size < 15 * phone - 1e-6) expect(REST + WORDS[lang][1] * ((size + 0.5) / 15)).toBeGreaterThan(room);
  });

  it("leaves the reader's letters whole where they fit, and writes nothing", () => {
    for (const lang of ["en", "ar"]) {
      const b = bar({ words: WORDS[lang], room: 360, phone: 1.5 });
      fit(b.row);
      expect(b.writes).toEqual([]);
    }
  });

  it("touches nothing at ordinary letters, however tight the bar is", () => {
    const b = bar({ words: WORDS.de, room: 290, phone: 1 });
    fit(b.row);
    expect(b.writes).toEqual([]);
  });

  it("steps on where letters do not narrow evenly with their size", () => {
    const b = bar({ words: WORDS.de, room: 360, phone: 1.5, uneven: 0.2 });
    fit(b.row);
    expect(b.needsAt("3 of 3")).toBeLessThanOrEqual(360);
    expect(b.size()).toBeGreaterThan(15);
  });

  it("stops at the size of ordinary letters, which is known to fit", () => {
    expect(barSize({ full: 22.5, least: 15, wide: 500, narrow: 360, room: 300 })).toBe(15);
    expect(barSize({ full: 22.5, least: 15, wide: 300, narrow: 220, room: 300 })).toBe(22.5);
  });

  it("is what the engine asks of the bar, and what the stylesheet draws", () => {
    expect(read("components/whats-new/tour/TourLayer.tsx")).toContain('return row ? fitTourBar(row, counts.split("\\n")) : undefined;');
    const sizes = [...CSS.matchAll(/\.tour-bar-card \.tour-quiet \{[^}]*?font-size: ([^;]+);/g)].map((m) => m[1]);
    expect(sizes).toEqual(["calc(15px * var(--tour-letters, 1))", "calc(14px * var(--tour-letters, 1))"]);
    expect(CSS).toMatch(/\.tour-count \{\s*font-size: calc\(13px \* var\(--tour-letters, 1\)\);/);
  });

  it("gives Skip and Back 44 to the finger where the word is short and the phone narrow, and moves nothing for it", () => {
    expect(read("components/whats-new/tour/TourLook.tsx").match(/className="tour-quiet hit-44/g)).toHaveLength(2);
  });
});

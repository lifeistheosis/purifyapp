// The 1453 journey's board on a computer (his word, 2026-12-07, with a picture
// of it about 1,680 px wide: "ensure this is placed in the middle and
// optimized for desktop"). It kept the account's left edge and ran to 3rem
// from the window's right, so at 1,680 it stood 186 px right of the window's
// middle with a wide empty band on its left, and its foot's right corner lay
// under the page's back-to-top button. It stands in the middle now, as wide as
// it was, and the button keeps to the room beside it.
//
// The sums below are the page's own: the account's column
// (app/(app)/history/[slug]/page.tsx, lib/ui/desktopReading.ts `wide`) in the
// middle of the window, the board's margins from its class, the button's box
// from its own (components/nav/ScrollToTop.tsx). A window with an overlay
// scrollbar, as a Mac's and a phone's: with a classic one the board's two
// margins move alike, so it stays in the middle of what is shown.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const code = (rel: string) =>
  fs
    .readFileSync(path.join(ROOT, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const STAGE = code("components/history/EventJourney.tsx");
const TOP = code("components/nav/ScrollToTop.tsx");
const PAGE = code("app/(app)/history/[slug]/page.tsx");
const READING = code("lib/ui/desktopReading.ts");

/** The computers' widths checked: the board's own from lg, the common ones, and a wide screen. */
const WIDTHS = [1024, 1280, 1366, 1440, 1536, 1680, 1920, 2560];
const REM = 16;

/** The account's column at a window's width: 760px in the section's padding (md:px-8), growing from xl by `wide`'s clamp. */
function column(vw: number): number {
  const wide = /wide: "xl:max-w-\[clamp\((\d+)px,calc\((\d+)px\+([\d.]+)vw\),(\d+)px\)\]"/.exec(READING);
  expect(wide, "lib/ui/desktopReading.ts keeps its `wide` clamp").not.toBeNull();
  const [least, base, per, most] = wide!.slice(1).map(Number);
  expect(PAGE).toContain("max-w-[760px] ${DESKTOP_READING.wide}");
  const max = vw >= 1280 ? Math.min(most, Math.max(least, base + (per / 100) * vw)) : 760;
  return Math.min(max, vw - 2 * 32);
}

/** A margin class's length for a window and its column: `calc(...)` with 100% the column, 100vw the window. */
function length(value: string, vw: number, col: number): number {
  const sum = value
    .replace(/^calc\(|\)$/g, "")
    .replace(/100%/g, String(col))
    .replace(/100vw/g, String(vw))
    .replace(/([\d.]+)rem/g, (_, n) => String(Number(n) * REM));
  expect(sum, `a plain sum: ${value}`).toMatch(/^[\d.+\-*/() ]+$/);
  return Function(`return (${sum});`)() as number;
}

/** The board's box at a window's width, from its own class on a computer (lg). */
function board(vw: number): { left: number; right: number } {
  const cls = /<div\s+data-journey=""\s+className="([^"]+)"/.exec(STAGE)?.[1];
  expect(cls, "the board's wrapper keeps its class").toBeTruthy();
  const lg = new Map<string, string>();
  for (const c of cls!.split(/\s+/)) {
    const m = /^lg:(-?)(mx|ms|me)-(?:\[(.+)\]|(\d+))$/.exec(c);
    if (!m) continue;
    const v = m[3] ?? `${Number(m[4]) / 4}rem`;
    lg.set(m[2], m[1] ? `-(${v})` : v);
  }
  const col = column(vw);
  const start = lg.get("ms") ?? lg.get("mx");
  const end = lg.get("me") ?? lg.get("mx");
  expect(start && end, "both of the board's sides are set on a computer").toBeTruthy();
  const colLeft = (vw - col) / 2;
  return { left: colLeft + length(start!, vw, col), right: colLeft + col - length(end!, vw, col) };
}

describe("the journey's board on a computer", () => {
  it.each(WIDTHS)("stands in the middle of a window %i px wide", (vw) => {
    const { left, right } = board(vw);
    expect(Math.abs((left + right) / 2 - vw / 2)).toBeLessThanOrEqual(0.5);
    expect(left).toBeGreaterThanOrEqual(3 * REM);
  });

  it.each(WIDTHS)("keeps the width it had, wider than the account's column, at %i px", (vw) => {
    const { left, right } = board(vw);
    const col = column(vw);
    // It kept the column's left edge and ran to 3rem from the window's right.
    expect(right - left).toBeCloseTo((vw + col) / 2 - 3 * REM, 5);
    expect(right - left).toBeGreaterThan(col);
  });

  it.each(WIDTHS)("leaves the back-to-top button in the room beside it at %i px", (vw) => {
    // The button: fixed, its end and foot 1.75rem from the window's, 2.75rem square.
    const m = /fixed end-(\d+) bottom-(\d+)[^"]*\bh-(\d+) w-(\d+)/.exec(TOP);
    expect(m, "the button keeps its place and size").not.toBeNull();
    const [end, , , w] = m!.slice(1).map((n) => (Number(n) / 4) * REM);
    const buttonLeft = vw - end - w;
    const { right } = board(vw);
    // Clear of it with room to spare, so nothing on the board's foot hides under it.
    expect(right).toBeLessThanOrEqual(buttonLeft - 8);
  });
});

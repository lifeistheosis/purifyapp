// The 1453 journey's board on a phone (his word, 2026-12-07: "mobile is also
// buggy and laggy"). Walked on the main web at 390 and 412 px with a finger's
// drag through every step, the phone's pace (the processor slowed 4x), free
// and Plus, the app's motion on and off: with the motion off the frames kept
// time (3 to 8% late while scrolling); with it on, 19 to 34% were late and up
// to 76 took over 50 ms, because each frame of the board's travel to a step
// set a name and then read the next one's size, so the browser laid the page
// out again once a name (283 to 875 ms of those layouts in a walk), and the
// air read the board's title the same way. The record:
// docs/plans/v2.0/history-journey.md, "The board on a computer and on a phone".
//
// So a frame of the board only writes: the words' sizes are read where the
// page is already laid out (the board's ResizeObserver, at the start and when
// one changes), and where the reader is, as the page scrolls.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const STAGE = fs
  .readFileSync(path.join(ROOT, "components/history/EventJourney.tsx"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*$/gm, "");

/** A read that makes the browser lay the page out when something was written before it. */
const LAYOUT_READ = /\.(offset(?:Width|Height|Left|Top)|client(?:Width|Height)|getBoundingClientRect)\b|getComputedStyle\(/g;

/** The text from `start` to the end of its block, by its braces; the block opens at `opens` (its first brace by default). */
function block(start: string, opens = "{"): string {
  const at = STAGE.indexOf(start);
  expect(at, `found: ${start}`).toBeGreaterThanOrEqual(0);
  const body = STAGE.indexOf(opens, at);
  expect(body, `found: ${opens}`).toBeGreaterThanOrEqual(0);
  let depth = 0;
  for (let i = body + opens.length - 1; i < STAGE.length; i += 1) {
    if (STAGE[i] === "{") depth += 1;
    if (STAGE[i] === "}") depth -= 1;
    if (depth === 0) return STAGE.slice(at, i + 1);
  }
  throw new Error(`unclosed: ${start}`);
}

describe("a frame of the journey's board only writes", () => {
  it("places a name by the size the layout gave it, never reading it there", () => {
    const place = block("function placeName(", "): WordBox {");
    expect(place).toMatch(/\{ w, h \}: \{ w: number; h: number \}/);
    expect(place.match(LAYOUT_READ)).toBeNull();
  });

  it("the travel's draw reads a name's size only where it was never measured", () => {
    const draw = block("const draw = useCallback(");
    const reads = draw.match(LAYOUT_READ) ?? [];
    expect(reads).toEqual([".offsetWidth", ".offsetHeight"]);
    expect(draw).toMatch(/let k = wordSizes\.current\.get\(p\.id\);\s*if \(!k\) \{\s*k = \{ w: name\.offsetWidth, h: name\.offsetHeight \};/);
  });

  it("the sizes are read where the page is laid out: as the board starts, and when one changes", () => {
    const measure = block("const measure = () => {");
    expect(measure).toMatch(/for \(const \[id, n\] of names\.current\)/);
    expect(measure).toMatch(/titleBox\.current = \{ x: t\.offsetLeft, y: t\.offsetTop, w: t\.offsetWidth, h: t\.offsetHeight \}/);
    expect(STAGE).toMatch(/for \(const n of names\.current\.values\(\)\) observer\.observe\(n\);/);
    expect(STAGE).toMatch(/if \(title\.current\) observer\.observe\(title\.current\);/);
    // A name whose face came late is placed again.
    expect(measure).toMatch(/if \(grown\) placeAgain\.current\(\);/);
  });

  it("the air keeps clear of the words as they were laid out, reading none in its frames", () => {
    const look = block("look: (): Look | null => {");
    expect(look.match(LAYOUT_READ)).toBeNull();
    expect(look).toMatch(/if \(titleBox\.current\) words\.push\(titleBox\.current\);/);
  });

  it("where the reader is is read as the page scrolls, and what it moves is set in the frame", () => {
    expect(STAGE).toMatch(/const onMove = \(\) => \{\s*read\(\);\s*if \(!frame\) frame = requestAnimationFrame\(show\);\s*\};/);
    const show = block("const show = () => {");
    expect(show.match(LAYOUT_READ)).toBeNull();
    expect(show).toMatch(/for \(const follow of r\.follows\) follow\(\);/);
  });

  it("a picture's depth map is decoded before its scene takes it", () => {
    expect(STAGE).toMatch(/map\.decode\(\)\.then\(build,/);
    expect(STAGE).not.toMatch(/map\.onload\s*=/);
  });
});

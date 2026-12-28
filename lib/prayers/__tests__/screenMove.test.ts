// The movement of the prayer's own screen (2.1, his note 83 of 2026-12-28: "make a nice smooth animation when you click
// begin and it makes a dedicated pop up to start the prayer"), its sums.
//
// What a reader would notice if this broke: a prayer that jumps as it opens, that closes under a thumb that only rolled as it
// lifted, or that does not close when it is pulled down.

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  AT_START_PX,
  CLOSE_PX,
  CLOSE_SHARE,
  FADE_MS,
  ROLL_PX,
  SAMPLE_MS,
  SCREEN_MS,
  SLOP_PX,
  house,
  layersAt,
  letGo,
  sharedBy,
  numberAt,
  speedOf,
  thrownMs,
  timeOf,
  wayOf,
} from "../screenMove";

const css = readFileSync("app/globals.css", "utf8");
const sheets = readFileSync("lib/ui/useDraggableSheet.ts", "utf8");
const plain = { travel: 700, veiled: true, amid: false, still: false };
const look = { travel: 550, veiled: false, amid: false, still: false };
const down = { travel: 290, veiled: true, amid: true, still: false };

describe("the movement", () => {
  it("is the app's own: the curve and the time the stylesheet has for a large surface", () => {
    expect(css).toContain("--ease-house: cubic-bezier(0.22, 1, 0.36, 1);");
    expect(css).toContain(`--duration-slow: ${SCREEN_MS}ms;`);
    // The curve at its known places, and never back.
    expect(house(0)).toBe(0);
    expect(house(1)).toBe(1);
    expect(house(0.25)).toBeCloseTo(0.8, 1);
    let last = 0;
    for (let t = 0; t <= 1; t += 0.01) {
      expect(house(t)).toBeGreaterThanOrEqual(last);
      last = house(t);
    }
  });

  it("goes from the page as it stands to the prayer, with nothing of the one left in the other", () => {
    for (const way of [plain, look, down]) {
      expect(layersAt(0, way)).toMatchObject({ screen: 1, ground: 0, words: way.travel, bar: 0 });
      expect(layersAt(1, way)).toEqual({ screen: 1, ground: 1, words: 0, ink: 1, bar: 1 });
    }
  });

  it("moves one way only, in every layer", () => {
    for (const way of [plain, look, down]) {
      let before = layersAt(0, way);
      for (let p = 0.02; p <= 1.0001; p += 0.02) {
        const now = layersAt(p, way);
        expect(now.words).toBeLessThanOrEqual(before.words);
        for (const k of ["ground", "ink", "bar"] as const) expect(now[k]).toBeGreaterThanOrEqual(before[k]);
        before = now;
      }
    }
  });

  it("on a look has the page gone before a word stands over it: nothing solid rises with the words there", () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const { ink, ground } = layersAt(p, look);
      if (ink > 0.67) expect(ground).toBeGreaterThan(0.85);
    }
  });

  it("closed from down the prayer, has the words gone before the page comes back under them", () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const { ink, ground } = layersAt(p, down);
      if (ground < 0.75) expect(ink).toBe(0);
    }
  });

  it("brings the bar once the page's own round buttons, in the same two places, are nearly dark", () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const { bar, ground } = layersAt(p, plain);
      if (bar > 0) expect(ground).toBeGreaterThan(0.75);
    }
  });

  it("with less motion is a plain fade: nothing travels", () => {
    for (const p of [0, 0.3, 1]) expect(layersAt(p, { ...plain, still: true })).toEqual({ screen: p, ground: 1, words: 0, ink: 1, bar: 1 });
    expect(timeOf(0, 1, true)).toBe(FADE_MS);
  });

  it("takes about half a second, and less for a shorter way, never a blink", () => {
    expect(timeOf(0, 1, false)).toBe(SCREEN_MS);
    expect(timeOf(0.5, 1, false)).toBeLessThan(SCREEN_MS);
    expect(timeOf(0.98, 1, false)).toBeGreaterThanOrEqual(200);
  });

  it("is written down so close that between two places of it nothing is seen to turn a corner", () => {
    const way = wayOf(0, 1, false);
    expect(way[0]).toBe(0);
    expect(way.at(-1)).toBe(1);
    // Halfway between two written places the straight line and the curve are less than 6 px of the longest way apart.
    way.slice(1).forEach((b, i) => {
      const true_ = numberAt((i + 0.5) / (way.length - 1), 0, 1, false);
      expect(Math.abs((way[i] + b) / 2 - true_) * 900, `step ${i}`).toBeLessThan(6);
    });
  });

  it("is caught where it is drawn: the number a finger reads is the one the phone draws", () => {
    for (const t of [0, 0.13, 0.5, 0.9, 1]) expect(numberAt(t, 0.3, 1, false)).toBeCloseTo(0.3 + 0.7 * house(t), 6);
    expect(numberAt(0.5, 0.6, 0, true)).toBeCloseTo(0.3, 6);
  });
});

describe("the finger", () => {
  it("has the sheets' own numbers: one thumb, one feel", () => {
    expect(sheets).toContain(`const SLOP_PX = ${SLOP_PX};`);
    expect(sheets).toContain(`const ROLL_PX = ${ROLL_PX};`);
    expect(sheets).toContain(`now - d.samples[0].t > ${SAMPLE_MS}`);
    expect(sheets).toContain(`Math.min(${CLOSE_PX}, (height.current - low) * ${CLOSE_SHARE})`);
    expect(sheets).toContain("const projected = y + v * 180;");
    expect(sheets).toContain("projected > closeLine || (v > 1 && y > low - 8)");
  });

  /** A pull down of `to` px in `ms`, rolled back by `roll` as it lifts. */
  const pull = (to: number, ms: number, roll = 0) => {
    const s = Array.from({ length: 7 }, (_, i) => ({ t: (ms * i) / 6, y: (to * i) / 6 }));
    return roll ? [...s, { t: ms + 12, y: to - roll }] : s;
  };

  it("closes on a pull, and on one whose thumb rolled back 4 or 8 px as it lifted", () => {
    for (const roll of [0, 4, 8]) {
      const v = speedOf(pull(120, 90, roll));
      expect(v, `rolled ${roll}`).toBeGreaterThan(1);
      expect(letGo({ y: 120 - roll, went: 120 - roll, v, travel: 700, goal: null }), `rolled ${roll}`).toBe(0);
    }
  });

  it("stays when the finger turns back, or barely moved it", () => {
    const back = [...pull(120, 90), { t: 110, y: 90 }, { t: 130, y: 50 }, { t: 150, y: 20 }];
    expect(letGo({ y: 20, went: 20, v: speedOf(back), travel: 700, goal: null })).toBe(1);
    expect(letGo({ y: 40, went: 40, v: speedOf(pull(40, 600)), travel: 700, goal: null })).toBe(1);
  });

  it("closes on a slow pull past its line, a shorter one on a short screen", () => {
    expect(letGo({ y: CLOSE_PX + 1, went: CLOSE_PX + 1, v: 0, travel: 700, goal: null })).toBe(0);
    expect(letGo({ y: CLOSE_PX - 1, went: CLOSE_PX - 1, v: 0, travel: 700, goal: null })).toBe(1);
    expect(letGo({ y: 90, went: 90, v: 0, travel: 200, goal: null })).toBe(0);
  });

  it("caught on its way and let go where it was caught, goes on; caught and pushed up, stays", () => {
    expect(letGo({ y: 300, went: 2, v: 0, travel: 700, goal: 1 })).toBe(1);
    expect(letGo({ y: 300, went: -2, v: 0, travel: 700, goal: 0 })).toBe(0);
    expect(letGo({ y: 400, went: -60, v: -0.4, travel: 700, goal: 0 })).toBe(1);
    expect(letGo({ y: 400, went: 60, v: 0.4, travel: 700, goal: 1 })).toBe(0);
  });

  it("leaves at the finger's own speed when it is flicked away, as a sheet does", () => {
    expect(thrownMs(400, 2)).toBeGreaterThan(0);
    expect(thrownMs(400, 2)!).toBeLessThan(SCREEN_MS);
    expect(thrownMs(400, 0)).toBeNull();
  });

  // The checker's find 16, December 28, 2026: a thumb that brought the words back to their beginning rolled 2 to 8 px the
  // other way as it lifted, left them 8 to 25 px short, and no pull closed the prayer any more.
  it("takes what is left of the scroll first, and then the screen, in one gesture and with no jump", () => {
    for (const left of [2, 8, 25, AT_START_PX]) {
      let before = { scroll: left, pulled: 0 };
      for (let moved = 0; moved <= 330; moved++) {
        const now = sharedBy(moved, left);
        // What the reader sees move is the finger's own way, at every pixel of it.
        expect(before.scroll - now.scroll + (now.pulled - before.pulled)).toBe(moved === 0 ? 0 : 1);
        expect(now.pulled > 0 && now.scroll > 0).toBe(false);
        before = now;
      }
      const { pulled } = sharedBy(330, left);
      expect(letGo({ y: pulled, went: pulled, v: 0, travel: 700, goal: null }), `${left}`).toBe(0);
      // Pushed up instead, the words go on under it.
      expect(sharedBy(-40, left)).toEqual({ scroll: left + 40, pulled: 0 });
    }
    expect(sharedBy(120, 0)).toEqual({ scroll: 0, pulled: 120 });
    expect(sharedBy(-30, 0)).toEqual({ scroll: 0, pulled: -30 });
    // Room for the roll itself and for what the finger had already moved before the browser scrolls by it.
    expect(AT_START_PX).toBeGreaterThan(25);
  });

  it("takes the finger near the beginning alone, and a quick way back to it closes nothing", () => {
    const hook = readFileSync("components/prayers/screen/useScreenMove.ts", "utf8");
    expect(hook).toContain("const pulls = dy > dx && !room.above && body.scrollTop <= homeRef.current + AT_START_PX;");
    expect(hook).toMatch(/if \(p\.left > 0 && went <= 0\) return;\n\s+const to = letGo\(/);
    // From the same place the words leave as from their very beginning: down from sight, not into the dark.
    expect(readFileSync("components/prayers/screen/PrayerScreen.tsx", "utf8")).toContain("if ((el?.scrollTop ?? 0) > home.current + AT_START_PX) return {");
  });
});

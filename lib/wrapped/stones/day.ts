// The end of the story (Purify 2026 Wrapped, N85). The stones pave the whole wall, course upon course, a light goes over it,
// the joints close, and it is a white page. On that page the year is laid in black, one stone for each day of 2026: a day
// the reader was here is black, a day they were not is grey, and a day before Purify opened is pale.
//
// The last days of it are still in the air, in the running wave that borders the old floors. Drawn small, the same floor is
// the sign of the look "2026 Marble" at the end of every page (../floor.ts).

import { FIRST_DAY } from "../dates";
import { dayOf, FLOOR, packDays } from "../floor";
import { PART, type Stage } from "./flight";
import { dice, Pile, type Laid } from "./lay";
import type { Picture } from "./pictures";
import { BOX } from "./shapes";

/** How far over the edges of the stage the wall is laid: it is turned a little while it goes up. */
const OVER = 0.05;

/** A wall from edge to edge, out of at most so many stones: level courses of stones that are not quite alike, from the foot up. */
export function pavement(stage: Stage, most: number): Laid {
  const [w, h] = [stage.w * (1 + 2 * OVER), stage.h * (1 + 2 * OVER)];
  for (let pitch = Math.sqrt((w * h) / most); ; pitch *= 1.015) {
    const roll = dice(26);
    const pile = new Pile();
    const courses = Math.ceil(h / pitch);
    for (let c = 0; c < courses; c++) {
      const y = stage.h * (1 + OVER) - (c + 0.5) * pitch;
      for (let x = -stage.w * OVER - roll() * pitch; x < stage.w * (1 + OVER); ) {
        const wide = pitch * (0.76 + roll() * 0.5);
        // The masons begin at both ends of a course, and it closes in its middle.
        const in2 = 1 - Math.abs((x + wide / 2) / stage.w - 0.5) * 2;
        pile.put(x + wide / 2, y, (roll() - 0.5) * 0.02, wide * 0.95, pitch * 0.95, 0.9 + roll() * 0.1, c, Math.min(1, Math.max(0, (c + 3 * in2 + roll() * 1.6) / (courses + 4.6))), PART.still);
        x += wide;
      }
    }
    if (pile.n <= most) return pile.laid();
  }
}

const WEEK = 7;
/** The weeks that lie on the ground; the days after them are in the air. */
const WEEKS = 21;
const AIR = FLOOR.days - WEEKS * WEEK;
/** It runs from edge to edge of a phone's screen, a little wider than the pictures' box. */
const LEFT = -20;
const CELL = 12.6;
const FOOT = BOX.h - 4;
const END = LEFT + WEEKS * CELL;
const MID = FOOT - (WEEK / 2) * CELL;

/** The wave, in four bows: out of the floor at its end, up, over, and its crest rolled in. What is nearer the eye looks
 *  larger, so it is drawn a little inside the edge of the screen. */
const BOWS = [
  [END, MID, END + 42, MID, 280, 318, 274, 220],
  [274, 220, 268, 124, 226, 56, 158, 56],
  [158, 56, 94, 56, 54, 112, 64, 178],
  [64, 178, 72, 226, 124, 230, 132, 190],
] as const;
/** How long each of them is, about, as a share of all. */
const LONG = [0.3, 0.33, 0.23, 0.14] as const;

/** A place on it, `u` from the floor to its tip, and the way across it there. */
function wave(u: number): { x: number; y: number; nx: number; ny: number } {
  let i = 0;
  while (i < BOWS.length - 1 && u > LONG[i]) u -= LONG[i++];
  const t = Math.min(1, u / LONG[i]);
  const [x0, y0, x1, y1, x2, y2, x3, y3] = BOWS[i];
  const q = 1 - t;
  const at = (a: number, b: number, c: number, d: number) => q * q * q * a + 3 * q * q * t * b + 3 * q * t * t * c + t * t * t * d;
  const way = (a: number, b: number, c: number, d: number) => q * q * (b - a) + 2 * q * t * (c - b) + t * t * (d - c);
  const [vx, vy] = [way(x0, x1, x2, x3), way(y0, y1, y2, y3)];
  const v = Math.hypot(vx, vy) || 1;
  return { x: at(x0, x1, x2, x3), y: at(y0, y1, y2, y3), nx: -vy / v, ny: vx / v };
}

/** The floor of somebody's year, by the days they were here; `null` is Purify's own, black from the day it opened. */
export function yearFloor(days: ReadonlySet<string> | null): Picture {
  return {
    key: `floor-${days ? packDays(days) : "purify"}`,
    *steps() {
      const roll = dice(2026);
      const pile = new Pile();
      const [z, over, side] = [new Float32Array(FLOOR.days), new Float32Array(FLOOR.days), new Float32Array(FLOOR.days)];
      for (let i = 0; i < FLOOR.days; i++) {
        const day = dayOf(i), ours = day >= FIRST_DAY;
        const [r1, r2, r3, r4, r5] = [roll(), roll(), roll(), roll(), roll()];
        const tone = (days ? days.has(day) : ours) ? 0.92 + r1 * 0.08 : ours ? 0.3 + r1 * 0.07 : 0.13 + r1 * 0.04;
        const row = i % WEEK;
        const at = i / (FLOOR.days - 1);
        const week = Math.floor(i / WEEK);
        if (week < WEEKS) {
          const size = CELL * (0.87 + r5 * 0.08);
          pile.put(LEFT + (week + 0.5) * CELL, FOOT - (WEEK - row - 0.5) * CELL, (r4 - 0.5) * 0.09, size, CELL * (0.87 + r2 * 0.08), tone, row, at, PART.still);
          continue;
        }
        const u = (i - WEEKS * WEEK + 0.5) / AIR;
        const p = wave(u);
        // A week lies across its way, as it does on the floor: it opens as it rises, and closes towards the tip.
        const rise = Math.sin(Math.PI * Math.min(1, u * 1.15));
        const off = (row - 3) * CELL * (1 + 0.5 * rise) * (1 - 0.62 * u * u) + (r2 - 0.5) * 9 * rise;
        const loose = Math.min(1, u * 1.5);
        z[i] = 190 * rise + (r3 - 0.5) * 70 * loose;
        over[i] = (r4 - 0.5) * 2.4 * loose;
        side[i] = (r5 - 0.5) * 2.4 * loose;
        const size = CELL * 0.92 * (1 + 0.1 * rise - 0.46 * u * u);
        pile.put(p.x + p.nx * off, p.y + p.ny * off, (r1 - 0.5) * 2.4 * loose, size, size * (0.9 + r2 * 0.1), tone, row, at, PART.wave);
      }
      return { ...pile.laid(), z, over, side };
    },
  };
}

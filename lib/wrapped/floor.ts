// The floor of a year: one stone for each day of 2026, in weeks of seven, and the year's last days still on their way in,
// like a wave. It is the sign of the look "2026 Marble" at the end of every page, and no two readers have the same one: a
// day they were here is a black stone, a day of Purify's they were not is a grey one, and a day before it opened is pale.
// Who has no year of their own stands on Purify's, black from the day it opened.
//
// Pure: a string comes out, an SVG of about 30 KB. The one everybody begins with is a file, marble-2026.svg among the looks'
// pictures (written and held by __tests__/floor.test.ts). A reader's own is drawn on their phone and never leaves it.

import { FIRST_DAY, TOLD_YEAR } from "./dates";

const WEEK = 7;
/** A stone with its joint, and what of the year is in the picture: the floor ends where the wave turns. */
const CELL = 10;
export const FLOOR = { w: 430, h: 190, days: 365 } as const;
/** How many of the last days are still in the air. */
const AIR = 140;

/** The day of the year with this number, 0 to 364, as YYYY-MM-DD. */
export const dayOf = (i: number): string => new Date(Date.UTC(TOLD_YEAR, 0, 1 + i)).toISOString().slice(0, 10);

/** Fewer days than this make no floor of their own: a pale one with a few black stones. Then Purify's own year is laid. */
const OWN = 30;
/** The days a floor is laid of: a reader's own, or null for Purify's. */
export function floorDays(days: readonly string[] | null | undefined): ReadonlySet<string> | null {
  const own = new Set(days);
  return own.size >= OWN ? own : null;
}

/** The days of somebody's year in 92 letters, four days to a letter: what the phone keeps of them for this. */
export function packDays(days: Iterable<string>): string {
  const here = new Set(days);
  let out = "";
  for (let i = 0; i < FLOOR.days; i += 4) out += [0, 1, 2, 3].reduce((sum, k) => sum + (i + k < FLOOR.days && here.has(dayOf(i + k)) ? 1 << k : 0), 0).toString(16);
  return out;
}
/** And back. Anything else is nobody's year. */
export function unpackDays(text: string | null | undefined): Set<string> | null {
  if (!text || !/^[0-9a-f]{92}$/.test(text)) return null;
  const out = new Set<string>();
  for (let i = 0; i < FLOOR.days; i++) if ((parseInt(text[i >> 2], 16) >> (i & 3)) & 1) out.add(dayOf(i));
  return out.size ? out : null;
}

/** The same throws of the dice each time: a floor is not laid anew when it is drawn again. */
function dice(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = readonly [number, number];
type Solid = readonly [number, number, number];
/** A number in as few letters as it can be said. */
const say = (v: number): string => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
/** Each corner is told from the one before it: the file is half as long so. */
function shape(points: readonly Point[]): string {
  let out = "", x = 0, y = 0;
  points.forEach(([px, py], i) => {
    const qx = Math.round(px * 10) / 10, qy = Math.round(py * 10) / 10;
    out += `${i ? "l" : "M"}${say(qx - (i ? x : 0))} ${say(qy - (i ? y : 0))}`;
    x = qx;
    y = qy;
  });
  return `${out.replace(/ -/g, "-")}z`;
}
const grey = (v: number): string => {
  const hex = (n: number) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, "0");
  return `#${hex(v * 255)}${hex(v * 255)}${hex(v * 255 + 3)}`;
};

/** The six sides of a stone: which way each looks, and its corners. */
const SIDES: readonly (readonly [Solid, readonly Solid[]])[] = [
  [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
  [[0, 0, -1], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]]],
  [[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]],
  [[-1, 0, 0], [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]]],
  [[0, 1, 0], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]],
  [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
];

/** One stone in the air: the sides that face the reader, each in its own light. */
function inTheAir(x: number, y: number, size: number, [a, b, c]: Solid, tone: number): string {
  const turned = ([px, py, pz]: Solid): Solid => {
    const x1 = px * Math.cos(a) - py * Math.sin(a), y1 = px * Math.sin(a) + py * Math.cos(a);
    const y2 = y1 * Math.cos(b) - pz * Math.sin(b), z2 = y1 * Math.sin(b) + pz * Math.cos(b);
    return [x1 * Math.cos(c) + z2 * Math.sin(c), y2, z2 * Math.cos(c) - x1 * Math.sin(c)];
  };
  const half: Solid = [size / 2, size / 2, size * 0.36];
  let out = "";
  for (const [way, corners] of SIDES) {
    const [nx, ny, nz] = turned(way);
    if (nz <= 0.02) continue;
    // The light comes from above and a little from the left, as it does in the story.
    const light = Math.max(0, 0.7 * nz - 0.62 * ny - 0.35 * nx);
    const at = corners.map((p) => turned([p[0] * half[0], p[1] * half[1], p[2] * half[2]])).map(([px, py]): Point => [x + px, y + py]);
    out += `<path fill="${grey(tone + (1 - tone) * 0.34 * (1 - nz) + (light - 0.7) * 0.12)}" d="${shape(at)}"/>`;
  }
  return out;
}

/** The floor of somebody's year, by the days they were here; `null` is Purify's own. */
export function floorOf(days: ReadonlySet<string> | null): string {
  const roll = dice(TOLD_YEAR);
  const laid = new Map<string, string>();
  const air: { near: number; svg: string }[] = [];
  for (let i = 0; i < FLOOR.days; i++) {
    const day = dayOf(i), ours = day >= FIRST_DAY;
    const [r1, r2, r3, r4, r5] = [roll(), roll(), roll(), roll(), roll()];
    const tone = (days ? days.has(day) : ours) ? 0.07 + r1 * 0.11 : ours ? 0.66 + r1 * 0.08 : 0.86 + r1 * 0.04;
    let x = (Math.floor(i / WEEK) + 0.5) * CELL + (r2 - 0.5) * 0.8;
    let y = FLOOR.h - (WEEK - (i % WEEK) - 0.5) * CELL + (r3 - 0.5) * 0.8;
    const left = FLOOR.days - 1 - i;
    if (left < AIR) {
      // The later the day, the farther it still is: out to the side, up, and back over the floor, smaller as it goes.
      const u = 1 - left / AIR;
      x += 44 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 460 * u ** 3 + (r2 - 0.5) * 20 * u;
      y -= 126 * (1 - (1 - u) ** 1.6) * u * (1 - 0.18 * r3) - ((i % WEEK) - 3) * CELL * 0.62 * u;
      const turn: Solid = [(r4 - 0.5) * 2.8 * u, (r5 - 0.5) * 2.8 * u, (r1 - 0.5) * 2.8 * u];
      air.push({ near: r5 * u * u, svg: inTheAir(x, y, CELL * 0.9 * (1 - 0.64 * u ** 0.9), turn, tone) });
      continue;
    }
    const a = (r4 - 0.5) * 0.11, w = CELL * (0.43 + r5 * 0.045), h = CELL * (0.43 + r1 * 0.045);
    const fill = grey(Math.round(tone * 40) / 40);
    const corners = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([px, py]): Point => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]);
    laid.set(fill, (laid.get(fill) ?? "") + shape(corners));
  }
  air.sort((p, q) => p.near - q.near);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLOOR.w} ${FLOOR.h}">${[...laid].map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join("")}${air.map((p) => p.svg).join("")}</svg>\n`;
}

/** One week of it, the last stone just lifting off: what stands under a chapter's name in this look. */
export function weekOf(): string {
  const roll = dice(7);
  let laid = "";
  for (let i = 0; i < WEEK - 1; i++) {
    const a = (roll() - 0.5) * 0.12, h = 4.5;
    laid += shape([[-h, -h], [h, -h], [h, h], [-h, h]].map(([px, py]): Point => [6 + i * 11 + px * Math.cos(a) - py * Math.sin(a), 15 + px * Math.sin(a) + py * Math.cos(a)]));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 21"><path fill="#19191c" d="${laid}"/>${inTheAir(76, 8.5, 9.4, [0.5, 0.75, -0.55], 0.1)}</svg>\n`;
}

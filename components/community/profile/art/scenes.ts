// The profile's effects as small scenes on its band (N41, N47): what is in the air, and what it leaves along the hem. Each is
// one still drawing laid in two or three sheets; a sheet slides in once and then rests, so nothing is drawn again and again.

import { wovenOf, type Woven } from "@/components/community/profile/art/band";
import { fill, n, P, ring, stroke, type Tile } from "@/components/community/profile/art/ornament";
import type { Effect } from "@/lib/profile/cosmetics";

/** Places that look strewn and are always the same: a small even walk over the tile. */
const strewn = (count: number, w: number, h: number, seed: number) => Array.from({ length: count }, (_, i) => ({ x: ((i * 0.6180339 + seed) % 1) * w, y: (((i + 0.5) / count + seed * 0.37) % 1) * h, k: (i * 0.7548776 + seed) % 1 }));
const dots = (w: number, h: number, count: number, seed: number, r: readonly [number, number], look: (k: number) => string): Tile => ({ w, h, draw: strewn(count, w, h, seed).map((p) => ring(p.x, Math.min(h - r[1], Math.max(r[1], p.y)), r[0] + (r[1] - r[0]) * p.k, look(p.k))).join("") });

/** A candle's flame, its foot at x, y. */
const flame = (x: number, y: number, h: number, outer: string, inner: string) => {
  const one = (k: number, color: string) => fill(`M${P(x, y - h * k)}C${P(x + h * 0.3 * k, y - h * 0.52 * k)} ${P(x + h * 0.27 * k, y)} ${P(x, y)}S${P(x - h * 0.3 * k, y - h * 0.52 * k)} ${P(x, y - h * k)}z`, color);
  return one(1, outer) + one(0.56, inner);
};

const WHITE = (k: number) => `fill="#fff" opacity="${n(0.5 + k * 0.5)}"`;
const GOLDEN = (k: number) => `fill="${k > 0.5 ? "#f6e3b0" : "#dcb25f"}"`;
const EMBER = (k: number) => `fill="${k > 0.55 ? "#f6c46c" : "#f0705a"}"`;

/** One drop, its point up. */
const drop = (x: number, y: number, r: number) => `M${P(x, y - r * 2.6)}C${P(x + r * 0.5, y - r * 1.2)} ${P(x + r, y - r * 0.6)} ${P(x + r, y)}A${n(r)} ${n(r)} 0 1 1 ${P(x - r, y)}C${P(x - r, y - r * 0.6)} ${P(x - r * 0.5, y - r * 1.2)} ${P(x, y - r * 2.6)}z`;
const drops = (w: number, h: number, count: number, seed: number, r: readonly [number, number]): Tile => ({ w, h, draw: strewn(count, w, h, seed).map((p) => `<path d="${drop(p.x, Math.min(h - 4, Math.max(8, p.y)), r[0] + (r[1] - r[0]) * p.k)}" fill="#e2f1fb" opacity="${n(0.6 + p.k * 0.4)}"/>`).join("") });

/** Hand censers standing on the hem, each under its own smoke: three lines that cross as they climb and thin out. */
const censer: Tile = {
  w: 124, h: 34,
  draw:
    fill("M53.500 34H70.500L66.500 30H57.500zM60.200 30.5V26H63.800V30.500z", "#a87a35") + fill("M51.500 18H72.500C72.500 24.5 68 27.5 62 27.5S51.500 24.5 51.5 18z", "#b98a40") + fill("M52.500 18.5C53 23.5 56.5 26 60.5 26.8C55.500 27 51.5 24 51.5 18z", "#8a6328") +
    fill("M53.500 16.8C53.500 9.5 57.5 7 62 7S70.500 9.5 70.5 16.8z", "#d6ac5d") + fill("M55.500 15.5C55.800 11 58 8.8 60.5 8.2C57 8.8 54.5 11 54.5 15.5z", "#f6e3b0") + stroke("M50.800 17.5H73.200", "#f0d79c", 1.7, ' stroke-linecap="round"') +
    [[57.6, 13.6], [62, 11.8], [66.4, 13.6]].map(([x, y]) => ring(x, y, 1.05, 'fill="#5d3f14"')).join("") + stroke("M62 7.2V1M59.700 3.2H64.300", "#f0d79c", 1.3, ' stroke-linecap="round"'),
};
const smoke: Tile = {
  w: 124, h: 128,
  draw:
    `<linearGradient id="a" gradientUnits="userSpaceOnUse" x1="0" y1="108" x2="0" y2="6"><stop offset="0" stop-color="#f4f1eb" stop-opacity=".82"/><stop offset=".55" stop-color="#f4f1eb" stop-opacity=".5"/><stop offset="1" stop-color="#f4f1eb" stop-opacity="0"/></linearGradient>` +
    stroke("M59 106C48 90 75 78 63 58S46 32 58 6", "url(#a)", 1.7, ' stroke-linecap="round"') + stroke("M65 106C76 90 50 78 61 58S80 34 68 8", "url(#a)", 1.7, ' stroke-linecap="round"') + stroke("M62 105C56 88 69 74 60 54S71 24 62 2", "url(#a)", 1.1, ' stroke-linecap="round"'),
};

/** Thin candles standing on the hem, and their flames by themselves, which breathe a few times and rest. */
const TAPERS = [[9, 30], [25, 22], [41, 36], [58, 26], [75, 32], [91, 20]] as const;
const tapers: Tile = { w: 100, h: 52, draw: TAPERS.map(([x, t]) => `<path d="M${P(x - 1.7, 52)}V${n(52 - t)}H${n(x + 1.7)}V52z" fill="#f1e3c0"/><path d="M${P(x + 0.5, 52)}V${n(52 - t)}H${n(x + 1.7)}V52z" fill="#cdb68a"/>`).join("") };
const tapersLit: Tile = { w: 100, h: 52, draw: TAPERS.map(([x, t]) => flame(x, 51 - t, 12.5, "#f2b456", "#fff3cf")).join("") };

/** The red glasses of the Paschal night, each with its light. */
const GLASSES = [16, 48, 80, 112] as const;
const glasses: Tile = { w: 128, h: 30, draw: GLASSES.map((x) => `<path d="M${P(x - 7, 15)}H${n(x + 7)}C${P(x + 7, 25)} ${P(x + 3.5, 29)} ${P(x, 29)}S${P(x - 7, 25)} ${P(x - 7, 15)}z" fill="#c8313a"/><path d="M${P(x - 7.6, 14.4)}H${n(x + 7.6)}" stroke="#f0c987" stroke-width="1.4"/><path d="M${P(x - 4.2, 17.5)}C${P(x - 4.2, 22)} ${P(x - 3, 25)} ${P(x - 1.6, 26.4)}" fill="none" stroke="#f29a93" stroke-width="1"/>`).join("") };
const glassesLit: Tile = { w: 128, h: 30, draw: GLASSES.map((x) => flame(x, 14, 11.5, "#f7b955", "#fff3cf")).join("") };

/** Snow as it lies on a ledge. */
const bank: Tile = { w: 120, h: 13, draw: `<path d="M0 13V7C10 2 20 3 30 6.5S50 10 62 5.5 84 1 96 4.5 112 10 120 7V13z" fill="#fff"/><path d="M0 13V10.5C14 7 24 8 36 10S58 12 70 9.5 94 7.5 104 9.5 114 11.5 120 10.5V13z" fill="#d9dfe8"/>` };
/** Gold dust where it fell. */
const heap: Tile = dots(70, 9, 30, 0.31, [0.6, 1.3], GOLDEN);
/** The river along the hem. */
const river: Tile = { w: 84, h: 15, draw: `<path d="M0 15V8C7 8 9 2.5 16 2.5S26 8 33 8 51 9 58 5.5 75 8 84 8V15z" fill="#9cc7e0"/><path d="M0 15V11.500C9 11.5 12 7.5 20 7.5S32 12 42 12 58 8.5 66 9 76 11.5 84 11.5V15z" fill="#d8ecf7"/>` };

/** Where a sheet comes from, and whether it lies on the hem or hangs in the air. */
export type Sheet = { lie: "air" | "hem"; move: "fall" | "rise" | "stand" | "flame"; woven: Woven; h: number; ms: number };
const sheet = (lie: Sheet["lie"], move: Sheet["move"], t: Tile, ms: number): Sheet => ({ lie, move, woven: wovenOf(t), h: t.h, ms });

const SCENES: Record<Effect, () => Sheet[]> = {
  snowfall: () => [sheet("air", "fall", dots(150, 128, 11, 0.13, [0.8, 1.5], WHITE), 9000), sheet("air", "fall", dots(210, 150, 8, 0.42, [1.8, 3], WHITE), 6500), sheet("hem", "stand", bank, 2600)],
  "gold-dust": () => [sheet("air", "fall", dots(140, 130, 14, 0.21, [0.6, 1.1], GOLDEN), 9000), sheet("air", "fall", dots(190, 150, 9, 0.57, [1.1, 1.9], GOLDEN), 6500), sheet("hem", "stand", heap, 3000)],
  incense: () => [sheet("hem", "rise", smoke, 5200), sheet("hem", "stand", censer, 700)],
  candlelight: () => [sheet("hem", "stand", tapers, 700), sheet("hem", "flame", tapersLit, 5200)],
  "paschal-embers": () => [sheet("air", "rise", dots(160, 130, 13, 0.08, [0.8, 1.9], EMBER), 7000), sheet("hem", "stand", glasses, 700), sheet("hem", "flame", glassesLit, 5200)],
  "theophany-drops": () => [sheet("air", "fall", drops(120, 120, 7, 0.19, [1, 1.7]), 3600), sheet("air", "fall", drops(170, 150, 6, 0.66, [1.6, 2.4]), 2800), sheet("hem", "stand", river, 1600)],
};
const made = new Map<Effect, Sheet[]>();
export function sceneOf(effect: Effect): Sheet[] {
  let s = made.get(effect);
  if (!s) made.set(effect, (s = SCENES[effect]()));
  return s;
}

// The pictures of a reader's own numbers (Purify Wrapped, N85). Every one of them holds exactly as many white stones as it
// tells: a stone for each day, a knot for each day of the longest run, a stone for each time they answered somebody.

import { arch, composed, lit, round, turned, type Figure } from "./figures";
import { PART } from "./flight";
import { dice, Pile, together, type Laid } from "./lay";
import { finer, type Hand, type Picture } from "./pictures";
import { BOX, laying, lineLayers, MARBLE, sizeFor, type Layer } from "./shapes";

const CX = BOX.w / 2;
const TURN = Math.PI * 2;

/** Layers out of a drawing, and with them stones that are set by a rule. */
const both = (key: string, layers: (hand: Hand) => Layer[], by: (pile: Pile, hand: Hand) => void): Picture => ({
  key,
  *steps(hand): Generator<void, Laid, void> {
    const pile = new Pile();
    by(pile, hand);
    const drawn = yield* laying(layers(hand), hand.pitch, Math.max(200, hand.most - pile.n));
    return together(pile.laid(), drawn);
  },
});

/** A number in the middle of a picture, in small stones. */
const inside = (text: string, cy: number, wide: number, high: number, hand: Hand): Layer[] => {
  const { family } = hand;
  const size = sizeFor(text, { family }, wide, high);
  return lineLayers(text, { cx: CX, base: cy + size * 0.35, size, family }).map((l) => ({ ...l, grain: finer(size, hand) * 0.9 }));
};

/** `n` things shared among rows that are `long` each, no row empty, and all of them together exactly `n`. */
function shared(n: number, long: readonly number[]): number[] {
  const all = long.reduce((s, l) => s + l, 0);
  let walked = 0;
  let given = 0;
  return long.map((l, i) => {
    walked += l;
    const until = i === long.length - 1 ? n : Math.min(n - (long.length - 1 - i), Math.max(given + 1, Math.round((n * walked) / all)));
    const own = until - given;
    given = until;
    return own;
  });
}

/** Stones of a reader's own count, before they are laid: few of them lie as large slabs in a ground of dark marble. */
type Slab = readonly [x: number, y: number, a: number, w: number, h: number, tone: number, row: number, at: number];
const putSlabs = (pile: Pile, slabs: readonly Slab[]) => slabs.forEach(([x, y, a, w, h, tone, row, at]) => pile.put(x, y, a, w, h, tone, row, at, PART.still));
/** Their places, for the ground to keep away from. */
const holes = (slabs: readonly Slab[]): Figure[] => slabs.map(([x, y, a, w, h]) => ({ d: turned(x, y, w, h, a), hole: true, gap: 2.6 }));

export const domeSlabs = (days: number): { slabs: Slab[]; few: boolean } => {
  const roll = dice(days);
  const out = 172;
  const into = 70;
  const rings = Math.max(1, Math.round((out - into) / Math.sqrt((Math.PI * (out * out - into * into)) / days)));
  const high = (out - into) / rings;
  const radius = Array.from({ length: rings }, (_, i) => into + high * (i + 0.5));
  const few = rings < 3;
  const slabs: Slab[] = [];
  shared(days, radius).forEach((n, i, counts) => {
    // Few days: large stones, but never so large that one leans on the next.
    const room = (TURN * (radius[i] - high * 0.36)) / n;
    const deep = Math.min(high, few ? 60 : 46) - Math.min(3, high * 0.12) - (few ? 6 : 0);
    const wide = Math.min(room - (few ? 11 : Math.min(3, high * 0.12)), deep * 1.5);
    const before = counts.slice(0, i).reduce((sum, c) => sum + c, 0);
    for (let j = 0; j < n; j++) {
      const at = -Math.PI / 2 + (TURN * (j + (i % 2) * 0.5)) / n;
      slabs.push([CX + Math.cos(at) * radius[i], 210 + Math.sin(at) * radius[i], at + Math.PI / 2 + (roll() - 0.5) * 0.05, wide, deep, 0.76 + roll() * 0.24, i, (before + j) / days]);
    }
  });
  return { slabs, few };
};

/** Days lie in a ground of their own while they are too few to close a dome by themselves. */
export const fewDays = (days: number): boolean => domeSlabs(days).few;

/** The days of a year, ring upon ring as in a dome: the first at its top, and on with the clock. It is whole, however many.
 *  `counted`: their number stands in its middle. Without it there is dark marble. */
export const dome = (days: number, counted = true): Picture =>
  both(
    `dome-${days}${counted ? "" : "-plain"}`,
    (hand) => {
      const { slabs, few } = domeSlabs(days);
      const size = sizeFor(String(days), { family: hand.family }, 112, 62);
      const middle: Figure[] = counted ? [{ letters: { text: String(days), cx: CX, base: 210 + size * 0.35, size }, grain: finer(size, hand) * 0.9, gap: 3.4 }] : [];
      if (!few) return composed(counted ? middle : [{ d: round(CX, 210, 64), tones: MARBLE.dark }], hand.family);
      return composed([{ d: round(CX, 210, 176), tones: MARBLE.pale }, { d: round(CX, 210, 167), tones: MARBLE.dark, gap: 2.2 }, ...holes(slabs), ...middle], hand.family);
    },
    (pile) => putSlabs(pile, domeSlabs(days).slabs),
  );

/** The same days, month by month, each on top of the one before it. `letters` stand under them. */
export const months = (counts: readonly number[], letters: readonly string[]): Picture => {
  const most = Math.max(...counts);
  const gap = 360 / counts.length;
  // Few months: broad columns of large stones.
  const pitch = Math.min(30, gap * 0.36, 372 / Math.ceil(most / 2));
  return both(
    `months-${counts.join("-")}`,
    (hand) => letters.flatMap((text, i) => lineLayers(text, { cx: gap * (i + 0.5), base: 430, size: 26, family: hand.family, weight: 750, tones: MARBLE.pale }).map((l) => ({ ...l, grain: 0.56 }))),
    (pile) => {
      const roll = dice(most);
      const all = counts.reduce((s, n) => s + n, 0);
      let day = 0;
      counts.forEach((n, i) => {
        for (let j = 0; j < n; j++) {
          const x = gap * (i + 0.5) + ((j % 2) - 0.5) * pitch;
          const tone = n === most ? 0.86 + roll() * 0.14 : 0.46 + roll() * 0.16;
          pile.put(x, 398 - (Math.floor(j / 2) + 0.5) * pitch, (roll() - 0.5) * 0.05, pitch - 1.8, pitch - 1.8, tone, Math.floor(j / 2), day / all, PART.still);
          day++;
        }
      });
    },
  );
};

/** The place of the cross at the foot of the cord. */
export const ROPE_CROSS = { cx: CX, top: 356, high: 78 } as const;

/** The longest run, a knot for each day of it, on a cord that closes at the cross. Long ones go round more than once. */
export const rope = (days: number): Picture =>
  both(
    `rope-${days}`,
    (hand) => inside(String(days), 176, 176, 92, hand),
    (pile) => {
      const roll = dice(days);
      const rounds = Math.ceil(days / 66);
      // A cord that hangs: a round that runs to a point at its foot.
      const line = (r: number, u: number): [number, number] => {
        const a = Math.PI / 2 + TURN * u;
        const drop = Math.pow(Math.max(0, Math.sin(a)), 7) * 20;
        return [CX + Math.cos(a) * 154 * r * (1 - drop / 90), 180 + Math.sin(a) * 148 * r + drop];
      };
      const per = shared(days, Array.from({ length: rounds }, (_, i) => 1 - i * 0.14));
      let day = 0;
      per.forEach((n, i) => {
        const r = 1 - i * 0.14;
        const step = (TURN * 152 * r) / (n + 1);
        const size = Math.min(26, step * 0.84, 17 + 12 / rounds);
        // The cord itself is seen between knots that stand apart.
        const between = size > 15 ? Math.floor((step - size * 0.95) / 6.5) : 0;
        for (let j = 0; j <= n && between > 0; j++)
          for (let k = 0; k < between; k++) {
            const u = (j + (size * 0.475 + (k + 0.5) * ((step - size * 0.95) / between)) / step) / (n + 1);
            const [x, y] = line(r, u);
            const [x1, y1] = line(r, u + 0.002);
            pile.put(x, y, Math.atan2(y1 - y, x1 - x), 5.2, 5.2, 0.36 + roll() * 0.12, 2, (j + 0.5) / (n + 1), PART.still);
          }
        for (let j = 0; j < n; j++) {
          const u = (j + 1) / (n + 1);
          const [x, y] = line(r, u);
          const [x1, y1] = line(r, u + 0.002);
          const a = Math.atan2(y1 - y, x1 - x);
          if (size > 15) {
            // A knot seen near: a stone in its middle, and the cord wound round it.
            const s = size / 3;
            pile.put(x, y, a, s * 1.15, s * 1.15, 0.9 + roll() * 0.1, 0, day / days, PART.still);
            for (let k = 0; k < 7; k++) {
              const b = a + (TURN * k) / 7;
              pile.put(x + Math.cos(b) * s * 1.12, y + Math.sin(b) * s * 1.12, b + Math.PI / 2, s * 0.9, s * 0.86, 0.74 + roll() * 0.26, 1, day / days, PART.still);
            }
          } else pile.put(x, y, a, size, size, 0.78 + roll() * 0.22, i, day / days, PART.still);
          day++;
        }
      });
    },
  );

/** The same run for who does not know the cord: a paved way of so many stones, up to an open door. */
export const roadSlabs = (days: number): { slabs: Slab[]; edge: string } => {
  const roll = dice(days);
  const across = days < 12 ? 1 : days < 40 ? 2 : days < 120 ? 3 : 4;
  const rows = Math.ceil(days / across);
  const [near, far] = [436, 104];
  // Near the eye a row is deep and wide, and towards the door it is neither.
  const small = 0.2;
  const depth = (up: number) => small + (1 - small) * Math.pow(1 - up, 1.35);
  const heights = Array.from({ length: rows }, (_, i) => depth((i + 0.5) / rows));
  const all = heights.reduce((s, h) => s + h, 0);
  const wideAt = (up: number) => 56 + 236 * (depth(up) - small);
  const midAt = (up: number) => CX + Math.sin((up + 0.06) * Math.PI * 1.9) * 40 * (1 - up) * (0.35 + depth(up));
  const slabs: Slab[] = [];
  let y = near;
  for (let i = 0; i < rows; i++) {
    const high = (heights[i] / all) * (near - far);
    const up = (near - y + high / 2) / (near - far);
    const here = Math.min(across, days - slabs.length);
    const w = wideAt(up) / here;
    // A way of few stones is wide slabs with the ground between them.
    const deep = Math.min(high - Math.min(3, high * 0.12) - (across === 1 ? 4 : 0), w * 0.5, 62);
    for (let j = 0; j < here; j++) slabs.push([midAt(up) + (j - (here - 1) / 2) * w, y - high / 2, (roll() - 0.5) * 0.05, w - Math.min(3, w * 0.1), deep, 0.74 + roll() * 0.26, j, slabs.length / days]);
    y -= high;
  }
  const along = Array.from({ length: 25 }, (_, i) => i / 24);
  const side = (up: number, by: 1 | -1) => `${midAt(up) + by * (wideAt(up) / 2 + 5 + 9 * depth(up))} ${near - up * (near - far)}`;
  return { slabs, edge: `M${along.map((up) => side(up, -1)).join("L")}L${along.toReversed().map((up) => side(up, 1)).join("L")}Z` };
};
export const road = (days: number): Picture =>
  both(
    `road-${days}`,
    (hand) => {
      const { slabs, edge } = roadSlabs(days);
      return composed(
        [
          { d: edge, tones: MARBLE.dark },
          { d: arch(CX, 102, 84, 96), tones: MARBLE.pale },
          { d: arch(CX, 102, 56, 78) },
          ...holes(slabs),
        ],
        hand.family,
      );
    },
    (pile) => putSlabs(pile, roadSlabs(days).slabs),
  );

/** One stone that goes out, and so many that answer, ring after ring, as on water. */
export const ripples = (answers: number): Picture =>
  both(
    `ripples-${answers}`,
    () => [],
    (pile) => {
      const roll = dice(answers);
      pile.put(CX, 210, 0.3, 30, 30, 1, 0, 0, PART.ripple);
      const shown = Math.min(answers, 420);
      const rings = Math.max(1, Math.min(7, Math.round(Math.sqrt(shown) / 2.4)));
      const radius = Array.from({ length: rings }, (_, i) => (rings === 1 ? 104 : 62 + (i * 112) / (rings - 1)));
      shared(shown, radius).forEach((n, i) => {
        const size = Math.min(22, ((TURN * radius[i]) / n) * 0.72, (150 / rings) * 0.7);
        for (let j = 0; j < n; j++) {
          const at = (TURN * (j + 0.5 * (i % 2))) / n + i;
          pile.put(CX + Math.cos(at) * radius[i], 210 + Math.sin(at) * radius[i], at + Math.PI / 2, size * 1.1, size, 0.72 + roll() * 0.28, i + 1, (i + j / n) / rings, PART.ripple);
        }
      });
    },
  );

/** So many arches, a lamp lit in each: the great feasts a reader was here for. */
export const arcade = (feasts: number): Picture => {
  const top = Math.ceil(feasts / 2);
  const rows = feasts <= 3 ? [feasts] : [top, feasts - top];
  const one = rows.length === 1;
  const high = feasts === 1 ? 372 : one ? 270 : 196;
  const figures: Figure[] = [];
  let which = 0;
  rows.forEach((n, r) => {
    const wide = Math.min(feasts === 1 ? 268 : one ? 168 : 116, 356 / n);
    const foot = feasts === 1 ? 400 : one ? 350 : 214 + r * 214;
    for (let i = 0; i < n; i++) {
      const x = CX + (i - (n - 1) / 2) * wide;
      const w = wide - 8;
      const bowl = foot - high * 0.2;
      figures.push(
        { d: arch(x, foot, w, high) },
        { d: arch(x, foot - 11, w - 24, high - 24), tones: MARBLE.dark, gap: 2 },
        { d: `M${x - w * 0.25} ${bowl}H${x + w * 0.25}L${x + w * 0.13} ${bowl + w * 0.2}H${x - w * 0.13}Z`, tones: MARBLE.pale },
        ...lit(x, bowl - 4, w * 0.74, which++),
      );
    }
  });
  return { key: `arcade-${feasts}`, steps: (hand) => laying(composed(figures, hand.family), hand.pitch, hand.most) };
};

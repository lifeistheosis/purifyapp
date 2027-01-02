// The arch of the users' Vault (the update notes' N86): what the word says, a roof of stones, and it is built of the
// reader's own days. Each day they were here is one stone, laid from the ground up, left and right in turn, and the last
// one, the three hundred and sixty-fifth, closes the crown. A day missed takes nothing away: the arch only grows. What is
// not laid yet stands there faintly, so a new reader sees the whole of it on their first day.
//
// "The Vault" alone is the owner's own name for work he keeps unused. This is the other one, and in papers and code it is
// always the users' Vault.
//
// Pure: numbers in, the path of an SVG out. components/usersVault/Arch.tsx draws it.

/** The picture's box, and the stones in it. */
export const ARCH = { w: 394, h: 323, rings: 4, pitch: 9, rows: 14 } as const;
/** How many stones close the arch: a year of days. */
export const ARCH_STONES = 365;
/** The stones of each ring over the two pillars, the outermost first. With the pillars they are a year. */
const CROWN = [68, 65, 61, 59] as const;
/** What stands in the arch has this much room round it, from the stones. */
const GAP = 7;

/** The opening: where a treasure stands. Its top is half a round, its foot is flat. */
export const OPENING = (() => {
  const in_ = ARCH.rings * ARCH.pitch + GAP;
  return { x: in_, y: in_, w: ARCH.w - 2 * in_, h: ARCH.h - in_, r: ARCH.w / 2 - in_ };
})();

type Point = readonly [number, number];
/** A stone: its four corners, and how light it is, 0 to 2. */
export type Stone = { corners: readonly Point[]; tone: 0 | 1 | 2 };

/** The same throws of the dice each time: an arch is not built anew when it is drawn again. */
function dice(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One stone, laid by hand: a little turned, a little larger or smaller than its neighbour. */
function stone(roll: () => number, x: number, y: number, along: number, across: number, turn: number): Stone {
  const a = turn + (roll() - 0.5) * 0.09;
  const w = along * (0.445 + roll() * 0.03), h = across * (0.445 + roll() * 0.03);
  const jolt = () => (roll() - 0.5) * 0.7;
  const at = (px: number, py: number): Point => [x + px * Math.cos(a) - py * Math.sin(a) + jolt(), y + px * Math.sin(a) + py * Math.cos(a) + jolt()];
  return { corners: [at(-w, -h), at(w, -h), at(w, h), at(-w, h)], tone: Math.min(2, Math.floor(roll() * 3)) as Stone["tone"] };
}

/** Every stone of the arch, in the order they are laid. */
function build(): readonly Stone[] {
  const roll = dice(2026);
  const { w, h, rings, pitch, rows } = ARCH;
  const R = w / 2, spring = h - rows * pitch;
  const left: { up: number; s: Stone }[] = [], right: { up: number; s: Stone }[] = [];
  for (let row = 0; row < rows; row++) {
    for (let ring = 0; ring < rings; ring++) {
      const x = (ring + 0.5) * pitch, y = h - (row + 0.5) * pitch;
      // Within a row, from the outside in.
      const up = row + ring * 0.01;
      left.push({ up, s: stone(roll, x, y, pitch, pitch, 0) });
      right.push({ up, s: stone(roll, w - x, y, pitch, pitch, 0) });
    }
  }
  CROWN.forEach((n, ring) => {
    const r = R - (ring + 0.5) * pitch, step = Math.PI / n;
    for (let i = 0; i < n; i++) {
      const at = (i + 0.5) * step, lies = Math.PI - at;
      const s = stone(roll, R + r * Math.cos(lies), spring - r * Math.sin(lies), r * step, pitch, at + Math.PI / 2);
      // By how far round it stands: each side closes toward the crown.
      if (at < Math.PI / 2) left.push({ up: rows + at * 100 + ring * 0.01, s });
      else right.push({ up: rows + (Math.PI - at) * 100 + ring * 0.01, s });
    }
  });
  left.sort((a, b) => a.up - b.up);
  right.sort((a, b) => a.up - b.up);
  const out: Stone[] = [];
  for (let i = 0; i < Math.max(left.length, right.length); i++) for (const side of [left, right]) if (side[i]) out.push(side[i].s);
  return out;
}

let built: readonly Stone[] | null = null;
export const archStones = (): readonly Stone[] => (built ??= build());

/** A number in as few letters as it can be said. */
const say = (v: number): string => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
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

type Tones = readonly [string, string, string];
export type ArchPaths = {
  /** The stones that were there already, by how light they are. */
  laid: Tones;
  /** Those that go in now. */
  fresh: Tones;
  /** The newest one, apart: it is the color of what is chosen. */
  newest: string | null;
};

/** How many stones of the arch `days` lay. After a year of them it is closed, and stays so. */
export const stonesLaid = (days: number): number => Math.min(ARCH_STONES, Math.max(0, Math.floor(days) || 0));

/** The arch for a reader who was here on so many days, `seen` of whose stones were there before. */
export function archPaths(days: number, seen = days): ArchPaths {
  const all = archStones(), n = stonesLaid(days);
  const laid: [string, string, string] = ["", "", ""], fresh: [string, string, string] = ["", "", ""];
  for (let i = 0; i < n - 1; i++) (i < seen ? laid : fresh)[all[i].tone] += shape(all[i].corners);
  return { laid, fresh, newest: n ? shape(all[n - 1].corners) : null };
}

let whole: string | null = null;
/** Every stone of it, drawn faintly under the others: what a new reader sees on their first day. */
export const wholeArch = (): string => (whole ??= archStones().map((s) => shape(s.corners)).join(""));

/** The opening as a path: half a round on two straight sides. */
export const openingPath = (): string => {
  const { x, y, w, r } = OPENING;
  return `M${x} ${ARCH.h}V${y + r}a${r} ${r} 0 0 1 ${w} 0V${ARCH.h}z`;
};

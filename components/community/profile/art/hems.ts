// The hem that closes a profile's banner, as a vestment's edge is closed (N41): one for each theme, and a plain one where
// none is chosen. Each is one tile, HEM high, laid along the band's foot; the same hem ends the profile at its foot.

import { at, cross, fill, n, P, petal, petals, ring, stroke, type Tile, type Tones } from "@/components/community/profile/art/ornament";

export const HEM = 18;
export const HEM_IDS = ["plain", "crosslets", "twist", "key", "beads", "jewels", "eggs", "flowers", "flames", "leaves", "running"] as const;
export type HemId = (typeof HEM_IDS)[number];

const M = HEM / 2;
/** The two fine lines every hem runs between. */
const rails = (w: number, color: string) => stroke(`M0 1.5H${n(w)}M0 ${HEM - 1.5}H${n(w)}`, color, 1);
const diamond = (x: number, y: number, r: number) => `M${P(x, y - r)}L${P(x + r, y)}L${P(x, y + r)}L${P(x - r, y)}z`;

/** No theme, or a color of the reader's own: small lozenges and dots. */
function plain({ line, thread }: Tones): Tile {
  const W = 22;
  return { w: W, h: HEM, draw: rails(W, line) + fill(diamond(W / 2, M, 2.9), thread) + ring(0, M, 1.1, `fill="${line}"`) + ring(W, M, 1.1, `fill="${line}"`) };
}

/** Night: small crosses, a lozenge between two. */
function crosslets({ line, thread }: Tones): Tile {
  const W = 26;
  return { w: W, h: HEM, draw: rails(W, line) + fill(cross(W / 2, M, 4.7, 0.9, 2), thread) + fill(diamond(0, M, 1.8) + diamond(W, M, 1.8), line) };
}

/** Smoke: two cords turned round each other. */
function twist({ ground, line, thread }: Tones): Tile {
  const W = 28, a = 3.7;
  const cord = (s: 1 | -1) => `M${P(-W / 2, M)}C${P(-W * 0.32, M - s * a * 1.9)} ${P(-W * 0.18, M - s * a * 1.9)} ${P(0, M)}S${P(W * 0.32, M + s * a * 1.9)} ${P(W / 2, M)}S${P(W * 0.82, M - s * a * 1.9)} ${P(W, M)}S${P(W * 1.32, M + s * a * 1.9)} ${P(W * 1.5, M)}`;
  const over = `M${P(-4, M + 2.6)}L${P(4, M - 2.6)}M${P(W - 4, M + 2.6)}L${P(W + 4, M - 2.6)}`;
  return { w: W, h: HEM, draw: rails(W, line) + stroke(cord(1), line, 2.2) + stroke(cord(-1), ground, 4.6) + stroke(cord(-1), line, 2.2) + stroke(over, ground, 4.6) + stroke(over, line, 2.2) + ring(W / 4, M, 1.2, `fill="${thread}"`) + ring((W * 3) / 4, M, 1.2, `fill="${thread}"`) };
}

/** Stone: the meander of a church floor. */
function key({ line, thread }: Tones): Tile {
  const W = 20;
  return { w: W, h: HEM, draw: rails(W, line) + stroke(`M0 ${n(M + 4.4)}H3V${n(M - 4.4)}H15V${n(M + 1.6)}H9V${n(M - 1)}M15 ${n(M + 1.6)}M3 ${n(M + 4.4)}H${W}`, thread, 1.3, ' stroke-linejoin="miter"') };
}

/** Silver: one row of pearls. */
function beads({ shape, line, thread }: Tones): Tile {
  const W = 13;
  return { w: W, h: HEM, draw: rails(W, line) + ring(W / 2, M, 4, `fill="${shape}" stroke="${line}" stroke-width="1"`) + ring(W / 2 - 1.1, M - 1.2, 1.3, `fill="${thread}"`) };
}

/** Gilded: cut stones between pairs of pearls, as on the cover of a Gospel. */
function jewels({ shape, line, thread }: Tones): Tile {
  const W = 52;
  const pair = (x: number) => ring(x, M - 3, 1.7, `fill="${thread}"`) + ring(x, M + 3, 1.7, `fill="${thread}"`);
  return {
    w: W, h: HEM,
    draw: rails(W, line) + `<rect x="7" y="${n(M - 4.4)}" width="14" height="8.8" rx="1.6" fill="${shape}" stroke="${thread}" stroke-width="1"/>` + stroke(`M10.4 ${n(M)}H17.6`, line, 1) + pair(0) + pair(28) + pair(W) + ring(40, M, 4.8, `fill="${shape}" stroke="${thread}" stroke-width="1"`) + ring(40, M, 1.6, `fill="${line}"`),
  };
}

/** Paschal: the egg in its shell, and the dart between two. */
function eggs({ shape, line, thread }: Tones): Tile {
  const W = 22, c = W / 2;
  return {
    w: W, h: HEM,
    draw: rails(W, line) + stroke(`M${P(c - 6.6, 3)}C${P(c - 7, 11)} ${P(c - 4, 14.8)} ${P(c, 14.8)}S${P(c + 7, 11)} ${P(c + 6.6, 3)}`, line, 1) + `<ellipse cx="${n(c)}" cy="${n(M - 1)}" rx="3.9" ry="4.9" fill="${shape}" stroke="${thread}" stroke-width="1"/>` + fill(`M${P(0, 15)}L${P(1.5, 4)}H-1.5zM${P(W, 15)}L${P(W + 1.5, 4)}H${n(W - 1.5)}z`, thread),
  };
}

/** Theotokos: small flowers of eight petals, three pearls between. */
function flowers({ line, thread }: Tones): Tile {
  const W = 34, c = W / 2;
  return { w: W, h: HEM, draw: rails(W, line) + fill(petals(c, M, 1.4, 6, 1.5, 8), thread) + [-5, 0, 5].map((d) => [0, W].map((x) => ring(x + d, M, d ? 1.1 : 1.5, `fill="${line}"`)).join("")).join("") };
}

/** Vespers: a lamp's small flame in its cup, over and over. */
function flames({ line, thread }: Tones): Tile {
  const W = 26, c = W / 2;
  return {
    w: W, h: HEM,
    draw: rails(W, line) + fill(`M${P(c - 5.4, M + 1.4)}H${n(c + 5.4)}C${P(c + 5, M + 5.8)} ${P(c - 5, M + 5.8)} ${P(c - 5.4, M + 1.4)}z`, line) + stroke(`M${P(c - 6, M + 1.4)}H${n(c + 6)}`, line, 1) + fill(`M${P(c, M - 6)}C${P(c + 2.6, M - 2.6)} ${P(c + 2.6, M + 0.4)} ${P(c, M + 0.6)}C${P(c - 2.6, M + 0.4)} ${P(c - 2.6, M - 2.6)} ${P(c, M - 6)}z`, thread) + ring(0, M, 1.3, `fill="${line}"`) + ring(W, M, 1.3, `fill="${line}"`),
  };
}

/** Pentecost: a running branch. */
function leaves({ line, thread }: Tones): Tile {
  const W = 32;
  const y = (x: number) => M + 2.6 * Math.sin((x / W) * Math.PI * 2);
  let d = "";
  for (let x = -4; x <= W + 4; x += 2) d += `${d ? "L" : "M"}${P(x, y(x))}`;
  const leaf = [0, 8, 16, 24, 32, -8].map((x, i) => petal(x, y(x), 0.5, 8.4, 2.6, i % 2 ? 0.34 : 0.16, 0.5)).join("");
  return { w: W, h: HEM, draw: rails(W, line) + fill(leaf, thread) + stroke(d, line, 1.1) };
}

/** Theophany: the running wave. */
function running({ line, thread }: Tones): Tile {
  const W = 24;
  const wave = (x: number) => {
    let d = `M${P(x - 9, M + 4.6)}C${P(x - 3, M + 4.6)} ${P(x - 5, M - 5)} ${P(x + 3, M - 5)}`;
    for (let i = 1; i <= 10; i++) { const t = i / 10, q = at(x + 3.2, M - 0.6, 4.4 - 3 * t, t * 0.95); d += `L${P(q.x, q.y)}`; }
    return d;
  };
  return { w: W, h: HEM, draw: rails(W, line) + stroke(wave(-W / 2 + 2) + wave(W / 2 + 2) + wave(W * 1.5 + 2), thread, 1.4, ' stroke-linejoin="round" stroke-linecap="round"') };
}

const DRAW: Record<HemId, (t: Tones) => Tile> = { plain, crosslets, twist, key, beads, jewels, eggs, flowers, flames, leaves, running };

export const hemTile = (id: HemId, tones: Tones): Tile => DRAW[id](tones);

// The cloths a profile's banner is cut from (N41): one drawing for each color of the Church, one for each grey, and one
// for a color of the reader's own. They are the patterns church vestments, floors and vaults have carried for centuries:
// roundels, the pomegranate's lattice, the starred vault, the leaf, small crosses in squares. Each is one tile, drawn
// here as plain text and repeated over the band (band.ts, `laid`): nothing is fetched, nothing moves, and it is sharp on
// every screen.

import { at, corners, cross, crown, fill, P, pearls, petal, petals, ring, stroke, TAU, n, type Tile, type Tones } from "@/components/community/profile/art/ornament";
import { smooth, type Pt } from "@/components/community/profile/art/strokes";

export const CLOTH_IDS = ["roundels", "pomegranate", "vault", "vine", "lozenge", "thorns", "waves", "crosses", "curls", "floor", "scales", "tracery"] as const;
export type ClothId = (typeof CLOTH_IDS)[number];

/** Gold: great roundels edged with pearls, a flowered cross in each, as the silks of Constantinople had them. */
function roundels({ shape, line, thread }: Tones): Tile {
  const S = 112, c = S / 2;
  const fleury = [0, 0.25, 0.5, 0.75].map((t) => {
    const tip = at(c, c, 27, t), l = at(c, c, 22.5, t + 0.034), r = at(c, c, 22.5, t - 0.034);
    return ring(tip.x, tip.y, 3.1, `fill="${thread}"`) + ring(l.x, l.y, 2.7, `fill="${thread}"`) + ring(r.x, r.y, 2.7, `fill="${thread}"`);
  }).join("");
  return {
    w: S, h: S,
    draw:
      ring(c, c, 49, `fill="${shape}"`) + ring(c, c, 49, `fill="none" stroke="${line}" stroke-width="1.2"`) + crown(c, c, 44.6, 40, 2.8, line) + ring(c, c, 40, `fill="none" stroke="${line}" stroke-width="1.2"`) +
      fill(petals(c, c, 8, 31, 5.4, 4, 0.125, 0.62), line) + fill(cross(c, c, 24, 2, 3.4), thread) + fleury + ring(c, c, 4.6, `fill="${shape}"`) + ring(c, c, 2.2, `fill="${thread}"`) +
      [[c, 0], [c, S], [0, c], [S, c]].map(([x, y]) => ring(x, y, 9.5, `fill="${shape}" stroke="${line}" stroke-width="1.2"`) + ring(x, y, 3, `fill="${thread}"`)).join("") +
      corners(S, S, (x, y) => fill(petals(x, y, 4, 18, 6.4, 4, 0), shape) + fill(petals(x, y, 4, 15, 4.6, 4, 0.125), line) + ring(x, y, 2.4, `fill="${thread}"`)),
  };
}

/** Paschal red: the pomegranate in its pointed lattice, and a cross where four meet. */
function pomegranate({ ground, shape, line, thread }: Tones): Tile {
  const W = 92, H = 132, c = W / 2, m = H / 2;
  const side = `M${P(c, 0)}C${P(c, 25)} ${P(W, 41)} ${P(W, m)}C${P(W, H - 41)} ${P(c, H - 25)} ${P(c, H)}M${P(c, 0)}C${P(c, 25)} ${P(0, 41)} ${P(0, m)}C${P(0, H - 41)} ${P(c, H - 25)} ${P(c, H)}`;
  const fruit = `M${P(c, m + 19)}C${P(c - 16, m + 17)} ${P(c - 19, m - 1)} ${P(c - 11, m - 11)}C${P(c - 7, m - 15)} ${P(c - 5, m - 16)} ${P(c - 5, m - 19)}L${P(c - 9, m - 28)}L${P(c - 3, m - 23)}L${P(c, m - 32)}L${P(c + 3, m - 23)}L${P(c + 9, m - 28)}L${P(c + 5, m - 19)}C${P(c + 5, m - 16)} ${P(c + 7, m - 15)} ${P(c + 11, m - 11)}C${P(c + 19, m - 1)} ${P(c + 16, m + 17)} ${P(c, m + 19)}z`;
  const seeds = [[0, -7], [-4.6, -1.5], [4.6, -1.5], [-7.4, 5], [0, 4], [7.4, 5], [-4.4, 10.4], [4.4, 10.4]].map(([x, y]) => ring(c + x, m + y, 1.7, `fill="${thread}"`)).join("");
  const leaf = (k: 1 | -1) => `M${P(c, m + 34)}C${P(c + k * 9, m + 29)} ${P(c + k * 21, m + 22)} ${P(c + k * 22, m + 3)}C${P(c + k * 31, m + 17)} ${P(c + k * 21, m + 33)} ${P(c, m + 34)}z`;
  return {
    w: W, h: H,
    draw:
      stroke(side, shape, 9) + stroke(side, ground, 5.4) + stroke(side, line, 1.7, pearls(6.05)) +
      fill(leaf(1) + leaf(-1), shape) + stroke(`M${P(c, m + 19)}V${n(m + 44)}`, line, 1.3) + fill(fruit, shape) + stroke(fruit, line, 1.2, ' stroke-linejoin="round"') + seeds +
      corners(W, H, (x, y) => fill(cross(x, y, 14, 2.2, 5.2), line) + ring(x, y, 2, `fill="${thread}"`) + fill(petals(x, y, 9, 21, 3.4, 4, 0.125), shape)),
  };
}

/** Blue: the starred vault, flowers of eight petals on a deep sky, as the builders of Ravenna laid it. */
function vault({ shape, line, thread }: Tones): Tile {
  const S = 96, c = S / 2;
  const flower = (x: number, y: number) =>
    ring(x, y, 29, `fill="${shape}"`) + crown(x, y, 33.4, 24, 2.3, line) + fill(petals(x, y, 7, 26.5, 5.6, 8), line) + fill(petals(x, y, 11, 21, 1.5, 8), thread) + ring(x, y, 6, `fill="${shape}"`) + ring(x, y, 3, `fill="${thread}"`);
  const star = (x: number, y: number) => fill(petals(x, y, 2.5, 15, 2.9, 8), line) + ring(x, y, 2.6, `fill="${thread}"`);
  return { w: S, h: S, draw: flower(c, c) + corners(S, S, star) + [[c, 0], [c, S], [0, c], [S, c]].map(([x, y]) => ring(x, y, 2.2, `fill="${line}"`)).join("") };
}

/** Green: branches rising in pairs, the leaf of Pentecost. */
function vine({ shape, line, thread }: Tones): Tile {
  const W = 96, H = 96;
  const stem = (x0: number, k: number) => {
    let d = "", leaves = "", veins = "", buds = "";
    const x = (y: number) => x0 + k * 11 * Math.sin((y / H) * TAU);
    for (let y = -8; y <= H + 8; y += 8) d += `${d ? "L" : "M"}${P(x(y), y)}`;
    for (let i = -1; i < 7; i++) {
      const y = 8 + i * 16;
      for (const s of [1, -1]) {
        const lean = (x(y - 1) - x(y + 1)) / 2 / TAU;
        const turn = s * 0.15 + lean;
        leaves += petal(x(y), y, 1, 21, 7.2, turn, 0.5);
        const a = at(x(y), y, 2, turn), b = at(x(y), y, 15, turn);
        veins += `M${P(a.x, a.y)}L${P(b.x, b.y)}`;
      }
      if (i % 3 === 0) buds += ring(x(y - 8), y - 8, 2, `fill="${thread}"`);
    }
    return fill(leaves, shape) + stroke(veins, line, 1) + stroke(d, line, 1.5, ' stroke-linejoin="round"') + buds;
  };
  return { w: W, h: H, draw: stem(W / 4, 1) + stem((W * 3) / 4, -1) };
}

/** Violet: small crosses in a fine lattice, sober, as the cloth of the fast is. */
function lozenge({ shape, line, thread }: Tones): Tile {
  const S = 52, c = S / 2;
  const net = `M${P(c, 0)}L${P(S, c)}L${P(c, S)}L${P(0, c)}z`;
  return {
    w: S, h: S,
    draw:
      stroke(net, shape, 6) + stroke(net, line, 1) + fill(cross(c, c, 12.5, 1.9, 4.2), shape) + stroke(cross(c, c, 12.5, 1.9, 4.2), line, 1, ' stroke-linejoin="round"') +
      [[c, 0], [c, S], [0, c], [S, c]].map(([x, y]) => ring(x, y, 2.6, `fill="${thread}"`)).join("") + corners(S, S, (x, y) => fill(cross(x, y, 7.5, 1.2, 2.6), line)),
  };
}

/** Holy Week's black: crowns of thorns, linked, each passing over one and under the next. */
function thorns({ shape, line, thread }: Tones): Tile {
  const S = 76, c = S / 2, R = 30;
  let arcs = "", spikes = "";
  const D = S * Math.SQRT1_2; // rings stand on the tile's middle and its corners
  const cut = Math.acos(D / 2 / R) / TAU, gap = 0.021;
  const one = (x: number, y: number) => {
    for (let q = 0; q < 4; q++) {
      const from = 0.125 + q / 4 + cut + gap, to = 0.125 + (q + 1) / 4 + cut - gap;
      for (const r of [R - 2.1, R + 2.1]) {
        const a = at(x, y, r, from), b = at(x, y, r, to);
        arcs += `M${P(a.x, a.y)}A${n(r)} ${n(r)} 0 0 1 ${P(b.x, b.y)}`;
      }
      for (let i = 0; i < 4; i++) {
        const t = from + ((to - from) * (i + 0.5)) / 4, s = i % 2 ? 1 : -1;
        const a = at(x, y, R + s * 2.1, t), b = at(x, y, R + s * 8, t + 0.02);
        spikes += `M${P(a.x, a.y)}L${P(b.x, b.y)}`;
      }
    }
  };
  one(c, c);
  for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S]]) one(x, y);
  return { w: S, h: S, draw: stroke(arcs, line, 1.3) + stroke(spikes, line, 1.2, ' stroke-linecap="round"') + fill(cross(c, c, 10, 1.3, 2.6), shape) + corners(S, S, (x, y) => fill(cross(x, y, 10, 1.3, 2.6), shape) + ring(x, y, 1.3, `fill="${thread}"`)) + ring(c, c, 1.3, `fill="${thread}"`) };
}

/** Theophany: the Jordan, wave behind wave, each with its crest. */
function waves({ ground, shape, line, thread }: Tones): Tile {
  const W = 92, H = 64;
  const row = (y: number, x0: number, color: string) => {
    let hills = "", lines = "", crests = "", foam = "";
    for (let i = -1; i < 2; i++) {
      const x = x0 + i * W;
      const hill = (k: number) => `M${P(x, y + k)}C${P(x + 20, y + k)} ${P(x + 26, y - 23 + k)} ${P(x + 47, y - 23 + k)}C${P(x + 64, y - 23 + k)} ${P(x + 70, y + k)} ${P(x + W, y + k)}`;
      // Down to where the next row covers it, so that no wave ends in a straight line.
      hills += `${hill(0)}V${n(y + H)}H${n(x)}z`;
      lines += hill(6.5) + hill(13);
      crests += `${hill(0)}M${P(x + 47, y - 23)}c10 0 16 5.5 16 12s-5.5 9.6-10 8.6-5.4-6.4-1-7.6`;
      foam += ring(x + 72, y - 19, 1.8, `fill="${thread}"`) + ring(x + 79, y - 12.5, 1.3, `fill="${thread}"`);
    }
    return fill(hills, color) + stroke(lines, line, 0.9) + stroke(crests, line, 1.8, ' stroke-linecap="round"') + foam;
  };
  return { w: W, h: H, draw: row(-4, W / 2, ground) + row(28, 0, shape) + row(28 + H / 2, W / 2, ground) + row(28 + H, 0, shape) };
}

/** Night: the vestment of many crosses, square by square, as the hierarchs wear it in their icons. */
function crosses({ shape, line, thread }: Tones): Tile {
  const S = 72, h = S / 2;
  const square = (x: number, y: number) => `M${P(x, y)}h${n(h)}v${n(h)}h${n(-h)}z`;
  const gamma = (x: number, y: number) =>
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => `M${P(x + a * 12.6, y + b * 4.6)}H${n(x + a * 4.6)}V${n(y + b * 12.6)}`).join("");
  const a = (x: number, y: number) => fill(cross(x, y, 13, 2.7, 5.4), line) + ring(x, y, 1.8, `fill="${thread}"`);
  const b = (x: number, y: number) => stroke(gamma(x, y), shape, 3) + ring(x, y, 1.6, `fill="${line}"`);
  return { w: S, h: S, draw: fill(square(0, 0) + square(h, h), shape) + a(h / 2, h / 2) + a(h * 1.5, h * 1.5) + b(h * 1.5, h / 2) + b(h / 2, h * 1.5) };
}

/** Smoke: incense rising, each curl turning into the next. */
function curls({ shape, line, thread }: Tones): Tile {
  const W = 92, H = 84;
  // One long curl, an S: from its upper heart outward through the middle, and by half a turn of itself to its lower heart.
  const curl = (x: number, y: number, k: 1 | -1) => {
    const N = 13, end = 0.4, R = 27, c = at(0, 0, R, end);
    const half: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, q = at(0, 0, 1.8 + 10.4 * t + (R - 12.2) * t ** 5, end - 1.42 * (1 - t));
      half.push({ x: q.x - c.x, y: q.y - c.y });
    }
    const all = [...half, ...half.slice(0, -1).reverse().map((q) => ({ x: -q.x, y: -q.y }))];
    const heart = half[0];
    return {
      d: smooth(all.map((q) => ({ x: x + k * q.x, y: y + q.y }))),
      rest: ring(x + k * heart.x, y + heart.y, 2, `fill="${thread}"`) + ring(x - k * heart.x, y - heart.y, 2, `fill="${thread}"`) + fill(petal(x - k * 7, y - 3, 0, 17, 3.6, k * 0.84, 0.5) + petal(x + k * 7, y + 3, 0, 17, 3.6, k * 0.34, 0.5), line),
    };
  };
  const two = [curl(W * 0.25, H * 0.25, 1), curl(W * 0.75, H * 0.75, -1)], lines = two.map((q) => q.d).join("");
  const pair = stroke(lines, shape, 7, ' stroke-linecap="round"') + stroke(lines, line, 1.1, ' stroke-linecap="round"') + two.map((q) => q.rest).join("");
  // Each runs over its tile's edge, so the pair stands again on every side of it.
  const again = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, 1]].map(([i, j]) => `<use href="#~a" x="${i * W}" y="${j * H}"/>`).join("");
  return { w: W, h: H, draw: `<g id="~a">${pair}</g>${again}` };
}

/** Stone: a church floor, squares on their points in squares, cut and laid. */
function floor({ shape, line, thread }: Tones): Tile {
  const S = 80, c = S / 2;
  const turned = (x: number, y: number, r: number) => `M${P(x, y - r)}L${P(x + r, y)}L${P(x, y + r)}L${P(x - r, y)}z`;
  const square = (x: number, y: number, r: number) => `M${P(x - r, y - r)}H${n(x + r)}V${n(y + r)}H${n(x - r)}z`;
  const tri = [[0, 0, 1, 1], [S, 0, -1, 1], [0, S, 1, -1], [S, S, -1, -1]].map(([x, y, a, b]) => `M${P(x + a * 5, y + b * 5)}H${n(x + a * 31)}L${P(x + a * 5, y + b * 31)}z`).join("");
  return {
    w: S, h: S,
    draw:
      fill(tri, shape) + stroke(turned(c, c, 36), line, 1.2) + fill(square(c, c, 15.2), shape) + stroke(square(c, c, 15.2), line, 1.1) + stroke(turned(c, c, 15.2), line, 1.1) + fill(cross(c, c, 8.4, 1.6, 3), thread) +
      [[c, 20.5], [c, S - 20.5], [20.5, c], [S - 20.5, c]].map(([x, y]) => fill(turned(x, y, 3.2), line)).join("") + corners(S, S, (x, y) => fill(turned(x, y, 3.4), thread)),
  };
}

/** Silver: the chased cover of an icon, scale on scale. */
function scales({ ground, shape, line, thread }: Tones): Tile {
  const W = 48, r = W / 2, H = W;
  const scale = (x: number, y: number) =>
    ring(x, y, r, `fill="${ground}" stroke="${line}" stroke-width="1.3"`) + ring(x, y, r - 4, `fill="${shape}"`) + fill(petal(x, y, 3, 17.5, 4, 0.5, 0.5) + petal(x, y, 3, 16, 2.8, 0.38, 0.5) + petal(x, y, 3, 16, 2.8, 0.62, 0.5), line) + ring(x, y + 20.4, 1, `fill="${thread}"`);
  // From the lowest row up, so that each lies over the one under it.
  const rows = [[0, r * 2], [r, r], [0, 0], [r, -r], [0, -r * 2]] as const;
  return { w: W, h: H, draw: [[r, r * 3], ...rows].map(([x, y]) => scale(x, y) + scale(x + W, y) + (x ? scale(x - W, y) : "")).join("") };
}

/** A color of the reader's own, and a profile with none: linked four-leaved tracery with a small cross in each. */
function tracery({ shape, line, thread }: Tones): Tile {
  const S = 72, c = S / 2, r = 15.5;
  const leafed = (x: number, y: number, k: number) => {
    const o = k * 0.94;
    return `M${P(x - o, y - o)}A${n(k)} ${n(k)} 0 1 1 ${P(x + o, y - o)}A${n(k)} ${n(k)} 0 1 1 ${P(x + o, y + o)}A${n(k)} ${n(k)} 0 1 1 ${P(x - o, y + o)}A${n(k)} ${n(k)} 0 1 1 ${P(x - o, y - o)}z`;
  };
  return {
    w: S, h: S,
    draw:
      fill(leafed(c, c, r), shape) + stroke(leafed(c, c, r), line, 1.2) + stroke(leafed(c, c, r - 3.4), line, 0.8) + fill(cross(c, c, 11, 1.7, 3.8), line) + ring(c, c, 1.5, `fill="${thread}"`) +
      corners(S, S, (x, y) => fill(petals(x, y, 3, 14, 4.2, 4, 0.125), shape) + stroke(petals(x, y, 3, 14, 4.2, 4, 0.125), line, 0.9) + ring(x, y, 1.8, `fill="${thread}"`)),
  };
}

const DRAW: Record<ClothId, (t: Tones) => Tile> = { roundels, pomegranate, vault, vine, lozenge, thorns, waves, crosses, curls, floor, scales, tracery };

export const clothTile = (id: ClothId, tones: Tones): Tile => DRAW[id](tones);

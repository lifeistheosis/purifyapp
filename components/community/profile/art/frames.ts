// Two of the four frames of the seasons (note 54): each one figure on one gold ring, told by its own outline at 40 px.
//   Nativity star     the star of the Nativity icon, in the bands of heaven: thick at the brow, thin at the foot
//   Dormition lilies  two stems of white lilies, crossed at the foot
// No rays and no light round a figure: what shines here is metal, and each shine has its own edge.
//
// Drawn as SVG text over the frame's 120 box (AvatarFrame.tsx), worked out once for each of two sizes: `fine` for a
// picture of 56 px and more, and a bolder, plainer one below that. "§" stands where the frame's own id goes. The gold
// (`§m`) is the frame's. What a figure has twice, a flower or a bud, is written once and used again, and none has a shadow,
// only its own dark edge: a page of posts carries many of these, and a filter is the dearest thing to draw (N47).

import type { Decoration } from "@/lib/profile/cosmetics";

import { RAD, bez, blade, even, f, on, ribbon, smooth, stops, type Curve, type Pt } from "./strokes";

export type SeasonFrame = Extract<Decoration, "nativity-star" | "dormition-lilies">;
type Art = { defs: string; art: string };

const DARK = "#5c4115";
const p4 = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number], d: readonly [number, number]): Curve => [
  { x: a[0], y: a[1] },
  { x: b[0], y: b[1] },
  { x: c[0], y: c[1] },
  { x: d[0], y: d[1] },
];

/** A part written once in the defs, drawn again here. */
const again = (part: string, how = "") => `<use href="#§${part}"${how && ` ${how}`}/>`;
/** The same, on the other side of the frame. */
const OTHER = 'transform="matrix(-1 0 0 1 120 0)"';

/** The thin gold ring they stand on: one drawn line, lit, with its engraved edge. */
const ring = (w: number) =>
  `<circle cx="60" cy="60" r="47.3" fill="none" stroke="#2c1e08" stroke-width="${f(w + 0.9)}" opacity=".55"/><circle cx="60" cy="60" r="47.3" fill="none" stroke="url(#§m)" stroke-width="${w}"/>`;

/** A ring that is thick on one side and thin on the other: the disc at `q` of the way from its inner bound to its outer. */
const bands = (inner: { cy: number; r: number }, outer: { cy: number; r: number }) => {
  const at = (q: number) => ({ cy: inner.cy + (outer.cy - inner.cy) * q, r: inner.r + (outer.r - inner.r) * q });
  const disc = (q: number) => {
    const c = at(q);
    return `M${f(60 - c.r)} ${f(c.cy)}a${f(c.r)} ${f(c.r)} 0 1 1 ${f(2 * c.r)} 0a${f(c.r)} ${f(c.r)} 0 1 1 ${f(-2 * c.r)} 0Z`;
  };
  return { at, disc };
};

// ── Nativity star ─────────────────────────────────────────────────────────

/** Gold by how much light a face of the star turns to the eye, -1 to 1. */
const starTone = (d: number): string => {
  const v = (d + 1) / 2;
  const ramp: readonly (readonly [number, readonly [number, number, number]])[] = [
    [0, [92, 60, 18]],
    [0.35, [163, 116, 45]],
    [0.62, [222, 176, 88]],
    [0.85, [250, 224, 158]],
    [1, [255, 246, 218]],
  ];
  let k = 0;
  while (k < ramp.length - 2 && v > ramp[k + 1][0]) k++;
  const [a, ca] = ramp[k];
  const [b, cb] = ramp[k + 1];
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return `rgb(${ca.map((x, i) => Math.round(x + (cb[i] - x) * t)).join(" ")})`;
};

/** A small star of eight equal points. */
const tinyStar = (x: number, y: number, R: number, rot: number) => {
  let d = "";
  for (let i = 0; i < 16; i++) {
    const p = on(i % 2 ? R * 0.36 : R, rot + i * 22.5, x, y);
    d += `${i ? "L" : "M"}${f(p.x)} ${f(p.y)}`;
  }
  return `<path d="${d}Z" fill="#f8e6b4"/>`;
};

/** The other stars: degrees from the brow, how far out in the band, how large. Each stands on both sides, not quite alike. */
const NIGHT: readonly (readonly [number, number, number])[] = [
  [20, 0.7, 1.05],
  [32, 0.79, 1.65],
  [46, 0.71, 1],
  [60, 0.78, 1.35],
  [77, 0.73, 0.9],
  [94, 0.77, 1.1],
  [114, 0.75, 0.75],
];

function star(fine: boolean): Art {
  // Its bounds share the foot, as the half circles of heaven do in the icon.
  const { at, disc } = bands({ cy: 60, r: 46.2 }, { cy: 56.4, r: 53.6 });
  const band = (a: number, b: number, fill: string) => `<path d="${disc(b)}${disc(a)}" fill="url(#§${fill})" fill-rule="evenodd"/>`;
  let s = band(0, 0.2, "n3") + band(0.2, 0.52, "n2") + band(0.52, 1, "n1");
  const lines: readonly (readonly [number, number])[] = fine ? [[0, 0.5], [0.2, 0.42], [0.52, 0.42], [1, 0.95]] : [[0, 0.7], [1, 1.5]];
  for (const [q, w] of lines) {
    const c = at(q);
    s += `<circle cx="60" cy="${f(c.cy)}" r="${f(c.r)}" fill="none" stroke="url(#§m)" stroke-width="${w}"/>`;
  }
  if (fine) {
    NIGHT.forEach(([a, q, R], i) => {
      for (const sgn of [-1, 1]) {
        const c = at(q);
        const p = on(c.r, -90 + sgn * (a + (sgn > 0 ? (i % 2 ? 2.5 : -2) : 0)), 60, c.cy);
        s += tinyStar(p.x, p.y, R, sgn * i * 7);
      }
    });
  }
  // The star: eight equal points, each cut to a ridge, lit from the upper left.
  const [cx, cy] = [60, 7.4];
  const R = fine ? 12.4 : 14.4;
  const r = R * (fine ? 0.37 : 0.42);
  let faces = "";
  const edge: Pt[] = [];
  for (let i = 0; i < 8; i++) {
    const a = -90 + i * 45;
    const tip = on(R, a, cx, cy);
    const left = on(r, a - 22.5, cx, cy);
    const right = on(r, a + 22.5, cx, cy);
    edge.push(left, tip);
    for (const [q, off] of [[left, -90], [right, 90]] as const) {
      const n = { x: Math.cos((a + off * 0.72) * RAD), y: Math.sin((a + off * 0.72) * RAD) };
      faces += `<path d="M${f(cx)} ${f(cy)}L${f(tip.x)} ${f(tip.y)}L${f(q.x)} ${f(q.y)}Z" fill="${starTone(n.x * -0.55 + n.y * -0.83)}"/>`;
    }
  }
  const o = `${edge.map((p, i) => `${i ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join("")}Z`;
  s += `<path d="${o}" fill="none" stroke="#0a1233" stroke-width="${fine ? 1.5 : 2}" stroke-linejoin="round" opacity=".85"/>`;
  s += `<g><path d="${o}" fill="#b98a3d" stroke="#4a3210" stroke-width=".5" stroke-linejoin="round"/>${faces}</g>`;
  const night = (id: string, a: string, m: number, b: string, c: string) =>
    `<linearGradient id="§${id}" x1=".2" y1="0" x2=".8" y2="1">${stops([[0, a], [m, b], [1, c]])}</linearGradient>`;
  return {
    defs: night("n1", "#17285c", 0.45, "#0c1740", "#0a1130") + night("n2", "#2f55a4", 0.5, "#1d3a80", "#142a60") + night("n3", "#86b1e6", 0.5, "#4c7cc4", "#2c5597"),
    art: s,
  };
}

// ── Dormition lilies ──────────────────────────────────────────────────────

const STEM = "#2f4629";

/** A petal along a curve: `back` for the ones behind, in their own shade. */
const petal = (fine: boolean, P: Curve, w: number, back: boolean, p = 1.3, q = 0.85) => {
  const half = (s: number) => w * Math.sin(Math.PI * Math.min(0.9995, 0.05 + 0.95 * s) ** p) ** q;
  const { d, lines } = blade(P, half, { at: even(fine ? 7 : 5), hatch: fine ? [[0.45, 0.16, 0.74], [-0.45, 0.16, 0.74]] : [] });
  const [a, b, c, e] = P;
  const rib = `M${f(a.x)} ${f(a.y)}C${f(b.x)} ${f(b.y)} ${f(c.x)} ${f(c.y)} ${f(e.x)} ${f(e.y)}`;
  return (
    `<path d="${d}" fill="url(#§${back ? "q" : "p"})" stroke="#7f8d78" stroke-width="${fine ? 0.3 : 0.5}" stroke-linejoin="round"/>` +
    (fine ? `<path d="${rib}" fill="none" stroke="#a3b08f" stroke-width=".26"/>${lines.map((l) => `<path d="${l}" fill="none" stroke="#b9c2b4" stroke-width=".18"/>`).join("")}` : "")
  );
};

// Drawn and shown nowhere until a priest has read it; a reader who wears the lilies sees them as they were (docs/plans/update-notes/community/profiles/README.md).
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function lilies(fine: boolean): Art {
  const R0 = 49.2;
  // An open lily, a little from above: three petals behind, the gold anthers, three in front.
  const flower =
    petal(fine, p4([-0.4, -1], [-1.4, -6.4], [-3.4, -12], [-7.8, -13.4]), 2.7, true) +
    petal(fine, p4([0.4, -1], [1.6, -6.2], [3.8, -11.4], [8.3, -12.5]), 2.7, true) +
    petal(fine, p4([0, -1], [0.1, -6.4], [0.3, -11.4], [0.9, -16.2]), 2.9, true) +
    `<g fill="none" stroke="#c9d3ae" stroke-width="${fine ? 0.36 : 0.6}" stroke-linecap="round"><path d="M0 -5C-.6 -8 -1.6 -10 -2.9 -11.6M0 -5C-.1 -8.4 -.4 -10.8 -.7 -12.9M0 -5C.5 -8 1.5 -10 2.7 -11.4"/></g>` +
    ([[-3, -11.9, -38], [-0.75, -13.3, -8], [2.8, -11.7, 40]] as const)
      .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${fine ? 0.52 : 0.9}" ry="${fine ? 1.15 : 1.4}" transform="rotate(${r + 62} ${x} ${y})" fill="url(#§m)" stroke="${DARK}" stroke-width=".14"/>`)
      .join("") +
    petal(fine, p4([-0.6, -0.4], [-2.6, -5], [-6.2, -9.9], [-10.4, -7]), 2.7, false) +
    petal(fine, p4([0.6, -0.4], [2.8, -4.8], [6.6, -9.4], [10.5, -6]), 2.7, false) +
    petal(fine, p4([0, 0.4], [0.2, -3.2], [0, -6.4], [-0.5, -9.4]), 3.1, false, 1.15, 0.7);
  const bud =
    petal(fine, p4([0, 0], [-0.9, -3.4], [-0.6, -6.8], [0.2, -10]), 1.75, false, 1, 0.8) +
    `<path d="M0 -.4C.4 -3.6 .5 -6.6 .2 -9.4" fill="none" stroke="#a9b894" stroke-width="${fine ? 0.3 : 0.5}"/>`;
  const leaf = (a: number, r: number, dir: number, len: number, w: number, bend: number) => {
    const p = on(r, a);
    const dx = Math.cos(dir * RAD);
    const dy = Math.sin(dir * RAD);
    const at = (t: number, b: number): Pt => ({ x: p.x + dx * len * t - dy * b * len, y: p.y + dy * len * t + dx * b * len });
    const P: Curve = [at(0, 0), at(0.33, bend * 0.6), at(0.68, bend), at(1, bend * 0.5)];
    const { d } = blade(P, (s) => w * Math.sin(Math.PI * Math.min(0.9995, 0.04 + 0.96 * s) ** 0.8), { at: even(5) });
    return `<path d="${d}" fill="url(#§l)" stroke="${STEM}" stroke-width="${fine ? 0.24 : 0.35}"/>${fine ? `<path d="${smooth(P)}" fill="none" stroke="#c4d3ac" stroke-width=".2" opacity=".7"/>` : ""}`;
  };
  const put = (part: "o" | "b", a: number, r: number, rot: number, k: number) => {
    const p = on(r, a);
    return again(part, `transform="translate(${f(p.x)} ${f(p.y)}) rotate(${f(rot)}) scale(${k})"`);
  };
  /** A short stalk that leaves the stem and turns to what it carries. */
  const stalk = (a0: number, a1: number, r1: number, w: number) => {
    const m = on(R0 + (r1 - R0) * 0.15, a0 + (a1 - a0) * 0.6);
    const P: Curve = [on(R0, a0), m, m, on(r1, a1)];
    return `<path d="${ribbon(even(4).map((t) => bez(P, t)), (t) => w * (1 - 0.3 * t))}" fill="url(#§l)" stroke="${STEM}" stroke-width="${fine ? 0.2 : 0.3}"/>`;
  };
  // One stem, climbing the left side: it starts right of the foot, so the two cross there, and ends in its bud. `v`
  // sets the right one a little apart from the left.
  const side = (v: number) => {
    const end = fine ? 232 : 222;
    const stem = even(14).map((t) => on(R0 + 3.6 * Math.max(0, 1 - t * 7) ** 2 + 0.35 * Math.sin(t * 9 + v), 79 + (end - 79) * t));
    if (!fine) {
      return (
        leaf(104, R0, 200, 15, 2.3, 0.18) +
        leaf(130, R0, 188, 14, 2.2, 0.2) +
        `<path d="${ribbon(stem, (t) => 1.05 * (1 - 0.35 * t))}" fill="url(#§l)" stroke="${STEM}" stroke-width=".3"/>` +
        put("b", end - 0.6, R0 - 0.2, 26, 1.15) +
        put("o", 178, 52, -18, 1.3)
      );
    }
    return (
      leaf(100, R0 + 0.3, 196, 11.5, 1.5, 0.2) +
      leaf(113, R0, 238, 8.5, 1.15, 0.16) +
      leaf(126, R0 + 0.2, 176, 11.5, 1.45, 0.2) +
      leaf(141, R0, 262, 8.5, 1.15, 0.14) +
      leaf(150, R0 + 0.3, 200, 10.5, 1.35, 0.2) +
      leaf(192, R0 + 0.3, 238, 9.5, 1.2, 0.18) +
      stalk(196, 206 + v * 0.4, 52.4, 0.55) +
      stalk(160, 172 + v * 0.4, 53, 0.6) +
      `<path d="${ribbon(stem, (t) => 0.72 * (1 - 0.42 * t))}" fill="url(#§l)" stroke="${STEM}" stroke-width=".22"/>` +
      put("b", end - 0.6, R0 - 0.2, end - 232 + 34, 0.86) +
      put("o", 206 + v * 0.4, 52.2, 2 + v, 0.76) +
      put("o", 172 + v * 0.4, 52.8, -24 + v, 1.02)
    );
  };
  const up = (id: string, s: Parameters<typeof stops>[0]) => `<linearGradient id="§${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-15">${stops(s)}</linearGradient>`;
  return {
    defs:
      up("p", [[0, "#b7c795"], [0.3, "#eef2e2"], [0.55, "#ffffff"], [1, "#ffffff"]]) +
      up("q", [[0, "#93a876"], [0.35, "#cfd8cc"], [0.7, "#eceff0"], [1, "#f8f9f9"]]) +
      `<linearGradient id="§l" x1="0" y1="0" x2="1" y2="1">${stops([[0, "#93ad78"], [0.5, "#5f7f4d"], [1, "#3d5a35"]])}</linearGradient><g id="§o">${flower}</g><g id="§b">${bud}</g>`,
    art: `${ring(fine ? 1.6 : 2)}<g><g ${OTHER}>${side(5)}</g>${side(0)}</g>`,
  };
}

// ── Each once, for each size ──────────────────────────────────────────────

// The lilies wait for a priest's word on their source. Take their one line out of here and a reader who wears them sees
// the lilies as they were (AvatarFrame.tsx keeps that drawing until his word); nothing else changes.
const DRAW: Partial<Record<Decoration, (fine: boolean) => Art>> = {
  "nativity-star": star,
};
const drawn = new Map<string, string>();

export const isSeasonFrame = (d: Decoration): d is SeasonFrame => d in DRAW;

/** A frame's inside, its defs with it, for a frame whose ids start with `id`. */
export function seasonFrame(kind: SeasonFrame, fine: boolean, id: string): string {
  const key = `${kind}${fine ? "+" : ""}`;
  let art = drawn.get(key);
  if (art === undefined) {
    const a = DRAW[kind]!(fine);
    art = `<defs>${a.defs}</defs>${a.art}`;
    drawn.set(key, art);
  }
  return art.replaceAll("§", id);
}

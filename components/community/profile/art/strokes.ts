// The strokes the profile's pieces are drawn with (note 54): a blade along a curve, as a quill or a graver leaves it,
// and a line that swells and thins. Plain geometry: no colour, nothing of the page.

export type Pt = { x: number; y: number };
export type Curve = readonly [Pt, Pt, Pt, Pt];

export const RAD = Math.PI / 180;

/** A number as a path carries it: two places, no "-0", no nought before the point. */
export const f = (n: number): string => {
  const s = (Math.round(n * 100) / 100).toString();
  return s === "-0" ? "0" : s.replace(/^(-?)0\./, "$1.");
};

/** Numbers one after another, with a space only where they would run together. */
const run = (ns: readonly number[]): string => ns.map(f).reduce((s, n) => s + (s === "" || n.startsWith("-") ? "" : " ") + n, "");

/** The point at `a` degrees on a circle of `r`. */
export const on = (r: number, a: number, cx = 60, cy = 60): Pt => ({ x: cx + r * Math.cos(a * RAD), y: cy + r * Math.sin(a * RAD) });

/** A cubic curve's point at `s`, with its direction and its normal. */
export function bez(P: Curve, s: number) {
  const [a, b, c, d] = P;
  const t = 1 - s;
  const x = t * t * t * a.x + 3 * t * t * s * b.x + 3 * t * s * s * c.x + s * s * s * d.x;
  const y = t * t * t * a.y + 3 * t * t * s * b.y + 3 * t * s * s * c.y + s * s * s * d.y;
  let dx = 3 * t * t * (b.x - a.x) + 6 * t * s * (c.x - b.x) + 3 * s * s * (d.x - c.x);
  let dy = 3 * t * t * (b.y - a.y) + 6 * t * s * (c.y - b.y) + 3 * s * s * (d.y - c.y);
  const l = Math.hypot(dx, dy) || 1;
  dx /= l;
  dy /= l;
  return { x, y, tx: dx, ty: dy, nx: -dy, ny: dx };
}

/** A smooth path through points. Each step is written from where the last one ended, which keeps the text short. */
export function smooth(pts: readonly Pt[]): string {
  const n = pts.length;
  const at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))];
  const two = (v: number) => Math.round(v * 100) / 100;
  let x = two(pts[0].x);
  let y = two(pts[0].y);
  let d = `M${run([x, y])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += `c${run([p1.x + (p2.x - p0.x) / 6 - x, p1.y + (p2.y - p0.y) / 6 - y, p2.x - (p3.x - p1.x) / 6 - x, p2.y - (p3.y - p1.y) / 6 - y, p2.x - x, p2.y - y])}`;
    x = two(p2.x);
    y = two(p2.y);
  }
  return d;
}

/** The same path without its first "move", to go on from where another ended. */
const onward = (d: string) => d.replace(/^M[^c]+/, "");

/** So many even steps along a curve, both its ends with them. */
export const even = (n: number): number[] => Array.from({ length: n + 1 }, (_, i) => i / n);

/**
 * A blade: its outline and, when asked, its engraved lines. `prof(s)` is the
 * half-width at `s` of the way along, and `at` the places its outline is taken
 * at; a line is [side, from, to], its side in parts of the half-width.
 */
export function blade(P: Curve, prof: (s: number) => number, { at = even(8), hatch = [] }: { at?: readonly number[]; hatch?: readonly (readonly [number, number, number])[] } = {}) {
  const L: Pt[] = [];
  const R: Pt[] = [];
  const n = at.length - 1;
  for (const s of at) {
    const p = bez(P, s);
    const w = prof(s);
    L.push({ x: p.x + p.nx * w, y: p.y + p.ny * w });
    R.push({ x: p.x - p.nx * w, y: p.y - p.ny * w });
  }
  const back = R.slice(0, n).reverse();
  const lines = hatch.map(([u, a, b]) => {
    const q: Pt[] = [];
    for (let i = 0; i <= 4; i++) {
      const s = a + ((b - a) * i) / 4;
      const p = bez(P, s);
      const w = prof(s) * u;
      q.push({ x: p.x + p.nx * w, y: p.y + p.ny * w });
    }
    return smooth(q);
  });
  return { d: `${smooth(L)}${onward(smooth([L[n], ...back]))}Z`, lines };
}

/** A line that swells and thins: a filled ribbon round its points, with its own half-width along the way. */
export function ribbon(pts: readonly Pt[], half: (t: number) => number): string {
  const n = pts.length;
  const L: Pt[] = [];
  const R: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / l;
    const ny = (b.x - a.x) / l;
    const w = half(i / (n - 1));
    L.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
    R.push({ x: pts[i].x - nx * w, y: pts[i].y - ny * w });
  }
  R.reverse();
  return `${smooth(L)}L${f(R[0].x)} ${f(R[0].y)}${onward(smooth(R))}Z`;
}

/** A gradient's stops, as text. */
export const stops = (s: readonly (readonly [number, string, number?])[]): string =>
  s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("");

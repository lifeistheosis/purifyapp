/**
 * A twisted cord along a path: the red cord a gift's box is tied with (components/gifts/TiedBox.tsx). A plain red line
 * reads as a line; it is the strands that make it a cord, each lying across it a little aslant and catching the light
 * on the side that faces it. So they are laid along the path here, once, and every run and loop is the same cord.
 *
 * Pure: lib/gifts/__tests__/cord.test.ts.
 */

/** How thick the cord is, and how far apart its strands lie. */
export const CORD = 8;
export const PITCH = 5;

type Point = [number, number];

/** A path of one move and cubic curves ("M0 0 C1 2 3 4 5 6"), as points close together. */
function along(d: string): Point[] {
  const n = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const out: Point[] = [];
  let a: Point = [n[0], n[1]];
  for (let i = 2; i + 5 < n.length; i += 6) {
    const [bx, by, cx, cy, ex, ey] = n.slice(i, i + 6);
    for (let k = 0; k <= 60; k++) {
      const t = k / 60;
      const u = 1 - t;
      out.push([u ** 3 * a[0] + 3 * u * u * t * bx + 3 * u * t * t * cx + t ** 3 * ex, u ** 3 * a[1] + 3 * u * u * t * by + 3 * u * t * t * cy + t ** 3 * ey]);
    }
    a = [ex, ey];
  }
  return out;
}

const n1 = (v: number) => String(+v.toFixed(1));

/** How a flat thing seen aslant falls on the screen: its own x to (a, b), and its own y to (c, d). */
export type Seen = readonly [a: number, b: number, c: number, d: number];
const FLAT: Seen = [1, 0, 0, 1];

/**
 * The strands of a cord along `d` and the light on them, each as one path to stroke, and how thick each is stroked.
 *
 * A cord is round: it is as thick, and its strands lie across it as they do, whichever way it runs. What is drawn on a
 * lid seen aslant is not: the end of a bow that lay across it was seen at two thirds of the end that came towards you
 * (2026-12-26). So on a thing `seen` aslant the cord is laid as it is seen, the same as a straight run down that thing.
 */
export function twist(d: string, thick = CORD, seen: Seen = FLAT): { strands: string; light: string; width: number; strand: number } {
  const [a, b, c, e] = seen;
  const flat = a * e - b * c;
  /** From the thing to the screen, and back. */
  const out = (x: number, y: number): Point => [a * x + c * y, b * x + e * y];
  const back = (x: number, y: number): Point => [(e * x - c * y) / flat, (a * y - b * x) / flat];
  // Half a strand, across the cord and along it; and the two as they are seen, on a cord seen as thick as the straight run.
  const half = [thick / 2 - 1.3, PITCH * 0.55];
  const down = Math.hypot(c, e);
  const across = (half[0] * flat) / down;
  const slant = half[1] * down;

  const points = along(d);
  const apart = PITCH * down;
  const total = points.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(...out(x - points[i - 1][0], y - points[i - 1][1])) : 0), 0);
  let strands = "";
  let light = "";
  let gone = 0;
  // The last strand lies all but at the end of it: the tip is round, and no bare stub shows past it.
  let next = (total - apart * 0.25) % apart;
  let [width, strand, many] = [0, 0, 0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [dx, dy] = [points[i][0] - ax, points[i][1] - ay];
    const [sx, sy] = out(dx, dy);
    const long = Math.hypot(sx, sy);
    if (!long) continue;
    const [tx, ty] = [sx / long, sy / long];
    const [nx, ny] = [-ty, tx];
    const [qx, qy] = back(nx * across + tx * slant, ny * across + ty * slant);
    // The light falls from the upper left: on the side of the strand that faces it.
    const side = nx * -0.5 + ny * -0.86 > 0 ? 0.62 : -0.62;
    const [fx, fy] = back(nx * across * side * 0.25, ny * across * side * 0.25);
    const [gx, gy] = back(nx * across * side + tx * slant * side, ny * across * side + ty * slant * side);
    for (; next <= gone + long + 1e-6; next += apart) {
      const x = ax + (dx * (next - gone)) / long;
      const y = ay + (dy * (next - gone)) / long;
      strands += `M${n1(x - qx)} ${n1(y - qy)}L${n1(x + qx)} ${n1(y + qy)}`;
      light += `M${n1(x + fx)} ${n1(y + fy)}L${n1(x + gx)} ${n1(y + gy)}`;
      width += long / Math.hypot(dx, dy) / down;
      strand += Math.hypot(...half) / Math.hypot(qx, qy);
      many++;
    }
    gone += long;
  }
  return { strands, light, width: (thick * width) / many, strand: (PITCH * strand) / many };
}

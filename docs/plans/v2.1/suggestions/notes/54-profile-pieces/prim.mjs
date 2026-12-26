// The one stroke everything is drawn with: a blade along a curve, as a quill or a graver leaves it.
export const f = (n) => { const s = (Math.round(n * 100) / 100).toString(); return s === "-0" ? "0" : s; };
export const RAD = Math.PI / 180;
export const on = (r, a, cx = 60, cy = 60) => ({ x: cx + r * Math.cos(a * RAD), y: cy + r * Math.sin(a * RAD) });

/** Cubic bezier point and its unit normal. */
export function bez(P, s) {
  const [a, b, c, d] = P, t = 1 - s;
  const x = t * t * t * a.x + 3 * t * t * s * b.x + 3 * t * s * s * c.x + s * s * s * d.x;
  const y = t * t * t * a.y + 3 * t * t * s * b.y + 3 * t * s * s * c.y + s * s * s * d.y;
  let dx = 3 * t * t * (b.x - a.x) + 6 * t * s * (c.x - b.x) + 3 * s * s * (d.x - c.x);
  let dy = 3 * t * t * (b.y - a.y) + 6 * t * s * (c.y - b.y) + 3 * s * s * (d.y - c.y);
  const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  return { x, y, tx: dx, ty: dy, nx: -dy, ny: dx };
}

/** A smooth path through points (Catmull-Rom as beziers). */
export function smooth(pts, closed = false) {
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += `C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d + (closed ? "Z" : "");
}

/**
 * A blade: outline, rib and, when asked, its engraved lines.
 * prof(s) is the half-width at s of the way along, `side` lets the two edges differ.
 */
export function blade(P, prof, { n = 9, from = 0, to = 1, tipRound = false, hatch = [], cup = 0 } = {}) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const s = from + ((to - from) * i) / n;
    const p = bez(P, s);
    const wl = prof(s, 1), wr = prof(s, -1);
    L.push({ x: p.x + p.nx * wl, y: p.y + p.ny * wl });
    R.push({ x: p.x - p.nx * wr, y: p.y - p.ny * wr });
  }
  const rev = R.slice(0, tipRound ? n + 1 : n).reverse();
  const left = smooth(L);
  const right = smooth([L[n], ...rev]).replace(/^M[^C]+/, "");
  const lines = hatch.map(([u, a, b]) => {
    const q = [];
    for (let i = 0; i <= 6; i++) {
      const s = a + ((b - a) * i) / 6;
      const p = bez(P, s);
      const w = u > 0 ? prof(s, 1) : prof(s, -1);
      q.push({ x: p.x + p.nx * w * u, y: p.y + p.ny * w * u });
    }
    return smooth(q);
  });
  return { d: `${left}${right}Z`, lines };
}

/** A stroke that swells and thins: a filled ribbon round a list of points with its own half-width at each. */
export function ribbon(pts, half) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, w = half(i / (n - 1), i);
    L.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
    R.push({ x: pts[i].x - nx * w, y: pts[i].y - ny * w });
  }
  R.reverse();
  return `${smooth(L)}L${f(R[0].x)} ${f(R[0].y)}${smooth(R).replace(/^M[^C]+/, "")}Z`;
}

import { f, RAD, on, bez, smooth, blade, ribbon } from "./prim.mjs";

export const GOLD = [[0, "#fff1c9"], [0.2, "#ecca7c"], [0.45, "#b98a3d"], [0.66, "#f2d998"], [0.84, "#c49647"], [1, "#86602a"]];
const DARK = "#5c4115";

const stops = (s) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("");

/** The thin gold ring all four stand on: one drawn line, lit, with its engraved edge. */
const ring = (id, r = 49, w = 1.5) => `
  <circle cx="60" cy="60" r="${r}" fill="none" stroke="#2c1e08" stroke-width="${w + 0.9}" opacity=".55"/>
  <circle cx="60" cy="60" r="${r}" fill="none" stroke="url(#${id}m)" stroke-width="${w}"/>`;

const cross3 = (x, y, h, fill, extra = "") => {
  const k = h / 176;
  return `<g transform="translate(${f(x - 50 * k)} ${f(y - 88 * k)}) scale(${k.toFixed(4)})" fill="${fill}" ${extra}><rect x="43" y="2" width="14" height="172" rx="3"/><rect x="24" y="22" width="52" height="12" rx="3"/><rect x="2" y="56" width="96" height="13" rx="3"/><rect x="24" y="131" width="52" height="12" rx="3" transform="rotate(18 50 137)"/></g>`;
};

// ── Paschal eggs ─────────────────────────────────────────────────────────
const egg = (w, a, b) => `M${f(-w)} 0A${f(w)} ${f(a)} 0 0 1 ${f(w)} 0A${f(w)} ${f(b)} 0 0 1 ${f(-w)} 0Z`;

function eggs({ id, fine }) {
  const defs = `
    <radialGradient id="${id}e" cx=".36" cy=".26" r=".86" fx=".32" fy=".2">${stops([[0, "#e5574a"], [0.28, "#bf2a2a"], [0.62, "#8a1219"], [0.88, "#55070d"], [1, "#6d1015"]])}</radialGradient>
    <radialGradient id="${id}g" cx=".5" cy=".5" r=".5">${stops([[0, "#fff", 0.75], [0.4, "#ffe9e0", 0.28], [1, "#ffd8cc", 0]])}</radialGradient>`;
  const one = (x, y, rot, w, a, b, dress) => `<g transform="translate(${x} ${y}) rotate(${rot})">
      <path d="${egg(w, a, b)}" fill="url(#${id}e)" stroke="#36060a" stroke-width=".45"/>
      ${dress}
      <ellipse cx="${f(-w * 0.34)}" cy="${f(-a * 0.5)}" rx="${f(w * 0.36)}" ry="${f(a * 0.34)}" fill="url(#${id}g)" transform="rotate(14 ${f(-w * 0.34)} ${f(-a * 0.5)})"/>
    </g>`;
  const ink = "#ffe6cc";
  // Two etched sprigs under the cross, as the scratched eggs carry them.
  const sprig = (sx) => {
    const P = [{ x: 0, y: 6.4 }, { x: 2.2 * sx, y: 6.3 }, { x: 4.4 * sx, y: 4.6 }, { x: 5.2 * sx, y: 1.6 }];
    let s = `<path d="M0 6.4C${f(2.2 * sx)} 6.3 ${f(4.4 * sx)} 4.6 ${f(5.2 * sx)} 1.6" fill="none" stroke="${ink}" stroke-width=".38" stroke-linecap="round"/>`;
    for (const [t, side] of [[0.3, 1], [0.5, -1], [0.66, 1], [0.84, -1], [1, 0]]) {
      const p = bez(P, t);
      const base = Math.atan2(p.ty, p.tx);
      const a = base + side * 0.85;
      const l = 2.1 - t * 0.5;
      const q = [{ x: p.x, y: p.y }, { x: p.x + Math.cos(a) * l * 0.35, y: p.y + Math.sin(a) * l * 0.35 }, { x: p.x + Math.cos(a) * l * 0.7, y: p.y + Math.sin(a) * l * 0.7 }, { x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l }];
      s += `<path d="${blade(q, (u) => 0.42 * Math.sin(Math.PI * u ** 0.8), { n: 4 }).d}" fill="${ink}"/>`;
    }
    return s;
  };
  const front = fine
    ? `<g opacity=".94">${cross3(0, -1.6, 12.4, ink)}${sprig(1)}${sprig(-1)}</g>`
    : cross3(0, -1.2, 14, ink);
  const side = (m) => fine
    ? `<g opacity=".8" fill="none" stroke="${ink}" stroke-width=".36"><path d="M${f(-6.4)} -1.4Q0 1.4 6.4 -1.4M-6.5 .8Q0 3.6 6.5 .8"/>${[-4.6, -2.6, -0.6, 1.4, 3.4].map((x) => `<path d="M${f(x)} ${f(-0.35 + 0.9 * (1 - (x / 6.4) ** 2))}q.9 -.9 1.7 0"/>`).join("")}</g>`
    : "";
  const k = fine ? 1 : 1.22;
  const art = `${ring(id, 49, fine ? 1.5 : 2.1)}
    <g ${fine ? `filter="url(#${id}s)"` : ""} transform="translate(60 108) scale(${k})">
      ${one(-12.2, -2, -25, 7, 10.4, 8, side(-1))}
      ${one(12.2, -2, 25, 7, 10.4, 8, side(1))}
      ${one(0, 0.4, 0, 8.3, 12.4, 9.3, front)}
    </g>`;
  return { defs, art };
}

// ── Nativity star ────────────────────────────────────────────────────────
function star({ id, fine }) {
  // The band of heaven: thick at the brow, thin at the foot, its bounds sharing the foot as the icon's half circles do.
  const outer = { cy: 56.4, r: 53.6 }, inner = { cy: 60, r: 46.2 };
  const at = (q) => ({ cy: inner.cy + (outer.cy - inner.cy) * q, r: inner.r + (outer.r - inner.r) * q });
  const disc = (q) => { const c = at(q); return `M${f(60 - c.r)} ${f(c.cy)}a${f(c.r)} ${f(c.r)} 0 1 1 ${f(2 * c.r)} 0a${f(c.r)} ${f(c.r)} 0 1 1 ${f(-2 * c.r)} 0Z`; };
  const band = (a, b, fill) => `<path d="${disc(b)}${disc(a)}" fill="${fill}" fill-rule="evenodd"/>`;
  const defs = `
    <linearGradient id="${id}n1" x1=".2" y1="0" x2=".8" y2="1">${stops([[0, "#17285c"], [0.45, "#0c1740"], [1, "#0a1130"]])}</linearGradient>
    <linearGradient id="${id}n2" x1=".2" y1="0" x2=".8" y2="1">${stops([[0, "#2f55a4"], [0.5, "#1d3a80"], [1, "#142a60"]])}</linearGradient>
    <linearGradient id="${id}n3" x1=".2" y1="0" x2=".8" y2="1">${stops([[0, "#86b1e6"], [0.5, "#4c7cc4"], [1, "#2c5597"]])}</linearGradient>`;
  let s = band(0, 0.2, `url(#${id}n3)`) + band(0.2, 0.52, `url(#${id}n2)`) + band(0.52, 1, `url(#${id}n1)`);
  for (const [q, w] of fine ? [[0, 0.5], [0.2, 0.42], [0.52, 0.42], [1, 0.95]] : [[0, 0.7], [1, 1.5]]) {
    const c = at(q);
    s += `<circle cx="60" cy="${f(c.cy)}" r="${f(c.r)}" fill="none" stroke="url(#${id}m)" stroke-width="${w}"/>`;
  }
  // The fixed stars, small and even, as a vault carries them.
  if (fine) {
    const c = at(0.76);
    for (let i = 1; i <= 6; i++) for (const sgn of [-1, 1]) {
      const a = -90 + sgn * (6 + i * 17.5);
      const p = on(c.r, a, 60, c.cy);
      s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(0.78 - i * 0.05)}" fill="#f6dfa2"/>`;
    }
  }
  // The star: eight equal points, each cut to a ridge, lit from the upper left.
  const cx = 60, cy = 8, R = fine ? 11 : 13.5, r = R * 0.43;
  const L = [-0.55, -0.83];
  const tone = (d) => {
    const v = (d + 1) / 2;
    const ramp = [[0, [92, 60, 18]], [0.35, [163, 116, 45]], [0.62, [222, 176, 88]], [0.85, [250, 224, 158]], [1, [255, 246, 218]]];
    let k = 0; while (k < ramp.length - 2 && v > ramp[k + 1][0]) k++;
    const [a, ca] = ramp[k], [b, cb] = ramp[k + 1], t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return `rgb(${ca.map((x, i) => Math.round(x + (cb[i] - x) * t)).join(" ")})`;
  };
  let st = "";
  const outline = [];
  for (let i = 0; i < 8; i++) {
    const a = -90 + i * 45;
    const tip = on(R, a, cx, cy), l = on(r, a - 22.5, cx, cy), rr = on(r, a + 22.5, cx, cy);
    outline.push(l, tip);
    for (const [q, off] of [[l, -90], [rr, 90]]) {
      const n = { x: Math.cos((a + off * 0.72) * RAD), y: Math.sin((a + off * 0.72) * RAD) };
      st += `<path d="M${f(cx)} ${f(cy)}L${f(tip.x)} ${f(tip.y)}L${f(q.x)} ${f(q.y)}Z" fill="${tone(n.x * L[0] + n.y * L[1])}"/>`;
    }
  }
  const o = outline.map((p, i) => `${i ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join("") + "Z";
  s += `<path d="${o}" fill="none" stroke="#0a1233" stroke-width="${fine ? 2.6 : 3}" stroke-linejoin="round" opacity=".8"/>`;
  s += `<g ${fine ? `filter="url(#${id}s)"` : ""}><path d="${o}" fill="#b98a3d" stroke="#4a3210" stroke-width=".5" stroke-linejoin="round"/>${st}</g>`;
  return { defs, art: s };
}

// ── Theophany dove ───────────────────────────────────────────────────────
function dove({ id, fine }) {
  const defs = `
    <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1">${stops([[0, "#dbe6f0"], [0.5, "#ffffff"], [1, "#eef4f9"]])}</linearGradient>
    <linearGradient id="${id}j" x1="0" y1="0" x2="0" y2="1">${stops([[0, "#bfe0ea"], [0.55, "#4e97b5"], [0.8, "#1f6488"], [1, "#0f3f5f"]])}</linearGradient>`;
  const LINE = "#6f8aa3";
  // The water: a band thick at the foot, its lines running together up the sides.
  const outer = { cy: 63.4, r: 52.4 }, inner = { cy: 60, r: 46.6 };
  const at = (q) => ({ cy: inner.cy + (outer.cy - inner.cy) * q, r: inner.r + (outer.r - inner.r) * q });
  const disc = (q) => { const c = at(q); return `M${f(60 - c.r)} ${f(c.cy)}a${f(c.r)} ${f(c.r)} 0 1 1 ${f(2 * c.r)} 0a${f(c.r)} ${f(c.r)} 0 1 1 ${f(-2 * c.r)} 0Z`; };
  let s = `<path d="${disc(1)}${disc(0)}" fill="url(#${id}j)" fill-rule="evenodd"/>`;
  const rows = fine ? [0.2, 0.42, 0.64, 0.86] : [0.35, 0.72];
  rows.forEach((q, i) => {
    const c = at(q), pts = [];
    const from = 14 + i * 3, to = 166 - i * 3, N = fine ? 110 : 60;
    for (let k = 0; k <= N; k++) {
      const u = k / N, a = from + (to - from) * u;
      const env = Math.sin(Math.PI * u);
      const r = c.r + (fine ? 0.62 : 1.1) * env * Math.sin((a * (fine ? 24 : 15)) * RAD + i * 1.9);
      pts.push(on(r, a, 60, c.cy));
    }
    s += `<path d="${ribbon(pts, (t) => (fine ? 0.3 : 0.55) * Math.sin(Math.PI * t) ** 0.6 + 0.02)}" fill="#eef9ff" opacity="${fine ? 0.92 : 0.95}"/>`;
  });
  const ci = at(0), co = at(1);
  s += `<circle cx="60" cy="${ci.cy}" r="${ci.r}" fill="none" stroke="url(#${id}m)" stroke-width="${fine ? 0.6 : 0.9}"/><circle cx="60" cy="${co.cy}" r="${co.r}" fill="none" stroke="url(#${id}m)" stroke-width="${fine ? 0.9 : 1.4}"/>`;

  // The dove, coming down, its wings laid along the ring.
  const feather = (x, y, dir, len, w, bend, p = 1.9, q = 0.62) => {
    const dx = Math.cos(dir * RAD), dy = Math.sin(dir * RAD), nx = -dy, ny = dx;
    const P = [0, 0.36, 0.72, 1].map((t, i) => { const b = bend * len * Math.sin(Math.PI * t * 0.5) ** 2 * (i ? 1 : 0); return { x: x + dx * len * t + nx * b, y: y + dy * len * t + ny * b }; });
    return blade(P, (u) => Math.max(0.12, w * Math.sin(Math.PI * Math.min(0.999, 0.06 + 0.94 * u) ** p) ** q), { n: 7 });
  };
  const rib = (x, y, dir, len, bend) => {
    const dx = Math.cos(dir * RAD), dy = Math.sin(dir * RAD), nx = -dy, ny = dx;
    const q = (t) => { const b = bend * len * Math.sin(Math.PI * t * 0.5) ** 2; return `${f(x + dx * len * t + nx * b)} ${f(y + dy * len * t + ny * b)}`; };
    return `M${q(0.12)}Q${q(0.5)} ${q(0.9)}`;
  };
  const sw = fine ? 0.3 : 0.5;
  const wing = (n, lens, w, opt = {}) => {
    let g = "";
    for (let i = n - 1; i >= 0; i--) {
      const t = i / (n - 1);
      const a = -86.5 + 43 * t;
      const p = on(47.4 + 1.5 * Math.sin(Math.PI * t * 0.85), a);
      const dir = a + (-14 + 82 * t ** 1.25);
      const len = lens(t);
      const bend = 0.1 + 0.06 * t;
      g += `<path d="${feather(p.x, p.y, dir, len, w * (1 - 0.12 * t), bend).d}" fill="${opt.fill ?? `url(#${id}f)`}" stroke="${LINE}" stroke-width="${sw}"/>`;
      if (opt.rib) g += `<path d="${rib(p.x, p.y, dir, len, bend)}" fill="none" stroke="${LINE}" stroke-width=".2" opacity=".8"/>`;
    }
    return g;
  };
  const lead = (() => {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(on(46.9 + 1.5 * Math.sin(Math.PI * t * 0.85), -88 + 45 * t)); }
    return `<path d="${ribbon(pts, (t) => 1.5 * (1 - t) ** 0.55 + 0.25)}" fill="#fff" stroke="${LINE}" stroke-width="${sw}"/>`;
  })();
  const oneWing = fine
    ? wing(15, (t) => 9.4 + 6.4 * t ** 1.5, 1.5, { rib: true }) + wing(11, (t) => 5.2 + 3.4 * t, 1.25) + wing(9, (t) => 2.7 + 1.5 * t, 1.15) + lead
    : wing(8, (t) => 10.5 + 6.5 * t ** 1.5, 2.3) + lead;
  let tail = "";
  const TN = fine ? 7 : 5;
  const order = [...Array(TN).keys()].sort((a, b) => Math.abs(b - (TN - 1) / 2) - Math.abs(a - (TN - 1) / 2));
  for (const i of order) {
    const k = i - (TN - 1) / 2;
    const dir = -90 + k * (54 / (TN - 1));
    const x = 60 + k * 0.35, y = 5;
    const len = 12.4 - Math.abs(k) * 0.5;
    tail += `<path d="${feather(x, y, dir, len, fine ? 1.75 : 2.4, 0.02 * k, 2.4, 0.5).d}" fill="url(#${id}f)" stroke="${LINE}" stroke-width="${sw}"/>`;
    if (fine) tail += `<path d="${rib(x, y, dir, len, 0.02 * k)}" fill="none" stroke="${LINE}" stroke-width=".2" opacity=".8"/>`;
  }
  const body = `<path d="M60 2.2C62.6 3.6 63.7 6.2 63.4 8.8C63.2 10.7 62.3 11.6 62.1 12.9C61.9 14.6 61 15.6 60 15.6C59 15.6 58.1 14.6 57.9 12.9C57.7 11.6 56.8 10.7 56.6 8.8C56.3 6.2 57.4 3.6 60 2.2Z" fill="#fff" stroke="${LINE}" stroke-width="${sw}"/>`;
  const beak = `<path d="M59.15 15.2L60 17.6L60.85 15.2Z" fill="#c98f5a" stroke="#7d5327" stroke-width=".2"/>`;
  const scales = fine ? `<g fill="none" stroke="${LINE}" stroke-width=".22" opacity=".75"><path d="M58.2 5.2q.9 .9 1.8 0q.9 .9 1.8 0M57.6 7q1.2 1 2.4 0q1.2 1 2.4 0M57.9 8.8q1.05 1 2.1 0q1.05 1 2.1 0"/></g><circle cx="58.75" cy="13.4" r=".34" fill="#2b3e50"/><circle cx="61.25" cy="13.4" r=".34" fill="#2b3e50"/>` : "";
  const bird = `${tail}${oneWing}<g transform="matrix(-1 0 0 1 120 0)">${oneWing}</g>${beak}${body}${scales}`;
  s += `<g ${fine ? `filter="url(#${id}s)"` : ""}>${bird}</g>`;
  return { defs, art: s };
}

// ── Dormition lilies ─────────────────────────────────────────────────────
function lilies({ id, fine }) {
  const defs = `
    <linearGradient id="${id}p" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-15">${stops([[0, "#b7c795"], [0.3, "#eef2e2"], [0.55, "#ffffff"], [1, "#ffffff"]])}</linearGradient>
    <linearGradient id="${id}q" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-15">${stops([[0, "#93a876"], [0.35, "#cfd8cc"], [0.7, "#eceff0"], [1, "#f8f9f9"]])}</linearGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1">${stops([[0, "#93ad78"], [0.5, "#5f7f4d"], [1, "#3d5a35"]])}</linearGradient>`;
  const OUT = "#7f8d78";
  const prof = (w, p = 1.3, q = 0.85) => (s) => w * Math.sin(Math.PI * Math.min(0.9995, 0.05 + 0.95 * s) ** p) ** q;
  const T = (P, w, back, p, q) => {
    const h = fine ? [[0.45, 0.16, 0.74], [-0.45, 0.16, 0.74]] : [];
    const { d, lines } = blade(P.map(([x, y]) => ({ x, y })), prof(w, p, q), { n: 8, hatch: h });
    const [a, b, c, e] = P;
    const ribd = `M${f(a[0])} ${f(a[1])}C${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])}`;
    return `<path d="${d}" fill="url(#${id}${back ? "q" : "p"})" stroke="${OUT}" stroke-width="${fine ? 0.3 : 0.5}" stroke-linejoin="round"/>` + (fine ? `<path d="${ribd}" fill="none" stroke="#a3b08f" stroke-width=".26"/>${lines.map((l) => `<path d="${l}" fill="none" stroke="#b9c2b4" stroke-width=".18"/>`).join("")}` : "");
  };
  // An open lily, a little from above: three petals behind, the gold anthers, three in front.
  const flower = `
    ${T([[-0.4, -1], [-1.4, -6.4], [-3.4, -12], [-7.8, -13.4]], 2.7, 1)}
    ${T([[0.4, -1], [1.6, -6.2], [3.8, -11.4], [8.3, -12.5]], 2.7, 1)}
    ${T([[0, -1], [0.1, -6.4], [0.3, -11.4], [0.9, -16.2]], 2.9, 1)}
    <g fill="none" stroke="#c9d3ae" stroke-width="${fine ? 0.36 : 0.6}" stroke-linecap="round"><path d="M0 -5C-.6 -8 -1.6 -10 -2.9 -11.6M0 -5C-.1 -8.4 -.4 -10.8 -.7 -12.9M0 -5C.5 -8 1.5 -10 2.7 -11.4"/></g>
    ${[[-3, -11.9, -38], [-0.75, -13.3, -8], [2.8, -11.7, 40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${fine ? 0.52 : 0.9}" ry="${fine ? 1.15 : 1.4}" transform="rotate(${r + 62} ${x} ${y})" fill="url(#${id}m)" stroke="${DARK}" stroke-width=".14"/>`).join("")}
    ${T([[-0.6, -0.4], [-2.6, -5], [-6.2, -9.9], [-10.4, -7]], 2.7, 0)}
    ${T([[0.6, -0.4], [2.8, -4.8], [6.6, -9.4], [10.5, -6]], 2.7, 0)}
    ${T([[0, 0.4], [0.2, -3.2], [0, -6.4], [-0.5, -9.4]], 3.1, 0, 1.15, 0.7)}`;
  const bud = `${T([[0, 0], [-0.9, -3.4], [-0.6, -6.8], [0.2, -10]], 1.75, 0, 1.0, 0.8)}<path d="M0 -.4C.4 -3.6 .5 -6.6 .2 -9.4" fill="none" stroke="#a9b894" stroke-width="${fine ? 0.3 : 0.5}"/>`;
  const leaf = (a, r, dir, len, w, bend) => {
    const p = on(r, a), dx = Math.cos(dir * RAD), dy = Math.sin(dir * RAD), nx = -dy, ny = dx;
    const P = [[0, 0], [0.33, bend * 0.6], [0.68, bend], [1, bend * 0.5]].map(([t, b]) => ({ x: p.x + dx * len * t + nx * b * len, y: p.y + dy * len * t + ny * b * len }));
    const { d } = blade(P, (s) => w * Math.sin(Math.PI * Math.min(0.9995, 0.04 + 0.96 * s) ** 0.8), { n: 6 });
    return `<path d="${d}" fill="url(#${id}l)" stroke="#2f4629" stroke-width="${fine ? 0.24 : 0.35}"/>` + (fine ? `<path d="${smooth(P)}" fill="none" stroke="#c4d3ac" stroke-width=".2" opacity=".7"/>` : "");
  };
  const put = (what, a, r, rot, k) => { const p = on(r, a); return `<g transform="translate(${f(p.x)} ${f(p.y)}) rotate(${rot}) scale(${k})">${what}</g>`; };
  // One side, the left: the stem climbs from the foot; the right is its mirror, set a little differently.
  const side = (v) => {
    const stemPts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; stemPts.push(on(50.4 + 0.7 * Math.sin(t * 7 + v), 84 + 150 * t)); }
    let g = `<path d="${ribbon(stemPts, (t) => (fine ? 0.62 : 0.95) * (1 - 0.45 * t))}" fill="url(#${id}l)" stroke="#2f4629" stroke-width="${fine ? 0.22 : 0.3}"/>`;
    if (fine) {
      g += leaf(104, 50.4, 178, 11, 1.25, -0.16) + leaf(116, 50.6, 246, 9.5, 1.15, 0.12) + leaf(130, 50.6, 196, 10.5, 1.25, -0.16) + leaf(143, 50.4, 268, 9, 1.1, 0.12) + leaf(156, 50.8, 216, 9, 1.1, -0.14) + leaf(203, 51, 252, 8, 1, -0.12);
      g += put(bud, 236 + v, 50.2, 32, 0.72) + put(flower, 211 + v, 50.6, 8 + v, 0.72) + put(flower, 172 + v, 50.8, -26 + v, 0.92);
    } else {
      g += leaf(116, 50.4, 186, 14, 2, -0.14) + leaf(140, 50.4, 214, 13, 2, -0.14);
      g += put(bud, 226, 50.4, 24, 1.05) + put(flower, 180, 50.8, -14, 1.18);
    }
    return g;
  };
  const art = `${ring(id, 49, fine ? 1.3 : 1.7)}<g ${fine ? `filter="url(#${id}s)"` : ""}><g transform="matrix(-1 0 0 1 120 0)">${side(3)}</g>${side(0)}</g>`;
  return { defs, art };
}

export const frames = { "pascha-eggs": eggs, "nativity-star": star, "theophany-dove": dove, "dormition-lilies": lilies };

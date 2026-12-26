// The mist of the front page's picture, taken off it so that it can move (2.1; scripts/art/front.mjs calls this).
//
// Nothing is made new. His picture stands in clear planes: a ridge behind the church with mist at its foot, the ground
// the church stands on with mist over it, and a dark hill in front. The mist is one light grey (MIST) laid over darker
// things, more here and less there; so how much of it lies on a pixel can be reckoned from the pixel and from the plane
// behind it, and taken off again. What is left is three still planes. The mist itself is laid out as strips that close
// on themselves, two for each plane, and put back at rest they give his picture again.
//
// The page lays them in this order (components/marketing/front/FrontMist.tsx): the ridge, the far mist, the church's foot
// and its ground, the near mist, the hill. So the far mist goes behind the church, and the near mist before its foot.

import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), "package.json"));
const sharp = require("sharp");

/** The mist's own grey, a little over the lightest of it in his picture (180). */
export const MIST = 205;
/**
 * The rows of his picture each layer stands in, all counted in steps of GUARD, so that every size of a file is parted at
 * the same shares of its height and the page needs one set of measures for all (app/globals.css, .mist-hero-mist).
 */
export const ROWS = { ridge: [1322, 1522], ground: [1262, 1702], hill: [1502, 1702], far: [1322, 1522], near: [1390, 1710] };
/** So many rows over and under each band repeat its own edge, so that none bleeds into the next. */
export const GUARD = 20;
/** One strip, in his pixels: as long as this, and its first column so far left of the church's middle. */
export const STRIP = { long: 4800, left: 2400, join: 520 };

const WALL = [817.5, 1506.5];
const STEP = [807.5, 1523.5];
const STEP_TOP = 1480;
const DOOR = [1112, 1298];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
/** A slow even waver between 0 and 1, the same each time. */
const waver = (x, seed, waves = [610, 270, 128]) => waves.reduce((a, w, i) => a + [0.5, 0.3, 0.2][i] * (0.5 + 0.5 * Math.sin((x / w) * 2 * Math.PI + seed * (1 + w / 97))), 0);

/** Evened out over a circle of `r`, in the rows from `a` to `b`. */
function soften(f, W, a, b, r, across = r) {
  const kernel = (q) => {
    const k = Array.from({ length: q * 4 + 1 }, (_, i) => Math.exp(-((i - q * 2) ** 2) / (q * q)));
    const sum = k.reduce((s, v) => s + v, 0);
    return k.map((v) => v / sum);
  };
  const [kx, ky] = [kernel(across), kernel(r)];
  const n = b - a;
  const t = new Float32Array(W * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < W; x++) {
    let v = 0;
    for (let i = 0; i < kx.length; i++) v += kx[i] * f[(y + a) * W + clamp(x + i - across * 2, 0, W - 1)];
    t[y * W + x] = v;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < W; x++) {
    let v = 0;
    for (let i = 0; i < ky.length; i++) v += ky[i] * t[clamp(y + i - r * 2, 0, n - 1) * W + x];
    f[(y + a) * W + x] = v;
  }
}

/** His picture (one byte to a pixel) in planes: `still(x, y)` for each, and how much mist lies where. */
export function takeApart(his, W, H) {
  // Without its grain, over pixels near in light alone, so no edge is softened.
  const s = new Float32Array(W * H);
  for (let y = 1230; y < H; y++) for (let x = 0; x < W; x++) {
    const o = his[y * W + x];
    let sum = 0;
    let n = 0;
    for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) {
      const p = his[clamp(y + j, 0, H - 1) * W + clamp(x + i, 0, W - 1)];
      if (Math.abs(p - o) < 14) {
        sum += p;
        n++;
      }
    }
    s[y * W + x] = sum / n;
  }
  const v = (x, y) => s[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)];

  // ── Where the planes meet, to a part of a pixel: where the light is half way between its two sides.
  const line = (from, to, lo, hi, most) => {
    const out = new Float32Array(W);
    let was = null;
    for (let x = from; x <= to; x++) {
      const a = was === null ? lo : Math.max(lo, Math.round(was) - most);
      const b = was === null ? hi : Math.min(hi, Math.round(was) + most);
      let best = -1e9;
      let at = a;
      for (let y = a; y <= b; y++) {
        let d = 0;
        for (let k = -6; k <= 6; k += 3) d += v(x + k, y - 3) + v(x + k, y - 2) - v(x + k, y + 2) - v(x + k, y + 3);
        if (d > best) [best, at] = [d, y];
      }
      const half = (v(x, at - 4) + v(x, at + 4)) / 2;
      let y = at - 4;
      while (y < at + 4 && v(x, y) > half) y++;
      const [p, q] = [v(x, y - 1), v(x, y)];
      was = p > q ? y - 1 + clamp((p - half) / (p - q)) : at;
      out[x] = was;
    }
    return out;
  };
  const even = (e, from, to, r) => {
    const o = e.slice();
    for (let x = from; x <= to; x++) {
      let sum = 0;
      let n = 0;
      for (let k = Math.max(from - x, -r); k <= Math.min(to - x, r); k++) {
        const w = 1 - Math.abs(k) / (r + 1);
        sum += e[x + k] * w;
        n += w;
      }
      o[x] = sum / n;
    }
    return o;
  };
  const rl = even(line(4, 800, 1270, 1352, 5), 4, 800, 10);
  const rr = even(line(1534, 2390, 1250, 1372, 5), 1534, 2390, 10);
  const crest = Float32Array.from({ length: W }, (_, x) => (x <= 800 ? rl[Math.max(4, x)] : x >= 1534 ? rr[Math.min(2390, x)] : mix(rl[800], rr[1534], (x - 800) / 734)));
  // At the church's foot the ground's line is hidden by the wall's own dark, and at the far right by the hill: joined up.
  const gl = even(line(4, 806, 1485, 1515, 14), 4, 806, 14);
  const gr = even(line(1526, 2190, 1485, 1515, 14), 1526, 2190, 14);
  const ground = Float32Array.from({ length: W }, (_, x) =>
    x <= 806 ? gl[Math.max(4, x)] : x >= 1526 ? gr[Math.min(2190, x)] + Math.max(0, x - 2190) * 0.016 : mix(gl[806], gr[1526], smooth(806, 1526, x)),
  );
  const top = even(line(760, 2396, 1500, 1790, 9), 760, 2396, 10);
  const hill = Float32Array.from({ length: W }, (_, x) => (x >= 760 ? top[Math.min(2396, x)] : top[760] + (760 - x) * 0.27));

  // ── The planes' own dark, under the mist.
  const ridgeDark = (y) => 62 + 16 * smooth(1440, 1495, y);
  const groundDark = (y) => mix(36, 25, smooth(1575, 1645, y));
  const wallDark = 3;
  const near = new Float32Array(W * H);
  const far = new Float32Array(W * H);

  // ── The mist on the ground, and before the church's foot.
  const [nearTop, nearFoot] = [1400, 1700];
  const seen = (x, y) => clamp((v(x, y) - groundDark(y)) / (MIST - groundDark(y)));
  const start = (x) => Math.ceil(ground[x]) + 7;
  const above = Float32Array.from({ length: W }, (_, x) => seen(x, Math.floor(Math.min(H - 1, hill[x])) - 8));
  const evened = even(above, 1000, W - 1, 34);
  const edgeOf = (x) => evened[x];
  for (let x = 0; x < W; x++) {
    const h = Math.floor(Math.min(H - 1, hill[x])) - 8;
    // Under the hill nobody sees it at rest: the mist of the open ground on the left, turned back and drawn out.
    const X = Math.round(x < 1000 ? x : 1000 - (x - 1000) * 0.62);
    for (let y = start(x); y < nearFoot; y++) {
      const t = x < 1000 ? 0 : smooth(h - 4, h + 56, y);
      const here = t < 1 ? (y <= h ? seen(x, y) : edgeOf(x)) : 0;
      near[y * W + x] = mix(here, seen(X, Math.max(y, start(X))), t) * (1 - smooth(1610, nearFoot - 2, y));
    }
  }
  // Its strength right under the ground's line, evened out: beside the church it stands up over the line as strong as that.
  const at = Float32Array.from({ length: W }, (_, x) => {
    let sum = 0;
    for (let k = 0; k < 12; k++) sum += near[(start(x) + k) * W + x];
    return sum / 12;
  });
  const calm = even(at, 0, W - 1, 40);
  // On the walls it is what is seen there, for they are all but black: clear of their edges, and of the door's own light.
  const [L, R] = [WALL[0] + 9, WALL[1] - 9];
  const onWall = (x, y) => {
    const see = (q) => clamp((v(Math.round(q), y) - wallDark) / (MIST - wallDark));
    return x > DOOR[0] && x < DOOR[1] ? mix(see(DOOR[0]), see(DOOR[1]), (x - DOOR[0]) / (DOOR[1] - DOOR[0])) : see(x);
  };
  // The wall keeps a part of its veil, still, so its foot never stands bare and black when the mist has gone by.
  const LAST = 1484;
  const PART = 0.6;
  for (let x = 0; x < W; x++) {
    const out = Math.max(0, L - x, x - R);
    const t = smooth(0, 190, out);
    const back = clamp(x < L ? 2 * L - x : x > R ? 2 * R - x : x, L, R);
    // Beside the church: how far it stands up over the ground's line.
    const tall = 18 + 66 * waver(x, 2.1);
    const s0 = start(x);
    for (let y = nearTop; y < s0; y++) {
      // Between the last clear row of the wall and the first of the ground is the church's own foot: joined up.
      const inside = t >= 1 ? 0 : y <= LAST ? PART * smooth(1402, LAST, y) * onWall(back, y) : mix(PART * onWall(back, LAST), at[x], smooth(LAST, s0, y));
      near[y * W + x] = mix(inside, calm[x] * smooth(ground[x] - tall, ground[x] + 6, y), t);
    }
  }
  soften(near, W, nearTop - 30, nearFoot + 30, 7, 9);

  // ── The mist behind the church, at the ridge's foot: what is left once the mist before it is off.
  const farTop = 1326;
  const under = (x, y) => (v(x, y) - MIST * near[y * W + x]) / (1 - near[y * W + x]);
  const [a, b] = [Math.floor(STEP[0] - 6), Math.ceil(STEP[1] + 6)];
  for (let x = 0; x < W; x++) {
    if (x > a && x < b) continue;
    for (let y = farTop; y < ROWS.far[1] + 20; y++) {
      const row = Math.min(y, Math.floor(ground[x]) - 6);
      // It begins under the ridge's own edge, so no sky is taken for mist.
      const from = Math.max(farTop, crest[x] + 6);
      far[y * W + x] = smooth(from, Math.max(1405, from + 48), y) * clamp((under(x, row) - ridgeDark(row)) / (MIST - ridgeDark(row)));
    }
  }
  // Behind the church nobody sees it at rest: each side's mist turned back on itself, one into the other.
  for (let x = a + 1; x < b; x++) {
    const t = smooth(a + 210, b - 210, x);
    for (let y = farTop; y < ROWS.far[1] + 20; y++) far[y * W + x] = mix(far[y * W + 2 * a - x], far[y * W + 2 * b - x], t);
  }
  soften(far, W, farTop - 24, ROWS.far[1] + 20, 6);

  // ── What is left: the planes, still. Beside a line each is carried on under it, so nothing of the other shows.
  const inChurch = (x, y) => (y >= STEP_TOP ? x > STEP[0] && x < STEP[1] : x > WALL[0] && x < WALL[1]);
  const off = (light, m) => (light - MIST * m) / (1 - m);
  const ridge = (x, y) => {
    // At the far right the hill stands before it: what is beside the hill, turned back.
    const X = x > 2200 && y > crest[4400 - x] + 8 ? 4400 - x : x;
    const row = Math.min(y, Math.floor(ground[X]) - 8);
    const side = (q) => Math.max(ridgeDark(row) - 8, off(under(q, row), far[row * W + q]));
    const [l, r] = row < STEP_TOP - 6 ? [Math.floor(WALL[0]) - 3, Math.ceil(WALL[1]) + 3] : [a, b];
    if (row < crest[X] + 4 || X <= l || X >= r) return X > l && X < r ? mix(side(l), side(r), (X - l) / (r - l)) : side(X);
    return mix(side(l), side(r), (X - l) / (r - l));
  };
  const fore = (x, y) => {
    if (inChurch(x, y) && y < ground[x]) return clamp(under(x, y), 0, 255);
    const row = Math.max(y, Math.ceil(ground[x]) + 8);
    if (x > 2230) return groundDark(row);
    return clamp(under(x, Math.min(row, Math.floor(hill[x]) - 8)), groundDark(row) - 2, groundDark(row) + 40);
  };
  const edge = (d, soft = 1) => clamp(d / (2 * soft) + 0.5);
  const foreIn = (x, y) => {
    const walls = Math.min(edge(x - WALL[0]), edge(WALL[1] - x));
    const low = Math.min(edge(x - STEP[0]), edge(STEP[1] - x), edge(y - STEP_TOP));
    return Math.max(edge(y - ground[x], 1.2), walls, low);
  };
  const hillIn = (x, y) => edge(y - hill[x], 1.4);
  return { near, far, ridge, fore, foreIn, hillIn, ground, hill, crest };
}

/** A field of his picture at a column that is a part of a pixel. */
const between = (f, x, y, W) => {
  const i = Math.min(W - 2, Math.floor(x));
  return mix(f(i, y), f(i + 1, y), x - i);
};

/** One picture out of several bands, `step` pixels to each GUARD of rows. */
async function bands(parts, width, step) {
  const rows = [];
  for (const { png, from, to } of parts) rows.push({ height: ((to - from) / GUARD) * step, data: null, png });
  for (const r of rows) r.data = await sharp(r.png).resize({ width, height: r.height, fit: "fill" }).ensureAlpha().raw().toBuffer();
  const total = rows.reduce((n, r) => n + r.height + 2 * step, 0);
  const out = Buffer.alloc(width * total * 4);
  let at = 0;
  for (const { data, height } of rows) for (let y = -step; y < height + step; y++) {
    const row = clamp(y, 0, height - 1) * width * 4;
    data.copy(out, at++ * width * 4, row, row + width * 4);
  }
  return sharp(out, { raw: { width, height: total, channels: 4 } }).png().toBuffer();
}
const grey = (width, height, light, alpha) => {
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    out[i] = out[i + 1] = out[i + 2] = clamp(Math.round(light(x, y)), 0, 255);
    out[i + 3] = clamp(Math.round(alpha(x, y) * 255), 0, 255);
  }
  return sharp(out, { raw: { width, height, channels: 4 } }).png({ compressionLevel: 3 }).toBuffer();
};

/** The three still planes of a cut whose columns stand at `cols` of his picture: `width` wide, `step` pixels to each GUARD. */
export async function stillPlanes(p, W, cols, width, step, deep) {
  const long = cols.length;
  const plane = async ([from, to], light, alpha) => ({
    from,
    to,
    png: await grey(long, to - from, (c, r) => deep(between(light, cols[c], from + r, W)), (c, r) => between(alpha, cols[c], from + r, W)),
  });
  return bands([await plane(ROWS.ridge, p.ridge, () => 1), await plane(ROWS.ground, p.fore, p.foreIn), await plane(ROWS.hill, () => 0, p.hillIn)], width, step);
}

/**
 * The four strips of mist, for both cuts: far and near, each in two, that go at two paces, so the mist changes as it
 * goes. At rest the two of a pair together are the whole. `cols` are the columns of the wide cut, `middle` the church's.
 */
export async function strips(p, W, cols, middle, step) {
  const { long, left, join } = STRIP;
  const first = middle - left;
  const field = (f) => (i, y) => {
    const at = (k) => between((x, r) => f[r * W + x], cols[first + k], y, W);
    // The end runs into what stands before the beginning, so the strip closes on itself.
    return i < long - join ? at(i) : mix(at(i), at(i - long), smooth(long - join, long - 4, i));
  };
  // Which of the two a wisp belongs to: slow shares that close on themselves too, and lean a little, as mist does.
  const share = (i, y, seed) => {
    const x = i + (y - 1500) * 1.1 + 26 * Math.sin(y / 31 + seed);
    return clamp(0.5 + 1.1 * (waver(x, seed, [long / 4, long / 7, long / 12]) - 0.5), 0.14, 0.86);
  };
  const strip = async (f, [from, to], seed, second) => ({
    from,
    to,
    png: await grey(long, to - from, () => MIST, (i, r) => {
      const w = share(i, from + r, seed);
      return 1 - (1 - clamp(f(i, from + r), 0, 0.98)) ** (second ? 1 - w : w);
    }),
  });
  const [far, near] = [field(p.far), field(p.near)];
  return bands(
    [await strip(far, ROWS.far, 1.3, false), await strip(far, ROWS.far, 1.3, true), await strip(near, ROWS.near, 4.2, false), await strip(near, ROWS.near, 4.2, true)],
    (long / GUARD) * step,
    step,
  );
}

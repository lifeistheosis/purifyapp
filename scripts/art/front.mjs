#!/usr/bin/env node
// The website's front page: his picture of the church in the mist (docs/brand/art/ref/mist-reference.jpg), cut by
// hand for a phone and for a computer.
//
//   node scripts/art/front.mjs [church|church-wide]      public/front/, each as AVIF and as WebP, at 1x and 2x
//   node scripts/art/front.mjs mist                      the layers its mist moves in (front-mist.mjs), the same way
//
// A new cut gets a new version in its name (VERSION): the browser keeps a versioned picture for a year.
//
// Nothing in it is made new. The church and the moon are his, pixel for pixel, on both. What a page needs round them
// is drawn out of the picture's own edges: more sky over the cross, for the top bar to stand on; the dark hill carried
// on to the left, so the words have a whole floor; and on a computer the empty sky and hills at the sides made longer,
// so the words have the dark of the sky beside the church.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { stillPlanes, strips, takeApart } from "./front-mist.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const sharp = require("sharp");
const SRC = path.join(ROOT, "docs/brand/art/ref/mist-reference.jpg");
const OUT = path.join(ROOT, "public/front");
const VERSION = "v1";

/** His picture's own measures, in its own pixels (2400 by 1792). */
export const HIS = { cross: 271, foot: 1497, church: [805, 1527], centre: 1200, moon: [1261, 1889] };
/** The hill's edge leaves his picture at its foot at this column. It is carried on to the left, falling less and less. */
const HILL = { x: 705, y: 1792, fall: 0.26, depth: 52, tone: 0 };
const hillEdge = (x) => HILL.y + HILL.depth * (1 - Math.exp((-HILL.fall / HILL.depth) * (HILL.x - x)));
/** Open country, sky and hills and nothing else: left of the first column, right of the second. */
const OPEN = [600, 2130];
/**
 * His darkest, the church's walls and the hill, are 8 to 12 of 255. The page draws the lighter of the picture and its
 * own ground, 16 on Dark, 5 on Candlelight, 0 on Black: so what is darker than 16 is taken down to nothing, and the
 * ground stands there on every palette with no edge to it. From 16 up the picture is his, untouched.
 */
const GROUND = 16;
const deep = (v) => (v >= GROUND ? v : Math.max(0, (v - 12) * 4));

/**
 * The two cuts, in his picture's pixels: from the row `top` to the row `foot`, with `left` and `right` pixels on each
 * side of the church's middle. The page needs `top`, `foot` and the shares to place it (components/marketing/front).
 */
export const CUTS = {
  // Taller than wide: the church in the middle, the moon whole at its shoulder.
  church: { top: -56, foot: 1856, left: 1700, right: 1700, one: [700, 1980], least: [0.5, 0.4], sizes: [560, 1120], still: [6, 12] },
  // Wide: the church at 59 in 100, the sky's own dark at its left.
  // Long enough at the sides for a low, wide window: a laptop's 1366 by 650.
  "church-wide": { top: -56, foot: 1856, left: 4500, right: 3100, one: [760, 1930], least: [0.42, 0.28], sizes: [940, 1500], still: [10, 16] },
};

/**
 * Which column of his picture stands at each column of the cut. Between `one[0]` and `one[1]` they are the same. Past
 * them each step grows shorter, down to `least` on each side, so the sky, the hills and the mist are drawn out; where
 * his picture ends, it is walked back the same way, and a hill that rose to the edge falls again after it.
 */
function columns({ left, right, one, least }, width) {
  const cols = new Float64Array(left + right);
  const walk = (from, to, step, end) => {
    let at = from === "a" ? one[0] : one[1];
    let way = step;
    let slow = 1;
    let turned = false;
    const least_ = from === "a" ? least[0] : least[1];
    for (let i = to; step > 0 ? i < end : i > end; i += step) {
      // Past his edge the steps grow again, so what is walked back is never a mirror of what it came from.
      slow = turned ? Math.min(0.8, slow + 0.0008) : Math.max(least_, slow - 0.0016);
      at += way * slow;
      // Between his picture's edge and open country: never back as far as the church, the moon or its light.
      const [lo, hi] = from === "a" ? [0, turned ? OPEN[0] : one[0]] : [turned ? OPEN[1] : one[1], width - 2];
      if (at <= lo || at >= hi) {
        way = -way;
        turned = true;
        at = Math.min(hi, Math.max(lo, at));
      }
      cols[i] = at;
    }
  };
  const start = left - (HIS.centre - one[0]);
  for (let x = one[0]; x <= one[1]; x++) if (start + x - one[0] < cols.length) cols[start + x - one[0]] = x;
  walk("a", start - 1, -1, -1);
  walk("b", start + (one[1] - one[0]) + 1, 1, cols.length);
  // The turn at his edge made round: each step evened with those near it. The church and the moon are not touched.
  const smooth = Float64Array.from(cols);
  const inner = [start, start + one[1] - one[0]];
  for (let i = 0; i < cols.length; i++) {
    if (i >= inner[0] && i <= inner[1]) continue;
    const reach = Math.min(160, i < inner[0] ? Math.min(i, inner[0] - i) : Math.min(cols.length - 1 - i, i - inner[1]));
    let sum = 0;
    for (let k = -reach; k <= reach; k++) sum += cols[i + k];
    smooth[i] = sum / (2 * reach + 1);
  }
  return { cols: smooth, start };
}

/** A small even noise, the same each time it is built: the grain a stretch had smeared, laid again. */
function noise(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32 - 0.5;
  };
}

async function cut(name, shape) {
  const { data: his, info } = await sharp(SRC).grayscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  // Along each row, his picture without its grain, for the parts that are drawn out (hills lie along a row, so they stay sharp).
  const calm = new Float32Array(W * H);
  const reach = 10;
  for (let y = 0; y < H; y++) {
    let sum = 0;
    for (let x = -reach; x <= reach; x++) sum += his[y * W + Math.max(0, x)];
    for (let x = 0; x < W; x++) {
      calm[y * W + x] = sum / (2 * reach + 1);
      sum += his[y * W + Math.min(W - 1, x + reach + 1)] - his[y * W + Math.max(0, x - reach)];
    }
  }
  // What his last rows are, evened out: the mist over the hill's edge, carried on under his picture's foot.
  const last = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    let sum = 0;
    let n = 0;
    for (let y = H - 24; y < H; y++) {
      // Left of the hill's edge at this row, and well clear of it.
      const end = Math.min(W - 1, x + 40, HILL.x - (H - y) * 2 - 61);
      for (let k = Math.max(0, x - 40); k <= end; k += 8) {
        sum += his[y * W + k];
        n++;
      }
    }
    last[x] = n ? sum / n : x ? last[x - 1] : HILL.tone;
  }
  const { cols } = columns(shape, W);
  const width = cols.length;
  const height = shape.foot - shape.top;
  const out = Buffer.alloc(width * height);
  const grain = noise(7);
  for (let r = 0; r < height; r++) {
    const y = r + shape.top;
    const row = Math.min(H - 1, Math.max(0, y)) * W;
    // The sky comes up out of nothing over its first rows.
    const rise = Math.min(1, r / 260);
    for (let c = 0; c < width; c++) {
      const x = cols[c];
      const i = Math.floor(x);
      const f = x - i;
      const kept = x >= shape.one[0] && x <= shape.one[1] && Number.isInteger(x);
      let v = kept ? his[row + i] : calm[row + i] * (1 - f) + calm[row + i + 1] * f + grain() * 2.4;
      if (y >= H) {
        // Under his picture's foot: the hill, its edge carried on to the left, and the last of the mist over it.
        const hill = x >= HILL.x ? 1 : Math.min(1, Math.max(0, (y - hillEdge(x)) / 3 + 0.5));
        v = (last[i] + grain() * 2.4) * (1 - hill) + HILL.tone * hill;
      }
      out[r * width + c] = Math.max(0, Math.min(255, Math.round(deep(v) * rise)));
    }
  }
  const whole = sharp(out, { raw: { width, height, channels: 1 } }).toColourspace("b-w").png({ compressionLevel: 3 });
  const png = await whole.toBuffer();
  const [one, two] = shape.sizes;
  for (const [size, tag] of [[one, ""], [two, "-2x"]]) {
    const at = sharp(png).resize({ height: size });
    const file = (ext) => path.join(OUT, `${name}${tag}.${VERSION}.${ext}`);
    await at.clone().avif({ quality: 88, effort: 5 }).toFile(file("avif"));
    await at.clone().webp({ quality: 92, effort: 6 }).toFile(file("webp"));
    const meta = await sharp(file("webp")).metadata();
    const kb = (ext) => (fs.statSync(file(ext)).size / 1024).toFixed(1);
    console.log(`${name}${tag}: ${meta.width}x${meta.height}, avif ${kb("avif")} KB, webp ${kb("webp")} KB`);
  }
}

/** The layers his mist moves in: the still planes of each cut, at both sizes, and the strips both cuts share. */
async function mist() {
  const { data: his, info } = await sharp(SRC).grayscale().raw().toBuffer({ resolveWithObject: true });
  const planes = takeApart(his, info.width, info.height);
  const save = async (name, png, avif, webp) => {
    const file = (ext) => path.join(OUT, `${name}.${VERSION}.${ext}`);
    await sharp(png).avif(avif).toFile(file("avif"));
    await sharp(png).webp(webp).toFile(file("webp"));
    const kb = (ext) => (fs.statSync(file(ext)).size / 1024).toFixed(1);
    const meta = await sharp(png).metadata();
    return `${name}: ${meta.width}x${meta.height}, avif ${kb("avif")} KB, webp ${kb("webp")} KB`;
  };
  for (const [name, shape] of Object.entries(CUTS)) {
    const { cols } = columns(shape, info.width);
    for (const [i, tag] of [[0, ""], [1, "-2x"]]) {
      const width = Math.round((cols.length * shape.sizes[i]) / (shape.foot - shape.top));
      const png = await stillPlanes(planes, info.width, cols, width, shape.still[i], deep);
      console.log(await save(`${name}${tag}-still`, png, { quality: 80, effort: 5 }, { quality: 88, alphaQuality: 90, effort: 6 }));
    }
  }
  const wide = CUTS["church-wide"];
  const png = await strips(planes, info.width, columns(wide, info.width).cols, wide.left, 5);
  console.log(await save("mist", png, { quality: 62, effort: 6 }, { quality: 70, alphaQuality: 70, effort: 6 }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv[2];
  for (const [name, shape] of Object.entries(CUTS)) if (!only || only === name) await cut(name, shape);
  if (!only || only === "mist") await mist();
}

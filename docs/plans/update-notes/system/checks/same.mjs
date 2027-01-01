// same.mjs <tag-before> <tag-after> [x,y,w,h] : are two sets of pictures the same, pixel for pixel? It pairs PICS/<before>-*.png with PICS/<after>-*.png (shoot.mjs and
// front.mjs write them), counts every pixel that differs by more than 2 of 255 in any channel, says where they stand, and lays them in red over the picture (PICS/same-*.png).
// For "must look exactly as before", and for "the build gives the drawing's own pixels". A box in CSS pixels at the pictures' own sharpness keeps the count to one part of the screen.
// Ends with 1 when anything differs. Take both sets with the same clock and less motion: REDUCE=1 node shoot.mjs ...
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { PICS, TREE } from "./lib.mjs";
const sharp = createRequire(`${TREE}/package.json`)("sharp"); const [a, b, box] = process.argv.slice(2); const SCALE = +(process.env.SCALE ?? 1);
const names = fs.readdirSync(PICS).filter((f) => f.startsWith(`${a}-`) && f.endsWith(".png")).map((f) => f.slice(a.length + 1)); const raw = (f) => sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let off = 0, none = 0;
if (!names.length) { console.log(`no picture begins with ${a}- in ${PICS}`); process.exit(2); }
for (const n of names.sort()) {
  const f = path.join(PICS, `${b}-${n}`); if (!fs.existsSync(f)) { console.log(`${n}: no after`); off++; continue; }
  const [p, q] = await Promise.all([raw(path.join(PICS, `${a}-${n}`)), raw(f)]); const { width: W, height: H } = p.info;
  if (W !== q.info.width || H !== q.info.height) { console.log(`${n}: ${W}x${H} before, ${q.info.width}x${q.info.height} after`); off++; continue; }
  const [bx, by, bw, bh] = box ? box.split(",").map((v) => Math.round(+v * SCALE)) : [0, 0, W, H]; const out = Buffer.from(q.data); let count = 0, most = 0, l = W, t = H, r = 0, d = 0;
  for (let y = by; y < Math.min(H, by + bh); y++) for (let x = bx; x < Math.min(W, bx + bw); x++) { const i = (y * W + x) * 3; const m = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2])); if (m > 2) { count++; most = Math.max(most, m); l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); d = Math.max(d, y); out[i] = 255; out[i + 1] = 0; out[i + 2] = 0; } }
  if (!count) { none++; continue; }
  off++; const say = (v) => Math.round(v / SCALE); console.log(`${n}: ${count} pixels differ (${((100 * count) / (W * H)).toFixed(2)}%), by ${most} at most, from ${say(l)},${say(t)} to ${say(r)},${say(d)}`); await sharp(out, { raw: { width: W, height: H, channels: 3 } }).png().toFile(path.join(PICS, `same-${b}-${n}`));
}
console.log(`${none} of ${names.length} the same`); process.exit(off ? 1 : 0);

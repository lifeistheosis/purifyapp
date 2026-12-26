// A moving WebP from stills. Each frame is painted over the one before, whole, wherever it changed at all.
//
// sharp can join stills itself, but its encoder (libwebp's) takes a pixel a few steps off for one that did not change:
// on a dark ground a faint ghost of the last screen stayed under the box. So each frame is encoded alone here, and
// the file is put together by hand (https://developers.google.com/speed/webp/docs/riff_container).
import fs from "node:fs";

const int = (n, bytes) => {
  const b = Buffer.alloc(bytes);
  b.writeUIntLE(n, 0, bytes);
  return b;
};
const chunk = (name, body) => Buffer.concat([Buffer.from(name), int(body.length, 4), body, Buffer.alloc(body.length % 2)]);

/** Where two frames differ, snapped out to even pixels as the format asks, or null. */
function changed(a, b, w, h) {
  let [left, top, right, foot] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) {
    const row = y * w * 3;
    if (a.compare(b, row, row + w * 3, row, row + w * 3) === 0) continue;
    if (y < top) top = y;
    foot = y;
    let l = 0;
    while (l < left * 3 && a[row + l] === b[row + l]) l++;
    left = Math.min(left, Math.floor(l / 3));
    let r = w * 3 - 1;
    while (r > right * 3 + 2 && a[row + r] === b[row + r]) r--;
    right = Math.max(right, Math.floor(r / 3));
  }
  if (foot < 0) return null;
  left -= left % 2;
  top -= top % 2;
  return { left, top, width: Math.min(w - left, right - left + 1), height: Math.min(h - top, foot - top + 1) };
}

/** `frames` are [png, ms]. Plays again and again. */
export async function moving(sharp, frames, file, { quality = 88 } = {}) {
  const { width: w, height: h } = await sharp(frames[0][0]).metadata();
  const kept = [];
  let last = null;
  let owed = 0;
  for (const [png, ms] of frames) {
    // Whole ms, what is left of one carried on to the next, so the film keeps the app's own time.
    owed += ms;
    const stands = Math.round(owed);
    owed -= stands;
    const raw = await sharp(png).removeAlpha().raw().toBuffer();
    const at = last ? changed(raw, last, w, h) : { left: 0, top: 0, width: w, height: h };
    last = raw;
    if (!at) {
      kept.at(-1).ms += stands;
      continue;
    }
    const still = await sharp(raw, { raw: { width: w, height: h, channels: 3 } }).extract(at).webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
    kept.push({ at, ms: stands, body: still.subarray(12) });
  }
  const parts = [
    chunk("VP8X", Buffer.concat([int(0x02, 4), int(w - 1, 3), int(h - 1, 3)])),
    chunk("ANIM", Buffer.concat([Buffer.from([0x13, 0x10, 0x10, 0xff]), int(0, 2)])),
    ...kept.map(({ at, ms, body }) => chunk("ANMF", Buffer.concat([int(at.left / 2, 3), int(at.top / 2, 3), int(at.width - 1, 3), int(at.height - 1, 3), int(ms, 3), int(0b10, 1), body]))),
  ];
  const all = Buffer.concat([Buffer.from("WEBP"), ...parts]);
  fs.writeFileSync(file, Buffer.concat([Buffer.from("RIFF"), int(all.length, 4), all]));
  return { width: w, height: h, frames: kept.length, seconds: kept.reduce((s, k) => s + k.ms, 0) / 1000, bytes: all.length + 8 };
}

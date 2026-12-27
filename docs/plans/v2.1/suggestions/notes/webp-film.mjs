// Puts an animated WebP together, for a drawing that moves (his page plays one by itself). ffmpeg's own takes a movement
// of a level or two a picture for no movement at all, and mist and smoke are just that.
//
// The first picture is whole. After it only the parts that change are sent, each at its own place and for its own time.
// No part may last under a sixtieth of a second: a browser plays one of 10 ms or less as a tenth of a second.
//
//   const film = new Film(780, 1238);
//   film.add(await encode(raw, 780, 1238, 90), { x: 0, y: 0, w: 780, h: 1238 }, 50);
//   film.add(await encode(cut(raw, 780, part), part.w, part.h, 90), part, 50);
//   film.save("moving.webp");
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(new URL("../../../../../package.json", import.meta.url));
const sharp = require("sharp");

const u24 = (n) => Buffer.from([n & 255, (n >> 8) & 255, (n >> 16) & 255]);

function chunk(id, data) {
  const head = Buffer.alloc(8);
  head.write(id, 0, "latin1");
  head.writeUInt32LE(data.length, 4);
  return Buffer.concat([head, data, Buffer.alloc(data.length % 2)]);
}

/** The picture's own data out of a still WebP, with what it lets through when it has that. */
function pictureIn(file) {
  const found = [];
  for (let at = 12; at < file.length; ) {
    const id = file.toString("latin1", at, at + 4);
    const n = file.readUInt32LE(at + 4);
    if (id === "ALPH" || id === "VP8 " || id === "VP8L") found.push(chunk(id, file.subarray(at + 8, at + 8 + n)));
    at += 8 + n + (n % 2);
  }
  if (!found.length) throw new Error("no picture in it");
  return Buffer.concat(found);
}

/** Raw pixels, three bytes each, as a lossy picture for `add`. Mist and smoke want a quality of 95: under it they step. */
export async function encode(raw, w, h, quality, effort = 5) {
  const still = sharp(raw, { raw: { width: w, height: h, channels: 3 } }).webp({ quality, effort, smartSubsample: true });
  return pictureIn(await still.toBuffer());
}

/** The same, seen only where `mask` (a byte a pixel) is not 0, over a ground that stands still. */
export async function encodeSeen(raw, mask, w, h, quality, effort = 5) {
  const still = sharp(seen(raw, mask), { raw: { width: w, height: h, channels: 4 } }).webp({ quality, alphaQuality: 100, effort, smartSubsample: true });
  return pictureIn(await still.toBuffer());
}

/**
 * Every pixel as it is; with a mask, those it lets through. For small things that cross a flat ground, flakes and snow:
 * a lossy part leaves a trail of a level or two where they were. Rounded to steps of 8 or 16 levels (never the ground
 * itself) they look the same and weigh no more than lossy ones.
 */
export async function encodeExact(raw, w, h, mask = null, effort = 5) {
  const still = sharp(mask ? seen(raw, mask) : raw, { raw: { width: w, height: h, channels: mask ? 4 : 3 } }).webp({ lossless: true, effort });
  return pictureIn(await still.toBuffer());
}

function seen(raw, mask) {
  const out = Buffer.alloc(mask.length * 4);
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    raw.copy(out, i * 4, i * 3, i * 3 + 3);
    out[i * 4 + 3] = 255;
  }
  return out;
}

export class Film {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.parts = [];
    this.over = false;
  }

  /** A picture at an even place, shown for `ms`; `over` when it lets what is under it through (a mask). */
  add(picture, { x, y, w, h }, ms, over = false) {
    if (x % 2 || y % 2) throw new Error("a part stands at an even place");
    this.over ||= over;
    this.parts.push(chunk("ANMF", Buffer.concat([u24(x / 2), u24(y / 2), u24(w - 1), u24(h - 1), u24(Math.round(ms)), Buffer.from([over ? 0 : 2]), picture])));
  }

  /** Writes it, going round for as long as it is seen. Returns its bytes. */
  save(file) {
    const size = Buffer.concat([Buffer.from([this.over ? 18 : 2, 0, 0, 0]), u24(this.width - 1), u24(this.height - 1)]);
    const body = Buffer.concat([Buffer.from("WEBP", "latin1"), chunk("VP8X", size), chunk("ANIM", Buffer.from([0, 0, 0, 255, 0, 0])), ...this.parts]);
    const riff = Buffer.alloc(8);
    riff.write("RIFF", 0, "latin1");
    riff.writeUInt32LE(body.length, 4);
    writeFileSync(file, Buffer.concat([riff, body]));
    return body.length + 8;
  }
}

/** A part of a picture `width` wide. */
export function cut(raw, width, { x, y, w, h }) {
  const out = Buffer.allocUnsafe(w * h * 3);
  for (let row = 0; row < h; row++) raw.copy(out, row * w * 3, ((y + row) * width + x) * 3, ((y + row) * width + x + w) * 3);
  return out;
}

/** Two pictures of one size laid over each other, `u` of the second. */
export function mix(a, b, u) {
  const out = Buffer.allocUnsafe(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] * (1 - u) + b[i] * u + 0.5;
  return out;
}

/** The smallest part, at an even place, that holds every pixel more than `levels` away; null when there is none. */
export function changed(a, b, width, height, levels = 1) {
  let [x0, x1, y0, y1] = [width, -1, height, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) <= levels) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  if (x1 < 0) return null;
  x0 -= x0 % 2;
  y0 -= y0 % 2;
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// The pictures of the three looks, cut again from the repository's own files. held.patch holds the code alone.
//
//   node docs/plans/v2.1/suggestions/notes/21-looks/pictures.mjs <the copy>/public/today-looks
//
// The two drawings of look A are the house's own (docs/brand/art/mist/picked/), cut for a phone and for a computer. The fade
// is in the file, counted fine and with its own grain, so no ring shows; the page lays it on its ground with "lighten", as
// the front page lays its church: nothing in it is darker than the page.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = fileURLToPath(new URL("../../../../../../", import.meta.url));
const sharp = createRequire(`${ROOT}package.json`)("sharp");
const OUT = (process.argv[2] ?? "public/today-looks").replace(/\/$/, "");
const P = `${ROOT}docs/brand/art/mist/picked/`;
const M = `${ROOT}public/shop/media/`;
mkdirSync(OUT, { recursive: true });
const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
async function make(name, file, { flip = false, cut, width, left = 0, right = 0, bottom = 0 }) {
  const height = Math.round((width * cut.height) / cut.width);
  // Each its own grain, so that the same picture comes out every time.
  let seed = 7;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  let s = sharp(P + file).extract(cut).greyscale().toColourspace("grey16");
  if (flip) s = s.flop();
  const { data, info } = await s.resize(width, height, { kernel: "lanczos3" }).raw({ depth: "ushort" }).toBuffer({ resolveWithObject: true });
  const px = new Uint16Array(data.buffer, data.byteOffset, data.length / 2);
  const out = Buffer.alloc(width * height);
  for (let y = 0; y < height; y++) {
    const down = bottom ? ease((height - 1 - y) / (height * bottom)) : 1;
    for (let x = 0; x < width; x++) {
      const across = (left ? ease(x / (width * left)) : 1) * (right ? ease((width - 1 - x) / (width * right)) : 1);
      const v = (px[(y * width + x) * info.channels] / 257) * down * across;
      out[y * width + x] = Math.min(255, Math.max(0, Math.round(v + (rnd() + rnd() - 1) * 1.6)));
    }
  }
  const f = await sharp(out, { raw: { width, height, channels: 1 } }).webp({ quality: 88 }).toFile(`${OUT}/${name}.webp`);
  console.log(name, width, height, Math.round(f.size / 1024) + " KB");
}
const whole = { left: 0, top: 0, width: 1024, height: 765 };
const low = { left: 0, top: 130, width: 1024, height: 765 };
await Promise.all([
  // First light: the monk on the rock, turned to look out to the light, away from the words.
  make("morning-wide", "onboarding-quiet.jpg", { flip: true, cut: whole, width: 1920, left: 0.3, bottom: 0.2 }),
  make("morning-wide-rtl", "onboarding-quiet.jpg", { cut: whole, width: 1920, right: 0.3, bottom: 0.2 }),
  make("morning", "onboarding-quiet.jpg", { flip: true, cut: { left: 300, top: 0, width: 640, height: 765 }, width: 1280, bottom: 0.34 }),
  // Nightfall: the church on the same kind of rock. The lower bar of its cross slants one way, so it is never turned.
  make("evening-wide", "empty-offline.jpg", { cut: low, width: 1920, left: 0.3, bottom: 0.2 }),
  make("evening-wide-rtl", "empty-offline.jpg", { cut: low, width: 1920, right: 0.24, bottom: 0.2 }),
  make("evening", "empty-offline.jpg", { cut: { left: 300, top: 60, width: 724, height: 865 }, width: 1280, bottom: 0.34 }),
]);

// The Nativity, the Royal Collection's panel: the shop's own copy, its board's dark edge cut off and its photograph
// lightened, as the day pages lightened theirs. Nothing in it is redrawn.
await sharp(`${M}nativity-of-christ-mounted.jpg`).extract({ left: 52, top: 44, width: 936, height: 1112 }).linear([2.14, 2.11, 1.78], [-14, -17, -11]).webp({ quality: 88 }).toFile(`${OUT}/nativity.webp`);
await sharp(`${M}anastasis-pascha-icon.jpg`).extract({ left: 20, top: 20, width: 898, height: 1160 }).webp({ quality: 88 }).toFile(`${OUT}/anastasis.webp`);
await sharp(`${M}dormition-of-the-theotokos-mounted.jpg`).webp({ quality: 88 }).toFile(`${OUT}/dormition.webp`);
// The whole board of the Sinai Pantocrator, for a tile whose foot holds words: his face stands clear above them.
await sharp(`${M}christ-pantocrator-mounted.jpg`).extract({ left: 26, top: 10, width: 576, height: 1150 }).webp({ quality: 88 }).toFile(`${OUT}/pantocrator.webp`);

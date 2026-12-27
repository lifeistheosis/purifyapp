// The pictures of Today's first screen, cut from the repository's own files into <the website>/public/today/.
//
//   node docs/plans/v2.1/desktop/today/pictures.mjs <the copy>/public/today [<a larger morning>] [<a larger evening>]
//
// The two drawings are the house's own (docs/brand/art/mist/picked/), 1024 wide. Nothing here makes a picture larger: each
// cut is written at the size the drawing has it in. When a larger drawing comes, of the same picture, it is named here in
// the small one's place, and every cut comes out larger by as much; then each file's version goes up by one (v2) here and
// in lib/today/firstScreen.ts, since a browser keeps the old.
//
// The fade is in the file, counted fine and with its own grain, so no ring shows; the page lays the picture on its night
// with "lighten", as the front page lays its church: nothing in it is darker than the page.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const sharp = createRequire(`${ROOT}package.json`)("sharp");
const [out = `${ROOT}public/today`, morning = `${ROOT}docs/brand/art/mist/picked/onboarding-quiet.jpg`, evening = `${ROOT}docs/brand/art/mist/picked/empty-offline.jpg`] = process.argv.slice(2);
const OUT = out.replace(/\/$/, "");
const MEDIA = `${ROOT}public/shop/media/`;
mkdirSync(OUT, { recursive: true });

const ease = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
/** Each cut is told in the 1024-wide drawing's own measure. */
async function make(name, file, { flip = false, cut, left = 0, right = 0, bottom = 0 }) {
  const by = (await sharp(file).metadata()).width / 1024;
  const at = Object.fromEntries(Object.entries(cut).map(([k, v]) => [k, Math.round(v * by)]));
  const { width, height } = at;
  // Each its own grain, so that the same picture comes out every time.
  let seed = 7;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  let s = sharp(file).extract(at).greyscale().toColourspace("grey16");
  if (flip) s = s.flop();
  const { data, info } = await s.raw({ depth: "ushort" }).toBuffer({ resolveWithObject: true });
  const px = new Uint16Array(data.buffer, data.byteOffset, data.length / 2);
  const grey = Buffer.alloc(width * height);
  for (let y = 0; y < height; y++) {
    const down = bottom ? ease((height - 1 - y) / (height * bottom)) : 1;
    for (let x = 0; x < width; x++) {
      const across = (left ? ease(x / (width * left)) : 1) * (right ? ease((width - 1 - x) / (width * right)) : 1);
      const v = (px[(y * width + x) * info.channels] / 257) * down * across;
      grey[y * width + x] = Math.min(255, Math.max(0, Math.round(v + (rnd() + rnd() - 1) * 1.6)));
    }
  }
  told(name, await sharp(grey, { raw: { width, height, channels: 1 } }).webp({ quality: 88 }).toFile(`${OUT}/${name}.webp`));
}
const told = (name, f) => console.log(name, f.width, f.height, `${Math.round(f.size / 1024)} KB`);
const whole = { left: 0, top: 0, width: 1024, height: 765 };
const low = { left: 0, top: 130, width: 1024, height: 765 };
await Promise.all([
  // First light: the monk on the rock, turned to look out to the light, away from the words.
  make("morning-wide.v1", morning, { flip: true, cut: whole, left: 0.3, bottom: 0.2 }),
  make("morning-wide-rtl.v1", morning, { cut: whole, right: 0.3, bottom: 0.2 }),
  make("morning.v1", morning, { flip: true, cut: { left: 300, top: 0, width: 640, height: 765 }, bottom: 0.34 }),
  // Nightfall: the church on the same kind of rock. The lower bar of its cross slants one way, so it is never turned.
  make("evening-wide.v1", evening, { cut: low, left: 0.3, bottom: 0.2 }),
  make("evening-wide-rtl.v1", evening, { cut: low, right: 0.24, bottom: 0.2 }),
  make("evening.v1", evening, { cut: { left: 300, top: 60, width: 724, height: 865 }, bottom: 0.34 }),
]);

// The icons are the shop's own copies (docs/licensing/SHOP_MEDIA.md). The Nativity, the Royal Collection's panel: its
// board's dark edge cut off and its photograph lightened, as the day pages lightened theirs. Nothing in it is redrawn.
const icon = async (name, s) => told(name, await s.webp({ quality: 82 }).toFile(`${OUT}/${name}.webp`));
await icon("nativity.v1", sharp(`${MEDIA}nativity-of-christ-mounted.jpg`).extract({ left: 52, top: 44, width: 936, height: 1112 }).linear([2.14, 2.11, 1.78], [-14, -17, -11]));
await icon("anastasis.v1", sharp(`${MEDIA}anastasis-pascha-icon.jpg`).extract({ left: 20, top: 20, width: 898, height: 1160 }));
await icon("dormition.v1", sharp(`${MEDIA}dormition-of-the-theotokos-mounted.jpg`));

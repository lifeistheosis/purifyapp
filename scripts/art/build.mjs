#!/usr/bin/env node
// Silver Night's pictures, from his Gemini picks (docs/brand/art/mist/picked/
// and the reference) to the app's own files: public/art/<place>.webp and .avif,
// the sizes the app draws them at. Only the pictures a surface uses are built;
// the plan and every prompt are docs/brand/art/PLAN.md.
//
//   node scripts/art/build.mjs [place ...]

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const sharp = require("sharp");
const ART = path.join(ROOT, "docs/brand/art");
const OUT = path.join(ROOT, "public/art");

/**
 * place: its source, the width it is saved at, and its version, which is in the
 * file's name (a changed picture gets a new name). On his phone a door is drawn
 * about 1110 pixels wide, the Bible's front page needs about 2000 and the Plus
 * page's head about 1455, so those two come from the larger masters
 * (docs/plans/v2.1/pictures/README.md). `quiet` and `rule` are shown to no
 * reader yet (ART_LIVE) and stand as they were built.
 */
export const SOURCES = {
  parish: ["ref/mist-reference.jpg", 1024, 2],
  history: ["mist/picked/discover-history.jpg", 1024, 2],
  councils: ["mist/picked/discover-councils.jpg", 1024, 2],
  chants: ["mist/picked/discover-chants.jpg", 1024, 2],
  shop: ["mist/picked/discover-shop.jpg", 1024, 2],
  start: ["mist/picked/discover-start.jpg", 1024, 2],
  reading: ["mist/picked/masthead-reading.jpg", 1024, 2],
  quiet: ["mist/picked/onboarding-quiet.jpg", 768, 1],
  rule: ["mist/picked/onboarding-daily-rule.jpg", 768, 1],
  saints: ["mist/picked/discover-saints.jpg", 1024, 2],
  theology: ["mist/picked/discover-theology.jpg", 1024, 2],
  calendar: ["mist/picked/discover-calendar.jpg", 1024, 2],
  walkthroughs: ["mist/picked/discover-walkthroughs.jpg", 1024, 2],
  chat: ["mist/picked/discover-chat.jpg", 1024, 2],
  plus: ["mist/large/plus-library.webp", 1440, 2],
  bible: ["mist/large/email-left-off.webp", 1720, 2],
  // Find a parish's church once more, for the page a friend is invited by (N28): there it is as wide as the screen and nearly
  // as high, so it comes from the original at the size his phone draws.
  come: ["ref/mist-reference.jpg", 1600, 2],
  // And the open door it walks up to when the friend says yes, from the larger master.
  door: ["mist/large/discover-start.webp", 1600, 2],
};

/**
 * The search's windows (components/search/SearchRest.tsx): one thing out of a drawing, cut once at the size a phone
 * shows it. Eight stand on a screen that opens under a finger, and the whole drawings are six times as many pixels to
 * get ready. place: its source, the middle of its subject (across and down), and how near it is taken.
 */
export const WINDOWS = {
  bible: ["docs/brand/art/mist/large/email-left-off.webp", 0.578, 0.5, 1],
  saints: ["docs/brand/art/mist/picked/discover-saints.jpg", 0.735, 0.47, 2.1],
  prayers: ["public/art/rule.v2.webp", 0.503, 0.33, 1.9],
  reading: ["docs/brand/art/mist/picked/masthead-reading.jpg", 0.63, 0.58, 2.1],
  theology: ["docs/brand/art/mist/picked/discover-theology.jpg", 0.505, 0.33, 1.25],
  councils: ["docs/brand/art/mist/picked/discover-councils.jpg", 0.5, 0.54, 1.75],
  history: ["docs/brand/art/mist/picked/discover-history.jpg", 0.475, 0.33, 1.2],
  shop: ["docs/brand/art/mist/picked/discover-shop.jpg", 0.515, 0.46, 1.3],
  // And for the app's other pages that have a drawing, which an answer wears beside its name.
  calendar: ["docs/brand/art/mist/picked/discover-calendar.jpg", 0.385, 0.42, 1.6],
  chants: ["docs/brand/art/mist/picked/discover-chants.jpg", 0.5, 0.44, 1.7],
  walkthroughs: ["docs/brand/art/mist/picked/discover-walkthroughs.jpg", 0.445, 0.46, 1.4],
  chat: ["docs/brand/art/mist/picked/discover-chat.jpg", 0.6, 0.56, 1.6],
  start: ["docs/brand/art/mist/picked/discover-start.jpg", 0.5, 0.44, 1.4],
  parish: ["docs/brand/art/ref/mist-reference.jpg", 0.545, 0.42, 1.2],
};
/** A window's size, and where it holds its subject from its top: over the name, which stands on the melted foot. */
const WINDOW = { width: 264, height: 352, held: 0.42 };

/**
 * Phones draw the AVIF of a door and of the Bible's page, and the WebP of the
 * Plus pages: the one they draw is saved to hold, the other is only for a
 * browser that cannot read it.
 */
const QUALITY = { plus: { webp: 94, avif: 60 } };
const USUAL = { webp: 82, avif: 88 };

/**
 * A fine grain, about two levels, always the same for the same picture: a dark
 * sky saved without one comes back in rings and blocks.
 */
function grain(pixels) {
  let seed = 11;
  const next = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const out = Buffer.alloc(pixels.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, Math.round(pixels[i] + (next() + next() - 1) * 2)));
  return out;
}

fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
await Promise.all(Object.entries(SOURCES).map(async ([place, [src, width, version]]) => {
  if (version === 1 || (only.length && !only.includes(place))) return;
  const quality = QUALITY[place] ?? USUAL;
  const name = `${place}.v${version}`;
  const { data, info } = await sharp(path.join(ART, src)).resize({ width, withoutEnlargement: true }).grayscale().toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
  const img = sharp(grain(data), { raw: { width: info.width, height: info.height, channels: info.channels } });
  await img.clone().webp({ quality: quality.webp }).toFile(path.join(OUT, `${name}.webp`));
  await img.clone().avif({ quality: quality.avif, effort: 6 }).toFile(path.join(OUT, `${name}.avif`));
  const kb = (f) => Math.round(fs.statSync(path.join(OUT, f)).size / 1024);
  console.log(`${name}: ${info.width}x${info.height}, webp ${kb(`${name}.webp`)} KB, avif ${kb(`${name}.avif`)} KB`);
}));

fs.mkdirSync(path.join(OUT, "window"), { recursive: true });
await Promise.all(Object.entries(WINDOWS).map(async ([place, [src, x, y, near]]) => {
  if (only.length && !only.includes(`window/${place}`)) return;
  const source = sharp(path.join(ROOT, src));
  const whole = await source.metadata();
  const height = Math.round(whole.height / near);
  const width = Math.round((height * WINDOW.width) / WINDOW.height);
  const within = (v, most) => Math.round(Math.min(Math.max(v, 0), most));
  const cut = { left: within(x * whole.width - width / 2, whole.width - width), top: within(y * whole.height - WINDOW.held * height, whole.height - height), width, height };
  const { data, info } = await source.extract(cut).resize(WINDOW.width, WINDOW.height).grayscale().toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
  const file = path.join(OUT, "window", `${place}.v1.webp`);
  await sharp(grain(data), { raw: { width: info.width, height: info.height, channels: info.channels } }).webp({ quality: 84, effort: 6 }).toFile(file);
  console.log(`window/${place}: ${WINDOW.width}x${WINDOW.height}, ${(fs.statSync(file).size / 1024).toFixed(1)} KB`);
}));

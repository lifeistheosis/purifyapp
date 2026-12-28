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
};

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

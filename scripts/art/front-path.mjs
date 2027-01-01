#!/usr/bin/env node
// The pictures of the front page under its first screen (components/marketing/front/path/), cut for it:
//
//   node scripts/art/front-path.mjs [name ...]      public/front/<name>.<version>.avif and .webp, and the same as -2x
//
//   chanters     his picture of two chanters at a stand, under Sing (docs/brand/art/mist/picked/discover-chants.jpg)
//   chalice      a chalice of the early 7th century, under Learn (docs/brand/art/path/chalice.jpg)
//   evangelist   St. Matthew writing his Gospel, under Learn (docs/brand/art/path/evangelist-matthew.jpg)
//   apostles     the Synaxis of the Twelve Apostles, under Learn, in the frame of the other two: History's picture of the
//                Council of Jerusalem, every head and foot in it (public/history/media/council-of-jerusalem.v2.jpg)
//   st-james, st-peter, st-mark, st-andrew      the four Apostles under his question, five wide by six tall, their eyes on
//                one line and their heads of one size
//   st-clement   St. Clement of Rome, on the wall under Discover: his halo whole, and little of the repair at the foot
//                (docs/brand/art/path/st-clement.jpg)
//   phone-paul   the app's page of the Apostle Paul in a plain body of our own, rendered in Blender (docs/brand/art/path/
//                phone-paul.webp; docs/plans/v2.1/suggestions/notes/64-front-page-rest/versions/phone/)
//
// What each is, and whose: docs/licensing/SECTION_MEDIA.md. Nothing in them is made new. His picture is 1024 wide, all
// there is of it; for a fine screen it is enlarged once here, and its own edges sharpened a little, which a browser does
// not do. It is grey, as the church over it is.
//
// Where most of a picture is one smooth dark, a file that saves hard leaves faint steps in it, seen on a good screen at
// night. Those (`grain`) keep their fine grain, by scripts/art/grain.py: it wants python3 with Pillow and numpy.
// The church's door is made with that tool as well, from docs/plans/v2.1/suggestions/notes/64-front-page-rest/versions/
// door/church.webp, and is not made here.
// A new cut gets a new version in its name: the browser keeps a versioned picture for a year.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const sharp = require("sharp");
const OUT = path.join(ROOT, "public/front");

const CUTS = [
  { name: "chanters", version: "v2", src: "docs/brand/art/mist/picked/discover-chants.jpg", widths: [1024, 1840], grey: true, grain: true, avif: [60, 56], webp: [86, 82] },
  { name: "chalice", src: "docs/brand/art/path/chalice.jpg", widths: [640, 1190], grain: true, avif: [60, 56], webp: [82, 78] },
  { name: "evangelist", src: "docs/brand/art/path/evangelist-matthew.jpg", widths: [640, 706], avif: [46, 46], webp: [74, 74] },
  { name: "apostles", src: "public/history/media/council-of-jerusalem.v2.jpg", crop: { left: 12, top: 122, width: 868, height: 914 }, widths: [640, 868], avif: [48, 46], webp: [76, 74] },
  { name: "st-james", src: "docs/brand/art/path/st-james.jpg", widths: [320], avif: [48], webp: [76] },
  { name: "st-peter", src: "public/covers/saints/apostle-peter.v1.jpg", crop: { left: 375, top: 14, width: 560, height: 672 }, widths: [320], avif: [48], webp: [76] },
  { name: "st-mark", src: "public/covers/authors/apostle-mark.v1.jpg", crop: { left: 83, top: 38, width: 470, height: 564 }, widths: [320], avif: [48], webp: [76] },
  { name: "st-andrew", src: "public/covers/saints/apostle-andrew.v1.jpg", crop: { left: 70, top: 15, width: 604, height: 725 }, widths: [320], avif: [48], webp: [76] },
  { name: "st-clement", src: "docs/brand/art/path/st-clement.jpg", crop: { left: 27, top: 0, width: 440, height: 550 }, widths: [440], avif: [42], webp: [70] },
  { name: "phone-paul", src: "docs/brand/art/path/phone-paul.webp", widths: [720, 1081], avif: [58, 54], webp: [84, 80] },
];

/** One cut at its sizes, as both kinds of file. */
async function make(cut) {
  const src = path.join(ROOT, cut.src);
  const own = cut.crop?.width ?? (await sharp(src).metadata()).width;
  for (const [i, width] of cut.widths.entries()) {
    let picture = sharp(src);
    if (cut.crop) picture = picture.extract(cut.crop);
    picture = picture.resize(width, null, { kernel: "lanczos3" });
    if (width > own) picture = picture.sharpen({ sigma: 1.5, m1: 0.4, m2: 1.5 });
    if (cut.grey) picture = picture.grayscale();
    const whole = await picture.png().toBuffer();
    const name = path.join(OUT, `${cut.name}${i ? "-2x" : ""}.${cut.version ?? "v1"}`);
    if (cut.grain) grained(whole, name, width, cut.avif[i], cut.webp[i]);
    else
      await Promise.all([
        sharp(whole).avif({ quality: cut.avif[i], effort: 6, chromaSubsampling: "4:2:0" }).toFile(`${name}.avif`),
        sharp(whole).webp({ quality: cut.webp[i], effort: 6 }).toFile(`${name}.webp`),
      ]);
    const { height } = await sharp(whole).metadata();
    const kb = (ext) => (fs.statSync(`${name}.${ext}`).size / 1024).toFixed(1);
    console.log(path.basename(name), `${width}x${height}`, `avif ${kb("avif")} KB`, `webp ${kb("webp")} KB`);
  }
}

/** With its grain. The tool also leaves a picture of one corner to look at, which stays out of public/. */
function grained(whole, name, width, avif, webp) {
  const at = fs.mkdtempSync(path.join(os.tmpdir(), "front-path-"));
  const png = path.join(at, "whole.png");
  fs.writeFileSync(png, whole);
  for (const [ext, quality] of [["avif", avif], ["webp", webp]]) {
    const file = path.join(at, `out.${ext}`);
    execFileSync("python3", ["-I", path.join(ROOT, "scripts/art/grain.py"), png, file, String(width), String(quality)]);
    fs.copyFileSync(file, `${name}.${ext}`);
  }
  fs.rmSync(at, { recursive: true, force: true });
}

// All of them, or those named: node scripts/art/front-path.mjs evangelist apostles
const named = process.argv.slice(2);
await Promise.all(CUTS.filter((cut) => !named.length || named.includes(cut.name)).map(make));

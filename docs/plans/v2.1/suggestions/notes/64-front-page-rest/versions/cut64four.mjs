// cut64four.mjs <folder of whole64.mjs> <folder of the private page> : the pieces of December 27, as light files for the private page.
//   Run from a checkout with node_modules, or give it as ROOT; p/ and sizes.json stand in the page's folder already (cut64.mjs)
//   the first part with its icons (a5), "Learn." with the chalice and with Christ of Sinai (learn5, learn1), and all from "Sing." to the app (rest)
import { createRequire } from "node:module"; import fs from "node:fs";
const [src, page] = process.argv.slice(2);
const sharp = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("sharp");
const list = JSON.parse(fs.readFileSync(`${page}/sizes.json`, "utf8"));
for (const [k, w] of [["phone", 1170], ["desk", 2200]]) for (const [look, name, from, to, quality] of [[5, "a5", "a", "learn", 90], [5, "learn5", "learn", "sing", 90], [1, "learn1", "learn", "sing", 88], [5, "rest", "sing", "app", 88]]) {
  const j = JSON.parse(fs.readFileSync(`${src}/${look}-${k}.json`, "utf8")), img = sharp(`${src}/${look}-${k}.png`, { limitInputPixels: false }), m = await img.metadata();
  const top = Math.round(j[from] * j.dpr), height = Math.round(j[to] * j.dpr) - top, file = `${k[0]}-${name}`;
  const i = await sharp(await img.extract({ left: 0, top, width: m.width, height }).png().toBuffer()).resize({ width: w, kernel: "lanczos3" }).webp({ quality, effort: 5, smartSubsample: true }).toFile(`${page}/p/${file}.webp`);
  list[file] = [i.width, i.height]; console.log(file, i.width, "x", i.height, Math.round(i.size / 1024), "KB");
}
fs.writeFileSync(`${page}/sizes.json`, JSON.stringify(list));

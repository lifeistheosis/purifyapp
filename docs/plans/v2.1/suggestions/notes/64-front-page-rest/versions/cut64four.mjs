// cut64four.mjs : the new first part (look 4) cut out of its whole pages, as light files for the private page
import { createRequire } from "node:module"; import fs from "node:fs";
const S = "/tmp/claude-0/s/240316660803/scratchpad";
const sharp = createRequire(`${S}/draw/package.json`)("sharp");
const list = JSON.parse(fs.readFileSync(`${S}/page64/sizes.json`, "utf8"));
for (const [k, w] of [["phone", 1170], ["desk", 2200]]) {
  const j = JSON.parse(fs.readFileSync(`${S}/w64four/4-${k}.json`, "utf8")), img = sharp(`${S}/w64four/4-${k}.png`, { limitInputPixels: false }), m = await img.metadata();
  const top = Math.round(j.a * j.dpr), height = Math.round(j.learn * j.dpr) - top, name = `${k[0]}-a4`;
  const i = await sharp(await img.extract({ left: 0, top, width: m.width, height }).png().toBuffer()).resize({ width: w, kernel: "lanczos3" }).webp({ quality: 90, effort: 5, smartSubsample: true }).toFile(`${S}/page64/p/${name}.webp`);
  list[name] = [i.width, i.height]; console.log(name, i.width, "x", i.height, Math.round(i.size / 1024), "KB");
}
fs.writeFileSync(`${S}/page64/sizes.json`, JSON.stringify(list));

import { createRequire } from "node:module"; import fs from "node:fs";
const sharp = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("sharp");
const S = process.env.WORK ?? ".", out = `${S}/page/p`; const list = JSON.parse(fs.readFileSync(`${S}/page/sizes.json`, "utf8"));
const save = async (name, p, o) => { const i = await p.webp({ effort: 5, smartSubsample: true, quality: 90, ...o }).toFile(`${out}/${name}.webp`); list[name] = [i.width, i.height]; console.log(name, i.width, "x", i.height, Math.round(i.size / 1024), "KB"); };
await save("d-door0", sharp(await sharp(`${S}/door/out/before-1440.png`).extract({ left: 0, top: 146, width: 2880, height: 1654 }).png().toBuffer()).resize({ width: 2200 }));
await save("p-door0", sharp(`${S}/door/out/before-390.png`).extract({ left: 0, top: 222, width: 1170, height: 1544 }));
for (const [k, w] of [["desk", 2200], ["phone", 1170]]) { const j = JSON.parse(fs.readFileSync(`${S}/w64/1-${k}.json`, "utf8")); const m = await sharp(`${S}/w64/1-${k}.png`, { limitInputPixels: false }).metadata();
  await save(`${k[0]}-discover`, sharp(await sharp(`${S}/w64/1-${k}.png`, { limitInputPixels: false }).extract({ left: 0, top: j.discover * j.dpr, width: m.width, height: (j.app - j.discover) * j.dpr }).png().toBuffer()).resize({ width: w })); }
fs.writeFileSync(`${S}/page/sizes.json`, JSON.stringify(list));

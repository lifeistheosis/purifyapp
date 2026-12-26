// cut64.mjs : the whole pages cut into the parts he can choose between, as light files for the private page
import { createRequire } from "node:module";
import fs from "node:fs";
const sharp = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("sharp");
const WORK = process.env.WORK ?? ".", src = `${WORK}/w64`, out = `${WORK}/page/p`;
const J = (t) => JSON.parse(fs.readFileSync(`${src}/${t}.json`, "utf8"));
const list = {};
async function cut(tag, name, from, to, { width, quality = 88, near = false }) {
  const { dpr } = J(tag);
  const img = sharp(`${src}/${tag}.png`, { limitInputPixels: false });
  const meta = await img.metadata();
  const top = Math.round(from * dpr), height = Math.min(Math.round(to * dpr), meta.height) - top;
  const file = `${out}/${name}.webp`;
  let p = img.extract({ left: 0, top, width: meta.width, height });
  if (width && width < meta.width) p = sharp(await p.png().toBuffer()).resize({ width, kernel: "lanczos3" });
  const info = await p.webp(near ? { nearLossless: true, quality: 70, effort: 5 } : { quality, effort: 5, smartSubsample: true }).toFile(file);
  list[name] = [info.width, info.height];
  console.log(name, info.width, "x", info.height, Math.round(info.size / 1024), "KB");
}
const P = { width: 1170 }, D = { width: 2200 };
for (const [k, opt, doorH] of [["phone", P, 514.67], ["desk", D, 827]]) {
  const one = J(`1-${k}`), s = k[0];
  await cut(`1-${k}`, `${s}-top`, 0, one.a, opt);
  for (const l of [1, 2, 3]) { const j = J(`${l}-${k}`); await cut(`${l}-${k}`, `${s}-a${l}`, j.a, j.learn, { ...opt, quality: 90 }); await cut(`${l}-${k}`, `${s}-b${l}`, j.app, j.said, { ...opt, quality: 90 }); }
  await cut(`1-${k}`, `${s}-mid`, one.learn, one.app, opt);
  await cut(`1-${k}`, `${s}-said`, one.said, one.close, opt);
  if (k === "desk") { const j = J("2-desk"); await cut("2-desk", "d-said2", j.said, j.close, opt); }
  await cut(`1-${k}`, `${s}-door1`, one.close, one.close + doorH, { ...opt, near: true });
  await cut(`1-${k}-night`, `${s}-door2`, one.close, one.close + doorH, { ...opt, near: true });
  await cut(`1-${k}`, `${s}-foot`, one.close + doorH, one.all, opt);
}
fs.writeFileSync(`${out}/../sizes.json`, JSON.stringify(list));

import { createRequire } from "node:module";
const sharp = createRequire("/home/user/today-round/package.json")("sharp");
const [dir, out, h, ...names] = process.argv.slice(2);
const H = +h, im = await Promise.all(names.map((n) => sharp(`${dir}/${n}.png`).resize({ height: H }).toBuffer({ resolveWithObject: true })));
let x = 0; const c = im.map((i) => { const o = { input: i.data, left: x, top: 0 }; x += i.info.width + 12; return o; });
await sharp({ create: { width: x, height: H, channels: 3, background: "#555" } }).composite(c).jpeg({ quality: 85 }).toFile(out);

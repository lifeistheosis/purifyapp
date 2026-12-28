// jpg.mjs <in> <out.jpg> [width] [left,top,width,height]: a picture for the page, under 300 KB.
import { createRequire } from "node:module"; import fs from "node:fs"; const sharp = createRequire("/home/user/web-new/package.json")("sharp");
const [i, o, w, box] = process.argv.slice(2); let s = sharp(i); if (box) { const [left, top, width, height] = box.split(",").map(Number); s = s.extract({ left, top, width, height }); } if (w && w !== "-") s = sharp(await s.png().toBuffer()).resize({ width: +w, withoutEnlargement: true });
const raw = await s.png().toBuffer(); for (const q of [84, 76, 68, 58, 48]) { await sharp(raw).jpeg({ quality: q, mozjpeg: true }).toFile(o); if (fs.statSync(o).size < 290_000) break; } console.log(o, fs.statSync(o).size);

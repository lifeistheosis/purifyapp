// side.mjs <out.png> <height> <picture>... : pictures of the walks laid side by side at one height, for the eye
import { createRequire } from "node:module"; const sharp = createRequire("/home/user/app-new/package.json")("sharp"); const P = "/home/user/122/pics"; const [out, H, ...f] = process.argv.slice(2); const h = +H; const parts = []; let x = 0;
for (const n of f) { const b = await sharp(n.startsWith("/") ? n : `${P}/${n}`).resize({ height: h }).png().toBuffer(); const m = await sharp(b).metadata(); parts.push({ input: b, left: x, top: 0 }); x += m.width + 8; }
await sharp({ create: { width: x, height: h, channels: 3, background: "#803" } }).composite(parts).png().toFile(out.startsWith("/") ? out : `${P}/${out}`); console.log(x, h);

// pictures.mjs <folder>: each PNG as a small WebP, in lines of base64 between two marks, for a reader who has the log alone.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const dir = process.argv[2], wide = Number(process.env.WIDE || 900);
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith(".png")).sort() : []) {
  const b = await sharp(path.join(dir, f)).resize({ width: wide, withoutEnlargement: true }).webp({ quality: 62 }).toBuffer();
  console.log(`PICTURE ${f} ${b.length}`);
  for (let t = b.toString("base64"), i = 0; i < t.length; i += 3000) console.log(`PIC ${t.slice(i, i + 3000)}`);
  console.log(`END ${f}`);
}

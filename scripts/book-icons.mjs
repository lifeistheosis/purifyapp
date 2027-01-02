// The small icons of the books' picker (note 4; components/bible/picker/): each book's own icon, as Listen shows it
// (lib/readAloud/covers.ts), cut small enough for the apps to carry. The icon itself is 1024px and stays on the website.
//   node scripts/book-icons.mjs        writes public/sections/books/<the icon's name>.avif for every one that is missing
// Their names, sources and rights are the covers' own: a small cut is the same picture, and adds none.
import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";

const FROM = "public/covers";
const TO = "public/sections/books";
/** 80px on the screen, at the sharpest phones we meet (3.3 for 1). */
const SIZE = 264;

fs.mkdirSync(TO, { recursive: true });
let made = 0;
for (const file of fs.readdirSync(FROM).filter((f) => /^[A-Za-z]+\.v\d+\.jpg$/.test(f))) {
  const to = path.join(TO, file.replace(/\.jpg$/, ".avif"));
  if (fs.existsSync(to)) continue;
  await sharp(path.join(FROM, file)).resize(SIZE, SIZE, { kernel: "lanczos3" }).avif({ quality: 40, effort: 7 }).toFile(to);
  made += 1;
}
const all = fs.readdirSync(TO).map((f) => fs.statSync(path.join(TO, f)).size);
console.log(`${made} made, ${all.length} in all, ${Math.round(all.reduce((a, b) => a + b, 0) / 1024)} KB`);

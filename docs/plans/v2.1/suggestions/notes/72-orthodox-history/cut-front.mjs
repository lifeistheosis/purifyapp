// The front's eight small pictures, five wide and six tall, cut from the event pictures the app already holds
// (public/history/media), and the Liturgy today, three wide and two tall, from its own file as Commons gives it at 1920 wide
// (README.md, "The Liturgy today"). Nothing in a picture is changed; none is enlarged.
//   node cut-front.mjs <repo> [<the Liturgy's photograph>]
import { createRequire } from "node:module";
import { mkdirSync, statSync } from "node:fs";
const [repo, liturgy] = process.argv.slice(2);
const sharp = createRequire(`${repo}/package.json`)("sharp");
const from = `${repo}/public/history/media/`, to = `${repo}/public/history/front/`;
mkdirSync(to, { recursive: true });
// slug: file, left, top, width; the height is six fifths of the width
const CUTS = {
  "great-persecution": ["great-persecution.v1.jpg", 330, 0, 562],
  "first-council-of-nicaea": ["first-council-of-nicaea.v1.jpg", 0, 40, 941],
  "triumph-of-orthodoxy": ["triumph-of-orthodoxy.v1.jpg", 0, 20, 943],
  "conversion-of-kievan-rus": ["conversion-of-kievan-rus.v1.jpg", 0, 20, 945],
  "great-schism-1054": ["great-schism-1054.v1.jpg", 170, 0, 833],
  "fall-of-constantinople": ["fall-of-constantinople-tavernier.v1.jpg", 0, 110, 809],
  "alaska-mission": ["alaska-mission.v1.jpg", 0, 200, 760],
  "bolshevik-persecution": ["bolshevik-persecution.v1.jpg", 260, 0, 562],
};
const W = 540, H = 648;
await Promise.all(Object.entries(CUTS).map(async ([slug, [file, left, top, width]]) => {
  const height = Math.round(width * 6 / 5);
  const cut = sharp(from + file).extract({ left, top, width, height }).resize(W, H);
  await cut.clone().avif({ quality: 48, effort: 6 }).toFile(`${to}${slug}.v1.avif`);
  await cut.clone().webp({ quality: 80, effort: 6 }).toFile(`${to}${slug}.v1.webp`);
  console.log(slug.padEnd(28), `${width}x${height}`, statSync(`${to}${slug}.v1.avif`).size, statSync(`${to}${slug}.v1.webp`).size);
}));
if (liturgy) {
  // below the hall's ceiling, down to the foot of the photograph
  const cut = sharp(liturgy).extract({ left: 310, top: 366, width: 1600, height: 1067 }).resize(1280, 853);
  await cut.clone().avif({ quality: 50, effort: 6 }).toFile(`${to}liturgy-today.v1.avif`);
  await cut.clone().webp({ quality: 80, effort: 6 }).toFile(`${to}liturgy-today.v1.webp`);
  console.log("liturgy-today".padEnd(28), "1600x1067", statSync(`${to}liturgy-today.v1.avif`).size, statSync(`${to}liturgy-today.v1.webp`).size);
}

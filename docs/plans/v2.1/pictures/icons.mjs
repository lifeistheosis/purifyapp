// The icons cut anew from a larger copy of the very same picture that the
// repository already keeps. No model touches an icon: each cut was found by
// laying the small file over the large one (SIFT and one similarity, no turn),
// so the crop is the old crop, only with more of its own pixels.
//
//   node docs/plans/v2.1/pictures/icons.mjs <out folder> [name ...]
//
// It never enlarges: a cut smaller than the width asked for stays at its own.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const P = "public";
/** out: [the old file, the larger copy, left, top, width, height in it, width to save, quality]. */
export const CUTS = {
  "saints/icons/theotokos.v2.jpg": ["saints/icons/theotokos.jpg", "icons/prayer/theotokos-of-vladimir.jpg", 0, 0, 456, 681, 456, 82],
  "audio/art/vladimir.v2.jpg": ["audio/art/vladimir.v1.jpg", "covers/saints/theotokos.v1.jpg", 0, 40, 1088, 1088, 1088, 80],
  // By their days, January first.
  "saints/icons/seraphim-of-sarov.v3.jpg": ["saints/icons/seraphim-of-sarov.v2.jpg", "covers/share/authors/seraphim-of-sarov.v1.jpg", 44, 0, 1301, 1734],
  "saints/icons/athanasius-the-great.v4.jpg": ["saints/icons/athanasius-the-great.v3.jpg", "covers/share/authors/athanasius-the-great.v1.jpg", 34, 0, 978, 1305],
  "saints/icons/macarius-the-great.v2.jpg": ["saints/icons/macarius-the-great.jpg", "covers/share/icons/macarius-the-great.jpg", 0, 0, 1280, 1763],
  "saints/icons/apostle-peter.v3.jpg": ["saints/icons/apostle-peter.v2.jpg", "covers/saints/apostle-peter.v1.jpg", 31, 0, 908, 1210],
  "saints/icons/meletius-of-antioch.v3.jpg": ["saints/icons/meletius-of-antioch.v2.jpg", "covers/share/authors/meletius-of-antioch.v1.jpg", 38, 0, 1105, 1474],
  "saints/icons/eustathius-of-antioch.v3.jpg": ["saints/icons/eustathius-of-antioch.v2.jpg", "covers/share/authors/eustathius-of-antioch.v1.jpg", 31, 0, 893, 1191],
  "saints/icons/gregory-the-dialogist.v3.jpg": ["saints/icons/gregory-the-dialogist.v2.jpg", "covers/share/authors/gregory-the-dialogist.v1.jpg", 36, 0, 1040, 1386],
  "saints/icons/gregory-palamas.v3.jpg": ["saints/icons/gregory-palamas.v2.jpg", "covers/share/authors/gregory-palamas.v1.jpg", 49, 1, 1439, 1918],
  "saints/icons/mary-of-egypt.v3.jpg": ["saints/icons/mary-of-egypt.v2.jpg", "covers/share/authors/mary-of-egypt.v1.jpg", 40, 0, 1172, 1562],
  "saints/icons/apostle-james-zebedee.v3.jpg": ["saints/icons/apostle-james-zebedee.v2.jpg", "covers/share/authors/apostle-james-zebedee.v1.jpg", 32, 0, 936, 1247],
  "saints/icons/florian-of-lorch.v3.jpg": ["saints/icons/florian-of-lorch.v2.jpg", "covers/share/authors/florian-of-lorch.v1.jpg", 41, 1, 1168, 1557],
  "saints/icons/arsenius-the-great.v2.jpg": ["saints/icons/arsenius-the-great.jpg", "covers/share/icons/arsenius-the-great.jpg", 0, 0, 960, 1358],
  "saints/icons/apostle-john.v3.jpg": ["saints/icons/apostle-john.v2.jpg", "covers/saints/apostle-john.v1.jpg", 31, 0, 915, 1220],
  "saints/icons/jerome-of-stridon.v3.jpg": ["saints/icons/jerome-of-stridon.v2.jpg", "covers/share/authors/jerome-of-stridon.v1.jpg", 39, 0, 1125, 1500],
  "saints/icons/apostle-jude.v3.jpg": ["saints/icons/apostle-jude.v2.jpg", "covers/share/authors/apostle-jude.v1.jpg", 30, 0, 875, 1166],
  "saints/icons/apostle-paul.v3.jpg": ["saints/icons/apostle-paul.v2.jpg", "covers/saints/apostle-paul.v1.jpg", 30, 0, 885, 1180],
  "saints/icons/mary-magdalene.v3.jpg": ["saints/icons/mary-magdalene.v2.jpg", "covers/share/authors/mary-magdalene.v1.jpg", 45, 0, 1298, 1731],
  "saints/icons/seven-sleepers-of-ephesus.v2.jpg": ["saints/icons/seven-sleepers-of-ephesus.jpg", "covers/share/icons/seven-sleepers-of-ephesus.jpg", 0, 1, 1080, 1585],
  "saints/icons/apostle-matthias.v3.jpg": ["saints/icons/apostle-matthias.v2.jpg", "covers/share/authors/apostle-matthias.v1.jpg", 31, 0, 900, 1200],
  "saints/icons/hilarion-the-great.v2.jpg": ["saints/icons/hilarion-the-great.jpg", "covers/share/icons/hilarion-the-great.jpg", 0, 0, 1440, 1920],
  "saints/icons/apostle-matthew.v3.jpg": ["saints/icons/apostle-matthew.v2.jpg", "covers/share/authors/apostle-matthew.v1.jpg", 49, 1, 1439, 1918],
  "saints/icons/spyridon-of-trimythous.v3.jpg": ["saints/icons/spyridon-of-trimythous.v2.jpg", "covers/share/authors/spyridon-of-trimythous.v1.jpg", 40, 0, 1162, 1550],
};
/** A saint's page draws the picture 548 of his phone's pixels wide: 450 is stretched 1.22 times. */
const WIDE = 450;
const QUALITY = 80;

const [out, ...names] = process.argv.slice(2);
for (const [to, [old, from, left, top, width, height, wide = WIDE, quality = QUALITY]] of Object.entries(CUTS)) {
  if (names.length && !names.some((n) => to.includes(n))) continue;
  const file = path.join(out, to);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const meta = await sharp(path.join(P, from)).metadata();
  const cut = { left, top, width: Math.min(width, meta.width - left), height: Math.min(height, meta.height - top) };
  await sharp(path.join(P, from)).extract(cut).resize({ width: wide, withoutEnlargement: true }).jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:2:0" }).toFile(file);
  const made = await sharp(file).metadata();
  // The old file against the new one brought down to it: the same picture, the same tone.
  const was = fs.existsSync(path.join(P, old)) ? path.join(P, old) : null;
  let off = "";
  if (was) {
    const m = await sharp(was).metadata();
    const [a, b] = await Promise.all([was, file].map((f) => sharp(f).resize(m.width, m.height, { fit: "fill" }).blur(1.2).removeAlpha().toColourspace("srgb").raw().toBuffer()));
    let d = 0, s = 0;
    for (let i = 0; i < a.length; i++) { d += Math.abs(a[i] - b[i]); s += b[i] - a[i]; }
    off = `was ${m.width}x${m.height} ${(fs.statSync(was).size / 1024) | 0} KB, apart ${(d / a.length).toFixed(2)}, lighter ${(s / a.length).toFixed(2)}`;
  }
  console.log(`${to}: ${made.width}x${made.height} ${(fs.statSync(file).size / 1024) | 0} KB; ${off}`);
}

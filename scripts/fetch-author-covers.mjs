// The icons on the reading room's covers (1.7, the owner's note 18, and his
// yes of 2026-10-16 to downloading public-domain icons from Wikimedia Commons
// for the covers): write public/covers/authors/<slug>.v1.jpg, four wide by
// five tall, at most 600 by 750, never enlarged. From 1.9 (build 89 note 3)
// the same for a council's icon on its books (public/covers/councils/) and
// for each How you feel door (public/covers/feelings/).
//
// Two kinds:
//  - HEROES: the ten saints whose page already has a picture from Commons
//    (lib/saints/heroes.ts). Their covers are that picture made smaller, so a
//    saint's page and his books show the same icon.
//  - COMMONS: icons found for the covers, each read on its own Commons page,
//    opened, cut and opened again (docs/licensing/COVER_ICONS.md records the
//    source, the licence and how the saint was named; and what was turned
//    down). A file whose page no longer states public domain or CC0, or whose
//    categories name a CC BY, CC BY-SA or GFDL licence (a photographer's
//    licence over an old icon, which the short licence name does not show),
//    is not written.
//
// Usage:
//   node scripts/fetch-author-covers.mjs --cache <dir> [--only slug,slug] [--offline]
//
//   --cache    Where the originals are, OUTSIDE the repository, one picture
//              to a folder: <dir>/<slug>/. Nothing is downloaded here: the
//              originals were fetched when each was chosen, and a picture
//              whose pixels differ from the size below is refused, since
//              the cut was measured on it.
//   --offline  Skip reading the licence again on Commons.
//
// The downloaded files are only ever read as pixels by sharp. Nothing in
// them is run.

import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import https from "node:https";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "covers", "authors");
const UA = "PurifyApp/1.0 (https://purifyapp.net; lifeistheosis@users.noreply.github.com)";
const ALLOWED = /^(public domain|pd-art|pd|pd-old.*|cc0( 1\.0)?)$/i;
const REJECT = /(cc[ -]by|by-sa|by-nc|by-nd|-nd\b|gfdl|non-?commercial|no derivatives|fair use)/i;
const WIDTH = 600;

const HEROES = [
  "theotokos",
  "john-chrysostom",
  "basil-the-great",
  "gregory-theologian",
  "nicholas-the-wonderworker",
  "apostle-peter",
  "apostle-paul",
  "apostle-john",
  "apostle-andrew",
  "archangel-michael",
];

/** `crop` is {left, top, width} in the pixels of the picture as fetched (`size`); the height is width x 1.25. */
const COMMONS = [
  { slug: "athanasius-the-great", title: "File:Saint-Athanasius-of-Alexandria-icon-Sozopol-Bulgaria-17century.jpg", size: [1704, 2372], crop: { left: 160, top: 60, width: 1390 } },
  { slug: "anthony-the-great", title: "File:Anthony the Great icon (lebanon).jpg", size: [2538, 3225], crop: { left: 250, top: 190, width: 2100 } },
  // The right-hand of two bishops, under his name, ΚΥΡΙΛΛΟΣ.
  { slug: "cyril-of-alexandria", title: "File:Cretan Icon of Saint Kyrillos and Saint Athanasios of Alexandria.jpg", size: [1162, 1600], crop: { left: 682, top: 10, width: 480 } },
  { slug: "john-of-damascus", title: "File:Athonite Fresco Icon of Saint John of Damascus 2.jpg", size: [1200, 1810], crop: { left: 60, top: 0, width: 770 } },
  { slug: "maximus-the-confessor", title: "File:Maximus the Confessor (mosaic).jpg", size: [641, 646], crop: { left: 35, top: 0, width: 516 } },
  { slug: "gregory-palamas", title: "File:Григорий Палама 14в.jpg", size: [3840, 5039], crop: { left: 256, top: 300, width: 3300 } },
  { slug: "gregory-of-nyssa", title: "File:Gregory of Nyssa (Menologion of Basil II).jpg", size: [2008, 1354], crop: { left: 688, top: 285, width: 624 } },
  { slug: "spyridon-of-trimythous", title: "File:Saint Spyridon icon.jpg", size: [2694, 3631], crop: { left: 440, top: 240, width: 1740 } },
  { slug: "epiphanius-of-salamis", title: "File:Epiphanius-Kosovo.jpg", size: [587, 600], crop: { left: 56, top: 0, width: 480 } },
  // Constantine alone, under his name; St Helen stays outside the cut.
  { slug: "constantine-the-great", title: "File:Constantine and Helen.png", size: [1082, 1358], crop: { left: 22, top: 25, width: 480 } },
  { slug: "ignatius-of-antioch", title: "File:Agios Ignatios Theophoros Stavronikita.webp", size: [853, 1000], crop: { left: 50, top: 0, width: 800 } },
  { slug: "polycarp-of-smyrna", title: "File:Polycarp of Smyrna2.jpg", size: [735, 1182], crop: { left: 0, top: 0, width: 735 } },
  { slug: "justin-martyr", title: "File:Иустин Философ, Афон.jpg", size: [767, 1181], crop: { left: 0, top: 0, width: 767 } },
  { slug: "meletius-of-antioch", title: "File:Saint Meletios of Antioch Staro Nagoričane.jpg", size: [1333, 1536], crop: { left: 105, top: 0, width: 1228 } },
  { slug: "eustathius-of-antioch", title: "File:Saint Eustathios of Antioch Fresco Peribleptos.jpg", size: [1237, 1536], crop: { left: 4, top: 0, width: 1228 } },
  { slug: "ephraim-the-syrian", title: "File:Ephrem the Syrian (mosaic in Nea Moni).jpg", size: [963, 940], crop: { left: 262, top: 108, width: 480 } },
  { slug: "apostle-matthew", title: "File:The Apostle Matthew.jpg", size: [3034, 4340], crop: { left: 138, top: 300, width: 2792 } },
  { slug: "apostle-thomas", title: "File:Saint Thomas K. Tzanes.png", size: [1211, 1511], crop: { left: 440, top: 40, width: 700 } },
  {
    slug: "apostle-philip",
    title: "File:Paintings in the Church of the Theotokos Peribleptos of Ohrid 037.jpg",
    size: [1554, 2442],
    crop: { left: 382, top: 110, width: 712 },
  },
  {
    slug: "apostle-bartholomew",
    title: "File:Apostle Bartholomew. Fresco of the Church of Agios Nikolaos. Stavronikita Monastery. Athos.jpg",
    size: [945, 1187],
    crop: { left: 0, top: 0, width: 945 },
  },
  // The young scribe under his own name, ΠΡΟΧΟΡΟΣ; St John stays outside the cut.
  { slug: "prochorus-the-deacon", title: "File:John the Evangelist and Prochorus by E.Lambardos (1602).jpg", size: [2385, 3605], crop: { left: 1315, top: 1558, width: 700 } },
  { slug: "jerome-of-stridon", title: "File:Saint Jerome as Scholar MET DT3103.jpg", size: [3063, 3714], crop: { left: 654, top: 191, width: 1914 } },
  { slug: "gregory-the-dialogist", title: "File:Άγιος Γρηγόριος ο Διάλογος 0633.jpg", size: [2736, 3008], crop: { left: 630, top: 228, width: 1580 } },
  {
    slug: "leo-the-great",
    title: "File:Herrera mozo San León magno Lienzo. Óvalo. 164 x 105 cm. Museo del Prado.jpg",
    size: [1864, 2952],
    crop: { left: 402, top: 296, width: 1060 },
  },
  { slug: "agatho-of-rome", title: "File:Pope Agatho (Menologion of Basil II).jpg", size: [1772, 1164], crop: { left: 615, top: 241, width: 540 } },
  { slug: "hosius-of-cordova", title: "File:El obispo Osio - Ángel María de Barcia Pavón.jpg", size: [691, 1090], crop: { left: 80, top: 61, width: 540 } },
  { slug: "florian-of-lorch", title: "File:Francesco del Cossa, Saint Florian, c. 1473-1474, NGA 368.jpg", size: [2773, 4000], crop: { left: 460, top: 360, width: 1800 } },
  { slug: "mary-magdalene", title: "File:Mary Magdalene (Russia, c. 1890, Clinton).jpg", size: [2550, 3010], crop: { left: 355, top: 135, width: 1840 } },
  { slug: "seraphim-of-sarov", title: "File:Seraphim of Sarov (after 1903, priv.coll).jpg", size: [2073, 2500], crop: { left: 300, top: 85, width: 1500 } },
  // St Paul alone, under his name; St John the Hut-Dweller stays outside the cut.
  { slug: "paul-of-thebes", title: "File:Saint-Paul-of-Thebes-and-Saint-John-the-Hut-Dweller-Athonite.jpg", size: [962, 1200], crop: { left: 0, top: 20, width: 540 } },
  {
    slug: "hilarion",
    title: "File:Church of Panagia tou Arakos, nave, southwest bay, wall paintings, Lagoudera, Cyprus - West soffit, St. Hilarion, detail of upper half, before cleaning - MSBZ004 BF S 1979 2198D - Dumbarton Oaks.jpg",
    size: [3407, 5190],
    crop: { left: 85, top: 280, width: 2950 },
  },
  // 1.7.2 (the owner's "ok just optimize them", 2026-10-19): nine more, cut
  // from the sizes Commons serves (1920 wide; 3840 for the Serbian icon, whose
  // cut is small within it; the Perov painting whole). An icon wherever one
  // passed; Western paintings where none did (docs/licensing/COVER_ICONS.md).
  { slug: "augustine-of-hippo", title: "File:Saint Augustine by Philippe de Champaigne.jpg", size: [1920, 2450], crop: { left: 392, top: 12, width: 1470 } },
  // Her alone, kneeling at her last Communion: off the damaged top corner and
  // short of St Zosimas's hand and spoon.
  {
    slug: "mary-of-egypt",
    title: "File:Ecole de (Ecole serbe) Serbie - La Communion de sainte Marie l'Egyptienne - PPP4884 - Musée des Beaux-Arts de la ville de Paris.jpg",
    size: [3840, 5305],
    crop: { left: 560, top: 833, width: 1250 },
  },
  { slug: "apostle-james-zebedee", title: "File:Saint James Major A17835.jpg", size: [1920, 2641], crop: { left: 449, top: 380, width: 998 } },
  { slug: "apostle-james-alphaeus", title: "File:El Greco - Saint James the Younger - Google Art Project.jpg", size: [1920, 2234], crop: { left: 133, top: 240, width: 1581 } },
  { slug: "apostle-jude", title: "File:Saint Judas Thaddeus A17829.jpg", size: [1920, 2659], crop: { left: 499, top: 356, width: 933 } },
  { slug: "apostle-simon-zealot", title: "File:Saint Simon A17838.jpg", size: [1920, 2676], crop: { left: 495, top: 338, width: 934 } },
  { slug: "apostle-matthias", title: "File:Saint Matthias MET DP168805.jpg", size: [1920, 2575], crop: { left: 467, top: 297, width: 960 } },
  // 2.1 (his yes of 2026-12-12): the Evangelists Mark and Luke and St James the Brother of the Lord, each cut
  // from the icon his page wears (lib/saints/iconRights.ts), from Commons' 960px and 1280px thumbnails (its
  // standard widths; Luke's whole file, which is smaller).
  { slug: "apostle-mark", title: "File:0163Hb. Apostle Mark, 2nd half of the 18th century.jpg", size: [960, 2646], crop: { left: 147, top: 100, width: 700 } },
  { slug: "apostle-luke", title: "File:Saint Luke the Evangelist - icon.jpeg", size: [715, 836], crop: { left: 23, top: 0, width: 668 } },
  { slug: "apostle-james-brother-of-the-lord", title: "File:Tzangarolas Stephanos - St James the Brother of the Lord - Google Art Project.jpg", size: [1280, 3322], crop: { left: 319, top: 230, width: 900 } },
  // St Ambrose barring Theodosius from the church at Milan: the emperor left
  // of centre, the bishop whole, his mitre inside the cut.
  { slug: "theodosius-the-great", title: "File:Anthonis van Dyck 005.jpg", size: [1920, 2544], crop: { left: 520, top: 470, width: 963 } },
  // The Way of a Pilgrim has no author to show: a work's own cover
  // (lib/reading/coverArt.ts, WORK_COVERS).
  { slug: "way-of-a-pilgrim", title: "File:Перов Странник(ГТГ).jpg", size: [1255, 2048], crop: { left: 153, top: 10, width: 1000 } },
  // 1.9, build 89 note 3 (the owner's "ok to all", 2026-11-10): the plate's
  // saints with a picture of their own, from Updates' research
  // (docs/1.9-build/notes/build-89/03-covers-research.md). St Arsenius right
  // of the plaster that fills the mosaic's left edge, his name in the gold;
  // St Tarasius whole, halo and name; St Anianus, the cobbler on the left,
  // healed by St Mark (in blue), with no icon of him that passed.
  {
    slug: "arsenius-the-great",
    title: "File:Fethiye Camii, parekklesion, southwest bay, mosaics, Istanbul, Turkey - North arch, east soffit, St. Arsenius, detail of bust - MSBZ004 BF T F 040 A - Dumbarton Oaks.jpg",
    size: [1061, 1500],
    crop: { left: 214, top: 40, width: 847 },
    // The tesserae cost bytes: at the covers' quality 80 the cut is just over
    // the 200 KB a cover may weigh (lib/reading/__tests__/coverArt.test.ts).
    quality: 76,
  },
  { slug: "tarasius-of-constantinople", title: "File:Agios Tarasios Peribleptos.jpg", size: [846, 1200], crop: { left: 0, top: 10, width: 846 } },
  {
    slug: "anianus-of-alexandria",
    title: "File:1498 da Conegliano Die Heilung des Anianus durch den heiligen Markus Gemäldegalerie Berlin anagoria.jpg",
    size: [3840, 4866],
    crop: { left: 600, top: 2550, width: 1500 },
  },
  // 2.0 (the owner's word, 2026-12-04): the Didache's own cover, since its
  // writer is not known: the Synaxis of the Twelve, whose Teaching it is
  // called, inside the painted panel, the inscription and every head in it.
  {
    slug: "the-didache",
    title: "File:Synaxis of the Twelve Apostles by Constantinople master (early 14th c., Pushkin museum).jpg",
    size: [1159, 1345],
    crop: { left: 116, top: 88, width: 920 },
  },
];

/**
 * 1.9, build 89 note 3: the icon of the council a book belongs to, for a
 * book whose author has no picture (lib/reading/coverArt.ts, WORK_ART), each
 * under /covers/councils/. Nicaea whole inside its panel, Arius under the arch
 * at its foot; the council of 381 on the oldest picture of it, off the
 * flaking at its lower right; Ephesus on the emperor among the bishops, the
 * spears above; the Ferapontov Ephesus between the brick where the plaster is
 * lost and the doorway's arch; the Seventh Council's emperor and empress.
 */
const COUNCILS = [
  { slug: "first-nicaea", title: "File:Μιχαήλ Δαμασκηνός - Α΄ Οικουμενική Σύνοδος 7741.jpg", size: [1920, 2560], crop: { left: 230, top: 560, width: 1460 } },
  { slug: "first-constantinople", title: "File:Homilies of Gregory the Theologian gr. 510, f 723.jpg", size: [4707, 6703], crop: { left: 915, top: 915, width: 2744 } },
  { slug: "ephesus", title: "File:Council of Constantinople 381-stavropoleos church.jpg", size: [1920, 1487], crop: { left: 508, top: 330, width: 920 } },
  { slug: "ephesus-ferapontov", title: "File:EcumenicalCouncil 3rd 09-07.jpg", size: [800, 1076], crop: { left: 136, top: 130, width: 480 } },
];

/**
 * 1.9, build 89 note 3: each How you feel door's icon (lib/reading/
 * feelings.ts), under /covers/feelings/, four wide by five tall like a cover,
 * the face high enough to clear the name at the door's foot. The Three Holy
 * Youths' furnace is wider than a door: the angel and the youth beneath him
 * whole, his two companions at the edges, and the stokers below stay outside
 * the cut, as the Forerunner's dish does.
 */
const FEELINGS = [
  { slug: "love", title: "File:Ritzos Andreas - St John the Theologian writing his Revelations on an open scroll - Google Art Project.jpg", size: [1920, 2485], crop: { left: 270, top: 140, width: 1560 } },
  { slug: "anger", title: "File:Преподобный Моисей Мурин. Фрагмент новгородской иконы конца XV века.jpg", size: [1046, 1500], crop: { left: 0, top: 120, width: 1046 } },
  {
    slug: "hatred",
    title: "File:Church of Panagia tou Arakos, bema, sanctuary, walls, wall paintings, Lagoudera, Cyprus - North recess, east side, St. Stephen, the Protomartyr - MSBZ004 BF T Lag D 1 3 - Dumbarton Oaks.jpg",
    size: [1280, 1626],
    crop: { left: 222, top: 150, width: 487 },
  },
  { slug: "fear", title: "File:Shadrach, Meshach, and Abednego icon.jpg", size: [2525, 3244], crop: { left: 568, top: 190, width: 1400 } },
  { slug: "grief", title: "File:Meister von Nerezi 001.jpg", size: [1920, 1417], crop: { left: 0, top: 100, width: 1000 } },
  { slug: "despondency", title: "File:Saint Anthony from the Dionysiou Monastery on Mount Athos.jpg", size: [931, 1280], crop: { left: 28, top: 20, width: 872 } },
  {
    slug: "envy",
    title: "File:École de (École bulgare) Bulgarie - Saint Jean-Baptiste - PPP4890 - Musée des Beaux-Arts de la ville de Paris.jpg",
    size: [4627, 6664],
    crop: { left: 1464, top: 650, width: 1800 },
  },
  { slug: "loneliness", title: "File:Elijah (Lebanon) 18th Century.jpg", size: [1920, 2531], crop: { left: 340, top: 240, width: 1408 } },
];

const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(name);
  return i === -1 ? null : (argv[i + 1] ?? null);
};
const cache = opt("--cache");
const only = (opt("--only") ?? "").split(",").filter(Boolean);
const offline = argv.includes("--offline");
if (!cache) {
  console.error("Give --cache <dir>: the folder outside the repository that holds the originals.");
  process.exit(1);
}
if (path.resolve(cache).startsWith(ROOT + path.sep)) {
  console.error("--cache must be outside the repository: the originals never enter it.");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function get(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": UA } }, (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks).toString()));
      })
      .on("error", reject);
  });
}
const strip = (s) => (s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/** What the file's page says now: an error if it is not in the public-domain family. */
async function licence(title) {
  const q = `https://commons.wikimedia.org/w/api.php?format=json&action=query&titles=${encodeURIComponent(title)}&prop=imageinfo|categories&cllimit=100&iiprop=extmetadata`;
  const page = Object.values(JSON.parse(await get(q)).query?.pages || {})[0];
  const meta = page?.imageinfo?.[0]?.extmetadata;
  if (!meta) return { error: "no such file" };
  const short = strip(meta.LicenseShortName?.value);
  if (!short || REJECT.test(short) || !ALLOWED.test(short)) return { error: `licence "${short}"` };
  const cats = (page.categories || []).map((c) => c.title.replace(/^Category:/, ""));
  const bad = cats.find((c) => /^(cc[- ]by|gfdl)/i.test(c) || /\bcc-by(-sa)?-\d/i.test(c));
  if (bad) return { error: `category "${bad}"` };
  return { short };
}

async function theOriginal(slug, size) {
  const dir = path.join(cache, slug);
  const files = existsSync(dir) ? (await fs.readdir(dir)).filter((f) => /\.(jpe?g|png|tiff?|webp)$/i.test(f)) : [];
  if (files.length !== 1) throw new Error(`${dir} holds ${files.length} pictures; keep one`);
  const file = path.join(dir, files[0]);
  const meta = await sharp(file).metadata();
  if (meta.width !== size[0] || meta.height !== size[1]) throw new Error(`${file} is ${meta.width}x${meta.height}, not ${size.join("x")}: the cut was measured on another picture`);
  return file;
}

async function write(slug, pipeline, dir = OUT, quality = 80) {
  const buf = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
  await fs.writeFile(path.join(dir, `${slug}.v1.jpg`), buf);
  const meta = await sharp(buf).metadata();
  console.log(`${path.basename(dir)}/${slug}: ${meta.width}x${meta.height}, ${(buf.length / 1024).toFixed(0)} KB`);
}

await fs.mkdir(OUT, { recursive: true });
for (const slug of HEROES) {
  if (only.length && !only.includes(slug)) continue;
  const hero = path.join(ROOT, "public", "covers", "saints", `${slug}.v1.jpg`);
  await write(slug, sharp(hero).resize({ width: WIDTH, height: Math.round(WIDTH * 1.25), fit: "cover", position: "top" }));
}
const FOLDERS = [
  ...COMMONS.map((c) => ({ ...c, dir: OUT })),
  ...COUNCILS.map((c) => ({ ...c, dir: path.join(ROOT, "public", "covers", "councils") })),
  ...FEELINGS.map((c) => ({ ...c, dir: path.join(ROOT, "public", "covers", "feelings") })),
];
for (const c of FOLDERS) {
  if (only.length && !only.includes(c.slug)) continue;
  await fs.mkdir(c.dir, { recursive: true });
  if (!offline) {
    await sleep(500);
    const lic = await licence(c.title);
    if (lic.error) {
      console.error(`${c.slug}: ${c.title}: ${lic.error}. Not written.`);
      process.exitCode = 1;
      continue;
    }
  }
  const file = await theOriginal(c.slug, c.size);
  const { left, top, width } = c.crop;
  const height = Math.round(width * 1.25);
  // At the scan's own pixels or fewer: nothing is enlarged.
  const out = Math.min(width, WIDTH);
  await write(
    c.slug,
    sharp(file)
      .rotate()
      .extract({ left, top, width, height })
      .resize({ width: out, height: Math.round(out * 1.25) }),
    c.dir,
    c.quality,
  );
}

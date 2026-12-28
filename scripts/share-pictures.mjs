// The pictures readers share, at their sharpest (2.0; his word, 2026-12-06, on shared pictures that looked
// about 720p: "make the fix and ensure every single option and whole system pumps out high quality photos to
// share"). A shared picture is 1080 wide and up to 1920 tall (lib/share/verseCard.ts, PICTURE_WIDTH), and its
// artwork was made for smaller places: a Father's cover is 600 by 750, so a story's portrait drew it 2.6 times
// its size. The renderer now never draws a picture past MAX_ENLARGE (1.15); this gives it the pixels to fill
// the picture again. For each picture a shared photo draws, the same view is cut again from the same original
// at up to 1920 on its longer side, never enlarged, under public/covers/share/. It is on the website alone:
// the apps ask for it when a reader makes a picture (lib/media/streamed.ts), so they grow by nothing, and draw
// the picture they had before when it cannot be had.
//
//  - The Fathers' covers (public/covers/authors/) whose portrait a shared picture draws (SAINT_FACES), cut as
//    scripts/fetch-author-covers.mjs cut them from the same Commons files (its COMMONS, read from that
//    script, so each cut is written once).
//  - The ten covers that are a saint's page picture made smaller (its HEROES): that picture is the larger
//    copy already, so nothing is fetched.
//  - The councils, the Trinity look and the carried icons from Commons (MORE, below). A cut nobody wrote
//    down is measured once by scripts/lib/find-cut.py and then written into MORE.
//
// Every copy is held to its small picture before it is written: brought down to the small one's size and
// softened a little, its light and dark must follow the small one's (a correlation of at least SAME), or the
// cut has moved and the face points the renderer uses (lib/today/saintFaces.ts, lib/councils/lines.ts) would
// miss the face.
//
// Writes lib/share/largePictures.generated.ts, the list the renderer reads (lib/share/largePictures.ts), so it
// never asks for a copy the website does not have. Then run node scripts/covers-avif.mjs: every JPEG under
// public/covers has its AVIF beside it (lib/media/__tests__/streamed.test.ts).
//
//   SHARE_PICTURES_UA="..." NODE_USE_ENV_PROXY=1 node scripts/share-pictures.mjs --cache <dir outside the repository> [--only a,b] [--offline]
//   node scripts/share-pictures.mjs --list
//
//   --cache    Where the originals are kept, one folder each; a file already there is used as it is.
//   --offline  Use what the cache holds, and read no licence again.
//   --list     Fetch and cut nothing: write the renderer's list again from the copies already made.
//   --fetch    Read each licence and fetch each original into the cache, and nothing more: safe while a
//              native build has public/covers set aside, so the slow part can run beside it.
//   (NODE_USE_ENV_PROXY=1 only behind a proxy: Node's fetch then takes HTTPS_PROXY.)
//
// The originals are only ever read as pixels, by sharp and OpenCV. The licences were read when each picture
// was chosen (docs/licensing/COVER_ICONS.md, HISTORY_MEDIA.md, SECTION_MEDIA.md, lib/saints/iconRights.ts) and
// are read again here: a file whose page no longer states public domain or CC0 is not cut.
import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "covers", "share");
const LIST = path.join(ROOT, "lib", "share", "largePictures.generated.ts");
// The name the fetch gives Commons. Commons slows a script that names no one to a request every ten
// minutes (a 429 with Retry-After: 600, 2026-12-06), so a real run names itself and a contact, as the other
// fetch scripts here do (scripts/fetch-author-covers.mjs, UA): SHARE_PICTURES_UA="Name/1.0 (site; address)".
// Left unset, it names no person and no app, and goes slowly.
const UA = process.env.SHARE_PICTURES_UA || "image-batch/1.0 (low-rate fetch of public-domain images)";
/** The longer side of a copy, at most: a story is 1920 tall. */
const FIT = 1920;
/**
 * How closely a copy, brought down to its small picture's size and softened a little (so another
 * photograph's grain and dust do not count), must follow it: a true cut scores 0.97 or more, one moved by
 * 2% of the picture's width about 0.1 (measured 2026-12-06 on the Trinity, St Athanasius, St John).
 */
const SAME = 0.95;
/** A copy must be at least this much larger than its small picture to be worth asking for. */
const GAIN = 1.25;
const ALLOWED = /^(public domain|pd-art|pd|pd-old.*|pd-us|cc0( 1\.0)?)$/i;
const REJECT = /(cc[ -]by|by-sa|by-nc|by-nd|-nd\b|gfdl|non-?commercial|no derivatives|fair use)/i;

/**
 * The rest, each with its small picture (`small`, as the app draws it), where its copy goes under
 * public/covers/share/ (`out`), its Commons file, and its cut in the pixels of a picture `size` big (the
 * copy of the file the cut was measured on); `whole` for a picture shown whole.
 *
 * Not here, since Commons gives a script nothing larger than the app has (its standard copies are 960,
 * 1280, 1920 and 3840 wide, always narrower than the file, and it refuses the file itself): the Third
 * Council (963 wide), the Fourth (800), the Fifth (800), the Sixth (800) and the Seventh (1097, cut 974);
 * the carried icons of the Fathers of Sinai (720), St Job of Pochaev (587), the Maccabean martyrs (700)
 * and St Pachomius (cut from a file wider than its largest copy, which holds him smaller than the app
 * does). Not St Alexander of Alexandria either: his file's page states CC BY-SA 3.0 (read 2026-12-06),
 * where lib/saints/iconRights.ts records public domain; that is for the owner (the record of this work,
 * docs/plans/v2.0/share-pictures/README.md). The renderer draws all of these as large as they stay sharp.
 */
const MORE = [
  // The councils a quote can stand beside (lib/councils/lines.ts, COUNCIL_FACES), as History shows them
  // (scripts/fetch-history-media.mjs; docs/licensing/HISTORY_MEDIA.md).
  { name: "first-council-of-nicaea", small: "/history/media/first-council-of-nicaea.v1.jpg", out: "councils/first-council-of-nicaea.v1.jpg", title: "File:First Council of Nicaea Michael Damaskinos.png", whole: true },
  { name: "first-council-of-constantinople", small: "/history/media/first-council-of-constantinople.v1.jpg", out: "councils/first-council-of-constantinople.v1.jpg", title: "File:CouncilOfConstantinople381BnFMSGr510.jpg", size: [1888, 2416], cut: { left: 40, top: 75, width: 1848, height: 2341 } },
  // The Trinity look (lib/share/verseCard.ts, LOOKS). Its tile was cut from a photograph 1300 wide
  // (docs/licensing/SECTION_MEDIA.md); this is the same view in the Google Art Project's, 3231 by 4000,
  // measured by scripts/lib/find-cut.py on Commons' 1920 copy (684 of 715 points agreeing, turned 0.07
  // degrees). That photograph is warmer and darker than the tile's, so its colours are brought to the
  // tile's (`tone`): the look a reader chose, at more of its pixels.
  {
    name: "trinity",
    small: "/discover/tiles/theology.v2.webp",
    out: "looks/trinity.v1.jpg",
    title: "File:Andrey Rublev - Св. Троица - Google Art Project.jpg",
    size: [1920, 2377],
    cut: { left: 141, top: 416, width: 1634, height: 1277 },
    tone: true,
  },
  // The carried icons from Commons a quote can stand beside (lib/today/saintFaces.ts, SHAREABLE_ICONS),
  // each found in its file by scripts/lib/find-cut.py (2026-12-06; points agreeing in brackets), on the
  // copy `size` big. Their files are named in lib/saints/iconRights.ts.
  // (469 of 479)
  { name: "ammon-of-nitria", small: "/saints/icons/ammon-of-nitria.jpg", out: "icons/ammon-of-nitria.jpg", title: null, size: [960, 1494], cut: { left: 187, top: 163, width: 403, height: 537 } },
  // (1003 of 1013: the icon is the whole file)
  { name: "arsenius-the-great", small: "/saints/icons/arsenius-the-great.v2.jpg", out: "icons/arsenius-the-great.jpg", title: null, whole: true },
  // (1671 of 1730)
  { name: "hilarion-the-great", small: "/saints/icons/hilarion-the-great.v2.jpg", out: "icons/hilarion-the-great.jpg", title: null, size: [1920, 2925], cut: { left: 48, top: 158, width: 1662, height: 2216 } },
  // (358 of 376: the whole file)
  { name: "macarius-the-great", small: "/saints/icons/macarius-the-great.v2.jpg", out: "icons/macarius-the-great.jpg", title: "File:Spas na Ilyine - Saint Macarius the Great.jpg", whole: true },
  // (779 of 803)
  { name: "seven-sleepers-of-ephesus", small: "/saints/icons/seven-sleepers-of-ephesus.v2.jpg", out: "icons/seven-sleepers-of-ephesus.jpg", title: null, size: [1280, 1690], cut: { left: 101, top: 81, width: 1080, height: 1586 } },
];

const argv = process.argv.slice(2);
const opt = (name) => (argv.includes(name) ? (argv[argv.indexOf(name) + 1] ?? null) : null);
const cache = opt("--cache");
const only = (opt("--only") ?? "").split(",").filter(Boolean);
const offline = argv.includes("--offline");
const listOnly = argv.includes("--list");
const fetchOnly = argv.includes("--fetch");
// A native build sets public/covers aside while it runs (scripts/lib/export-stash.mjs); a copy written then
// would land in a folder the build puts back over.
if (!fetchOnly && fs.existsSync(path.join(ROOT, ".native-export-stash"))) {
  console.error("A native build is running (.native-export-stash/ is there): run this when it has finished.");
  process.exit(1);
}
if (!listOnly && (!cache || path.resolve(cache).startsWith(ROOT + path.sep))) {
  console.error("Give --cache <dir>, outside the repository: the originals never enter it.");
  process.exit(1);
}

// ---- The records this reads, so nothing is written twice ----

/** An array literal from one of the repository's own scripts, ended by "];" at the start of a line. */
function arrayIn(file, name) {
  const source = fs.readFileSync(path.join(ROOT, file), "utf8");
  const start = source.indexOf(`const ${name} = [`);
  const end = source.indexOf("\n];", start);
  if (start < 0 || end < 0) throw new Error(`no ${name} in ${file}`);
  return new Function(`return ${source.slice(source.indexOf("[", start), end + 2)};`)();
}
/** The saints whose cover portrait a shared picture draws: SAINT_FACES's names. */
function saintFaces() {
  const source = fs.readFileSync(path.join(ROOT, "lib", "today", "saintFaces.ts"), "utf8");
  const start = source.indexOf("export const SAINT_FACES");
  const body = source.slice(source.indexOf("{", start), source.indexOf("\n};", start));
  return new Set([...body.matchAll(/^\s*"?([a-z0-9-]+)"?:\s*\d/gm)].map((m) => m[1]));
}
/** Where each icon came from, as its rights record says: the Commons file of a public-domain or CC0 icon. */
function iconSource(file) {
  const source = fs.readFileSync(path.join(ROOT, "lib", "saints", "iconRights.ts"), "utf8");
  const at = source.indexOf(`"${file}": {`);
  if (at < 0) return null;
  const body = source.slice(at, source.indexOf("\n  },", at));
  if (!/status:\s*"verified"/.test(body)) return null;
  const evidence = /evidenceUrl:\s*"https:\/\/commons\.wikimedia\.org\/wiki\/([^"]+)"/.exec(body)?.[1];
  return evidence ? decodeURIComponent(evidence).replace(/_/g, " ") : null;
}

const faces = saintFaces();
const COVERS = arrayIn("scripts/fetch-author-covers.mjs", "COMMONS")
  .filter((c) => faces.has(c.slug))
  .map((c) => ({
    name: c.slug,
    small: `/covers/authors/${c.slug}.v1.jpg`,
    out: `authors/${c.slug}.v1.jpg`,
    title: c.title,
    size: c.size,
    cut: { left: c.crop.left, top: c.crop.top, width: c.crop.width, height: Math.round(c.crop.width * 1.25) },
  }));
const HEROES = arrayIn("scripts/fetch-author-covers.mjs", "HEROES").filter((slug) => faces.has(slug));
for (const m of MORE) if (m.title === null) m.title = iconSource(path.basename(m.small));

// ---- Commons, slowly ----

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function patiently(url, as = "json") {
  for (let attempt = 0; attempt < 7; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return as === "json" ? res.json() : Buffer.from(await res.arrayBuffer());
    if (res.status !== 429 && res.status < 500) throw new Error(`${res.status} for ${url}`);
    const wait = Number(res.headers.get("retry-after")) || 20 * (attempt + 1);
    console.log(`  (Commons asks to wait: ${res.status}, ${wait} s)`);
    await sleep(wait * 1000);
  }
  throw new Error(`gave up on ${url}`);
}
/**
 * A file, fetched by curl into `file`. Commons answered Node's own fetch for its files with 429 while it
 * served curl, both giving the name above (2026-12-06); curl takes the proxy from HTTPS_PROXY where there
 * is one. A 429 or a 5xx is waited out as Commons asks (Retry-After).
 */
async function download(url, file) {
  for (let attempt = 0; attempt < 7; attempt++) {
    const out = await new Promise((resolve, reject) =>
      execFile("curl", ["-sS", "-L", "-A", UA, "-o", file, "-D", "-", "-w", "\n%{http_code}", url], { encoding: "utf8", maxBuffer: 1 << 20 }, (error, stdout) =>
        error ? reject(error) : resolve(stdout),
      ),
    );
    const code = Number(out.trim().split("\n").pop());
    if (code === 200) return;
    fs.rmSync(file, { force: true });
    if (code !== 429 && code < 500) throw new Error(`${code} for ${url}`);
    const wait = Number(/retry-after:\s*(\d+)/i.exec(out)?.[1]) || 20 * (attempt + 1);
    console.log(`  (Commons asks to wait: ${code}, ${wait} s)`);
    await sleep(wait * 1000);
  }
  throw new Error(`gave up on ${url}`);
}
const strip = (s) => (s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
/** The file's own size and address, and an error where its page no longer states public domain or CC0. */
async function fileInfo(title) {
  const q = new URL("https://commons.wikimedia.org/w/api.php");
  for (const [k, v] of Object.entries({ action: "query", format: "json", titles: title, prop: "imageinfo|categories", cllimit: "100", iiprop: "url|size|extmetadata", iiextmetadatafilter: "LicenseShortName" })) q.searchParams.set(k, v);
  const page = Object.values((await patiently(q)).query?.pages ?? {})[0];
  const info = page?.imageinfo?.[0];
  if (!info) return { error: "no such file" };
  const short = strip(info.extmetadata?.LicenseShortName?.value);
  if (!short || REJECT.test(short) || !ALLOWED.test(short)) return { error: `licence "${short}"` };
  const bad = (page.categories ?? []).map((c) => c.title.replace(/^Category:/, "")).find((c) => /^(cc[- ]by|gfdl)/i.test(c) || /\bcc-by(-sa)?-\d/i.test(c));
  if (bad) return { error: `category "${bad}"` };
  return { width: info.width, height: info.height, bytes: info.size, url: info.url.split("?")[0], licence: short };
}
/**
 * The picture, from the cache or from Commons. Commons gives a script its own smaller copies, at its
 * standard widths alone (www.mediawiki.org/wiki/Common_thumbnail_sizes), and refuses it the original
 * file (a 429 asking for ten minutes, 2026-12-06): so the narrowest standard copy that holds all this
 * needs, or the widest there is, always narrower than the file. A file too narrow for any is left as the
 * app has it.
 */
const STEPS = [960, 1280, 1920, 3840];
async function original(entry, info, wantWidth) {
  // A folder for each copy, by where it goes: a cover and an icon of one saint are two.
  const dir = path.join(cache, entry.out.replace(/\.[a-z]+$/, "").replace(/\//g, "-"));
  fs.mkdirSync(dir, { recursive: true });
  const kept = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|tiff?|webp)$/i.test(f));
  if (kept.length) return path.join(dir, kept[0]);
  if (!info) throw new Error(`nothing in ${dir}, and --offline`);
  const under = STEPS.filter((w) => w < info.width);
  if (!under.length) return null;
  const step = under.find((w) => w >= wantWidth) ?? under[under.length - 1];
  const q = new URL("https://commons.wikimedia.org/w/api.php");
  for (const [k, v] of Object.entries({ action: "query", format: "json", titles: entry.title, prop: "imageinfo", iiprop: "url", iiurlwidth: String(step) })) q.searchParams.set(k, v);
  await sleep(3000);
  const url = Object.values((await patiently(q)).query?.pages ?? {})[0]?.imageinfo?.[0]?.thumburl?.split("?")[0];
  if (!url) throw new Error(`Commons gave no ${step}px copy`);
  await sleep(4000);
  const file = path.join(dir, decodeURIComponent(path.basename(new URL(url).pathname)));
  await download(url, file);
  return file;
}

// ---- The cut, its check, and the copy ----

/** How closely two greys of one size follow each other: Pearson's r over every pixel. */
function follows(a, b) {
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  const n = a.length;
  for (let i = 0; i < n; i++) {
    sa += a[i]; sb += b[i]; saa += a[i] * a[i]; sbb += b[i] * b[i]; sab += a[i] * b[i];
  }
  const cov = sab - (sa * sb) / n;
  return cov / Math.sqrt((saa - (sa * sa) / n) * (sbb - (sb * sb) / n));
}
async function grey(input, width, height) {
  const { data, info } = await sharp(input).removeAlpha().resize(width, height, { fit: "fill" }).greyscale().blur(1.5).raw().toBuffer({ resolveWithObject: true });
  if (info.channels === 1) return data;
  const one = Buffer.alloc(width * height);
  for (let i = 0; i < one.length; i++) one[i] = data[i * info.channels];
  return one;
}
/** Each colour channel's mean and spread, at the given size. */
async function toneOf(input, width, height) {
  const { data, info } = await sharp(input).removeAlpha().resize(width, height, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  return [0, 1, 2].map((c) => {
    let sum = 0, sq = 0;
    const n = info.width * info.height;
    for (let i = c; i < data.length; i += info.channels) {
      sum += data[i];
      sq += data[i] * data[i];
    }
    const mean = sum / n;
    return { mean, sd: Math.sqrt(Math.max(1e-6, sq / n - mean * mean)) };
  });
}
/** The cut, measured where nobody wrote it down. */
function measure(smallFile, originalFile) {
  const out = execFileSync("python3", ["-I", path.join(ROOT, "scripts", "lib", "find-cut.py"), smallFile, originalFile], { encoding: "utf8" });
  return JSON.parse(out.trim().split("\n").pop());
}

const made = [];
const kept = [];
const refused = [];
for (const entry of listOnly ? [] : [...COVERS, ...MORE]) {
  if (only.length && !only.includes(entry.name)) continue;
  const smallFile = path.join(ROOT, "public", entry.small);
  const target = path.join(OUT, entry.out);
  try {
    if (!entry.title) throw new Error("no Commons file on record");
    let info = null;
    if (!offline) {
      await sleep(3000);
      info = await fileInfo(entry.title);
      if (info.error) throw new Error(`${entry.title}: ${info.error}`);
    }
    // The width of picture this needs: the cut at FIT on its longer side. A cut not yet measured is measured
    // on the widest copy Commons gives.
    const size = entry.size ?? (info ? [info.width, info.height] : null);
    const longCut = entry.cut ? Math.max(entry.cut.width, entry.cut.height) : entry.whole && size ? Math.max(...size) : 0;
    const want = size && longCut ? Math.ceil((FIT * size[0]) / longCut) : Infinity;
    const file = await original(entry, info, want);
    if (!file) {
      kept.push(`${entry.name}: its file is ${info.width} wide, and Commons gives a script no copy between that and 960`);
      continue;
    }
    const meta = await sharp(file).metadata();
    if (fetchOnly) {
      made.push(`${entry.name}: fetched ${meta.width}x${meta.height} (${info?.licence ?? "cache"})`);
      continue;
    }
    const small = await sharp(smallFile).metadata();
    let cut = entry.cut;
    let base = entry.size ?? [meta.width, meta.height];
    if (entry.whole) cut = { left: 0, top: 0, width: base[0], height: base[1] };
    if (!cut) {
      const found = measure(smallFile, file);
      cut = { left: found.left, top: found.top, width: found.width, height: found.height };
      base = [meta.width, meta.height];
      console.log(`  ${entry.name}: measured ${JSON.stringify(cut)} on ${meta.width}x${meta.height} (scale ${found.scale}, turn ${found.turn}, ${found.agreed} of ${found.matches} points); write it into MORE with size [${meta.width}, ${meta.height}]`);
    }
    const k = meta.width / base[0];
    if (Math.abs(meta.height / base[1] - k) > 0.006 * k) throw new Error(`the original is ${meta.width}x${meta.height}, not the shape of ${base.join("x")}: another picture`);
    const left = Math.max(0, Math.round(cut.left * k));
    const top = Math.max(0, Math.round(cut.top * k));
    const width = Math.min(meta.width - left, Math.round(cut.width * k));
    const height = Math.min(meta.height - top, Math.round(cut.height * k));
    // The small picture's own shape, so every point measured on it (a face, a seal) lands where it did.
    const fit = Math.min(1, FIT / Math.max(width, (width * small.height) / small.width));
    const w = Math.round(width * fit);
    const h = Math.round((w * small.height) / small.width);
    if (w < small.width * GAIN) {
      kept.push(`${entry.name}: ${w}x${h} at most, against ${small.width}x${small.height}: not enough more to be worth it`);
      continue;
    }
    let cutOut = sharp(file).rotate().extract({ left, top, width, height }).resize(w, h, { fit: "fill" });
    if (entry.tone) {
      // Each channel's mean and spread brought to the small picture's, measured at its size.
      const [a, b] = await Promise.all([toneOf(smallFile, small.width, small.height), toneOf(await cutOut.clone().png().toBuffer(), small.width, small.height)]);
      const gain = a.map((t, c) => t.sd / b[c].sd);
      cutOut = sharp(await cutOut.png().toBuffer()).linear(gain, a.map((t, c) => t.mean - b[c].mean * gain[c]));
    }
    const jpg = await cutOut.jpeg({ quality: 86, mozjpeg: true }).toBuffer();
    const r = follows(await grey(smallFile, small.width, small.height), await grey(jpg, small.width, small.height));
    if (!(r >= SAME)) throw new Error(`the copy follows the small picture at r = ${r.toFixed(3)}, under ${SAME}: the cut has moved`);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, jpg);
    made.push(`${entry.name}: ${w}x${h} (was ${small.width}x${small.height}), ${(jpg.length / 1024).toFixed(0)} KB, r = ${r.toFixed(3)}`);
  } catch (e) {
    refused.push(`${entry.name}: ${e.message}`);
    process.exitCode = 1;
  }
}

// ---- The list the renderer reads: every copy the website has ----

if (fetchOnly) {
  for (const line of made) console.log(line);
  for (const line of refused) console.log(`REFUSED  ${line}`);
  process.exit(process.exitCode ?? 0);
}
const pairs = [];
for (const entry of [...COVERS, ...MORE]) if (fs.existsSync(path.join(OUT, entry.out))) pairs.push([entry.small, `/covers/share/${entry.out}`]);
for (const slug of HEROES) {
  const hero = `/covers/saints/${slug}.v1.jpg`;
  const [big, small] = await Promise.all([sharp(path.join(ROOT, "public", hero)).metadata(), sharp(path.join(ROOT, "public", "covers", "authors", `${slug}.v1.jpg`)).metadata()]);
  if (Math.abs(big.width / big.height - small.width / small.height) < 0.005 && big.width >= small.width * GAIN) pairs.push([`/covers/authors/${slug}.v1.jpg`, hero]);
}
pairs.sort(([a], [b]) => a.localeCompare(b));
fs.writeFileSync(
  LIST,
  `// Written by scripts/share-pictures.mjs; run it again rather than editing this by hand.
// Each picture a shared photo draws, and the same view at more of its pixels on the website, which the
// renderer asks for first (lib/share/largePictures.ts).
export const LARGE_PICTURES: Readonly<Record<string, string>> = {
${pairs.map(([a, b]) => `  ${JSON.stringify(a)}: ${JSON.stringify(b)},`).join("\n")}
};
`,
);

for (const line of made) console.log(`made     ${line}`);
for (const line of kept) console.log(`left     ${line}`);
for (const line of refused) console.log(`REFUSED  ${line}`);
console.log(`${pairs.length} pictures have a larger copy (lib/share/largePictures.generated.ts)`);

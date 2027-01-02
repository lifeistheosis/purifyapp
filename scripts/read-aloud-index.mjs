// The list of chapters that have a reading, written from the files themselves
// (lib/readAloud/chapters.ts): a chapter is on it when its timings,
// public/audio/read/<book>/<chapter>.json, are there. Its recording has been
// in Purify's bucket since 1.8 (READ_ALOUD_RECORDINGS), uploaded with
// Homebase/tools/r2/upload.mjs before the list names it, and never in this
// repository: an .mp3 under public/audio/read/ is ignored by git.
//
// Two copies of the same list: data/readAloud/index.json, which every build
// carries, and public/audio/read/index.json, which the apps ask the website for,
// so a chapter read after an app was built still gets Listen there.
// lib/readAloud/__tests__/chapters.test.ts holds the two together.
//
// And beside them (1.9, his yes to the sheet's 16, "the rough size beside the
// save mark"): data/readAloud/seconds.json, each chapter's length in whole
// seconds from the same timings, so the save mark can say how much a book
// takes before it is saved (lib/readAloud/size.ts).
//
// The other TAKES (N35, lib/voices/voices.ts): another voice's reading, or a
// reading of another Bible's words, each in a folder of its own beside the
// books (public/audio/read/george/…, public/audio/read/web/…,
// public/audio/read/george/web/…). Their lists are one file, by their folders,
// in the same two copies: data/readAloud/takes.json and
// public/audio/read/takes.json. lib/voices/__tests__/takes.test.ts holds them.
//
//   node scripts/read-aloud-index.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join("public", "audio", "read");
/** The voices that stand beside Heart, who reads from the root: their ids in lib/voices/voices.ts, which the test holds this to. */
const VOICES = ["charlotte", "george", "ryan"];
const FOLDERS = ["web", ...VOICES.flatMap((v) => [v, `${v}/web`])];

/** The chapters whose timings stand in a folder, as "<book>/<chapter>". */
function chaptersIn(folder) {
  const at = path.join(ROOT, folder);
  if (!fs.existsSync(at)) return [];
  const books = fs
    .readdirSync(at, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !FOLDERS.includes(folder ? `${folder}/${e.name}` : e.name))
    .map((e) => e.name)
    .sort();
  return books.flatMap((book) =>
    fs
      .readdirSync(path.join(at, book))
      .filter((f) => /^\d+\.json$/.test(f))
      .map((f) => Number(f.slice(0, -5)))
      .sort((a, b) => a - b)
      .map((n) => `${book}/${n}`),
  );
}

const list = chaptersIn("");
const seconds = {};
for (const key of list) {
  const timings = JSON.parse(fs.readFileSync(path.join(ROOT, `${key}.json`), "utf8"));
  if (typeof timings.seconds !== "number") throw new Error(`${key}: no length in its timings`);
  seconds[key] = Math.round(timings.seconds);
}
const json = `${JSON.stringify(list)}\n`;
fs.writeFileSync(path.join("data", "readAloud", "index.json"), json);
fs.writeFileSync(path.join(ROOT, "index.json"), json);
fs.writeFileSync(path.join("data", "readAloud", "seconds.json"), `${JSON.stringify(seconds)}\n`);
console.log(`${list.length} chapters have a reading`);

const takes = Object.fromEntries(FOLDERS.map((folder) => [folder, chaptersIn(folder)]).filter(([, chapters]) => chapters.length));
const others = `${JSON.stringify(takes)}\n`;
fs.writeFileSync(path.join("data", "readAloud", "takes.json"), others);
fs.writeFileSync(path.join(ROOT, "takes.json"), others);
for (const [folder, chapters] of Object.entries(takes)) console.log(`${folder}: ${chapters.length}`);

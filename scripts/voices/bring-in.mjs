// The first chapters of a voice, out of a run's own record and into the tree, for a build for Ven's own phone (N35).
//
//   node scripts/voices/bring-in.mjs <an artifact's folder> [<another> …] [--only romans/2,john/1]
//
// scripts/voices/record.py writes each chapter under <voice>/read/<book>/<chapter> (Heart's under read/, as the bucket has
// hers), the World English Bible's under read/web/. They go to public/audio/read/<the take's folder>/<book>/<chapter>
// (lib/readAloud/chapters.ts), and the lists are written again (scripts/read-aloud-index.mjs).
//
// A chapter in which a word of the Scripture was not heard back, or a word heard that is not in it, stays out: it is named,
// and has to be recorded again. So does Heart's King James, which the bucket has.
//
// The recordings themselves are for his phone alone. Git lets only these first ones in (.gitignore); the whole of a voice
// goes to the bucket at his yes, and then these leave the tree (docs/plans/v2.1/voices.md).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const VOICES = ["charlotte", "george", "ryan"];

/** Where a recorded file belongs under public/audio/read/, or null where it is not a new take's chapter. */
export function placeOf(rel) {
  const m = /^(?:([a-z]+)\/)?read\/(web\/)?([a-z0-9-]+)\/(\d{1,3})\.(mp3|json)$/.exec(rel.split(path.sep).join("/"));
  if (!m) return null;
  const [, voice, web = "", book, chapter, kind] = m;
  if (voice && !VOICES.includes(voice)) return null;
  if (!voice && !web) return null;
  return { folder: `${voice ? `${voice}/` : ""}${web}`, chapter: `${book}/${chapter}`, kind };
}

/** The verses of each chapter in which the recorder did not hear every word, by the chapter's place: from its own report. */
export function notWhole(lines) {
  const out = new Map();
  for (const line of lines) {
    const row = JSON.parse(line);
    if (row.kind !== "chapter" || !row.notHeard?.length) continue;
    out.set(`${row.text === "web" ? "web/" : ""}${row.id}`, row.notHeard);
  }
  return out;
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

function main(args) {
  const at = args.indexOf("--only");
  const only = at >= 0 ? new Set(args.splice(at, 2)[1].split(",")) : null;
  let brought = 0;
  for (const from of args) {
    const files = walk(from);
    const faults = notWhole(files.filter((f) => /report.*\.jsonl$/.test(f)).flatMap((f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean)));
    for (const file of files) {
      const place = placeOf(path.relative(from, file));
      if (!place || (only && !only.has(place.chapter))) continue;
      const lost = faults.get(`${place.folder.endsWith("web/") ? "web/" : ""}${place.chapter}`);
      if (lost) {
        if (place.kind === "json") console.log(`left out: ${place.folder}${place.chapter}, not every word was heard of ${lost.map((l) => `"${l.text.slice(0, 40)}"`).join(", ")}`);
        continue;
      }
      const to = path.join(ROOT, "public/audio/read", place.folder, `${place.chapter}.${place.kind}`);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(file, to);
      if (place.kind === "mp3") {
        brought++;
        console.log(`${place.folder}${place.chapter}: ${Math.round(fs.statSync(to).size / 1024)} KB`);
      }
    }
  }
  console.log(`${brought} brought in`);
  execFileSync(process.execPath, ["scripts/read-aloud-index.mjs"], { cwd: ROOT, stdio: "inherit" });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main(process.argv.slice(2));

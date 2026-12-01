// Ingest St. Jerome's exposition of 1 Timothy iii. 1 to 7, the bishop's
// qualities, from his Letter LXIX, to Oceanus (NPNF II vol. 6, tr. W. H.
// Fremantle, 1893, public domain), into the Bible's commentary. 2.0, his word
// of 2026-12-01: "fully max out the public commentaries in English that we can
// find for eastern orthodox canonical saints", and "Do all of it".
//
//   Source: https://www.ccel.org/ccel/schaff/npnf206.v.LXIX.html (the page,
//   not the volume's plain text, which loses the opening single quotes)
//   Run from the project root: node scripts/ingest-jerome-oceanus.mjs [--dry]
//
// Taken: sections 8 and 9, where he goes through the passage phrase by phrase,
// as one note on its first verse. Not taken: sections 1 to 7 and 10, on the
// case of one Carterius and on what baptism washes away, which expound no one
// verse; the editor's footnotes; the printed edition's page numbers. Of
// Jerome's other letters on Scripture (to Damasus on Isaiah vi and on Hosanna,
// on the prodigal son, to Fabiola, to Hedibia and Algasia, on Psalms xlv and
// xc), this volume gives only the editor's summaries, not Jerome's words, so
// none is taken. Nothing is reworded.

import fs from "node:fs";
import path from "node:path";

import { toApp, writeNotes } from "./lib/fathers-fragments.mjs";

const ROOT = process.cwd();
const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf206.v.LXIX.html";
const CACHE = path.join(ROOT, "scripts", ".cache", "npnf206.v.LXIX.html");
const DRY = process.argv.includes("--dry");

async function source() {
  if (fs.existsSync(CACHE)) return fs.readFileSync(CACHE, "utf8");
  const res = await fetch(SRC_URL);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  const text = await res.text();
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, text);
  return text;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
/** A paragraph as printed, without the editor's footnotes or the page numbers. */
function clean(html) {
  return html
    .replace(/<sup class="Note"[^>]*>[\s\S]*?<\/sup>/g, "") // the footnote's mark
    .replace(/<span class="mnote"[^>]*>[\s\S]*?<span class="Footnote">[\s\S]*?<\/span><\/span>/g, "") // its text
    .replace(/<span class="pb"[^>]*>[\s\S]*?<\/span>/g, "") // "147", the page
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

async function main() {
  const html = await source();
  const paras = [...html.matchAll(/<p\b[^>]*id="v\.LXIX-p\d+"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => clean(m[1]));
  const a = paras.findIndex((p) => p.startsWith("8. Before I make an end of dictating"));
  const b = paras.findIndex((p) => p.startsWith("10. Such are the conditions"));
  if (a < 0 || b !== a + 2) throw new Error(`Could not find sections 8 and 9 (at ${a}, 10 at ${b}).`);
  const text = paras
    .slice(a, b)
    .map((p) => p.replace(/^\d+\.\s+/, ""))
    .join("\n\n");
  if (/\d{4}|[–—]/.test(text)) throw new Error("A footnote number or a dash is left in the text.");
  if (!text.includes("“If a man desire the office of a bishop") || !text.includes("“Moreover he must have a good report")) {
    throw new Error("The passage was not read whole.");
  }
  const ref = toApp({ book: "1-timothy", chapter: 3, verse: 1 });
  const note = { ...ref, work: "Letter LXIX, to Oceanus", text };
  process.stdout.write(`Jerome to Oceanus: 1 note, 1-timothy 3:1, ${text.length} characters\n`);
  if (DRY) return;
  const w = writeNotes([note], { author: "St. Jerome", citation: "NPNF2-06", workRoot: "Letter LXIX" });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();

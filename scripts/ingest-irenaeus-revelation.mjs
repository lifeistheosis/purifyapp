// Ingest the chapters of St. Irenaeus of Lyons's Against Heresies, Book V,
// that expound the prophecies of the Antichrist (ANF vol. 1, tr. A. Roberts
// and W. H. Rambaut, 1885, public domain) into the Bible's commentary. 2.0,
// his word of 2026-12-01: "fully max out the public commentaries in English
// that we can find for eastern orthodox canonical saints", and "Do all of it".
//
//   Source: https://www.ccel.org/ccel/schaff/anf01/cache/anf01.txt
//   Run from the project root: node scripts/ingest-irenaeus-revelation.mjs [--dry]
//
// Each chapter stands on the verse it expounds: xxv, the Antichrist as Daniel
// and St. Paul describe him (Daniel vii. 8); xxvi, the ten kings (Revelation
// xvii. 12); xxviii, the beast (Revelation xiii. 2); xxix and xxx, the number
// of his name (Revelation xiii. 18). The chapters after (xxxi to xxxvi) argue
// an earthly kingdom of the saints before the end, a teaching the Church did
// not receive, and are not taken; nor is xxvii, on the judgment, which
// expounds no one verse; nor are the chapters' titles. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, writeNotes } from "./lib/fathers-fragments.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/anf01/cache/anf01.txt";
const DRY = process.argv.includes("--dry");
const PLACES = { XXV: ["daniel", 7, 8], XXVI: ["revelation", 17, 12], XXVIII: ["revelation", 13, 2], XXIX: ["revelation", 13, 18], XXX: ["revelation", 13, 18] };

async function main() {
  const raw = await getText("anf01.txt", SRC_URL);
  const a = raw.indexOf("Against Heresies: Book V");
  const b = raw.indexOf("Chapter XXXVI.--", a);
  if (a < 0 || b < 0) throw new Error("Could not find Against Heresies, Book V.");
  const chapters = [];
  for (const p of paragraphsOf(splitFootnotes(raw.slice(a, b)).text)) {
    const h = /^Chapter ([IVXL]+)\.--/.exec(p);
    if (h) chapters.push({ n: h[1], paras: [] });
    else chapters[chapters.length - 1]?.paras.push(p);
  }
  const out = [];
  for (const c of chapters) {
    const at = PLACES[c.n];
    if (!at) continue;
    const ref = toApp({ book: at[0], chapter: at[1], verse: at[2] });
    const text = c.paras.map((p) => clean(p.replace(/^\d+\.\s+/, ""))).filter(Boolean).join("\n\n");
    if (ref && text) out.push({ ...ref, work: `Against Heresies, Book V, ch. ${c.n}`, text });
  }
  if (out.length !== Object.keys(PLACES).length) throw new Error(`Expected ${Object.keys(PLACES).length} chapters, found ${out.length}.`);
  process.stdout.write(`Irenaeus on the Antichrist: ${out.length} notes (${out.map((n) => `${n.book} ${n.chapter}:${n.verse} ${n.text.length}`).join(", ")})\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: "St. Irenaeus of Lyons", citation: "ANF01", workRoot: "Against Heresies" });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();

// Ingest St. Jerome's Commentary on Daniel, tr. Gleason L. Archer (Grand
// Rapids: Baker Book House, 1958), into the Bible's commentary, verse by
// verse through chapters i to xii. 2.0, his word of 2026-12-01: "fully max
// out the public commentaries in English that we can find for eastern
// orthodox canonical saints", and his yes the same day to translations of
// 1929 to 1963 whose copyright was never renewed ("check each and include").
//
// Why it is free to use: a United States publication of 1958 needed its
// copyright renewed in 1986, and none is recorded (the Copyright Office's
// renewals, searched in the Stanford Copyright Renewal Database by title and
// by translator, 2026-12-01; Archer renewed two books of his own of 1957,
// not this one). The publisher's permissions coordinator wrote to its
// transcriber, Roger Pearse: "The text of this book is in the public domain"
// (the preface to his online edition, tertullian.org). Public domain in the
// United States; docs/editorial-standards.md records the rule.
//
//   Source: https://www.tertullian.org/fathers/jerome_daniel_02_text.htm (Pearse's
//   transcription, 2004, from the 1958 printing)
//   Run from the project root: node scripts/ingest-jerome-daniel.mjs [--dry] [--list]
//
// Each comment ("Verse 2. ...") stands on the verse it quotes. His numbers
// follow the Latin Bible, which in chapters iii and iv counts otherwise than
// the app's Greek, so each is placed by the words of the verse it quotes,
// matched against the app's verses near his number. Chapters xiii and xiv
// (Susanna, Bel) are not taken: there, by his own word, he sets out "the
// comments of Origen", not his own. Left out besides: the Prologue,
// which is an introduction and not on a verse (and whose view that Susanna
// and Bel lack the authority of Scripture is not the Church's, who reads them
// as Daniel xiii and xiv); the translator's comments in square brackets; the
// Latin edition's page and column marks and the transcriber's page breaks.
// Nothing else is changed.

import fs from "node:fs";
import path from "node:path";

import { versesIn, toApp, writeNotes } from "./lib/fathers-fragments.mjs";
import { loadScripture, words } from "./lib/lemma-verify.mjs";

const ROOT = process.cwd();
const SRC_URL = "https://www.tertullian.org/fathers/jerome_daniel_02_text.htm";
const CACHE = path.join(ROOT, "scripts", ".cache", "jerome_daniel_02_text.htm");
const AUTHOR = "St. Jerome";
const CITATION = "Jerome's Commentary on Daniel (Baker, Archer, 1958)";
const WORK = "Commentary on Daniel";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");
const NUMBERS = ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE"];

async function source() {
  if (fs.existsSync(CACHE)) return fs.readFileSync(CACHE, "latin1");
  const res = await fetch(SRC_URL);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  const text = Buffer.from(await res.arrayBuffer()).toString("latin1");
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, text, "latin1");
  return text;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
/** A paragraph of the page as the reader sees it, Jerome's and the translator's words only. */
function clean(html) {
  return html
    .replace(/<sup>[\s\S]*?<\/sup>/gi, "") // footnote marks
    .replace(/<A NAME="p\d+">[\s\S]*?<\/A>/gi, "") // the transcriber's page breaks, "|20"
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/\[[^\]]*\]/g, "") // the translator's comments
    .replace(/\(p\.\s*\d+\)/g, "") // the Latin edition's pages
    .replace(/\(\d{3,4}(?:\s*-\s*\d{3,4})?\)/g, "") // its columns
    .replace(/\([A-D]\)/g, "") // its sections
    .replace(/\|\d+/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

const STOP = new Set("a an and are as at be but by for from he his him i in is it its me my not of on or so that the thee their them they this thou thy to unto was we were which who whom will with ye you your shall hath have has had all upon o".split(" "));
const scripture = loadScripture("daniel");
function score(lemma, chapter, verse) {
  const q = words(lemma).split(" ").filter((w) => w && !STOP.has(w)).slice(0, 10);
  const set = scripture.get(chapter)?.get(verse);
  if (!q.length || !set) return 0;
  return q.filter((w) => set.has(w)).length / q.length;
}

async function main() {
  const raw = await source();
  const out = [];
  const report = [];
  for (const [i, name] of NUMBERS.entries()) {
    const chapter = i + 1;
    // Each chapter opens at its anchor, <A NAME="C1"> to <A NAME="C14">; the commentary ends at the notes.
    const a = raw.indexOf(`<A NAME="C${chapter}">`);
    const next = raw.indexOf(`<A NAME="C${chapter + 1}">`, a + 1);
    const b = next > 0 ? next : raw.indexOf("This text was transcribed by", a);
    if (a < 0 || b < 0) throw new Error(`Could not find chapter ${name}.`);
    let note = null;
    for (const [, html] of raw.slice(a, b).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
      const text = clean(html);
      if (!text) continue;
      // "Verse 2. ...", "Verses 10, 11. ...", and where the Latin count differs, with the English
      // number the transcriber gives: "Verse 1 (=4). ...", "Verses 91, 92 (=24, 25). ...", "Verse 98ff. (=1ff.)".
      const head = /^Verses?\s+(\d+)(?:\s*[-–,]\s*\d+)*(?:\s*ff)?\.?\s*(?:\(=\s*(?:(\d+):)?(\d+)[^)]*\)\.?)?\s+(.*)$/s.exec(text);
      if (!head) {
        if (note) note.text += `\n\n${text}`;
        continue;
      }
      const n = Number(head[1]);
      const rest = head[4];
      const lemma = /"([^"]{6,})/.exec(rest)?.[1] ?? rest.slice(0, 160);
      let best = null;
      if (head[3]) {
        // The English verse he is on, turned to the app's Greek count.
        const turned = toApp({ book: "daniel", chapter: head[2] ? Number(head[2]) : chapter, verse: Number(head[3]) });
        if (turned) best = { c: turned.chapter, v: turned.verse, s: score(lemma, turned.chapter, turned.verse) };
      }
      if (!best) {
        // His number, the English one turned to the Greek, or a near verse, whichever his quotation matches best.
        const options = new Set();
        const turned = toApp({ book: "daniel", chapter, verse: n });
        if (turned?.chapter === chapter) options.add(turned.verse);
        for (let v = Math.max(1, n - 6); v <= Math.min(versesIn("daniel", chapter), n + 6); v++) options.add(v);
        for (const v of options) {
          const sc = score(lemma, chapter, v);
          if (!best || sc > best.s || (sc === best.s && v === n)) best = { c: chapter, v, s: sc };
        }
        if (!best || best.s < 0.5) {
          report.push(`${chapter}:${n} (placed by his number; his quotation is worded otherwise: ${lemma.slice(0, 50)})`);
          best = { c: chapter, v: Math.min(n, versesIn("daniel", chapter)), s: 0 };
        }
      }
      if (note) out.push(note);
      note = { book: "daniel", chapter: best.c, verse: best.v, work: WORK, text: rest };
    }
    if (note) out.push(note);
  }
  // One note for a verse: two comments he gives on one verse stand together.
  const merged = [];
  for (const n of out) {
    const last = merged[merged.length - 1];
    if (last && last.chapter === n.chapter && last.verse === n.verse) last.text += `\n\n${n.text}`;
    else merged.push({ ...n });
  }
  process.stdout.write(`Jerome on Daniel: ${merged.length} notes across chapters i to xii\n`);
  if (report.length) process.stdout.write(`Placed by his number, no quotation matched (${report.length}):\n  ${report.join("\n  ")}\n`);
  if (LIST) for (const n of merged) process.stdout.write(`  ${n.chapter}:${n.verse} (${n.text.length}) ${n.text.slice(0, 90)}\n`);
  if (DRY) return;
  const w = writeNotes(merged, { author: AUTHOR, citation: CITATION, workRoot: WORK });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();

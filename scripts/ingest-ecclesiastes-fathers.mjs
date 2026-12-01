// Ingest the Ante-Nicene Fathers' exegesis in ANF vol. 6 (1886, public domain)
// into the Bible's commentary (2.0, his word of 2026-12-01: "fully max out
// the public commentaries in English that we can find for eastern orthodox
// canonical saints"):
//
// - St. Gregory the Wonderworker (Thaumaturgus, d. c. 270; November 17), A
//   Metaphrase of the Book of Ecclesiastes, tr. S. D. F. Salmond: the whole
//   book, a chapter at a time. A paraphrase runs on without the verses'
//   numbers, so each chapter's stands at its first verse.
// - St. Dionysius of Alexandria (d. 265; October 5), his exegetical
//   fragments, tr. Salmond: a commentary on the beginning of Ecclesiastes
//   (chapters i to iii, verse by verse), an interpretation of Luke xxii.
//   42-48, and a fragment on John viii. 12. Two more fragments on Luke xxii
//   (III and IV in the edition) are other recensions of the interpretation's
//   own words, and are left out so his words stand once; the Golden Chain's
//   extract of the same passage is left out of Luke for the same reason
//   (scripts/ingest-catena-aurea.mjs, skipAuthors).
//
//   Source: https://www.ccel.org/ccel/schaff/anf06/cache/anf06.txt
//   Run from the project root: node scripts/ingest-ecclesiastes-fathers.mjs [--dry] [--list]
//
// Each of Dionysius's comments stands on the first verse of the lemma above
// it ("Ver. 1.", "16. ... 17. ... 18."), in the app's Greek numbering where it
// differs, chosen by the lemma's own words. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, roman, splitFootnotes, toApp, versesIn, writeNotes } from "./lib/fathers-fragments.mjs";
import { loadScripture, words } from "./lib/lemma-verify.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/anf06/cache/anf06.txt";
const CITATION = "ANF06";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

const scriptures = new Map();
function wordsOf(book, chapter, verse) {
  if (!scriptures.has(book)) scriptures.set(book, loadScripture(book));
  return scriptures.get(book).get(chapter)?.get(verse) ?? new Set();
}
function score(passage, book, chapter, verse) {
  const q = words(passage).split(" ").filter(Boolean).slice(0, 10);
  if (!q.length) return 0;
  const set = wordsOf(book, chapter, verse);
  return q.filter((w) => set.has(w)).length / q.length;
}

/** The app's verse for an English-numbered lemma: the English turned to the Greek, or the number as it stands, whichever its words match. */
function placeLemma(book, chapter, verse, lemma) {
  const options = [];
  const turned = toApp({ book, chapter, verse });
  if (turned) options.push(turned);
  if (verse <= versesIn(book, chapter)) options.push({ book, chapter, verse });
  if (!options.length) return null;
  let best = options[0];
  for (const o of options.slice(1)) if (score(lemma, book, o.chapter, o.verse) > score(lemma, book, best.chapter, best.verse)) best = o;
  return best;
}

/** Dionysius's lemma-and-comment fragments: the lemma ("Ver. 1. ...", "3. ...") places the comments under it. */
function lemmaFragments(paras, { book, chapter: firstChapter, work }) {
  const out = [];
  let chapter = firstChapter;
  let place = null;
  let inLemma = false;
  let lemma = "";
  for (const p of paras) {
    const head = /^Chapter ([IVXL]+)\.(?:\s*\[\d+\])?$/.exec(p);
    if (head) {
      chapter = roman(head[1]);
      inLemma = false;
      continue;
    }
    let comment = p;
    const m = /^(?:Ver\.\s+)?(\d+)\.\s+(.*)$/s.exec(p);
    if (m && (/^["“]/.test(m[2]) || inLemma)) {
      const opening = !inLemma;
      if (opening) {
        lemma = m[2];
        place = placeLemma(book, chapter, Number(m[1]), m[2]);
      }
      inLemma = true;
      // The lemma ends at its closing quote; his comment may follow it in the same paragraph
      // ('25. For who eats and drinks from his own resources?" That the ...').
      const close = m[2].indexOf('"', opening ? 1 : 0);
      const rest = close >= 0 ? m[2].slice(close + 1).replace(/^\s*(?:\[\d+\]\s*)?/, "") : "";
      if (close < 0 || rest.length < 20) continue;
      inLemma = false;
      comment = rest;
    } else inLemma = false;
    if (!place) continue;
    const text = clean(comment);
    if (!text) continue;
    const last = out[out.length - 1];
    if (last && last.book === place.book && last.chapter === place.chapter && last.verse === place.verse) last.text += `\n\n${text}`;
    else out.push({ ...place, work, text, lemma });
  }
  return out;
}

/** The region from `from` up to `to`, its footnotes set apart. */
function region(raw, from, to) {
  const a = raw.indexOf(from);
  const b = raw.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error(`Could not find "${from}" .. "${to}".`);
  return paragraphsOf(splitFootnotes(raw.slice(a + from.length, b)).text).filter((p) => !/^-{6,}$/.test(p));
}

async function main() {
  const raw = await getText("anf06.txt", SRC_URL);

  // St. Gregory the Wonderworker: a chapter at a time.
  const gregory = [];
  let chapter = 0;
  for (const p of region(raw, "A Metaphrase of the Book of Ecclesiastes. [40]", "Canonical Epistle. [121]")) {
    const head = /^Chapter ([IVXL]+)\.(?:\s*\[\d+\])?$/.exec(p);
    if (head) {
      chapter = roman(head[1]);
      continue;
    }
    if (!chapter) continue;
    const text = clean(p);
    if (!text) continue;
    const last = gregory[gregory.length - 1];
    if (last && last.chapter === chapter) last.text += `\n\n${text}`;
    else gregory.push({ book: "ecclesiastes", chapter, verse: 1, work: "A Metaphrase of the Book of Ecclesiastes", text });
  }
  if (gregory.length !== 12) throw new Error(`Expected the Metaphrase's 12 chapters, found ${gregory.length}.`);

  // St. Dionysius of Alexandria.
  const eccl = lemmaFragments(region(raw, "I.--A Commentary on the Beginning of Ecclesiastes. [930]", "II.--The Gospel According to Luke."), {
    book: "ecclesiastes",
    chapter: 1,
    work: "A Commentary on the Beginning of Ecclesiastes",
  });
  const luke = lemmaFragments(region(raw, "An Interpretation.--Chap. XXII. 42-48", "III.--On Luke XXII. 42, Etc."), {
    book: "luke",
    chapter: 22,
    work: "An Interpretation of the Gospel according to Luke",
  });
  const john = region(raw, "V.--On John VIII. 12. [1020]", "VI.--Of the One Substance.").map(clean).filter(Boolean);
  const dionysius = [...eccl, ...luke, { book: "john", chapter: 8, verse: 12, work: "On John viii. 12", text: john.join("\n\n") }];

  for (const [label, notes] of [["Gregory the Wonderworker", gregory], ["Dionysius of Alexandria", dionysius]]) {
    const where = notes.map((n) => `${n.book} ${n.chapter}:${n.verse}`);
    process.stdout.write(`${label}: ${notes.length} notes (${where.join(", ")})\n`);
    if (LIST) for (const n of notes) process.stdout.write(`  ${n.book} ${n.chapter}:${n.verse} [${n.work}]${n.lemma ? ` lemma: ${n.lemma.slice(0, 50)}` : ""} | ${n.text.slice(0, 80)}\n`);
  }
  if (DRY) return;
  const g = writeNotes(gregory, { author: "St. Gregory the Wonderworker", citation: CITATION, workRoot: "" });
  const d = writeNotes(dionysius.map(({ lemma, ...n }) => n), { author: "St. Dionysius of Alexandria", citation: CITATION, workRoot: "" });
  process.stdout.write(`Wrote ${g.notes + d.notes} notes, ${g.files + d.files} files changed.\n`);
}

await main();

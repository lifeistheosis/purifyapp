// Ingest St. Leo the Great's sermons on Gospel feasts (NPNF II vol. 12, tr.
// C. L. Feltoe, 1895, public domain) into the Bible's commentary, where the
// Golden Chain does not already give his words on the passage. 2.0, his word
// of 2026-12-01: "fully max out the public commentaries in English that we
// can find for eastern orthodox canonical saints", and "Do all of it".
//
//   Source: https://www.ccel.org/ccel/schaff/npnf212/cache/npnf212.txt
//   Run from the project root: node scripts/ingest-leo-sermons.mjs [--dry]
//
// Taken, each sermon whole on the verse of its feast's Gospel: the Nativity
// (xxi to xxiv, xxvi to xxviii) on Luke ii. 7; the Transfiguration (li) on
// Matthew xvii. 1; the Resurrection (lxxi, lxxii) on Matthew xxviii. 6; the
// Ascension (lxxiii, lxxiv) on Acts i. 9; Pentecost (lxxv, lxxvii) on Acts ii.
// 1; the Beatitudes (xcv) on Matthew v. 1. Not taken: the sermons on the
// Epiphany, Lent and the Passion, which the Golden Chain quotes on Matthew ii,
// iv and xxvi to xxvii (his words would stand twice); those on the fasts,
// the collections and his own anniversaries, which expound no one passage;
// and the editor's titles and section headings. Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, writeNotes } from "./lib/fathers-fragments.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf212/cache/npnf212.txt";
const DRY = process.argv.includes("--dry");

const PLACES = {
  XXI: ["luke", 2, 7], XXII: ["luke", 2, 7], XXIII: ["luke", 2, 7], XXIV: ["luke", 2, 7], XXVI: ["luke", 2, 7], XXVII: ["luke", 2, 7], XXVIII: ["luke", 2, 7],
  LI: ["matthew", 17, 1],
  LXXI: ["matthew", 28, 6], LXXII: ["matthew", 28, 6],
  LXXIII: ["acts", 1, 9], LXXIV: ["acts", 1, 9],
  LXXV: ["acts", 2, 1], LXXVII: ["acts", 2, 1],
  XCV: ["matthew", 5, 1],
};

async function main() {
  const raw = await getText("npnf212.txt", SRC_URL);
  const end = raw.indexOf("Book of Pastoral Rule", raw.indexOf("\n   Sermon XCV.\n"));
  const out = [];
  for (const [n, at] of Object.entries(PLACES)) {
    const a = raw.indexOf(`\n   Sermon ${n}.`);
    if (a < 0) throw new Error(`Could not find Sermon ${n}.`);
    const next = raw.indexOf("\n   Sermon ", a + 10);
    const b = n === "XCV" ? end : next;
    const paras = paragraphsOf(splitFootnotes(raw.slice(a, b)).text);
    // The heading, the editor's title, and his section headings ("I. Peter's confession shown to lead up to ...").
    const body = paras.slice(1).filter((p, i) => i > 0 && !/^[IVXL]+\.\s+\S[^]{0,200}\.$/.test(p) || (i > 0 && p.length > 220));
    const text = body.map((p) => clean(p.replace(/^[IVXL]+\.\s+/, ""))).filter(Boolean).join("\n\n");
    const ref = toApp({ book: at[0], chapter: at[1], verse: at[2] });
    if (!ref || text.length < 1000) throw new Error(`Sermon ${n}: not read whole (${text.length} characters).`);
    out.push({ ...ref, work: `Sermon ${n}`, text });
  }
  process.stdout.write(`Leo's sermons: ${out.length} notes (${out.map((x) => `${x.work} ${x.book} ${x.chapter}:${x.verse} ${x.text.length}`).join("; ")})\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: "St. Leo the Great", citation: "NPNF2-12", workRoot: "Sermon " });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();

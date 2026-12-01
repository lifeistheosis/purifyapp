// Ingest two orations of St. Gregory the Theologian (NPNF II vol. 7, tr. C. G.
// Browne and J. E. Swallow, 1894, public domain) that expound Scripture
// passage by passage, into the Bible's commentary. 2.0, his word of
// 2026-12-01: "fully max out the public commentaries in English that we can
// find for eastern orthodox canonical saints".
//
// - Oration 30, the Fourth Theological Oration (the second on the Son): the
//   texts the Arians pressed, each answered in its section. Each stands on the
//   verse it answers. Its opening section, and its closing one on the Son's
//   names (xvii to xxi), expound no one verse and are not taken.
// - Oration 37, on Matthew xix. 1-12: preached through the passage in order;
//   each section stands on the verse it reaches, found by the Gospel's own
//   words; the three on the Pharisees' question (vi to viii), which he
//   answers in his own words, at verse 3.
//
//   Source: https://www.ccel.org/ccel/schaff/npnf207/cache/npnf207.txt
//   Run from the project root: node scripts/ingest-gregory-theologian-orations.mjs [--dry] [--list]
//
// Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, toApp, writeNotes } from "./lib/fathers-fragments.mjs";
import { loadScripture, words } from "./lib/lemma-verify.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf207/cache/npnf207.txt";
const AUTHOR = "St. Gregory the Theologian";
const CITATION = "NPNF2-07";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

/**
 * Oration 30: the verse each section answers, by its own words (the
 * editor's first footnote is not always it: section iv's "He must reign" is
 * noted "1 Cor. xv. 35" for 25, and section ix opens on the life the Son
 * receives, John v. 26). Sections not named here are not taken, except those
 * marked as running on from the one before.
 */
const ORATION_30 = {
  II: ["proverbs", 8, 22], // "The Lord created me at the beginning of His ways"
  III: ["isaiah", 49, 6], // His being called Servant
  IV: ["1-corinthians", 15, 25], // "He must reign"
  V: ["1-corinthians", 15, 28], // the subjection
  VI: ["hebrews", 5, 8], // "He learnt obedience"
  VII: ["john", 14, 28], // "My Father is greater than I"
  VIII: ["john", 20, 17], // "My God"
  IX: ["john", 5, 26], // He receives life, judgment
  X: ["john", 5, 19], // "The Son can do nothing of Himself"
  XI: "on",
  XII: ["john", 6, 38], // "I came down from heaven, not to do Mine own will"
  XIII: ["john", 17, 3], // "That they may know Thee, the only true God"
  XIV: ["hebrews", 7, 25], // "He ever liveth to make intercession"
  XV: ["mark", 13, 32], // "Of that day and hour knoweth no man"
  XVI: "on",
};

const STOP = new Set("a an and are as at be but by for from he his him i in is it its me my not of on or so that the thee their them they this thou thy to unto was we were which who whom will with ye you your shall hath have has had all upon o".split(" "));

function sections(raw, from, to) {
  const a = raw.indexOf(from);
  const b = raw.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error(`Could not find "${from}" .. "${to}".`);
  const out = [];
  for (const p of paragraphsOf(splitFootnotes(raw.slice(a + from.length, b)).text)) {
    const m = /^([IVXL]+)\.\s+(.*)$/s.exec(p);
    if (m) out.push({ n: m[1], paras: [m[2]] });
    else if (out.length) out[out.length - 1].paras.push(p);
  }
  return out;
}

async function main() {
  const raw = await getText("npnf207.txt", SRC_URL);
  const out = [];
  const push = (ref, work, paras) => {
    const text = paras.map(clean).filter(Boolean).join("\n\n");
    const last = out[out.length - 1];
    if (last && last.work === work && last.book === ref.book && last.chapter === ref.chapter && last.verse === ref.verse) last.text += `\n\n${text}`;
    else out.push({ ...ref, work, text });
  };

  // Oration 30.
  const o30 = sections(raw, "The Fourth Theological Oration, Which is the Second Concerning the Son.", "The Fifth Theological Oration.");
  let place = null;
  for (const s of o30) {
    const at = ORATION_30[s.n];
    if (!at) {
      place = null;
      continue;
    }
    if (at !== "on") {
      place = toApp({ book: at[0], chapter: at[1], verse: at[2] });
      if (!place) throw new Error(`Oration 30, ${s.n}: no such verse in the app.`);
    }
    if (place) push(place, "Oration 30, the Fourth Theological Oration", s.paras);
  }

  // Oration 37: through Matthew xix. 1-12 in order, each section on the verse whose words it carries.
  const o37 = sections(raw, 'On the Words of the Gospel, "When Jesus Had Finished These Sayings,"', "Oration XXXVIII.");
  const matt = loadScripture("matthew").get(19);
  let verse = 1;
  for (const s of o37) {
    const passage = new Set(words(s.paras.join(" ")).split(" "));
    for (let v = verse; v <= 12; v++) {
      const vw = [...(matt.get(v) ?? [])].filter((w) => !STOP.has(w));
      if (vw.length >= 3 && vw.filter((w) => passage.has(w)).length / vw.length >= 0.6) {
        verse = v;
        break;
      }
    }
    // The Pharisees' question (vi to viii) he answers in his own words, not the Gospel's: it opens at verse 3.
    if (["VI", "VII", "VIII"].includes(s.n)) verse = 3;
    push({ book: "matthew", chapter: 19, verse }, "Oration 37, on Matthew xix. 1-12", s.paras);
  }

  process.stdout.write(`Gregory the Theologian: ${out.length} notes (${out.map((n) => `${n.book} ${n.chapter}:${n.verse}`).join(", ")})\n`);
  if (LIST) for (const n of out) process.stdout.write(`  ${n.book} ${n.chapter}:${n.verse} [${n.work}] ${n.text.slice(0, 100)}\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: AUTHOR, citation: CITATION, workRoot: "Oration 3" });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();

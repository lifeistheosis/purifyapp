// Ingest St. Hilary of Poitiers's Homilies on the Psalms (NPNF II vol. 9, tr.
// E. W. Watson, L. Pullan et al., 1899, public domain) into the Bible's
// commentary: Psalm i, Psalm liii (liv) and Psalm cxxx (cxxxi), all that the
// volume translates of them. 2.0, his word of 2026-12-01: "fully max out the
// public commentaries in English that we can find for eastern orthodox
// canonical saints".
//
//   Source: https://www.ccel.org/ccel/schaff/npnf209/cache/npnf209.txt
//   Run from the project root: node scripts/ingest-hilary-psalms.mjs [--dry] [--list]
//
// The homilies run in numbered sections, not verses, and quote the psalm as
// they go, in order. Each section stands on the verse it quotes, found by its
// words: the first verse at or after the last one placed whose own words
// stand in the section (60% of them or more, half in a psalm of six verses or fewer). A section that quotes none
// stays with the verse before it; the first stands at verse 1. The psalms
// are numbered as the app numbers them, the Greek way (the headings give
// both). Nothing is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, roman, splitFootnotes, versesIn, writeNotes } from "./lib/fathers-fragments.mjs";
import { loadScripture, words } from "./lib/lemma-verify.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf209/cache/npnf209.txt";
const AUTHOR = "St. Hilary of Poitiers";
const CITATION = "NPNF2-09";
const WORK = "Homilies on the Psalms";
const DRY = process.argv.includes("--dry");
const LIST = process.argv.includes("--list");

const STOP = new Set(
  "a an and are as at be but by for from he his him i in is it its me my not of on or so that the thee their them they this thou thy to unto was we were which who whom will with ye you your shall hath have has had all upon o".split(" "),
);
const content = (s) => words(s).split(" ").filter((w) => w && !STOP.has(w));

/** The share of a verse's own words that stand in a passage. */
function share(verseWords, passage) {
  if (verseWords.length < 3) return 0;
  return verseWords.filter((w) => passage.has(w)).length / verseWords.length;
}

async function main() {
  const raw = await getText("npnf209.txt", SRC_URL);
  const a = raw.indexOf("   Homilies on the Psalms.\n");
  if (a < 0) throw new Error("Could not find the Homilies on the Psalms.");
  // The homilies end where the volume's second author begins: St. John of Damascus's Exposition.
  const b = raw.indexOf("   John of Damascus.\n", a);
  if (b < 0) throw new Error("Could not find the end of the homilies.");
  const paras = paragraphsOf(splitFootnotes(raw.slice(a, b)).text).filter((p) => !/^-{6,}$/.test(p));

  const psalms = [];
  for (const p of paras) {
    const head = /^Psalm ([IVXLC]+)\.(?: \(([IVXLC]+)\.\))?\.?$/.exec(p);
    if (head) {
      psalms.push({ chapter: roman(head[1]), sections: [] });
      continue;
    }
    const ps = psalms[psalms.length - 1];
    if (!ps) continue;
    // A numbered section begins "2. ..."; the first runs on unnumbered.
    if (/^\d+\.\s/.test(p) || !ps.sections.length) ps.sections.push(p.replace(/^\d+\.\s+/, ""));
    else ps.sections[ps.sections.length - 1] += `\n\n${p}`;
  }
  if (psalms.length !== 3) throw new Error(`Expected the three psalms, found ${psalms.length}.`);

  const scripture = loadScripture("psalms");
  const out = [];
  for (const ps of psalms) {
    const verses = [];
    for (let v = 1; v <= versesIn("psalms", ps.chapter); v++) verses.push({ v, words: [...(scripture.get(ps.chapter)?.get(v) ?? [])].filter((w) => !STOP.has(w)) });
    let at = 1;
    for (const [i, section] of ps.sections.entries()) {
      const passage = new Set(content(section));
      // The first section opens the homily and stands at the psalm's first verse.
      for (const { v, words: vw } of i === 0 ? [] : verses) {
        if (v < at) continue;
        if (share(vw, passage) >= (verses.length <= 6 ? 0.5 : 0.6)) {
          at = v;
          break;
        }
      }
      const text = section.split("\n\n").map(clean).filter(Boolean).join("\n\n");
      const last = out[out.length - 1];
      if (last && last.chapter === ps.chapter && last.verse === at) last.text += `\n\n${text}`;
      else out.push({ book: "psalms", chapter: ps.chapter, verse: at, work: WORK, text });
    }
  }

  process.stdout.write(`Hilary on the Psalms: ${out.length} notes (${out.map((n) => `${n.chapter}:${n.verse}`).join(", ")})\n`);
  if (LIST) for (const n of out) process.stdout.write(`  psalms ${n.chapter}:${n.verse} | ${n.text.slice(0, 110)}\n`);
  if (DRY) return;
  const w = writeNotes(out, { author: AUTHOR, citation: CITATION, workRoot: WORK });
  process.stdout.write(`Wrote ${w.notes} notes, ${w.files} files changed.\n`);
}

await main();

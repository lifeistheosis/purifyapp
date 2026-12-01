// Ingest St. Ephrem the Syrian's homily On the Sinful Woman (NPNF II vol. 13,
// tr. A. Edward Johnston, 1898, public domain) into the Bible's commentary,
// on Luke vii. 37: the woman of the city, a sinner, who brought an alabaster
// box of ointment to the house of Simon. He preaches the whole scene, her
// repentance, the seller of the ointment, the Pharisee's murmuring and the
// Lord's word to her, as one homily, and it stands whole on the verse where
// she comes in, as the rail holds a homily of St. John Chrysostom. Deacon and
// hymnographer (d. 373), kept by the Orthodox Church on January 28. 2.0, his
// word of 2026-12-01: "fully max out the public commentaries in English that
// we can find for eastern orthodox canonical saints".
//
//   Source: https://www.ccel.org/ccel/schaff/npnf213/cache/npnf213.txt
//   Run from the project root: node scripts/ingest-ephrem-sinful-woman.mjs [--dry]
//
// The homily's section numbers are the editors' and are taken off; nothing
// is reworded.

import { getText } from "./lib/npnf-homilies.mjs";
import { clean, paragraphsOf, splitFootnotes, writeNotes } from "./lib/fathers-fragments.mjs";

const SRC_URL = "https://www.ccel.org/ccel/schaff/npnf213/cache/npnf213.txt";
const DRY = process.argv.includes("--dry");

async function main() {
  const raw = await getText("npnf213.txt", SRC_URL);
  // The homily itself (the volume's contents name it first, as "iii., On the Sinful Woman").
  const a = raw.indexOf("\n   On the Sinful Woman.\n\n   1.");
  const b = raw.indexOf("\n   Aphrahat.\n", a);
  if (a < 0 || b < 0) throw new Error("Could not find the homily.");
  const paras = paragraphsOf(splitFootnotes(raw.slice(a, b)).text).filter((p) => p !== "On the Sinful Woman.");
  const text = paras.map((p) => clean(p.replace(/^\d+\.\s+/, ""))).filter(Boolean).join("\n\n");
  if (paras.length < 10 || !/^Hear and be comforted/.test(text)) throw new Error("The homily was not read whole.");
  process.stdout.write(`Ephrem, On the Sinful Woman: ${paras.length} sections, ${text.length} characters, on Luke 7:37\n`);
  if (DRY) return;
  const w = writeNotes([{ book: "luke", chapter: 7, verse: 37, work: "On the Sinful Woman", text }], {
    author: "St. Ephrem the Syrian",
    citation: "NPNF2-13",
    workRoot: "On the Sinful Woman",
  });
  process.stdout.write(`Wrote ${w.notes} note, ${w.files} file changed.\n`);
}

await main();

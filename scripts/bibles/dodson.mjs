// A Greek word's plain meaning, in a few words: the first line of its card (N60; his Yes of 2027-01-01 to
// "a word's plain meaning first"). Strong's entry stays whole under it (lib/bible/plainMeaning.ts).
//
// The source, fetched by hand into a folder (its path the first argument), never into the repository:
// John Jeffrey Dodson's Greek-English Lexicon, edition of May 19, 2012, as the CrossWire Bible Society
// carries it (module "Dodson" 1.0, 2012-07-10; the zip's sha256
// 218fed10955634b4252854478079c5e37d96724452cc9ca1639f5424a39becfe). He wrote at its head: "The lexicon is
// hereby released by the copyright holder into the public domain. As such, it may be used for personal,
// academic, non-commercial, and/or commercial purposes." Credited in the app all the same (about.plainMeanings).
//
// Writes lib/bible/dodson-greek.json: a word's Strong's number, and his line for it, word for word. Nothing
// of ours is in it: MENDS holds the few slips of print set right, LEFT_OUT the words whose line would
// mislead wherever they stand. A word left out keeps Strong's entry alone, as before.
//
//   node scripts/bibles/dodson.mjs <the unzipped module's folder>

import fs from "node:fs";
import path from "node:path";
import { inflateSync } from "node:zlib";

/** What he printed, and what it is: a letter, a comma, the spelling of a noun. */
export const MENDS = {
  1114: ["a conjurer, deceiver, imposter", "a conjurer, deceiver, impostor"],
  1391: ["honor, renown, glory splendor", "honor, renown, glory, splendor"],
  1399: ["a female slave, bonds-maid", "a female slave, bondmaid"],
  2038: ["I word, trade, do", "I work, trade, do"],
  5043: ["a child, descendent, inhabitant", "a child, descendant, inhabitant"],
  5207: ["a son, descendent", "a son, descendant"],
};

/** The words that keep Strong's alone everywhere, and why. Single verses are in lib/bible/plainMeaning.ts. */
export const LEFT_OUT = {
  142: "“I raise, lift up”: John 1:29 and half its places say take away.",
  165: "“An age, a cycle of time”: where the King James says for ever.",
  390: "“..., mid. and pass: I conduct myself, live”: a grammarian's note, not plain English.",
  541: "“A light flashing forth, radiation, gleam”: Hebrews 1:3 alone, of the Son.",
  725: "“Spoil, an object of eager desire, a prize”: Philippians 2:6 alone, of the Son's equality with God.",
  1096: "“I come into being, am born”: not John 1:14, and it lacks become.",
  1473: "“I”: where the verse says us, our, we.",
  1493: "“Image” where the Church says idol.",
  1494: "As 1493.",
  1495: "As 1493.",
  1496: "As 1493.",
  1504: "“An image, likeness, bust”: the image of God in man, and Christ the image of God.",
  1652: "“Merciful, pitiful”: in both its places the word is miserable.",
  1985: "“Overseer, supervisor, ruler”: it lacks bishop.",
  2226: "“An animal”: the four living creatures before the throne.",
  2316: "“God, a god”: not in John 1:1, and no help elsewhere.",
  2499: "“gen. of Joses”: a grammarian's note.",
  2762: "“An apostrophe”: the tittle of the Law.",
  3385: "“If not, unless”: in most of its places it asks a question.",
  3982: "“I persuade, urge”: it lacks trust and obey.",
  4286: "“The show-bread, predetermination”: where the King James says purpose.",
  4815: "“I seize, apprehend, become pregnant”: the conceiving of the Lord (Luke 1:31), and help (Luke 5:7).",
  5455: "“I crow, shout, summon”: it lacks call and cry, the Lord's own cry on the Cross among them (Luke 23:46).",
  5481: "“An exact reproduction”: Hebrews 1:3 alone, of the Son.",
};

/** The module's lines, by number: an index of keys, each pointing into compressed blocks. */
export function readModule(folder) {
  const at = path.join(folder, "modules", "lexdict", "zld", "dodson", "dodson");
  const [idx, dat, zdx, zdt] = ["idx", "dat", "zdx", "zdt"].map((e) => fs.readFileSync(`${at}.${e}`));
  const blocks = new Map();
  const block = (n) => {
    if (!blocks.has(n)) {
      const from = zdx.readUInt32LE(n * 8);
      blocks.set(n, inflateSync(zdt.subarray(from, from + zdx.readUInt32LE(n * 8 + 4))));
    }
    return blocks.get(n);
  };
  const lines = {};
  for (let i = 0; i < idx.length; i += 8) {
    const from = idx.readUInt32LE(i);
    const record = dat.subarray(from, from + idx.readUInt32LE(i + 4));
    const cut = record.indexOf("\n");
    const key = record.subarray(0, cut).toString("utf8").trim();
    const here = block(record.readUInt32LE(cut + 1));
    const entry = record.readUInt32LE(cut + 5);
    const start = here.readUInt32LE(4 + entry * 8);
    const text = here.subarray(start, start + here.readUInt32LE(8 + entry * 8)).toString("utf8");
    const line = /<def rend="italic">(.*?)<\/def>/s.exec(text)?.[1].trim();
    if (!/^G\d+$/.test(key) || !line) throw new Error(`An entry without its number or its line: ${key}`);
    lines[Number(key.slice(1))] = line;
  }
  return lines;
}

/** His lines as the card shows them: the slips of print mended, the full stop four of them end in dropped. */
export function plainLines(lines) {
  const out = {};
  for (const [n, line] of Object.entries(lines)) {
    if (LEFT_OUT[n]) continue;
    const mend = MENDS[n];
    if (mend && mend[0] !== line) throw new Error(`G${n} no longer reads "${mend[0]}"`);
    out[n] = (mend ? mend[1] : line).replace(/\.$/, "");
  }
  return out;
}

if (process.argv[1]?.endsWith("dodson.mjs") && process.argv[2]) {
  const lines = readModule(process.argv[2]);
  const out = plainLines(lines);
  const file = path.join(process.cwd(), "lib", "bible", "dodson-greek.json");
  // One entry a line, so a change shows as itself.
  fs.writeFileSync(file, `{\n${Object.entries(out).map(([n, line]) => `"${n}":${JSON.stringify(line)}`).join(",\n")}\n}\n`);
  console.log(`${Object.keys(lines).length} lines read, ${Object.keys(out).length} written, ${Object.keys(LEFT_OUT).length} left out, ${Object.keys(MENDS).length} mended`);
}

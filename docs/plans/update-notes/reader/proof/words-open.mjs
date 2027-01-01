// How many of the words a held verse underlines open their Greek, as the code is and with the patch, and a sample to
// judge by eye. Run from the root of a tree that has the patch (or not: then it counts the code as it is):
//
//   node --experimental-strip-types --import ./scripts/lib/register-alias.mjs docs/plans/update-notes/reader/proof/words-open.mjs [sample] [seed]
import fs from "node:fs";
import path from "node:path";
import * as align from "@/lib/bible/wordAlign";
import { unpackInterlinear } from "@/lib/bible/interlinearPack";

const ROOT = process.cwd();
const OUT = process.env.READER_OUT ?? path.join(ROOT, "out");
const [sample = 0, seed = 1] = process.argv.slice(2).map(Number);
const now = align.greekOf ?? align.greekFor;
const books = JSON.parse(fs.readFileSync(path.join(ROOT, "data/bible/books.json"), "utf8"));
const tally = {}, mended = [], changed = [];
for (const b of books) {
  const t = (tally[b.testament] ??= { words: 0, before: 0, after: 0, other: 0 });
  for (let c = 1; c <= b.chapters; c++) {
    const f = path.join(OUT, "bible-data/interlinear", b.slug, `${c}.json`), src = path.join(ROOT, "data/bible", b.slug, `${c}.json`);
    if (!fs.existsSync(f) || !fs.existsSync(src)) continue;
    const lines = unpackInterlinear(JSON.parse(fs.readFileSync(f, "utf8")));
    for (const v of JSON.parse(fs.readFileSync(src, "utf8")).verses) {
      const tags = lines.english[v.n], greek = lines.tokens[v.n];
      if (!tags?.length || !greek?.length) continue;
      const words = v.text.trim().split(/\s+/);
      words.forEach((w, i) => {
        const k = align.taggedIndex(words, tags, i);
        const old = k === null ? null : align.greekFor(tags, greek, k), one = k === null ? null : now(tags, greek, k);
        t.words++;
        if (old !== null) t.before++;
        if (one !== null) t.after++;
        if (old === null && one !== null) mended.push([b, c, v, i, one, greek]);
        if (old !== null && one !== old) { t.other++; changed.push([b, c, v, i, one, greek, old]); }
      });
    }
  }
}
const share = (a, b) => `${((100 * a) / b).toFixed(1)}%`;
for (const [k, t] of Object.entries(tally)) console.log(`${k}: ${t.words} words. Open as it is ${t.before} (${share(t.before, t.words)}), with the patch ${t.after} (${share(t.after, t.words)}). Opens another Greek word than before: ${t.other}.`);
// A sample by a fixed seed, for the eye.
let r = seed;
const next = () => (r = (r * 48271) % 2147483647) / 2147483647;
const pick = (list, n) => Array.from({ length: Math.min(n, list.length) }, () => list[Math.floor(next() * list.length)]);
const say = ([b, c, v, i, g, greek, old]) => {
  const words = v.text.trim().split(/\s+/), at = (x) => (x === null ? "nothing" : `${greek[x].w} (${greek[x].s} ${greek[x].p ?? ""})`);
  return `${b.name} ${c}:${v.n}  ${words.slice(Math.max(0, i - 4), i).join(" ")} [${words[i]}] ${words.slice(i + 1, i + 5).join(" ")}  ->  ${at(g)}${old === undefined ? "" : `, before ${at(old)}`}   | ${greek.slice(Math.max(0, g - 3), g + 4).map((x) => x.w).join(" ")}`;
};
if (sample) console.log("\nOpen now and did not\n" + pick(mended, sample).map(say).join("\n") + "\n\nOpen another word than before\n" + pick(changed, sample).map(say).join("\n"));

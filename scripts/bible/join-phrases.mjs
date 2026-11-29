// Join the phrases of lib/bible/englishPhrases.ts ("most high" for ὕψιστος) in
// data/bible/english-tagged as it stands, without running the aligner again
// (2.0; his question of 2026-11-29 on Psalm 46:2). The Greek of each verse is
// the reader's own pairing (lib/bible/chapterExtras.ts, chapterInterlinear).
// The aligner joins them itself when it writes (scripts/tag-septuagint-english.mjs).
//
//   node --experimental-strip-types --import ./scripts/lib/register-alias.mjs scripts/bible/join-phrases.mjs

import fs from "node:fs";
import path from "node:path";

import { chapterInterlinear } from "@/lib/bible/chapterExtras";
import { joinPhrases } from "@/lib/bible/englishPhrases";

const TAGGED = path.join(process.cwd(), "data", "bible", "english-tagged");
let words = 0;
let chapters = 0;
for (const book of fs.readdirSync(TAGGED)) {
  for (const f of fs.readdirSync(path.join(TAGGED, book))) {
    const file = path.join(TAGGED, book, f);
    const raw = fs.readFileSync(file, "utf8");
    if (!/most/i.test(raw)) continue;
    const ch = JSON.parse(raw);
    const inter = await chapterInterlinear(book, Number(f.replace(/\.json$/, "")));
    let changed = 0;
    for (const v of ch.verses ?? []) {
      const greek = new Set((inter?.tokens?.[v.n] ?? []).map((t) => t.s).filter(Boolean).map(String));
      const joined = joinPhrases(v.tokens.map((t) => t.w), v.tokens.map((t) => t.s), greek);
      joined.forEach((s, j) => {
        if (s && s !== v.tokens[j].s) {
          v.tokens[j] = { w: v.tokens[j].w, s };
          changed++;
        }
      });
    }
    if (changed) {
      fs.writeFileSync(file, JSON.stringify(ch));
      words += changed;
      chapters++;
    }
  }
}
console.log(`joined ${words} words in ${chapters} chapters`);

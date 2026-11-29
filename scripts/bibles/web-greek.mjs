// The Greek beside the World English Bible (2.0; his word of 2026-11-29: "add
// interlinear greek to the WEB bible version (OT and NT)"; the plan and what
// was measured: docs/plans/v2.0/web-interlinear.md; what the files are:
// lib/bible/webGreek.ts).
//
//   node --experimental-strip-types --import ./scripts/lib/register-alias.mjs \
//     scripts/bibles/web-greek.mjs [--usfm <eng-webbe usfm folder>] [--sample <n> [--seed <s>]]
//
// Run from the repository's root. Writes data/bible/web-greek/<book>.json for
// every book with a chapter that has its Greek, and data/bible/web-greek/index.json
// (the chapters that have it, by book: what the reader reads before any file).
//
// 1. Places, both Testaments. A WEB chapter (public/bibles/en-web, the copy
//    readers have) has its places when every one of its verses stands at one
//    verse of the app, and at no verse another of its verses stands at, by the
//    Compare map (data/bibles/maps/en-web.json, from the Copenhagen Alliance's
//    mappings, CC BY-SA 4.0), and every chapter of the app it stands in has
//    its Greek beside it verse for verse (the app's own interlinearAvailable
//    and greekAlignment, so the two cannot disagree). Otherwise none.
//
// 2. Links, the New Testament, with --usfm. The WEB's own file carries a
//    Strong's number on most words, made by machine and often wrong (measured
//    2026-11-29: "the" numbered as καί 5,257 times, and 1 word in 3 against the
//    KJV's tags), so no number is taken from it alone. For each word that
//    carries meaning (not one of FUNCTION_WORDS), the link is:
//      a. the KJV's tag, where the KJV has the same word at the same place in
//         the verse (walked as lib/bible/wordAlign.ts walks, three words at a
//         time) and its number stands in the verse's Greek: the tags the KJV's
//         page shows; or else
//      b. the WEB's own number, where it stands in the verse's Greek and the
//         KJV renders that number with that very word at least 3 times, and in
//         at least 1% of its renderings;
//    or none. A word as the page draws it (webWords) takes the first link of
//    the words inside it. The words are read against the copy readers have,
//    and a verse whose words differ stops the build: the links are to the
//    words a reader sees, and the WEB's name is kept only for its words as
//    they are. Without --usfm a chapter keeps the links it has, if its words
//    are unchanged.
//
//    Source: eBible.org's eng-webbe, the World English Bible British Edition,
//    https://ebible.org/Scriptures/eng-webbe_usfm.zip (sha256
//    c3c06c3dc1909568f4017840f7ba657ae7341c3bd895696b9211a44c30bc5a75, read
//    2026-11-29; its words are the words of the copy built from the zip of
//    2026-11-13, docs/1.9-build/BIBLES.md). Public Domain.
//
// 3. --sample <n> prints n links picked at random (by --seed) for the check by
//    hand that data/bible/web-greek/check.json records: each with the words
//    around it and the Greek word it lights, as the reader would see it.

import fs from "node:fs";
import path from "node:path";

import { BOOKS } from "@/lib/bible/books";
import { greekAlignment } from "@/lib/bible/greekText";
import { interlinearAvailable } from "@/lib/bible/interlinearBooks";
import { hebrewOf, septuagintOf } from "@/lib/bible/psalmNumbers";
import { letters, pairsOneToOne } from "@/lib/bible/septuagintPairing";
import { evenLinks, FUNCTION_WORDS, normWord, UNLINKED_NUMBERS, webWords } from "@/lib/bible/webGreek";
import { greekFor } from "@/lib/bible/wordAlign";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "data", "bible", "web-greek");
const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const USFM_DIR = arg("--usfm");
const SAMPLE = Number(arg("--sample") ?? 0);
const SEED = Number(arg("--seed") ?? 20261129);

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

// ---- The New Testament's books, by the codes of the edition's files ----------
const NT_CODES = {
  MAT: "matthew", MRK: "mark", LUK: "luke", JHN: "john", ACT: "acts", ROM: "romans",
  "1CO": "1-corinthians", "2CO": "2-corinthians", GAL: "galatians", EPH: "ephesians",
  PHP: "philippians", COL: "colossians", "1TH": "1-thessalonians", "2TH": "2-thessalonians",
  "1TI": "1-timothy", "2TI": "2-timothy", TIT: "titus", PHM: "philemon", HEB: "hebrews",
  JAS: "james", "1PE": "1-peter", "2PE": "2-peter", "1JN": "1-john", "2JN": "2-john",
  "3JN": "3-john", JUD: "jude", REV: "revelation",
};

// ---- The edition's words, each with its number ---------------------------------

const TAG_OPEN = "\u0001";
const TAG_MID = "\u0002";
const TAG_END = "\u0003";

/** One book of the USFM: chapter -> verse -> [{ n: the word's letters, s: its number or null }]. */
function readUsfm(file) {
  let src = fs.readFileSync(file, "utf8");
  // Notes and cross-references are not the verse's words.
  src = src.replace(/\\(f|fe|x)\s[\s\S]*?\\\1\*/g, " ");
  const out = new Map();
  let chapter = 0;
  let verse = null;
  for (const part of src.split(/(\\c\s+\d+|\\v\s+\d+[a-z]?)/)) {
    let m;
    if ((m = /^\\c\s+(\d+)$/.exec(part))) {
      chapter = Number(m[1]);
      out.set(chapter, new Map());
      verse = null;
      continue;
    }
    if ((m = /^\\v\s+(\d+[a-z]?)$/.exec(part))) {
      verse = m[1];
      out.get(chapter).set(verse, []);
      continue;
    }
    if (!chapter || verse === null) continue;
    let text = part
      // Headings between verses are not the verse's words.
      .replace(/\\(s\d?|ms\d?|mr|r|d|sp|cl|qa|rem|toc\d|h|mt\d?|id|ide)\b[^\n]*/g, " ")
      .replace(/\\\+?w\s+([^|\\]*?)\|strong="([GH])0*(\d+)"[^\\]*?\\\+?w\*/g, (_, w, letter, n) =>
        w
          .trim()
          .split(/\s+/)
          .map((x) => `${TAG_OPEN}${x}${TAG_MID}${letter}${n}${TAG_END}`)
          .join(" "),
      )
      .replace(/\\\+?w\s+([^|\\]*?)(\|[^\\]*)?\\\+?w\*/g, "$1")
      .replace(/\\\+?[a-z0-9]+\*?/g, " ");
    const words = out.get(chapter).get(verse);
    for (const t of text.matchAll(/\u0001([^\u0002]*)\u0002([GH]\d+)\u0003|[^\s\u0001]+/g)) {
      const n = normWord(t[1] ?? t[0]);
      if (n) words.push({ n, s: t[2] ?? null });
    }
  }
  return out;
}

// ---- The places ------------------------------------------------------------------

/** The Compare map turned round: "web chapter:verse" -> every app [chapter, verse] it is placed at. */
function webToApp(runsByChapter) {
  const rev = new Map();
  const add = (key, at) => (rev.get(key) ?? rev.set(key, []).get(key)).push(at);
  for (const [ac, runs] of Object.entries(runsByChapter ?? {})) {
    for (const r of runs) {
      if (r.length === 4) for (let i = 0; i <= r[1] - r[0]; i += 1) add(`${r[2]}:${r[3] + i}`, [Number(ac), r[0] + i]);
      else for (let w = r[3]; w <= r[4]; w += 1) add(`${r[2]}:${w}`, [Number(ac), r[0]]);
    }
  }
  return rev;
}

/** Runs for a WEB chapter whose verses all stand one for one at verses of the app with Greek beside them, or null. */
async function placesOf(book, webChapter, verses, rev, shown, appVerses) {
  const runs = [];
  const used = new Set();
  for (const v of verses) {
    const at = rev.get(`${webChapter}:${v}`);
    if (!at || at.length !== 1) return null;
    const [ac, av] = at[0];
    if (used.has(`${ac}:${av}`)) return null;
    used.add(`${ac}:${av}`);
    if (!(await shown(ac))) return null;
    if (!appVerses(ac).has(av)) return null;
    const last = runs[runs.length - 1];
    if (last && last[1] === v - 1 && last[2] === ac && last[3] + (last[1] - last[0]) === av - 1) last[1] = v;
    else runs.push([v, v, ac, av]);
  }
  return runs;
}

/** Consecutive verse numbers as runs from `ac`, verse for verse. */
function identityRuns(verses, ac) {
  const runs = [];
  for (const v of verses) {
    const last = runs[runs.length - 1];
    if (last && last[1] === v - 1) last[1] = v;
    else runs.push([v, v, ac, v]);
  }
  return runs;
}

/** The app's psalm a WEB psalm (numbered as the Hebrew) is, where it is one whole psalm in both. */
function septuagintPsalm(hebrew) {
  if (hebrew === 151) return 151;
  const lxx = septuagintOf(hebrew);
  if (lxx.length !== 1) return null;
  const back = hebrewOf(lxx[0]);
  const whole = (back.kind === "same" && lxx[0] === hebrew) || (back.kind === "one" && back.n === hebrew);
  return whole ? lxx[0] : null;
}

/**
 * The second way a chapter is placed: numbered alike (the Psalms by whole
 * psalms), its verses' lengths pairing one for one with the app's English
 * (lib/bible/septuagintPairing.ts, as the Greek is paired with it), the
 * Compare map placing none of its verses anywhere else and at least half of
 * them here. The map leaves out a verse whose lengths run apart (where the
 * Hebrew and the Septuagint say more or less), and that alone should not
 * keep a whole chapter from its Greek.
 */
async function samePlaces(book, webChapter, verses, rev, shown, appEnglish) {
  const ac = book === "psalms" ? septuagintPsalm(webChapter) : webChapter;
  if (!ac || !(await shown(ac))) return null;
  const app = appEnglish(ac);
  if (app.length !== verses.length || app.some((v, i) => v.n !== verses[i][0])) return null;
  if (!pairsOneToOne(app.map((v) => letters(v.text)), verses.map(([, t]) => letters(t)))) return null;
  let confirmed = 0;
  for (const [v] of verses) {
    const at = rev.get(`${webChapter}:${v}`);
    if (!at) continue;
    if (at.length !== 1 || at[0][0] !== ac || at[0][1] !== v) return null;
    confirmed += 1;
  }
  return confirmed * 2 >= verses.length ? identityRuns(verses.map(([v]) => v), ac) : null;
}

// ---- The links ---------------------------------------------------------------------

/** How often the KJV renders each Strong's number with each word, across the New Testament. */
function kjvRenderings() {
  const count = new Map();
  const total = new Map();
  for (const b of BOOKS.filter((x) => x.testament === "NT")) {
    for (let c = 1; c <= b.chapters; c += 1) {
      const file = readJson(path.join(ROOT, "data/bible/english-tagged", b.slug, `${c}.json`));
      for (const v of file?.verses ?? []) {
        for (const t of v.tokens ?? []) {
          if (!t.s) continue;
          const key = `${t.s} ${normWord(t.w)}`;
          count.set(key, (count.get(key) ?? 0) + 1);
          total.set(t.s, (total.get(t.s) ?? 0) + 1);
        }
      }
    }
  }
  return (s, word) => {
    const n = count.get(`${s} ${word}`) ?? 0;
    return n >= 3 && n / (total.get(s) ?? 1) >= 0.01;
  };
}

/** One verse's links: one per word as the page draws it. Throws where the edition's words are not the verse's. */
function linksOf(where, text, usfmWords, kjvTokens, greekTokens, kjvRenders) {
  const greekNumbers = new Set(greekTokens.map((g) => g.s).filter(Boolean));
  // a. the KJV's tag on the same word, walked three words at a time.
  const kjv = kjvTokens.map((t) => ({ n: normWord(t.w), s: t.s ?? null }));
  let j = 0;
  const fromKjv = usfmWords.map((w) => {
    let k = j;
    while (k < kjv.length && k < j + 3 && kjv[k].n !== w.n) k += 1;
    if (k < kjv.length && kjv[k].n === w.n) {
      j = k + 1;
      return kjv[k].s && greekNumbers.has(kjv[k].s) ? kjv[k].s : null;
    }
    return null;
  });
  const linkOf = (w, i) => {
    if (FUNCTION_WORDS.has(w.n)) return [0, ""];
    if (fromKjv[i] && !UNLINKED_NUMBERS.has(Number(fromKjv[i]))) return [Number(fromKjv[i]), "kjv"];
    // b. the WEB's own number, where the KJV renders it with this word.
    const own = w.s && w.s.startsWith("G") ? w.s.slice(1) : null;
    if (own && greekNumbers.has(own) && !UNLINKED_NUMBERS.has(Number(own)) && kjvRenders(own, w.n)) return [Number(own), "web"];
    return [0, ""];
  };
  const out = [];
  let at = 0;
  for (const word of webWords(text)) {
    const want = normWord(word);
    let got = "";
    let link = [0, ""];
    while (got.length < want.length && at < usfmWords.length) {
      got += usfmWords[at].n;
      if (!link[0]) link = linkOf(usfmWords[at], at);
      at += 1;
    }
    if (got !== want) throw new Error(`${where}: the edition's words are not the verse's at "${word}" (read "${got}")`);
    out.push(link[0]);
    sources.set(`${where}#${out.length - 1}`, link[1]);
  }
  if (at !== usfmWords.length) throw new Error(`${where}: the edition has words past the verse's end`);
  return evenLinks(out, greekTokens.map((g) => g.s));
}

// ---- The build -----------------------------------------------------------------------

const map = readJson(path.join(ROOT, "data/bibles/maps/en-web.json"))?.books ?? {};
const usfmFiles = USFM_DIR ? fs.readdirSync(USFM_DIR) : [];
const usfmOf = (slug) => {
  const code = Object.keys(NT_CODES).find((c) => NT_CODES[c] === slug);
  const file = code && usfmFiles.find((f) => f.includes(`-${code}eng`));
  return file ? readUsfm(path.join(USFM_DIR, file)) : null;
};
const kjvRenders = USFM_DIR ? kjvRenderings() : null;

const index = {};
const tally = { OT: { verses: 0, placed: 0, chapters: 0, placedChapters: 0 }, NT: { verses: 0, placed: 0, chapters: 0, placedChapters: 0 } };
const linkTally = { words: 0, content: 0, linked: 0 };
const written = new Set();
const allLinks = [];
/** Where each link came from ("kjv" or "web"), for the check by hand. */
const sources = new Map();

for (const b of BOOKS) {
  const web = readJson(path.join(ROOT, "public/bibles/en-web", `${b.slug}.json`));
  if (!web) continue;
  const t = tally[b.testament];
  const numbered = web.chapters.map((verses) => verses.filter(([label]) => typeof label === "number"));
  for (const verses of numbered) {
    if (verses.length) t.chapters += 1;
    t.verses += verses.length;
  }
  if (!interlinearAvailable(b.slug, b.testament)) continue;

  const rev = webToApp(map[b.slug]);
  const shownAsked = new Map();
  const shown = (c) => {
    if (c < 1 || c > b.chapters) return Promise.resolve(false);
    if (!shownAsked.has(c)) shownAsked.set(c, greekAlignment(b.slug, c).then((o) => o !== null));
    return shownAsked.get(c);
  };
  const englishAsked = new Map();
  const appEnglish = (c) => {
    if (!englishAsked.has(c)) englishAsked.set(c, readJson(path.join(ROOT, "data/bible", b.slug, `${c}.json`))?.verses ?? []);
    return englishAsked.get(c);
  };
  const appVerses = (c) => new Set(appEnglish(c).map((v) => v.n));
  const before = readJson(path.join(OUT, `${b.slug}.json`));
  const usfm = b.testament === "NT" && USFM_DIR ? usfmOf(b.slug) : null;
  if (b.testament === "NT" && USFM_DIR && !usfm) throw new Error(`${b.slug}: not in ${USFM_DIR}`);

  const chapters = {};
  for (let i = 0; i < numbered.length; i += 1) {
    const wc = i + 1;
    const verses = numbered[i];
    if (!verses.length) continue;
    const at =
      (await placesOf(b.slug, wc, verses.map(([n]) => n), rev, shown, appVerses)) ??
      (await samePlaces(b.slug, wc, verses, rev, shown, appEnglish));
    if (!at) continue;
    t.placedChapters += 1;
    t.placed += verses.length;
    const entry = { at };
    if (b.testament === "NT") {
      const links = {};
      for (const [v, text] of verses) {
        const [ac, av] = (() => {
          for (const [first, last, c, f] of at) if (v >= first && v <= last) return [c, f + (v - first)];
          throw new Error("unplaced");
        })();
        const greek = readJson(path.join(ROOT, "data/bible/original", b.slug, `${ac}.json`))?.verses.find((x) => x.n === av)?.tokens ?? [];
        let row;
        if (usfm) {
          const kjv = readJson(path.join(ROOT, "data/bible/english-tagged", b.slug, `${ac}.json`))?.verses.find((x) => x.n === av)?.tokens ?? [];
          const words = usfm.get(wc)?.get(String(v)) ?? [];
          row = linksOf(`${b.slug} ${wc}:${v}`, text, words, kjv, greek, kjvRenders);
        } else {
          const kept = before?.chapters?.[wc]?.links?.[v];
          row = kept && kept.length === webWords(text).length ? kept : webWords(text).map(() => 0);
        }
        const ws = webWords(text);
        linkTally.words += ws.length;
        ws.forEach((w, k) => {
          const n = normWord(w);
          if (!n || FUNCTION_WORDS.has(n)) return;
          linkTally.content += 1;
          if (row[k]) {
            linkTally.linked += 1;
            allLinks.push({ book: b.slug, wc, v, k, ws, row, s: row[k], greek, src: sources.get(`${b.slug} ${wc}:${v}#${k}`) ?? "kept" });
          }
        });
        if (row.some(Boolean)) links[v] = row;
      }
      if (Object.keys(links).length) entry.links = links;
    }
    chapters[wc] = entry;
  }
  if (!Object.keys(chapters).length) continue;
  index[b.slug] = Object.keys(chapters).map(Number);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, `${b.slug}.json`), JSON.stringify({ bible: "en-web", book: b.slug, chapters }) + "\n");
  written.add(`${b.slug}.json`);
}

// A book that no longer has a chapter with its Greek loses its file.
if (fs.existsSync(OUT)) {
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith(".json") && f !== "index.json" && f !== "check.json" && !written.has(f)) fs.rmSync(path.join(OUT, f));
  }
}
fs.writeFileSync(
  path.join(OUT, "index.json"),
  JSON.stringify(
    {
      note: "The World English Bible's chapters that have the Greek beside them, by book (scripts/bibles/web-greek.mjs; lib/bible/webGreek.ts). Verse places derived from the Copenhagen Alliance's versification mappings, CC BY-SA 4.0.",
      books: index,
    },
    null,
    0,
  ) + "\n",
);

const pc = (a, b) => `${((100 * a) / Math.max(1, b)).toFixed(1)}%`;
for (const [k, v] of Object.entries(tally)) {
  console.log(`${k}: ${v.placedChapters} of ${v.chapters} chapters (${pc(v.placedChapters, v.chapters)}), ${v.placed} of ${v.verses} verses (${pc(v.placed, v.verses)})`);
}
console.log(`NT links: ${linkTally.linked} of ${linkTally.content} words that carry meaning (${pc(linkTally.linked, linkTally.content)}), ${linkTally.words} words in all`);

if (SAMPLE > 0) {
  // A small seeded generator, so the sample can be drawn again.
  let x = SEED >>> 0;
  const rand = () => ((x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x6d2b79f5) >>> 0) / 2 ** 32);
  const picked = new Set();
  while (picked.size < Math.min(SAMPLE, allLinks.length)) picked.add(Math.floor(rand() * allLinks.length));
  const lex = readJson(path.join(ROOT, "lib/bible/strongs-greek.json")) ?? {};
  for (const i of [...picked].sort((a, b) => a - b)) {
    const l = allLinks[i];
    // The Greek word the reader's tap lights, found as lib/bible/wordAlign.ts finds it.
    const tags = l.row.map((n, k) => ({ w: l.ws[k], s: n ? String(n) : undefined }));
    const g = greekFor(tags, l.greek, l.k);
    const gw = g === null ? "?" : l.greek[g].w;
    const lemma = lex[`G${l.s}`]?.l ?? "?";
    const around = l.ws.slice(Math.max(0, l.k - 4), l.k + 5).join(" ");
    console.log(`${l.book} ${l.wc}:${l.v} #${l.k} [${l.ws[l.k]}] -> ${gw} (${lemma}, ${l.s}) ${l.src} | ${around}`);
  }
}

// How complete each language is (N80). Ven, December 31, 2026: "i actually want
// my Claude to track the language completion".
//
//   node scripts/languages.mjs            count, say what moved, write the two files
//   node scripts/languages.mjs --dry      count and say, and write nothing
//
// It writes data/release/languages.json (the figures, with one row for each
// version, so progress can be seen) and docs/languages.md (the same, to read).
// It runs with each release: lib/i18n/__tests__/languageCompletion.test.ts
// refuses a version that was not counted.
//
// THE RULE. What an English reader gets is the whole. A language has a piece
// only when its reader gets that piece in the language; what shows in English
// counts as missing. Everything is weighed in English words, so a line and a
// homily are measured alike.
//
// WHERE IT LOOKS. At what the app itself asks when it draws a page: the
// catalogs, the Bibles' list, the prayer book, the loaders of the saints'
// pages. So a file that is there and that no page opens is not counted, and a
// file in another language that no part of this count knows is named at the end
// and fails the test.
//
// WHO HAS READ IT. Our own translations are counted, and told apart until a
// native speaker or a priest has read them: data/release/native-readers.json,
// one row for each reading, and never a reader's name.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { LIFE_LOADERS } from "@/components/saints/lifeLoaders";
import { DOWNLOADABLE_BIBLES } from "@/lib/bible/downloads/catalog";
import { liveChants } from "@/lib/chants/registry.server";
import { baseLanguage } from "@/lib/chants/shelves";
import { LOCALES } from "@/lib/i18n/locales";
import { textLang } from "@/lib/legal/docs";
import { getAkathist, listAkathists } from "@/lib/prayers/akathists";
import { lessonsFor } from "@/lib/prayers/learning";
import { libraryRules } from "@/lib/prayers/library";
import { SAINTS } from "@/lib/saints/saints";
import { machineVerseLanguage } from "@/lib/today/machineVerse";
import { CURRENT_VERSION } from "@/lib/whatsNew/version";

import { isPluralVariant } from "./i18n-audit.mjs";
import { CONVERTED_DIRS, scanDirs } from "./i18n/scan.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DATA_FILE = "data/release/languages.json";
export const PAGE_FILE = "docs/languages.md";
export const READERS_FILE = "data/release/native-readers.json";

const at = (...p) => path.join(ROOT, ...p);
const json = (...p) => JSON.parse(fs.readFileSync(at(...p), "utf8"));
const there = (...p) => fs.existsSync(at(...p));

/** The words of a text, or of every text in a list. */
export function words(v) {
  if (Array.isArray(v)) return v.reduce((n, x) => n + words(x), 0);
  return typeof v === "string" ? (v.match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu) ?? []).length : 0;
}

/**
 * The parts, in the order they are told: the name over a column, and the name
 * in a sentence. The saints' pages and the saints' works are one part of five
 * in a language's whole figure, and two columns: the works are so long that
 * one figure for both would say nothing of the lives.
 */
export const PARTS = {
  menus: { name: "Menus", said: "the menus" },
  bible: { name: "Bible", said: "the Bible" },
  prayers: { name: "Prayers", said: "the prayers" },
  saints: { name: "Saints' pages", said: "the saints' pages" },
  works: { name: "Their works", said: "the saints' works" },
  audio: { name: "Read aloud", said: "reading aloud" },
};
/** The five that make a language's whole figure, each counting the same. */
const FIVE = [["menus"], ["bible"], ["prayers"], ["saints", "works"], ["audio"]];

// ---------------------------------------------------------------- the pieces
//
// A piece is one text an English reader gets: its part, the unit it belongs to
// (a book, a saint), its English words, and the languages that have it. "ours"
// is a translation of our own; "published" a printed edition, copied as it is.

const piece = (part, unit, n, where = {}) => ({ part, unit, words: n, in: where });

/**
 * Lines that are the same words in both languages on purpose, looked at one by
 * one on January 1, 2027. Any other line of three words or more that still
 * equals the English was never translated, and counts as missing.
 */
const SAME_ON_PURPOSE = new Set([
  "reading.work.hoursMinutes",
  "bible.startHere.firstCorinthians13",
  "reading.collection.kjv",
  "shop.subtotalItems.one",
  "study.history.filterWithCount",
  "plus.life.founder",
]);

/** Folders and files whose words no reader meets, or that are told under "beyond": the legal texts. */
const NOT_A_READERS = /^(app\/(admin|api)|components\/(admin|owner|dev|legal)\/|components\/billing\/LifePreview|components\/whats-new\/OwnerEdit)/;

function menuPieces(langs) {
  const en = json("lib/i18n/messages/en.json");
  const catalogs = Object.fromEntries(langs.map((l) => [l, json("lib/i18n/messages", `${l}.json`)]));
  const forms = Object.fromEntries(langs.map((l) => [l, new Intl.PluralRules(l).resolvedOptions().pluralCategories]));
  const pieces = [];
  for (const [key, text] of Object.entries(en)) {
    // Words only our testers meet, in English on purpose.
    if (key.startsWith("testers.")) continue;
    const where = {};
    for (const l of langs) {
      const own = catalogs[l][key];
      // English has a "one" that Indonesian never uses: nothing is missing there.
      const unused = own === undefined && isPluralVariant(key, en) && !forms[l].includes(key.slice(key.lastIndexOf(".") + 1));
      // German front-page lines stand in the English catalog in German (scripts/i18n-audit.mjs).
      const untranslated = own === text && text.trim().split(/\s+/).length > 2 && !SAME_ON_PURPOSE.has(key) && !(l === "de" && key.startsWith("ui."));
      if (unused || (own !== undefined && !untranslated)) where[l] = "ours";
    }
    pieces.push(piece("menus", key, words(text), where));
  }
  return [...pieces, ...linesInTheCode().flatMap(({ file, lines }) => lines.map((text, i) => piece("menus", `${file} ${i + 1}`, words(text))))];
}

/** The lines a reader meets that stand in a screen's own code, in no catalog: English for everyone. */
export function linesInTheCode() {
  const converted = (f) => CONVERTED_DIRS.some((d) => f.startsWith(`${d}/`));
  return scanDirs(ROOT, ["app", "components"])
    .filter(({ file }) => !converted(file) && !NOT_A_READERS.test(file))
    // A stretch that opens with an operator is code the scan took for words.
    .map(({ file, hits }) => ({ file, lines: hits.map((h) => h.text).filter((t) => !/^[:&?|]/.test(t)) }))
    .filter(({ lines }) => lines.length > 0);
}

/** The English words of each chapter the app has, by book. */
function bibleChapters() {
  return json("data/bible/books.json").flatMap((b) =>
    Array.from({ length: b.chapters }, (_, i) => ({
      book: b.slug,
      chapter: i + 1,
      words: words(json("data/bible", b.slug, `${i + 1}.json`).verses.map((v) => v.text)),
    })),
  );
}

/**
 * The Bible, chapter by chapter. A chapter is there when the language's Bible
 * has it, in its own place or in another (`elsewhere`, lib/bible/downloads/page.ts).
 */
function biblePieces(chapters) {
  const others = DOWNLOADABLE_BIBLES.filter((b) => b.language !== "en");
  const books = new Map();
  const bookOf = (bible, book) => {
    const key = `${bible.id}/${book}`;
    if (!books.has(key)) books.set(key, bible.books.includes(book) ? json("public/bibles", bible.id, `${book}.json`) : null);
    return books.get(key);
  };
  return chapters.map(({ book, chapter, words: n }) => {
    const where = {};
    for (const bible of others) {
      const file = bookOf(bible, book);
      if (file?.chapters[chapter - 1]?.length || file?.elsewhere?.[String(chapter)]) where[bible.language] = "published";
    }
    return piece("bible", book, n, where);
  });
}

/** What is prayed or read of a prayer. The Creed carries the other language's wording beside its own: that one is left out. */
const prayerText = (p) => [p.title, p.instruction, p.refrain, p.text, ...(p.variants ?? []).filter((v) => !/\((Deutsch|English)\)/.test(v.jurisdiction)).map((v) => v.text)].filter(Boolean);
const lessonText = (l) => [l.title, l.summary, l.intro, l.prayer, l.tryThis].filter(Boolean);

function prayerPieces(langs) {
  const pieces = [];
  const inLang = Object.fromEntries(langs.map((l) => [l, new Map(libraryRules(l).filter((r) => r.lang === l).map((r) => [r.id, r.rule]))]));
  for (const { id, rule } of libraryRules("en")) {
    const having = langs.filter((l) => inLang[l].has(id));
    pieces.push(piece("prayers", id, words([rule.title, rule.subtitle, rule.intro]), Object.fromEntries(having.map((l) => [l, "ours"]))));
    for (const p of rule.prayers) {
      const where = {};
      for (const l of having) if (inLang[l].get(id).prayers.some((q) => q.id === p.id)) where[l] = "ours";
      pieces.push(piece("prayers", id, words(prayerText(p)), where));
    }
  }
  for (const { slug } of listAkathists()) {
    const hymn = getAkathist(slug);
    pieces.push(piece("prayers", `akathist ${slug}`, words([hymn.title, hymn.subtitle, hymn.intro, ...hymn.prayers.flatMap(prayerText)].filter(Boolean))));
  }
  const english = lessonsFor("en");
  for (const lesson of english) {
    const where = {};
    for (const l of langs) if (lessonsFor(l) !== english && lessonsFor(l).some((x) => x.id === lesson.id)) where[l] = "ours";
    pieces.push(piece("prayers", `lesson ${lesson.id}`, words(lessonText(lesson)), where));
  }
  return pieces;
}

/** A saint's own page: what is written on it, less the dates. A work's text is counted with the works. */
async function saintPieces(langs) {
  const pieces = [];
  for (const s of SAINTS) {
    const loaders = LIFE_LOADERS[s.slug] ?? {};
    const own = {};
    for (const l of langs) if (loaders[l]) own[l] = await loaders[l]();
    const given = (field) => Object.fromEntries(langs.filter((l) => own[l]?.[field]?.length).map((l) => [l, "ours"]));
    for (const field of ["byname", "epithet", "shortBio", "life", "titles"]) if (s[field]?.length) pieces.push(piece("saints", s.slug, words(s[field]), given(field)));
    // English in every language, as the page is drawn today: the name (on purpose), his words quoted, where the facts are from, his feasts' names, his disciples, the list of his works, and his miracles.
    const rest = [s.name, s.entrySource, ...(s.quotes ?? []).map((q) => q.text), ...(s.greatFeasts ?? []).map((f) => f.name), ...(s.disciples ?? []).flatMap((d) => [d.relation, d.blurb]), ...s.works.flatMap((w) => [w.title, w.subtitle, w.blurb])];
    const miracles = s.hasMiracles ? sectionWords(json("data/saints", s.slug, "miracles.json")) : 0;
    pieces.push(piece("saints", s.slug, words(rest.filter(Boolean)) + miracles));
  }
  return pieces;
}

const sectionWords = (file) => file.sections.reduce((n, x) => n + words([x.title, x.framing, ...x.paragraphs, ...(x.notes ?? [])].filter(Boolean)), 0);

function workPieces(langs) {
  return SAINTS.flatMap((s) =>
    s.works.map((w) => {
      const where = {};
      for (const l of langs) if (there("data/saints", s.slug, "i18n", l, `${w.slug}.json`)) where[l] = "ours";
      return piece("works", `${s.slug}/${w.slug}`, sectionWords(json("data/saints", s.slug, `${w.slug}.json`)), where);
    }),
  );
}

/** The Bible read aloud, the one thing with a voice; each recording is English. */
function audioPieces(chapters) {
  if (json("data/listen/index.json").length) throw new Error("data/listen/index.json has recordings now: teach audioPieces to count them (scripts/language-completion.mjs)");
  const by = new Map(chapters.map((c) => [`${c.book}/${c.chapter}`, c.words]));
  return json("data/readAloud/index.json").map((id) => piece("audio", id, by.get(id)));
}

/** How many of the chants can be heard sung in each language. A chant keeps its own tongue, so none is missing. */
function chantsSung() {
  const chants = liveChants();
  const sung = {};
  for (const c of chants) for (const l of new Set(c.variants.map((v) => baseLanguage(v.language)))) sung[l] = (sung[l] ?? 0) + 1;
  return { chants: chants.length, sung };
}

// ---------------------------------------------------------------- beyond the five

/** What a reader meets outside the five parts: a name, and where its words are. */
const BEYOND = [
  ["The Fathers' commentary on the Bible", "data/bible/commentary"],
  ["The Councils", "data/councils"],
  ["Orthodox History", "data/history"],
  ["Theology", "data/theology"],
  ["The reading plans", "data/plans"],
  ["Apologetics", "data/apologetics"],
  ["The heresies", "data/heresies"],
  ["Each day's saints and feasts", "data/calendar/daily-saints.json"],
  ["The dictionary", "data/dictionary"],
  ["The topics", "data/topics"],
];

function* jsonUnder(dir) {
  if (dir.endsWith(".json")) yield dir;
  else for (const e of fs.readdirSync(at(dir), { withFileTypes: true })) if (e.isDirectory() || e.name.endsWith(".json")) yield* jsonUnder(`${dir}/${e.name}`);
}

/** The language of a file that is a translation (`name.de.json`, `i18n/de.json`, `i18n/de/name.json`, `de.json`), or null. */
export function languageOf(file, langs) {
  const m = /\/i18n\/([a-z]{2,3})(?:\.json$|\/)/.exec(file) ?? /[./]([a-z]{2,3})\.json$/.exec(file);
  return m && langs.includes(m[1]) ? m[1] : null;
}

/** Every stretch of prose in a file, told from an id or an address by its spaces. */
const prose = (v) => (typeof v === "string" ? (/\s/.test(v.trim()) ? words(v) : 0) : v && typeof v === "object" ? Object.values(v).reduce((n, x) => n + prose(x), 0) : 0);

function beyondTheFive(langs) {
  return BEYOND.map(([name, where]) => {
    let n = 0;
    const has = {};
    for (const file of jsonUnder(where)) {
      const l = languageOf(file, langs);
      if (l) has[l] = (has[l] ?? 0) + 1;
      else n += prose(json(file));
    }
    return { name, words: n, files: has };
  });
}

/** Small texts a reader meets that are in few languages: what the app itself answers for each. */
const asked = (langs) => ({
  verseOfTheDay: langs.filter((l) => machineVerseLanguage(l) === l),
  privacy: langs.filter((l) => textLang("privacy", l) === l),
  terms: langs.filter((l) => textLang("terms", l) === l),
});

/** Where a translation may stand and be counted, here or under BEYOND. */
const KNOWN_HOMES = [
  /^data\/saints\/[^/]+\/i18n\//,
  /^data\/pages\/saints\.[a-z]+\.json$/,
  /^data\/prayers\/(rules|learning)\/[^/]+\.[a-z]+\.json$/,
  /^data\/councils\/[^/]+\/i18n\//,
  /^data\/today\/machine-verse\/[a-z]+\.json$/,
  // The older notes of What's New, in German: a page about the app, told in no part.
  /^data\/pages\/whats-new\.de\.json$/,
];

/** Files in another language that this count does not know. Each is work a reader may have and the page would not show. */
export function uncounted(langs) {
  const skip = new Set(["data/bible", "data/bibles"]);
  const dirs = fs.readdirSync(at("data"), { withFileTypes: true }).filter((e) => e.isDirectory() && !skip.has(`data/${e.name}`));
  return dirs.flatMap((d) => [...jsonUnder(`data/${d.name}`)]).filter((f) => languageOf(f, langs) && !/^data\/chants\/timing\//.test(f) && !KNOWN_HOMES.some((h) => h.test(f)));
}

// ---------------------------------------------------------------- the count

/** Everything there is to count, read from the app. */
export async function gather() {
  const langs = LOCALES.map((l) => l.code).filter((c) => c !== "en");
  const chapters = bibleChapters();
  return {
    languages: LOCALES.map((l) => ({ code: l.code, name: l.englishLabel })),
    pieces: [...menuPieces(langs), ...biblePieces(chapters), ...prayerPieces(langs), ...(await saintPieces(langs)), ...workPieces(langs), ...audioPieces(chapters)],
    chants: chantsSung(),
    beyond: beyondTheFive(langs),
    asked: asked(langs),
    readings: json(READERS_FILE).readings,
  };
}

/** A figure that says 100 only when nothing is missing, and 0 only when nothing is there. */
const percent = (has, all) => (all === 0 || has === all ? 100 : has === 0 ? 0 : Math.min(99.9, Math.max(0.1, Math.floor((1000 * has) / all) / 10)));

/**
 * The figures, from the pieces. For each language and part: `percent` of the
 * English words its reader gets in the language, `ours` the words of them that
 * are our own translation and `read` the words of those a native speaker or a
 * priest has read, and how many units it has, whole or in part.
 *
 * @param {{ languages: { code: string, name: string }[], pieces: any[], readings?: any[] }} gathered
 */
export function count({ languages, pieces, readings = [] }) {
  const wasRead = (lang, p) => readings.some((r) => r.language === lang && r.part === p.part && (!r.units || r.units.includes(p.unit)));
  return languages.map(({ code, name }) => {
    const parts = {};
    for (const part of Object.keys(PARTS)) {
      const row = { percent: 0, words: 0, missing: 0, ours: 0, read: 0, units: 0, of: 0 };
      const units = new Map();
      for (const p of pieces) {
        if (p.part !== part) continue;
        const how = code === "en" ? "english" : p.in[code];
        units.set(p.unit, units.get(p.unit) || Boolean(how));
        if (how) row.words += p.words;
        else row.missing += p.words;
        if (how === "ours") row.ours += p.words;
        if (how === "ours" && wasRead(code, p)) row.read += p.words;
      }
      row.units = [...units.values()].filter(Boolean).length;
      row.of = units.size;
      row.percent = percent(row.words, row.words + row.missing);
      parts[part] = row;
    }
    return { code, name, all: whole(parts), parts };
  });
}

/** A language's whole figure: the five parts, each counting the same. */
export function whole(parts) {
  const mean = (ns) => ns.reduce((a, b) => a + b, 0) / ns.length;
  return Math.floor(10 * mean(FIVE.map((group) => mean(group.map((part) => parts[part].percent))))) / 10;
}

/** What is still English, part by part, the most words first: the words in one language, and in all of them together. */
export function gaps(counted) {
  const others = counted.filter((l) => l.code !== "en");
  return Object.keys(PARTS)
    .map((part) => ({
      part,
      words: counted[0].parts[part].words + counted[0].parts[part].missing,
      missing: others.reduce((n, l) => n + l.parts[part].missing, 0),
      none: others.filter((l) => l.parts[part].words === 0).map((l) => l.name),
      some: others.filter((l) => l.parts[part].words > 0 && l.parts[part].missing > 0).map((l) => l.name),
      whole: others.filter((l) => l.parts[part].missing === 0).map((l) => l.name),
    }))
    .sort((a, b) => b.missing - a.missing);
}

// ---------------------------------------------------------------- the two files

/** The languages, the most complete first; English, the measure, before them. */
const inOrder = (counted) => [...counted].sort((a, b) => (b.code === "en") - (a.code === "en") || b.all - a.all || b.parts.prayers.percent - a.parts.prayers.percent || a.name.localeCompare(b.name));

/** A figure on the page: a whole number, and 100 only for what is whole. */
const figure = (n) => (n > 0 && n < 1 ? "<1" : String(n === 100 ? 100 : Math.min(99, Math.round(n))));
const thousands = (n) => n.toLocaleString("en-US");
const about = (n) => thousands(Math.round(n / 100) * 100);
const capital = (s) => s[0].toUpperCase() + s.slice(1);
const list = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|---|${head.slice(1).map(() => "---:|").join("")}`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");

/** A release's row: each language's whole figure and its parts, so the next can say what moved. */
const releaseRow = (version, day, counted) => ({ version, counted: day, languages: Object.fromEntries(counted.map((l) => [l.code, { all: l.all, ...Object.fromEntries(Object.entries(l.parts).map(([k, v]) => [k, v.percent])) }])) });

/** The data file: this count whole, and every release's row, this version's written over its last one. */
export function dataFile({ counted, gathered, version, day, before, inCode }) {
  const releases = [...(before?.releases ?? []).filter((r) => r.version !== version), releaseRow(version, day, counted)];
  return {
    note: "Written by node scripts/languages.mjs (the count is scripts/language-completion.mjs), never by hand. Percents are of the English words a reader of the language gets in it.",
    version,
    counted: day,
    languages: Object.fromEntries(counted.map(({ code, name, all, parts }) => [code, { name, all, parts, chants: gathered.chants.sung[code] ?? 0 }])),
    chants: gathered.chants.chants,
    linesInTheCode: inCode,
    beyond: gathered.beyond,
    asked: gathered.asked,
    releases,
  };
}

/** What moved since the release before this one. Languages that moved alike share a line. */
export function moved(data) {
  const now = data.releases.find((r) => r.version === data.version);
  const last = data.releases.filter((r) => r.version !== data.version).at(-1);
  if (!last) return { since: null, lines: [] };
  const alike = new Map();
  for (const [code, row] of Object.entries(now.languages)) {
    const was = last.languages[code];
    const change = was
      ? ["all", ...Object.keys(PARTS)].filter((k) => row[k] !== was[k]).map((k) => `${k === "all" ? "in all" : PARTS[k].said} ${was[k]} to ${row[k]}`).join(", ")
      : `new, at ${row.all}`;
    if (change) alike.set(change, [...(alike.get(change) ?? []), data.languages[code].name]);
  }
  return { since: last.version, lines: [...alike].map(([change, names]) => `${list(names)}: ${change}.`) };
}

/** The page: the figures, the gaps, and what no figure shows. */
export function page(data) {
  const rows = inOrder(Object.entries(data.languages).map(([code, l]) => ({ code, ...l })));
  const others = rows.filter((l) => l.code !== "en");
  const parts = Object.keys(PARTS);
  const ours = (l) => parts.reduce((n, p) => n + l.parts[p].ours, 0);
  const read = (l) => parts.reduce((n, p) => n + l.parts[p].read, 0);
  const anyRead = others.some((l) => read(l) > 0);
  // Three, and whoever stands level with the third.
  const top = others.filter((l) => l.all >= others[2].all);
  const open = gaps(rows);
  const change = moved(data);
  const byLanguages = (g) => [g.none.length === others.length ? "in no other language" : g.none.length ? `none in ${g.none.length > 6 ? `${g.none.length} languages` : list(g.none)}` : "", g.some.length && g.none.length !== others.length ? `in part in ${g.some.length > 6 ? `${g.some.length} languages` : list(g.some)}` : "", g.whole.length ? `whole in ${list(g.whole)}` : ""].filter(Boolean).join("; ");

  return `# How complete each language is

Counted on ${data.counted}, for version ${data.version}, from the app's own files. \`node scripts/languages.mjs\` writes this page and \`${DATA_FILE}\`; nobody edits them by hand.

**100 means: a reader of this language gets everything an English reader gets.** What shows in English counts as missing. It is weighed in words, so a long text counts for more than a button. "In all" is the five parts together, each counting the same: menus, Bible, prayers, saints with their works, and audio.

**The most complete after English:** ${list(top.map((l) => `${l.name} (${figure(l.all)})`))}. **The largest gap:** ${PARTS[open[0].part].said}, ${byLanguages(open[0])}.

## The figures, in percent

${table(
  ["Language", "In all", ...parts.map((p) => PARTS[p].name), "Read by a native"],
  rows.map((l) => [l.name, figure(l.all), ...parts.map((p) => figure(l.parts[p].percent)), l.code === "en" ? "" : figure(percent(read(l), ours(l)))]),
)}

**"Read by a native"** is the share of our own translations that a native speaker or a priest has read. ${anyRead ? `The readings: \`${READERS_FILE}\`.` : `There is no record of one yet, in any language: every figure above but the Bible's is our own translation, unread. Once somebody has read, it is written into \`${READERS_FILE}\` and this column moves.`} The Bibles are printed editions, copied as they are, so they are not in it.

## The same, counted

${table(
  ["Language", "Bible books", "Prayer texts", "Saints' pages begun", "Works", "Chapters read aloud", "Chants sung in it"],
  rows.map((l) => [l.name, ...["bible", "prayers", "saints", "works", "audio"].map((p) => `${l.parts[p].units} of ${thousands(l.parts[p].of)}`), `${l.chants} of ${data.chants}`]),
)}

A chant is sung in its own tongue for every reader, so none is missing: the last column only says which a reader can hear in theirs.

## The gaps, the largest first

By the words still in English, over all the languages.

${open.map((g, i) => `${i + 1}. **${capital(PARTS[g.part].said)}**, about ${about(g.words)} words: ${byLanguages(g)}.`).join("\n")}

**Menus:** besides the catalogs, ${data.linesInTheCode.reduce((n, f) => n + f.lines, 0)} lines stand in the code itself, in English for everyone: ${data.linesInTheCode.map((f) => `\`${f.file}\` ${f.lines}`).join(", ")}.

**Bible:** counted by chapters. The Bibles of the Hebrew canon (66 books) also lack the Greek parts inside Esther and Daniel 3, which the figures do not show. The Verse of the Day stands beside all this: it is in English for every reader${data.asked.verseOfTheDay.length ? ` but those of ${list(data.asked.verseOfTheDay.map((l) => data.languages[l].name))}, translated by machine and labelled so` : ""}.

## Beyond the five parts

English for every reader, and in none of the figures above:

${table(
  ["What", "English words", "In another language"],
  data.beyond.map((b) => [b.name, about(b.words), Object.keys(b.files).length ? Object.entries(b.files).map(([l, n]) => `${data.languages[l].name}: ${n} ${n === 1 ? "text" : "texts"}`).join(", ") : "none"]),
)}

The Privacy page is in English${data.asked.privacy.length ? ` and ${list(data.asked.privacy.map((l) => data.languages[l].name))}` : " alone"}, the Terms in English${data.asked.terms.length ? ` and ${list(data.asked.terms.map((l) => data.languages[l].name))}` : " alone"}.

## ${change.since ? `Since ${change.since}` : "Since the last release"}

${change.since ? (change.lines.length ? change.lines.map((l) => `- ${l}`).join("\n") : "Nothing moved.") : "This is the first count. The next release says here what moved."}
`;
}

/** What the count says in a terminal. */
function say(data) {
  const rows = inOrder(Object.entries(data.languages).map(([code, l]) => ({ code, ...l })));
  const parts = Object.keys(PARTS);
  console.log(["language".padEnd(12), "in all".padStart(7), ...parts.map((p) => PARTS[p].name.padStart(14))].join(""));
  for (const l of rows) console.log([l.name.padEnd(12), String(l.all).padStart(7), ...parts.map((p) => String(l.parts[p].percent).padStart(14))].join(""));
  const change = moved(data);
  console.log(change.since ? `\nSince ${change.since}: ${change.lines.length ? "" : "nothing moved."}` : "\nThe first count: nothing to compare with.");
  for (const line of change.lines) console.log(`  ${line}`);
}

async function main() {
  const dry = process.argv.includes("--dry");
  const gathered = await gather();
  const lost = uncounted(gathered.languages.map((l) => l.code).filter((c) => c !== "en"));
  const before = there(DATA_FILE) ? json(DATA_FILE) : null;
  const inCode = linesInTheCode().map(({ file, lines }) => ({ file, lines: lines.length }));
  const data = dataFile({ counted: count(gathered), gathered, version: CURRENT_VERSION, day: new Date().toISOString().slice(0, 10), before, inCode });
  say(data);
  if (lost.length) {
    console.error(`\nIn another language, and in no part of this count:\n  ${lost.join("\n  ")}\nTeach scripts/language-completion.mjs about them.`);
    process.exitCode = 1;
  }
  if (dry) return;
  fs.writeFileSync(at(DATA_FILE), `${JSON.stringify(data, null, 1)}\n`);
  fs.writeFileSync(at(PAGE_FILE), page(data));
  console.log(`\nWritten: ${DATA_FILE} and ${PAGE_FILE}. Commit both with the release.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

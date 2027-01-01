#!/usr/bin/env node
// Every saint in the app, counted from the app's own files (note N52).
//
//   node --experimental-strip-types --no-warnings docs/plans/update-notes/saints/count.mjs            every saint, one line each
//   node --experimental-strip-types --no-warnings docs/plans/update-notes/saints/count.mjs --gaps     only what is missing, icons first
//   node --experimental-strip-types --no-warnings docs/plans/update-notes/saints/count.mjs --write    count.json and count.md, beside this file
//
// It reads and never judges: whether a life is good is read by eye (lives-read.md), and what each picture is was looked at
// by eye too (pictures-by-eye.json).
//
// Where each thing is read:
//   the saint      lib/saints/saints.ts, the one list of pages (data/saints/ holds texts, and not every saint has one)
//   the life       `life` is a life of ours; `entrySource` marks a short entry of facts that names its sources
//                  (docs/editorial/menologion-month.md). A Life in a witness's own words is a work.
//   the works      lib/reading/entries.ts says whose each work is and whether it is whole; the words are counted in
//                  data/saints/<slug>/<work>.json, and each section there says whose words it is (voiceAuthor)
//   the icon       iconUrl, its rights in lib/saints/iconRights.ts, its pixels from scripts/audit-icon-rights.mjs,
//                  and lib/marketing/heritagePictures.ts for those that never leave the app
//   no icon        lib/saints/__tests__/everySaintAPicture.test.ts says what each waits for
//   the languages  data/pages/saints.<code>.json and data/saints/<slug>/i18n/<code>.json
//   the calendar   data/calendar/daily-saints.json

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const at = (...p) => path.join(ROOT, ...p);
const load = (p) => import(at(p));
const json = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

const { SAINTS } = await load("lib/saints/saints.ts");
const { ICON_RIGHTS } = await load("lib/saints/iconRights.ts");
const { LIFE_SOURCES, LIFE_SOURCE_BOOKS } = await load("lib/saints/lifeSources.ts");
const { ENTRIES } = await load("lib/reading/entries.ts");
const { HERITAGE_PICTURES } = await load("lib/marketing/heritagePictures.ts");

const LANGUAGES = ["ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];

const words = (t) => {
  const s = String(t ?? "").trim();
  return s === "" ? 0 : s.split(/\s+/).length;
};

const pixels = new Map(
  JSON.parse(execFileSync("node", [at("scripts/audit-icon-rights.mjs"), "--json"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 })).rows.map((r) => [r.file, r]),
);
const heritage = new Set(HERITAGE_PICTURES.flatMap((p) => p.files));
const eye = json(path.join(HERE, "pictures-by-eye.json"));
const waiting = new Map(
  [...fs.readFileSync(at("lib/saints/__tests__/everySaintAPicture.test.ts"), "utf8").matchAll(/^ {2}"([a-z0-9-]+)": "((?:permission|search|his word): [^"]*)",?$/gm)].map((m) => [m[1], m[2]]),
);
const entryIn = Object.fromEntries(LANGUAGES.map((c) => [c, json(at(`data/pages/saints.${c}.json`))]));
const calendar = json(at("data/calendar/daily-saints.json"));
const daysOf = new Map();
for (const [day, lines] of Object.entries(calendar)) for (const l of lines) if (l.slug) daysOf.set(l.slug, [...(daysOf.get(l.slug) ?? []), day]);

/** Free for anyone, free with the photographer named, given by a named painter, or resting on the owner's word. */
function rightsOf(row) {
  if (!row) return "not recorded";
  if (row.status === "permission") return /^Supplied by the owner/.test(row.grantedBy) ? "owner's word" : "permission";
  if (/^CC BY/.test(row.license)) return "CC BY";
  return "free";
}

/** What the picture is: an icon, a black and white book print, no icon at all, or an icon that is not his alone. */
function pictureOf(slug, row) {
  if (eye.notAnIcon[slug]) return "not an icon";
  if (/Russian Lives of the Saints/.test(row?.work ?? "")) return "book print";
  if (eye.notHisAlone[slug]) return "not his alone";
  return "icon";
}

/** The Lives of a later compiler, not of a witness: used at the owner's word each time. */
const COMPILERS = /^(Alban Butler|S\. Baring-Gould)$/;

/** What a work is to this saint: his own words (an Epistle, a prophecy and a hymn of his among them), a witness's Life, or something else. */
function workOf(slug, work) {
  const e = ENTRIES[`${slug}/${work.slug}`];
  const file = at("data/saints", slug, `${work.slug}.json`);
  const sections = json(file).sections;
  let all = 0;
  let ours = 0;
  const voices = new Map();
  for (const s of sections) {
    const n = (s.paragraphs ?? []).reduce((t, p) => t + words(p), 0);
    all += n;
    if (s.voice === "editorial") ours += n;
    if (s.voiceAuthor) voices.set(s.voiceAuthor, (voices.get(s.voiceAuthor) ?? 0) + n);
  }
  const whose = [...voices].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const kind = !e
    ? "not in the reading room"
    : e.form === "retelling" || ours > all / 2
      ? "retelling"
      : e.by === slug
        ? "own"
        : e.form === "life"
          ? "witness"
          : e.form === "scripture"
            ? "Scripture on the saint"
            : e.form === "hymns"
              ? "hymns to the saint"
              : "other";
  return { slug: work.slug, title: work.title, kind, scope: e?.scope ?? null, words: all, whose };
}

const rows = SAINTS.map((s) => {
  const file = s.iconUrl ? s.iconUrl.split("/").pop() : null;
  const right = file ? ICON_RIGHTS[file] : null;
  const px = file ? pixels.get(file) : null;
  const works = s.works.map((w) => workOf(s.slug, w));
  const lifeWords = s.life.reduce((n, p) => n + words(p), 0);
  const sourced = LIFE_SOURCES[s.slug] ? [...new Set(LIFE_SOURCES[s.slug].flat())].map((k) => LIFE_SOURCE_BOOKS[k].name) : null;
  const witness = works.filter((w) => w.kind === "witness");
  return {
    slug: s.slug,
    name: s.name,
    feastDays: s.feastDays,
    calendar: daysOf.get(s.slug) ?? [],
    life: {
      // "ours": a life in our own words. "entry": the short entry of facts alone. A witness's Life stands beside either.
      kind: lifeWords ? "ours" : "entry",
      words: lifeWords,
      entryWords: words(s.shortBio),
      source: s.entrySource ?? (sourced ? sourced.join("; ") : null),
      witness: witness.map((w) => ({ title: w.title, words: w.words, whose: w.whose, compiler: COMPILERS.test(w.whose ?? "") })),
    },
    works,
    icon: file
      ? {
          file,
          px: px?.width ? `${px.width}x${px.height}` : null,
          rights: rightsOf(right),
          license: right?.license ?? null,
          artist: right?.artist ?? null,
          workDate: right?.workDate ?? null,
          inAppOnly: heritage.has(`saints/icons/${file}`),
          picture: pictureOf(s.slug, right),
          seen: eye.notAnIcon[s.slug] ?? eye.notHisAlone[s.slug] ?? null,
          small: px?.width ? px.width < 250 || px.height < 300 : null,
        }
      : null,
    iconWaits: file ? null : (waiting.get(s.slug) ?? "nobody is looking"),
    languages: LANGUAGES.filter((c) => entryIn[c][s.slug] || fs.existsSync(at("data/saints", s.slug, "i18n", `${c}.json`))),
  };
});

const noPage = Object.entries(calendar)
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([day, lines]) => lines.filter((l) => l.kind !== "feast" && !l.slug).map((l) => ({ day, name: l.name, note: l.note ?? null })));

const only = (f) => rows.filter(f);
/** A true icon of this saint, its rights on record with a maker or an age, and large enough to look at. */
const good = (r) => r.icon?.picture === "icon" && r.icon.rights !== "owner's word" && r.icon.rights !== "not recorded" && !r.icon.small;
const own = (r) => r.works.filter((w) => w.kind === "own");
const has = (r, kind) => r.works.some((w) => w.kind === kind);
const totals = {
  saints: rows.length,
  icon: {
    none: only((r) => !r.icon).length,
    noneSearch: only((r) => r.iconWaits?.startsWith("search")).length,
    nonePermission: only((r) => r.iconWaits?.startsWith("permission")).length,
    free: only((r) => r.icon?.rights === "free").length,
    ccBy: only((r) => r.icon?.rights === "CC BY").length,
    permission: only((r) => r.icon?.rights === "permission").length,
    ownersWord: only((r) => r.icon?.rights === "owner's word").length,
    ownersWordNoPainter: only((r) => r.icon?.rights === "owner's word" && /^un(recorded|known)/i.test(r.icon.artist ?? "")).length,
    inAppOnly: only((r) => r.icon?.inAppOnly).length,
    notAnIcon: only((r) => r.icon?.picture === "not an icon").length,
    bookPrint: only((r) => r.icon?.picture === "book print").length,
    notHisAlone: only((r) => r.icon?.picture === "not his alone").length,
    small: only((r) => r.icon?.small).length,
    good: only((r) => good(r)).length,
  },
  life: {
    ours: only((r) => r.life.kind === "ours").length,
    oursSourced: only((r) => r.life.kind === "ours" && r.life.source).length,
    entry: only((r) => r.life.kind === "entry").length,
    entrySourced: only((r) => r.life.kind === "entry" && r.life.source).length,
    entryAlone: only((r) => r.life.kind === "entry" && r.works.length === 0).length,
    witness: only((r) => r.life.witness.length).length,
    compilerAlone: only((r) => r.life.witness.length && r.life.witness.every((w) => w.compiler)).length,
  },
  works: {
    any: only((r) => r.works.length).length,
    none: only((r) => !r.works.length).length,
    own: only((r) => own(r).length).length,
    ownPieceOnly: only((r) => own(r).length && own(r).every((w) => w.scope === "selections")).length,
    retellingAlone: only((r) => r.works.length && r.works.every((w) => w.kind === "retelling")).length,
    books: rows.reduce((n, r) => n + r.works.length, 0),
    byKind: rows.flatMap((r) => r.works).reduce((o, w) => ({ ...o, [w.kind]: (o[w.kind] ?? 0) + 1 }), {}),
  },
  languages: Object.fromEntries(["en", ...LANGUAGES].map((c) => [c, c === "en" ? rows.length : only((r) => r.languages.includes(c)).length])),
  whole: only((r) => good(r) && r.life.source && r.languages.length === LANGUAGES.length).length,
  calendarWithoutPage: noPage.length,
};

const day = (r) => r.feastDays[0] ?? "no day";
const line = (r) =>
  [
    r.slug,
    day(r),
    r.life.kind === "ours" ? `life of ours, ${r.life.words} words` : `entry, ${r.life.entryWords} words`,
    r.life.source ? "source named" : "NO SOURCE",
    r.life.witness.length ? `witness's Life, ${r.life.witness.reduce((n, w) => n + w.words, 0)} words` : "no witness's Life",
    own(r).length ? `own works: ${own(r).length}` : "no work of his own",
    r.works.length - own(r).length - r.life.witness.length > 0 ? `other texts: ${r.works.length - own(r).length - r.life.witness.length}` : "",
    r.icon ? `${r.icon.picture}: ${r.icon.rights}, ${r.icon.px}${r.icon.inAppOnly ? ", in the app alone" : ""}` : "NO ICON",
    `languages: ${r.languages.length + 1} of 21`,
  ]
    .filter(Boolean)
    .join(" | ");

const T = totals;
const summary = [
  `Saints with a page: ${T.saints}.`,
  `Picture: ${T.saints - T.icon.none} have one, ${T.icon.none} have none (${T.icon.noneSearch} looked for, ${T.icon.nonePermission} wait for a permission).`,
  `  What they are: ${T.saints - T.icon.none - T.icon.notAnIcon - T.icon.bookPrint - T.icon.notHisAlone} icons, ${T.icon.bookPrint} black and white book prints, ${T.icon.notAnIcon} no icon at all (an engraving, a photograph, a Western painting), ${T.icon.notHisAlone} icons that are not the saint's alone. ${T.icon.small} are very small.`,
  `  Their rights: ${T.icon.free} free, ${T.icon.ccBy} CC BY, ${T.icon.permission} by a named giver, ${T.icon.ownersWord} on the owner's word (${T.icon.ownersWordNoPainter} of them name no painter). ${T.icon.inAppOnly} never leave the app.`,
  `  A true icon of the saint, its rights on record, and large enough: ${T.icon.good}.`,
  `Life: ${T.life.ours} have a life of ours, ${T.life.oursSourced} of them with its sources named. ${T.life.entry} have the short entry, ${T.life.entrySourced} with its source named; ${T.life.entryAlone} of them have nothing else.`,
  `  A Life in another's old words: ${T.life.witness}, and ${T.life.compilerAlone} of those are a later compiler's alone (Butler, Baring-Gould), not a witness's.`,
  `Works: ${T.works.any} have at least one text (${T.works.books} in all), ${T.works.none} have none. ${T.works.own} have words of their own, ${T.works.ownPieceOnly} of them only a piece.`,
  `  By kind: ${Object.entries(T.works.byKind).map(([k, n]) => `${k} ${n}`).join(", ")}.`,
  `Languages: ${Object.entries(T.languages).map(([c, n]) => `${c} ${n}`).join(", ")}. The ten in every language have the short entry there, 55 in German their life. No work of a saint is in any language but English.`,
  `Whole in all three (a true icon, a life with its source, 21 languages): ${T.whole}.`,
  `The calendar names ${T.calendarWithoutPage} more, with no page.`,
];

const args = process.argv.slice(2);

if (args.includes("--write")) {
  // One saint to a line, so that a change shows as one line.
  const line = (list) => list.map((x) => `  ${JSON.stringify(x)}`).join(",\n");
  fs.writeFileSync(path.join(HERE, "count.json"), `{\n"totals": ${JSON.stringify(totals)},\n"rows": [\n${line(rows)}\n],\n"calendarWithoutPage": [\n${line(noPage)}\n]\n}\n`);
  const cell = (t) => String(t).replace(/\|/g, "/");
  const order = (r) => (!r.icon ? 0 : good(r) ? (r.life.source ? 3 : 2) : 1);
  const sorted = [...rows].sort((a, b) => order(a) - order(b));
  const md = [
    "# Every saint, one line each",
    "",
    "Written by `count.mjs --write` from the app's own files. Never edited by hand. What it means: `README.md`.",
    "",
    ...summary.map((l) => `- ${l.trim()}`),
    "",
    "**Life:** \"ours\" is a life in our own words, \"entry\" the short entry of facts. The number is its words. \"Source\" says whether its sources are named. **Old Life:** the words of a Life in another's old words; ‡ is a later compiler's alone (Butler, Baring-Gould). **Own:** works in the saint's own words. **Other:** Scripture and hymns on the saint, and retellings of ours. **Picture:** what it is, whose it is to use, its pixels; † never leaves the app.",
    "",
    "| Saint | Day | Life | Source | Old Life | Own | Other | Picture | Languages |",
    "|---|---|---|---|---|---|---|---|---|",
    ...sorted.map((r) =>
      [
        "",
        `\`${r.slug}\``,
        cell(r.feastDays[0] ?? "none"),
        r.life.kind === "ours" ? `ours, ${r.life.words}` : `entry, ${r.life.entryWords}`,
        r.life.source ? "yes" : "**no**",
        r.life.witness.length ? `${r.life.witness.reduce((n, w) => n + w.words, 0)}${r.life.witness.every((w) => w.compiler) ? " ‡" : ""}` : "",
        own(r).length ? `${own(r).length}${own(r).every((w) => w.scope === "selections") ? ", a piece" : ""}` : "",
        r.works.length - own(r).length - r.life.witness.length || "",
        r.icon ? `${r.icon.picture === "icon" ? "icon" : `**${r.icon.picture}**`}, ${r.icon.rights}, ${r.icon.px}${r.icon.inAppOnly ? " †" : ""}` : "**none**",
        r.languages.length + 1,
        "",
      ]
        .join(" | ")
        .trim(),
    ),
    "",
    "## On the calendar, with no page",
    "",
    "| Day | Who |",
    "|---|---|",
    ...noPage.map((l) => `| ${l.day} | ${cell(l.name)} |`),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(HERE, "count.md"), md);
  console.log(summary.join("\n"));
  console.log("\nWritten: count.json, count.md");
} else if (args.includes("--gaps")) {
  const list = (title, f, say) => {
    const hit = only(f);
    console.log(`\n${title}: ${hit.length}`);
    for (const r of hit) console.log(`  ${r.slug} | ${say(r)}`);
  };
  console.log(summary.join("\n"));
  list("No picture", (r) => !r.icon, (r) => r.iconWaits);
  list("A picture that is not an icon", (r) => r.icon?.picture === "not an icon", (r) => r.icon.seen);
  list("A black and white book print", (r) => r.icon?.picture === "book print", (r) => r.icon.px);
  list("An icon, but not the saint's alone", (r) => r.icon?.picture === "not his alone", (r) => r.icon.seen);
  list("Very small", (r) => r.icon?.small, (r) => r.icon.px);
  list("An icon on the owner's word, no painter named", (r) => r.icon?.rights === "owner's word" && /^un(recorded|known)/i.test(r.icon.artist ?? ""), (r) => r.icon.file);
  list("A life of ours that names no source", (r) => r.life.kind === "ours" && !r.life.source, (r) => `${r.life.words} words`);
  list("An old Life that is a later compiler's alone", (r) => r.life.witness.length && r.life.witness.every((w) => w.compiler), (r) => r.life.witness.map((w) => `${w.whose}, ${w.words} words`).join("; "));
  list("His own words, but only a piece", (r) => own(r).length && own(r).every((w) => w.scope === "selections"), (r) => own(r).map((w) => `${w.title}, ${w.words} words`).join("; "));
  list("The short entry and nothing else", (r) => r.life.kind === "entry" && !r.works.length, (r) => `${r.life.entryWords} words`);
} else {
  for (const r of rows) console.log(line(r));
  console.log(`\n${summary.join("\n")}`);
}

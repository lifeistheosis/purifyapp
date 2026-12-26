#!/usr/bin/env node
// Modern English for the prayers.
//
// Applies docs/editorial/modern-english/changes.json to the app's own text
// (data/prayers/<file>.json), checks the result, and writes an overlay per file
// to data/prayers/modern/<file>.json (only the fields that change, keyed by
// prayer id, which the app lays over the traditional text when a reader picks
// Modern in Settings, Prayers: lib/prayers/modern.ts) and, beside the changes,
// review.md (each modern text with its changes in bold, for the owner and the
// clergy).
//
//   node scripts/modern-english.mjs           write the overlays and the review
//   node scripts/modern-english.mjs --check   write nothing; fail if they are stale
//
// The files come in three shapes: a rule (its prayers, an Hour's borrowed
// prayers joined in as lib/prayers/hours.ts joins them, an akathist's refrains,
// and the English among a prayer's variants; a German variant stays as it is),
// and Learn to pray's lessons, whose quoted prayer alone changes, never the
// lesson's own words. Our own lines about a text (the line over a prayer, the
// rule's About) no longer say that the words are the printing's, and most say
// "in modern English" (`credits`). It refuses a change that matches nothing, an
// old form left in a modern text, and a prayer whose paragraphs would change in
// number.
// The rules the changes follow: docs/editorial/modern-english/README.md.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "docs/editorial/modern-english");
const spec = JSON.parse(readFileSync(join(DIR, "changes.json"), "utf8"));
const CHECK = process.argv.includes("--check");
const read = (rel) => JSON.parse(readFileSync(join(ROOT, rel), "utf8"));

// Old forms no modern text may keep. A word ending in -est or -eth is an old
// verb form unless it is named in NOT_OLD (superlatives and nouns).
const OLD =
  /\b(thee|thou|thy|thine|thyself|art|hast|hath|wast|wert|dost|doth|doest|didst|hadst|shalt|wilt|canst|mayest|mightest|shouldest|wouldest|ye|unto|spake|wroth|hearken|hearkened|nigh|yea|shew|shewed|wherefore|quicken|lo|ere|ofttimes|saith|[a-z]+dst|mine(?= [aeiouhAEIOUH])|(?:is|am|are|truly|not) meet|[a-z]+eth|[a-z]+est)\b/gi;
const NOT_OLD = new Set(
  "midst amidst honest rest best priest guest chest interest harvest highest least feast tempest oldest nearest greatest purest holiest lowest deepest dearest sweetest earnest manifest request forest nest test contest modest behest breast beast lest unrest conquest quest west seth teeth nazareth elizabeth japheth".split(
    " ",
  ),
);
const FIELDS = ["title", "instruction", "text", "refrain", "prayer"];
const GERMAN = /German|Deutsch/;

const errors = [];
const used = new Map(); // change key -> times it matched
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One change: an exact pair, matched between letters, or a pattern. */
function apply(value, change, key) {
  const re = Array.isArray(change)
    ? new RegExp(`(?<![A-Za-z])${esc(change[0])}(?![A-Za-z])`, "g")
    : new RegExp(change.pattern, "g");
  const to = Array.isArray(change) ? change[1] : change.to;
  return value.replace(re, () => {
    used.set(key, (used.get(key) ?? 0) + 1);
    return to;
  });
}

function oldForms(value) {
  return (value.match(OLD) ?? []).filter((w) => !NOT_OLD.has(w.toLowerCase()));
}

// Word-level difference, for the bold and the list of changes. Words and
// punctuation are separate tokens, so "Thee," to "You," reads as Thee → You.
const TOKEN = /(\s*)([\p{L}\p{N}'’-]+|[^\s\p{L}\p{N}'’-])/gu;
const tokens = (s) => [...s.matchAll(TOKEN)].map((m) => ({ w: m[2], sp: m[1].length > 0 }));
const render = (toks) => toks.map((t, i) => (i && t.sp ? " " : "") + t.w).join("");
const isWord = (t) => /[\p{L}\p{N}]/u.test(t.w);

function diff(a, b) {
  const n = a.length;
  const m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].w === b[j].w ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i].w === b[j].w) ops.push({ t: "=", a: a[i++], b: b[j++] });
    else if (L[i + 1][j] >= L[i][j + 1]) ops.push({ t: "-", a: a[i++] });
    else ops.push({ t: "+", b: b[j++] });
  }
  while (i < n) ops.push({ t: "-", a: a[i++] });
  while (j < m) ops.push({ t: "+", b: b[j++] });
  return ops;
}

// The runs of change in a paragraph. A run that only adds or only takes away
// joins a neighbour up to two words off (so a moved word reads as one change:
// "lead us not → do not lead us"), and one left alone shows a word either side.
function hunks(ops) {
  const runs = [];
  for (let x = 0; x < ops.length; x++) {
    if (ops[x].t === "=") continue;
    let y = x;
    while (y + 1 < ops.length && ops[y + 1].t !== "=") y++;
    runs.push([x, y]);
    x = y;
  }
  const pure = ([x, y]) => new Set(ops.slice(x, y + 1).map((o) => o.t)).size === 1;
  const merged = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (last && run[0] - last[1] - 1 <= 2 && (pure(last) || pure(run))) last[1] = run[1];
    else merged.push([...run]);
  }
  return merged.map(([x, y]) => {
    const slice = ops.slice(x, y + 1);
    const lone = !slice.some((o) => o.t === "-") || !slice.some((o) => o.t === "+");
    const from = lone && x > 0 ? x - 1 : x;
    const to = lone && y + 1 < ops.length ? y + 1 : y;
    const span = ops.slice(from, to + 1);
    const del = span.filter((o) => o.t !== "+").map((o) => o.a);
    const ins = span.filter((o) => o.t !== "-").map((o) => o.b);
    // The old text's dashes are quoted as words, since the house writes none.
    const quoted = del.map((tok) => (tok.w === "\u2014" ? { ...tok, w: "(dash)" } : tok));
    return `${render(quoted) || "(nothing)"} → ${render(ins) || "(left out)"}`;
  });
}

// The modern text in markdown with its new words in bold, and its changes as
// "old → new", in order, each once with a count.
function compare(before, after) {
  const pa = before.split("\n\n");
  const pb = after.split("\n\n");
  if (pa.length !== pb.length) return null;
  const changes = new Map();
  const paras = pa.map((p, x) => {
    const ops = diff(tokens(p), tokens(pb[x]));
    for (const line of hunks(ops)) changes.set(line, (changes.get(line) ?? 0) + 1);
    const shown = ops.filter((o) => o.t !== "-");
    let out = "";
    for (let k = 0; k < shown.length; k++) {
      const o = shown[k];
      const space = k && o.b.sp ? " " : "";
      if (o.t === "+" && isWord(o.b)) {
        let e = k;
        while (e + 1 < shown.length && shown[e + 1].t === "+") e++;
        while (!isWord(shown[e].b)) e--;
        out += `${space}**${render(shown.slice(k, e + 1).map((q) => q.b))}**`;
        k = e;
      } else out += space + o.b.w;
    }
    return out;
  });
  const list = [...changes].map(([line, c]) => (c > 1 ? `${line} (${c})` : line));
  return { markdown: paras.join("\n\n"), list };
}

// ---- the files, each in its shape ----------------------------------------

/** A rule's prayers as a reader sees them: an Hour's borrowed prayers joined in (lib/prayers/hours.ts). */
function ruleItems(file, json) {
  return json.prayers.map((p) => {
    if (!p.from) return p;
    const source = read(`data/prayers/rules/${p.from.ruleId}.json`).prayers.find((q) => q.id === p.from.prayerId);
    if (!source) {
      errors.push(`${file} ${p.id}: points to ${p.from.ruleId}/${p.from.prayerId}, which is not there`);
      return { id: p.id };
    }
    const words = { ...source };
    delete words.cross;
    return { ...words, id: p.id, ...(p.instruction ? { instruction: p.instruction } : {}) };
  });
}

function load(entry) {
  const file = typeof entry === "string" ? entry : entry.file;
  const shape = (typeof entry === "string" ? undefined : entry.shape) ?? "rule";
  const json = read(`data/prayers/${file}.json`);
  if (shape === "lessons") {
    return { file, shape, title: "Learn to pray", source: null, items: json.filter((l) => l.prayer).map((l) => ({ id: l.id, title: l.title, prayer: l.prayer })) };
  }
  for (const field of ["title", "subtitle", "intro"])
    if (json[field] && oldForms(json[field]).length)
      errors.push(`${file}: the rule's ${field} has old forms (${oldForms(json[field]).join(", ")}) and no way to change them`);
  return { file, shape, title: json.title, source: json.source, intro: json.intro, items: ruleItems(file, json) };
}

function modernize(file, id, value) {
  let out = value;
  for (const key of [`${file}#${id}`, id]) (spec.prayers[key]?.changes ?? []).forEach((c, i) => (out = apply(out, c, `${key} ${i}`)));
  spec.everywhere.forEach((c, i) => (out = apply(out, c, `everywhere ${i}`)));
  // A pronoun swapped without its verb, or an order that kept its "thou": "you has", "accept you me".
  for (const re of [/\b[Yy]ou (?:has|hath|art|is|was)\b/, /\b(?:[Bb]e|[Aa]ccept|[Rr]eceive|[Tt]ake|[Ss]how|[Tt]urn|[Dd]eliver|[Oo]pen|[Ll]ook|[Rr]enew|[Ss]anctify|[Ee]nter|[Dd]espise|[Ll]oathe|[Dd]o) you (?:me|us|my|our|mercy|not|to|upon|also|now|accept|bless|have|direct)\b/])
    if (re.test(out)) errors.push(`${file} ${id}: "${out.match(re)[0]}" reads wrong`);
  const left = oldForms(out);
  if (left.length) errors.push(`${file} ${id}: old forms left: ${[...new Set(left)].join(", ")}`);
  if (value.split("\n\n").length !== out.split("\n\n").length) errors.push(`${file} ${id}: the paragraphs changed in number`);
  return out;
}

/** A line of ours that said the words are the printing's own, as it reads over the modern ones. A prayer's words never pass here. */
const credit = (line) => spec.credits.reduce((out, c, i) => apply(out, c, `credits ${i}`), line);

const results = spec.files.map((entry) => {
  const { file, shape, title, source, intro, items } = load(entry);
  const done = items.map((p) => {
    const after = {};
    for (const field of FIELDS) if (typeof p[field] === "string") after[field] = modernize(file, p.id, p[field]);
    if (after.instruction) after.instruction = credit(after.instruction);
    // A cross mark is the opening words of the line the Cross is made at: it follows its line.
    let cross;
    if (Array.isArray(p.cross)) {
      cross = p.cross.map((m) => modernize(file, p.id, m));
      const text = after.text ?? p.text ?? "";
      for (const m of cross) if (!text.split("\n").some((line) => line.startsWith(m))) errors.push(`${file} ${p.id}: the cross mark "${m}" starts no line`);
      if (cross.every((m, i) => m === p.cross[i])) cross = undefined;
    }
    let variants;
    if (Array.isArray(p.variants)) {
      // A wording names its own printing under Sources, so one whose words changed says first whose modern English it is.
      variants = p.variants.map((v) => {
        if (GERMAN.test(v.jurisdiction ?? "") || typeof v.text !== "string") return v;
        const text = modernize(file, p.id, v.text);
        return text === v.text || !v.source ? { ...v, text } : { ...v, source: `${spec.sourceLead} ${v.source}`, text };
      });
      if (variants.every((v, i) => v.text === p.variants[i].text)) variants = undefined;
    }
    return { id: p.id, before: p, after, variants, cross };
  });
  // A file drafted on another day than the rest says its own.
  const review = typeof entry === "object" && entry.drafted ? { ...spec.review, drafted: entry.drafted } : spec.review;
  const about = intro ? { before: intro, after: credit(intro) } : null;
  return { file, shape, title, source, about: about && about.after !== about.before ? about : null, review, items: done };
});

const keys = [
  ...spec.everywhere.map((c, i) => [`everywhere ${i}`, c]),
  ...spec.credits.map((c, i) => [`credits ${i}`, c]),
  ...Object.entries(spec.prayers).flatMap(([id, s]) => (s.changes ?? []).map((c, i) => [`${id} ${i}`, c])),
];
for (const [key, c] of keys) if (!used.get(key)) errors.push(`change "${Array.isArray(c) ? c[0] : c.pattern}" (${key}) matches nothing`);
for (const key of Object.keys(spec.prayers)) {
  const [file, id] = key.includes("#") ? key.split("#") : [null, key];
  if (!results.some((r) => (!file || r.file === file) && r.items.some((p) => p.id === id))) errors.push(`notes or changes for "${key}", which no file has`);
}

if (errors.length) {
  console.error(`modern-english: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`);
  process.exit(1);
}

// ---- the overlays, where the app reads them (lib/prayers/modern.ts) -------

const changedFields = (p) => Object.fromEntries(FIELDS.filter((f) => p.after[f] !== undefined && p.after[f] !== p.before[f]).map((f) => [f, p.after[f]]));
const outputs = new Map();
for (const { file, shape, source, about, review, items } of results) {
  const changed = {};
  for (const p of items) {
    const fields = changedFields(p);
    if (p.variants) fields.variants = p.variants;
    if (p.cross) fields.cross = p.cross;
    if (Object.keys(fields).length) changed[p.id] = fields;
  }
  const overlay =
    shape === "lessons"
      ? { basis: `data/prayers/${file}.json`, review, lessons: changed }
      : { basis: `data/prayers/${file}.json`, source: `${spec.sourceLead} ${source}`, ...(about ? { intro: about.after } : {}), review, prayers: changed };
  outputs.set(join(ROOT, "data/prayers/modern", `${file}.json`), `${JSON.stringify(overlay, null, 2)}\n`);
}

// ---- the review ------------------------------------------------------------

const lines = [
  "# Modern English: the review",
  "",
  `Made by \`node scripts/modern-english.mjs\` from \`changes.json\`; edit that, never this. ${spec.status}`,
  "",
  "Each prayer is shown in modern English with its changes in bold, then the changes one by one. A prayer that stands in several places is shown once. The rules: README.md.",
  "",
  results
    .map(({ title, items }) => {
      const n = items.filter((p) => Object.keys(changedFields(p)).length || p.variants).length;
      return `${title}: ${items.length}, ${n} changed`;
    })
    .join(" · "),
];
const seen = new Map(); // the modern words of a prayer already shown -> where
const noteOf = (file, id) => ({ ...(spec.prayers[id] ?? {}), ...(spec.prayers[`${file}#${id}`] ?? {}) });
for (const { file, title: ruleTitle, about, items } of results) {
  lines.push("", `## ${ruleTitle}`);
  if (about) {
    const c = compare(about.before, about.after);
    lines.push("", `*About.* ${c.markdown}`, "", `Changes: ${c.list.join(" · ")}`);
  }
  const same = [];
  const unchanged = [];
  for (const p of items) {
    const name = p.after.title ?? p.before.title ?? p.id;
    const blocks = [];
    for (const field of ["instruction", "text", "refrain", "prayer"]) {
      if (p.after[field] === undefined || p.after[field] === p.before[field]) continue;
      blocks.push({ label: field === "instruction" ? "Rubric" : field === "refrain" ? "Refrain" : null, before: p.before[field], after: p.after[field] });
    }
    (p.variants ?? []).forEach((v, i) => {
      if (v.text !== p.before.variants[i].text) blocks.push({ label: v.jurisdiction, before: p.before.variants[i].text, after: v.text });
    });
    const titleChanged = p.after.title !== undefined && p.after.title !== p.before.title;
    if (!blocks.length && !titleChanged) {
      unchanged.push(name);
      continue;
    }
    const key = JSON.stringify([name, blocks.map((b) => b.after)]);
    if (seen.has(key)) {
      same.push([seen.get(key), name]);
      continue;
    }
    seen.set(key, ruleTitle);
    lines.push("", `### ${name}`);
    const list = [];
    if (titleChanged) list.push(`Title: ${compare(p.before.title, p.after.title).list.join(" · ")}`);
    for (const b of blocks) {
      const c = compare(b.before, b.after);
      lines.push("", b.label ? `*${b.label}.* ${c.markdown}` : c.markdown);
      list.push(...c.list);
    }
    lines.push("", `Changes: ${[...new Set(list)].join(" · ")}`);
    const s = noteOf(file, p.id);
    if (s.note) lines.push("", `Note: ${s.note}`);
    if (s.clergy) lines.push("", `For the clergy: ${s.clergy}`);
    if (s.decide) lines.push("", `To decide: ${s.decide}`);
  }
  for (const from of new Set(same.map(([r]) => r)))
    lines.push("", `Same as in ${from === ruleTitle ? "this rule above" : `the ${from}`}: ${same.filter(([r]) => r === from).map(([, t]) => t).join(" · ")}`);
  if (unchanged.length) lines.push("", `No old forms, so unchanged: ${unchanged.join(" · ")}`);
}
outputs.set(join(DIR, "review.md"), `${lines.join("\n")}\n`);

if (lines.join("\n").includes("—")) {
  console.error("modern-english: an em dash in the review");
  process.exit(1);
}

let stale = 0;
for (const [path, content] of outputs) {
  const now = existsSync(path) ? readFileSync(path, "utf8") : null;
  if (now === content) continue;
  if (CHECK) {
    console.error(`modern-english: ${path.slice(ROOT.length + 1)} is stale; run node scripts/modern-english.mjs`);
    stale++;
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}
if (stale) process.exit(1);
console.log(
  `modern-english: ${results.length} files, ${results.reduce((n, r) => n + r.items.length, 0)} prayers; ${keys.length} changes, each used; no old forms left${CHECK ? "; outputs current" : "; written"}`,
);

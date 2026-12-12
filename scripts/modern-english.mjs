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
// It refuses a change that matches nothing, an old form left in a modern text,
// and a prayer whose paragraphs would change in number. The rules the changes
// follow: docs/editorial/modern-english/README.md.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "docs/editorial/modern-english");
const spec = JSON.parse(readFileSync(join(DIR, "changes.json"), "utf8"));
const CHECK = process.argv.includes("--check");

// Old forms no modern text may keep. A word ending in -est or -eth is an old
// verb form unless it is named in NOT_OLD (superlatives and nouns).
const OLD =
  /\b(thee|thou|thy|thine|art|hast|hath|wast|wert|dost|doth|didst|hadst|shalt|wilt|canst|ye|unto|spake|wroth|meet|[a-z]+eth|[a-z]+est)\b/gi;
const NOT_OLD = new Set(["honest", "rest", "best", "priest", "guest", "chest", "interest", "harvest", "highest", "least", "feast"]);
const FIELDS = ["title", "instruction", "text"];

const errors = [];
const used = new Map(); // change key -> times it matched
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function apply(value, pair, key) {
  const re = new RegExp(`(?<![A-Za-z])${esc(pair[0])}(?![A-Za-z])`, "g");
  return value.replace(re, () => {
    used.set(key, (used.get(key) ?? 0) + 1);
    return pair[1];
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
  const pure = ([x, y]) => {
    const kinds = new Set(ops.slice(x, y + 1).map((o) => o.t));
    return kinds.size === 1;
  };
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
    return `${render(del) || "(nothing)"} → ${render(ins) || "(left out)"}`;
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

const results = []; // per file: { file, rule, prayers: [{ id, before, after }] }
for (const file of spec.files) {
  const path = join(ROOT, "data/prayers", `${file}.json`);
  const rule = JSON.parse(readFileSync(path, "utf8"));
  for (const field of ["title", "subtitle", "intro"]) {
    if (rule[field] && oldForms(rule[field]).length)
      errors.push(`${file}: the rule's ${field} has old forms (${oldForms(rule[field]).join(", ")}) and no change for them`);
  }
  const prayers = rule.prayers.map((p) => {
    const own = spec.prayers[p.id]?.changes ?? [];
    const after = {};
    for (const field of FIELDS) {
      if (typeof p[field] !== "string") continue;
      let value = p[field];
      own.forEach((pair, i) => (value = apply(value, pair, `${p.id} ${i}`)));
      spec.everywhere.forEach((pair, i) => (value = apply(value, pair, `everywhere ${i}`)));
      after[field] = value;
      const left = oldForms(value);
      if (left.length) errors.push(`${file} ${p.id} ${field}: old forms left: ${left.join(", ")}`);
      if (p[field].split("\n\n").length !== value.split("\n\n").length)
        errors.push(`${file} ${p.id} ${field}: the paragraphs changed in number`);
      if (/\n(?!\n)/.test(value.replace(/\n\n/g, "")))
        errors.push(`${file} ${p.id} ${field}: a single line break the review cannot show`);
    }
    return { id: p.id, before: p, after };
  });
  results.push({ file, rule, prayers });
}

const keys = [
  ...spec.everywhere.map((_, i) => [`everywhere ${i}`, spec.everywhere[i]]),
  ...Object.entries(spec.prayers).flatMap(([id, s]) => (s.changes ?? []).map((pair, i) => [`${id} ${i}`, pair])),
];
for (const [key, pair] of keys) if (!used.get(key)) errors.push(`change "${pair[0]}" (${key}) matches nothing`);
for (const id of Object.keys(spec.prayers))
  if (!results.some((r) => r.prayers.some((p) => p.id === id))) errors.push(`changes for "${id}", which no file has`);

if (errors.length) {
  console.error(`modern-english: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`);
  process.exit(1);
}

// The overlays, where the app reads them (lib/prayers/modern.ts): only what
// changes, by prayer id, the source line a reader sees under Sources, and the
// review mark.
const outputs = new Map();
for (const { file, rule, prayers } of results) {
  const changed = {};
  for (const { id, before, after } of prayers) {
    const fields = {};
    for (const field of FIELDS) if (after[field] !== undefined && after[field] !== before[field]) fields[field] = after[field];
    if (Object.keys(fields).length) changed[id] = fields;
  }
  const overlay = {
    basis: `data/prayers/${file}.json`,
    source: `${spec.sourceLead} ${rule.source}`,
    review: spec.review,
    prayers: changed,
  };
  outputs.set(join(ROOT, "data/prayers/modern", `${file}.json`), `${JSON.stringify(overlay, null, 2)}\n`);
}

// The review.
const title = (p) => p.after.title ?? p.before.title;
const lines = [
  "# Modern English: the review",
  "",
  `Made by \`node scripts/modern-english.mjs\` from \`changes.json\`; edit that, never this. ${spec.status}`,
  "",
  "Each prayer is shown in modern English with its changes in bold, then the changes one by one. The rules: README.md.",
  "",
  results
    .map(({ rule, prayers }) => {
      const n = prayers.filter((p) => FIELDS.some((f) => p.after[f] !== undefined && p.after[f] !== p.before[f])).length;
      return `${rule.title}: ${prayers.length} prayers, ${n} changed`;
    })
    .join(" · "),
];
const shown = new Map(); // id -> { before text, rule title } of the first file that showed it
for (const { rule, prayers } of results) {
  lines.push("", `## ${rule.title}`);
  const same = [];
  const unchanged = [];
  for (const p of prayers) {
    const textBefore = p.before.text ?? "";
    const first = shown.get(p.id);
    if (first && first.text.toLowerCase() === textBefore.toLowerCase()) {
      same.push([first.rule, title(p)]);
      continue;
    }
    if (first && textBefore && first.text.startsWith(textBefore)) {
      same.push([first.rule, `${title(p)} (its first part)`]);
      continue;
    }
    if (!first) shown.set(p.id, { text: textBefore, rule: rule.title });
    const textChanged = (p.after.text ?? "") !== textBefore;
    const titleChanged = p.after.title !== p.before.title;
    if (!textChanged && !titleChanged) {
      unchanged.push(title(p));
      continue;
    }
    lines.push("", `### ${title(p)}`);
    const c = compare(textBefore, p.after.text ?? "");
    lines.push("", c.markdown);
    const list = [];
    if (titleChanged) list.push(`Title: ${compare(p.before.title, p.after.title).list.join(" · ")}`);
    list.push(...c.list);
    lines.push("", `Changes: ${list.join(" · ")}`);
    const s = spec.prayers[p.id] ?? {};
    if (s.note) lines.push("", `Note: ${s.note}`);
    if (s.clergy) lines.push("", `For the clergy: ${s.clergy}`);
    if (s.decide) lines.push("", `To decide: ${s.decide}`);
  }
  for (const from of new Set(same.map(([r]) => r)))
    lines.push("", `Same as in the ${from}: ${same.filter(([r]) => r === from).map(([, t]) => t).join(" · ")}`);
  if (unchanged.length) lines.push("", `No old forms, so unchanged: ${unchanged.join(" · ")}`);
}
outputs.set(join(DIR, "review.md"), `${lines.join("\n")}\n`);

if (lines.join("\n").includes("\u2014")) {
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
  `modern-english: ${results.map((r) => `${r.file} ${r.prayers.length} prayers`).join(", ")}; ${keys.length} changes, each used; no old forms left${CHECK ? "; outputs current" : "; written"}`,
);

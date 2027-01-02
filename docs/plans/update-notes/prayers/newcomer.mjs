// Holds newcomer-words.json (N31, Start here; N27, Your first Liturgy) to the app, and writes newcomer-words.md from it.
//
//   node docs/plans/update-notes/prayers/newcomer.mjs           what is wrong, and how much there is to read
//   node docs/plans/update-notes/prayers/newcomer.mjs --write   the same, then newcomer-words.md anew
//
// Asked of it: a kept line is a line of en.json; a new one has a key of its own under `newcomer.`, stands in en.json word for
// word since January 2 (the pages wait behind the test build), and breaks none of the rules of the words;
// every church word is explained in the line where it first stands, and those left out stand nowhere; every quotation is word
// for word in the app's own file; every door opens; every line of the two pages as they are is kept, replaced or retired; and
// no line that goes is used elsewhere, but where a new one is given for it (`beside`), or where another page lives on by it
// (`elsewhere`, with that page's file: such a line stays in the catalogs).

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../../..");
const json = (...p) => JSON.parse(readFileSync(join(...p), "utf8"));
const en = json(REPO, "lib/i18n/messages/en.json");
const { pages, terms, leftOut, retired, elsewhere, beside } = json(HERE, "newcomer-words.json");

/** What the order leaves alone: read by the app as it is, and named once in newcomer.md. */
const UNTOUCHED = [
  /^start\.liturgy\.(kind\.[a-z]+\.(name|note|see|language)|custom\.|unsure\.|source\.|check\.|ready\.|when\.|ui\.|today\.)/,
  /^start\.liturgy\.why\.prostrations$/,
  /^start\.liturgy\.step\.customs$/,
  /^start\.liturgy\.link\.start$/,
];
const FIELDS = ["title", "short", "lead", "body", "more", "how", "why", "door", "note"];
const wrong = [];
const count = (s) => s.split(/\s+/).filter(Boolean).length;
const flat = (s) => s.replace(/\s+/g, " ").trim();

function strings(o) {
  if (typeof o === "string") return [o];
  if (Array.isArray(o)) return o.flatMap(strings);
  return o && typeof o === "object" ? Object.values(o).flatMap(strings) : [];
}
const files = new Map();
const textOf = (file) => {
  if (!files.has(file)) files.set(file, flat(file.endsWith(".json") ? strings(json(REPO, file)).join(" ") : readFileSync(join(REPO, file), "utf8")));
  return files.get(file);
};

/** Whether the app has a screen at a path, read off app/ as the router reads it. */
function hasScreen(dir, segments) {
  const folders = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  if (folders.some((n) => n.startsWith("(") && hasScreen(join(dir, n), segments))) return true;
  if (!segments.length) return existsSync(join(dir, "page.tsx"));
  const [head, ...rest] = segments;
  return folders.some((n) => (n === head || (n.startsWith("[") && !n.startsWith("[..."))) && hasScreen(join(dir, n), rest));
}
function opens(href) {
  const at = href.split("/").filter(Boolean);
  if (!hasScreen(join(REPO, "app"), at)) return false;
  if (at[0] === "bible") return existsSync(join(REPO, "data/bible", at[1], `${at[2]}.json`));
  if (at[0] === "history" || at[0] === "theology") return existsSync(join(REPO, "data", at[0], `${at[1]}.json`));
  if (at[1] === "learning" && at[2]) return textOf("data/prayers/learning/lessons.json").includes(at[2]);
  return true;
}

// Every line, in the order a reader meets it.
const used = new Set();
const gone = new Map(Object.entries(retired));
const made = new Map();
/** The rules every new line keeps, wherever it stands. */
function rules(text, say) {
  if (/[—–]|--|\s{2}|!|"/.test(text)) say("a dash, a double space, a shout or a straight quotation mark");
  if (/\b(just|very|really|actually|literally|must|should)\b/i.test(text)) say(`"${text.match(/\b(just|very|really|actually|literally|must|should)\b/i)[0]}"`);
  if (/baptiz|toward\b|honor\b|savior/i.test(text)) say("an American spelling");
  for (const s of text.match(/[^.?]+[.?]?/g) ?? []) if (count(s) > 30) say(`a sentence of ${count(s)} words: ${s.trim().slice(0, 60)}`);
}
function line(where, field, value) {
  const given = typeof value === "string" ? { key: value } : value;
  const say = (w) => wrong.push(`${where} ${field}: ${w}`);
  const ours = given.key.startsWith("newcomer.");
  const kept = !ours && Object.hasOwn(en, given.key);
  if (kept && given.text) say(`${given.key} is there already, and a changed line needs a key of its own`);
  if (!kept && !given.text) say(`${given.key} has no words here`);
  if (ours && en[given.key] !== given.text) say(`${given.key} says something else in the app`);
  for (const old of given.replaces ?? []) {
    if (!Object.hasOwn(en, old)) say(`replaces ${old}, which is not there`);
    gone.set(old, `now ${given.key}`);
  }
  used.add(given.key);
  const text = kept ? en[given.key] : given.text ?? "";
  if (!kept) {
    if (made.has(given.key) && made.get(given.key) !== text) say(`${given.key} says two things`);
    made.set(given.key, text);
    rules(text, say);
  }
  if (given.href && !opens(given.href)) say(`${given.href} opens nothing`);
  return { field, key: given.key, text, kept, href: given.href };
}

const made_ = pages.map((page) => {
  const cards = page.cards.map((card) => {
    const where = `${page.id}/${card.id}`;
    const head = ["title", "lead"].filter((f) => card[f]).map((f) => line(where, f, card[f]));
    const items = card.items.map((item) => {
      const at = `${where}/${item.id}`;
      for (const q of item.quotes ?? []) if (!textOf(q.file).includes(flat(q.text))) wrong.push(`${at}: not word for word in ${q.file}: ${q.text.slice(0, 50)}`);
      if (item.priest && !item.rests) wrong.push(`${at}: nothing it rests on`);
      const lines = FIELDS.filter((f) => item[f]).map((f) => line(at, f, item[f]));
      // Words of a service that stand inside a line of ours.
      for (const q of item.said ?? []) {
        if (!textOf(q.file).includes(flat(q.text))) wrong.push(`${at}: not word for word in ${q.file}: ${q.text.slice(0, 50)}`);
        if (!lines.some((l) => l.text.includes(`“${q.text}”`))) wrong.push(`${at}: no line says “${q.text.slice(0, 50)}”`);
      }
      return { ...item, lines };
    });
    return { ...card, head, items };
  });
  return { ...page, cards };
});

const inOrder = (page) => page.cards.flatMap((c) => [...c.head, ...c.items.flatMap((i) => i.lines)]);
for (const { word, at, page } of terms) {
  const p = made_.find((x) => x.id === (page ?? "start"));
  const says = new RegExp(`(?<![\\p{L}])${word}(?:s|es)?(?![\\p{L}])`, "iu");
  // A name over its own explanation is explained in the same breath.
  const parts = p.cards.flatMap((c) => [c.head, ...c.items.map((i) => i.lines)]);
  const first = parts.find((lines) => lines.some((l) => says.test(l.text)));
  if (!first?.some((l) => l.key === at)) wrong.push(`"${word}" is explained at ${at}, and first stands at ${first?.find((l) => says.test(l.text))?.key ?? "no line"}`);
}
for (const p of made_) for (const l of inOrder(p)) for (const word of leftOut) if (new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, "iu").test(l.text)) wrong.push(`${l.key} says "${word}", which is left out`);
// What the rest of the app says of Start here.
for (const b of beside) {
  const source = readFileSync(join(REPO, b.file), "utf8");
  b.text ??= made.get(b.key);
  if (!b.text) { wrong.push(`${b.where}: no words`); continue; }
  rules(b.text, (w) => wrong.push(`${b.where}: ${w}`));
  if (b.key && en[b.key] !== b.text) wrong.push(`${b.key} says something else in the app`);
  if (b.key && made.has(b.key) && made.get(b.key) !== b.text) wrong.push(`${b.key} says two things`);
  if (b.key) made.set(b.key, b.text);
  for (const old of b.replaces ?? []) {
    if (!Object.hasOwn(en, old)) wrong.push(`${b.where} replaces ${old}, which is not there`);
    if (!old.startsWith("onboard.day1.") && !source.includes(old)) wrong.push(`${b.file} does not use ${old}`);
    gone.set(old, `now ${b.key}`);
  }
}
for (const key of Object.keys(en)) if (key.startsWith("newcomer.") && !made.has(key)) wrong.push(`${key} is in the app and not in these papers`);
for (const key of Object.keys(retired)) {
  if (!Object.hasOwn(en, key)) wrong.push(`retired ${key} is not there`);
  if (used.has(key)) wrong.push(`${key} is retired and used`);
}
for (const key of Object.keys(en).filter((k) => k.startsWith("start."))) {
  if (used.has(key) && gone.has(key)) wrong.push(`${key} is kept and replaced`);
  if (!used.has(key) && !gone.has(key) && !elsewhere[key] && !UNTOUCHED.some((re) => re.test(key))) wrong.push(`${key} is neither kept, replaced nor retired`);
}
// The rest of the app, and the walks of the gate, which tap some of these lines by name.
const walks = new Map();
function look(dir) {
  for (const e of readdirSync(join(REPO, dir), { withFileTypes: true })) {
    const at = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (!["node_modules", "__tests__"].includes(e.name) && at !== "lib/start" && at !== "components/start") look(at);
    } else if (/\.(tsx?|mjs)$/.test(e.name)) {
      for (const [, key] of readFileSync(join(REPO, at), "utf8").matchAll(/"(start\.[\w.]+)"/g)) {
        if (!gone.has(key)) continue;
        if (at.startsWith("scripts/")) walks.set(at, new Set([...(walks.get(at) ?? []), key]));
        else if (elsewhere[key] !== at && !beside.some((b) => b.file === at && b.replaces?.includes(key))) wrong.push(`${key} goes, and ${at} uses it`);
      }
    }
  }
}
for (const dir of ["app", "components", "lib", "scripts"]) look(dir);
/** A file uses a key by its whole name, or by the part that it puts into one (`start.liturgy.${id}.body`). */
const uses = (source, key) => source.includes(`"${key}"`) || (key.startsWith("start.liturgy.") && source.includes("start.liturgy.${") && source.includes(`"${key.split(".").slice(2, -1).join(".")}"`));
for (const [key, file] of Object.entries(elsewhere)) if (!uses(readFileSync(join(REPO, file), "utf8"), key)) wrong.push(`${key} is no longer used in ${file}`);

// How much there is to read, and how much the catalogs gain.
const wordsNow = { start: 0, liturgy: 0 };
for (const [k, v] of Object.entries(en)) if (k.startsWith("start.")) wordsNow[k.startsWith("start.liturgy.") ? "liturgy" : "start"] += count(v);
const untouched = Object.entries(en).filter(([k]) => UNTOUCHED.some((re) => re.test(k)) && !used.has(k)).reduce((a, [, v]) => a + count(v), 0);
for (const p of made_) {
  const lines = inOrder(p);
  const fresh = lines.filter((l) => !l.kept);
  const all = lines.reduce((a, l) => a + count(l.text), 0);
  console.log(`${p.title}: ${lines.length} lines, ${all} words, ${fresh.length} lines new${p.id === "liturgy" ? `; and ${untouched} words that stay as they are` : ""}. Today ${wordsNow[p.id]} words.`);
  for (const c of p.cards) {
    const lines = [...c.head, ...c.items.flatMap((i) => i.lines)];
    const seen = lines.filter((l) => !(c.folds ? ["body", "more", "door", "note"] : []).concat("how", "why").includes(l.field));
    const sum = (list) => list.reduce((a, l) => a + count(l.text), 0);
    console.log(`   ${c.name}: ${c.items.length} items, ${sum(seen)} words seen at once, ${sum(lines) - sum(seen)} behind a tap`);
  }
}
const freshBytes = [...made.values()].reduce((a, t) => a + Buffer.byteLength(t), 0);
for (const key of Object.keys(elsewhere)) gone.delete(key);
const goneBytes = [...gone.keys()].reduce((a, k) => a + Buffer.byteLength(en[k] ?? ""), 0);
const priest = made_.flatMap((p) => p.cards.flatMap((c) => [...(c.priest ? [{ p, c, lines: c.head, rests: c.rests }] : []), ...c.items.filter((i) => i.priest).map((i) => ({ p, c, lines: i.lines, rests: i.rests, quotes: i.quotes }))]));
const priestWords = priest.reduce((a, x) => a + x.lines.filter((l) => !["door", "note", "short"].includes(l.field)).reduce((b, l) => b + count(l.text), 0), 0);
console.log(`${made.size} new lines and ${gone.size} that go: the English catalog changes by ${freshBytes - goneBytes} bytes. The priest reads ${priest.length} items, ${priestWords} words.`);
for (const [file, keys] of walks) console.log(`${file} taps ${keys.size} of the lines that go: ${[...keys].join(", ")}`);

if (process.argv.includes("--write")) {
  const tag = (l) => (l.kept ? " *(as it is)*" : "");
  const out = [
    "# Every word of Start here and Your first Liturgy (N31, N27)",
    "",
    "Written by `newcomer.mjs` from `newcomer-words.json`; change the words there. It stands in the order a newcomer meets it. *(as it is)* marks a line that is in the app today, word for word, in all 21 languages; every other line is new. **P** marks what his priest reads. What stands in [square brackets] is for whoever builds it, and no reader sees it.",
    "",
  ];
  for (const p of made_) {
    out.push(`## ${p.title}`, "");
    for (const c of p.cards) {
      const head = Object.fromEntries(c.head.map((l) => [l.field, l]));
      out.push(`### ${c.name}${head.title ? `: ${head.title.text}` : ""}${c.priest ? " (P)" : ""}`, "");
      if (head.lead) out.push(head.lead.text + tag(head.lead), "");
      c.items.forEach((item, i) => {
        const get = Object.fromEntries(item.lines.map((l) => [l.field, l]));
        const name = get.title ? `**${get.title.text}**` : "";
        const first = [c.numbered ? `${i + 1}. ${name}` : `- ${name}`, item.priest ? "(P)" : "", get.short ? `${get.short.text}` : ""].filter(Boolean).join(" ");
        const pad = c.numbered ? "   " : "  ";
        const body = ["body", "more"].filter((f) => get[f]).map((f) => get[f].text + tag(get[f]));
        if (name || get.short) out.push(first, ...(body.length ? ["", pad + body.join(`\n\n${pad}`)] : []));
        else if (body.length) out.push(`- ${body.join(" ")}`);
        if (item.say) out.push("", `${name ? pad : "- "}[${item.say}]`);
        if (get.how) out.push("", `${pad}[Opened under it:] ${get.how.text}${tag(get.how)}`);
        if (get.why) out.push("", `${pad}*Why?* ${get.why.text}${tag(get.why)}`);
        for (const q of item.quotes ?? []) out.push("", `${pad}“${q.text}” (${q.at}${q.kept ? ", quoted there today" : ""})`);
        if (get.door) out.push("", `${name || body.length ? pad : "- "}Door: **${get.door.text}**${get.door.href ? ` (\`${get.door.href}\`)` : ""}${get.note ? `. ${get.note.text}` : ""}`);
        out.push("");
      });
    }
  }
  out.push(
    "## Where the rest of the app speaks of Start here",
    "",
    "| Where | New words |",
    "|---|---|",
    ...beside.map((b) => `| ${b.where} (\`${b.file}\`) | ${b.text} |`),
    "",
    "## What the lines rest on",
    "",
    "**P**: his priest reads it. The others repeat one of those, or say what a page or a source in the app says already.",
    "",
    "| Where | The line | It rests on |",
    "|---|---|---|",
    ...made_.flatMap((p) => p.cards.flatMap((c) => c.items.filter((i) => i.rests).map((i) => `| ${p.title}, ${c.name.toLowerCase()} | ${(i.lines.find((l) => l.field === "title") ?? i.lines[0]).text}${i.priest ? " (P)" : ""} | ${i.rests} |`))),
    "",
    "## Lines that go",
    "",
    "| Key | Why |",
    "|---|---|",
    ...[...gone].map(([k, why]) => `| \`${k}\` | ${why.startsWith("now ") ? `now \`${why.slice(4)}\`` : why} |`),
  );
  writeFileSync(join(HERE, "newcomer-words.md"), out.join("\n").replace(/\n{3,}/g, "\n\n") + "\n");
  console.log("newcomer-words.md written");
}
if (wrong.length) {
  console.error(`\n${wrong.length} wrong:\n` + wrong.join("\n"));
  process.exit(1);
}
console.log("Every line holds.");

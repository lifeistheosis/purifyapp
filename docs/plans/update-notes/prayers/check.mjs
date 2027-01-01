// Holds councils-notes.json (N39) to the councils' pages, and writes councils-notes.md from it.
//
//   node docs/plans/update-notes/prayers/check.mjs           what is wrong, and how many marks each page would carry
//   node docs/plans/update-notes/prayers/check.mjs --write   the same, then councils-notes.md anew
//
// Asked of each note: one or two sentences, 35 words at most, no long dash; every form it looks for stands on a page
// it belongs to; its door exists; no two notes look for the same words on one page. It reads lib/councils/councils.ts as it is.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../../..");
const { COUNCILS } = await import(join(REPO, "lib/councils/councils.ts"));
const { SAINTS } = await import(join(REPO, "lib/saints/saints.ts"));
const { notes } = JSON.parse(readFileSync(join(HERE, "councils-notes.json"), "utf8"));

const KINDS = {
  church: "Words of the Church's life",
  faith: "Words about God and Christ",
  error: "The errors, by name",
  event: "What had happened",
  person: "People",
  place: "Places",
};
const LETTER = "[\\p{L}]";
const find = (form) => new RegExp(`(?<!${LETTER})${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!${LETTER})`, "giu");

/** A page's own words, in the order they stand: what it defined and condemned, its account, its people, its documents. */
function textsOf(c) {
  const lists = [...c.defined, ...c.condemned, ...c.life];
  const rest = [
    c.location, c.presidingEmperor, c.convenedBy, c.bishopsAttending, c.shortBio, c.reception?.note,
    ...(c.principalFathers ?? []).map((f) => `${f.name}. ${f.role}`),
    ...(c.principalOpposed ?? []).map((o) => `${o.name}. ${o.teaching}`),
    ...c.documents.map((d) => `${d.title}. ${d.subtitle ?? ""} ${d.blurb}`),
  ];
  return { text: lists.join("\n"), rest: rest.filter(Boolean).join("\n") };
}

/** Which notes stand in a text, the longest form first, so "human will" is never read as "will". */
function met(text, forms) {
  const taken = new Uint8Array(text.length);
  const got = new Map();
  for (const { form, id } of forms) {
    for (const m of text.matchAll(find(form))) {
      const end = m.index + m[0].length;
      if (taken.subarray(m.index, end).some(Boolean)) continue;
      taken.fill(1, m.index, end);
      got.set(id, [...(got.get(id) ?? []), form]);
    }
  }
  return got;
}

const wrong = [];
const byId = new Map(notes.map((n) => [n.id, n]));
if (byId.size !== notes.length) wrong.push("two notes have one id");
const slugs = new Set(COUNCILS.map((c) => c.slug));
for (const n of notes) {
  const say = (w) => wrong.push(`${n.id}: ${w}`);
  const ends = n.note.replace(/\b(St|Mt)\./g, "$1").match(/[.?!]["”)]?(?=\s|$)/g) ?? [];
  if (!KINDS[n.kind]) say("no such kind");
  if (ends.length < 1 || ends.length > 2) say(`${ends.length} sentences`);
  if (n.note.split(/\s+/).length > 35) say("longer than 35 words");
  if (/[—–]|--|\s{2}|!|Purify/.test(n.note + n.name)) say("a dash, a double space, a shout or our own name");
  if (!n.rests) say("nothing it rests on");
  for (const s of n.at ?? []) if (!slugs.has(s)) say(`no council ${s}`);
  if (n.door) {
    const [, place, slug] = n.door.split("/");
    const there = place === "saints" ? SAINTS.some((s) => s.slug === slug)
      : place === "dictionary" || existsSync(join(REPO, "data", place, `${slug}.json`));
    if (!there) say(`no page ${n.door}`);
  }
}

const seen = new Map();
const pages = COUNCILS.map((c) => {
  const forms = notes
    .filter((n) => !n.at || n.at.includes(c.slug))
    .flatMap((n) => n.find.split("|").map((form) => ({ form, id: n.id })))
    .sort((a, b) => b.form.length - a.form.length);
  const twice = forms.filter((f, i) => forms.findIndex((g) => g.form.toLowerCase() === f.form.toLowerCase()) !== i);
  for (const f of twice) wrong.push(`${c.slug}: two notes look for "${f.form}"`);
  const { text, rest } = textsOf(c);
  const inText = met(text, forms);
  const inRest = met(rest, forms);
  for (const got of [inText, inRest]) for (const [id, list] of got) for (const f of list) seen.set(`${id}|${f}`, true);
  const marks = [...inText.keys()].filter((id) => byId.get(id).mark);
  const only = (kind) => marks.filter((id) => byId.get(id).kind === kind).length;
  return {
    c, marks, words: text.split(/\s+/).length,
    all: new Set([...inText.keys(), ...inRest.keys()]).size,
    kinds: Object.fromEntries(Object.keys(KINDS).map((k) => [k, only(k)])),
  };
});
for (const n of notes) {
  const forms = n.find.split("|");
  const dead = forms.filter((f) => !seen.has(`${n.id}|${f}`));
  if (dead.length === forms.length) wrong.push(`${n.id}: stands on no page`);
}

for (const p of pages) {
  console.log(`${p.c.slug.padEnd(23)} ${String(p.words).padStart(5)} words, ${String(p.marks.length).padStart(2)} marks, one in ${Math.round(p.words / p.marks.length)}; ${p.all} notes in all`);
}
const priest = notes.filter((n) => n.priest);
const count = (list) => list.reduce((a, n) => a + n.note.split(/\s+/).length, 0);
console.log(`\n${notes.length} notes, ${count(notes)} words; ${notes.filter((n) => n.mark).length} carry a mark; the priest reads ${priest.length}, ${count(priest)} words.`);

if (process.argv.includes("--write")) {
  const cell = (s) => s.replaceAll("|", "\\|");
  const nameOf = (slug) => COUNCILS.find((c) => c.slug === slug).byname.replace(/ \(.*/, "") + ", " + COUNCILS.find((c) => c.slug === slug).year;
  const out = [
    "# The councils' hard words, each in plain ones (N39)",
    "",
    `Written by \`check.mjs\` from \`councils-notes.json\`; change the notes there. ${notes.length} notes. **P** marks the ${priest.length} that frame doctrine, which his priest reads. **M** marks the ${notes.filter((n) => n.mark).length} whose word carries a mark in the text; the others say who a person was or where a place is, or stand ready for another page.`,
    "",
  ];
  for (const [kind, title] of Object.entries(KINDS)) {
    const list = notes.filter((n) => n.kind === kind);
    out.push(`## ${title} (${list.length})`, "", "| | It says | The note |", "|---|---|---|");
    for (const n of list) {
      const at = n.at && n.at.length <= 2 ? ` *(${n.at.map(nameOf).join("; ")})*` : "";
      out.push(`| ${[n.mark ? "M" : "", n.priest ? "P" : ""].filter(Boolean).join(" ")} | **${cell(n.name)}**${at} | ${cell(n.note)} |`);
    }
    out.push("");
  }
  out.push("## How many marks a page would carry", "", "Each note once, at its first place. \"Words\" are what it defined, what it condemned and its account.", "", "| Council | Words | Marks | One in |", "|---|---|---|---|");
  for (const p of pages) out.push(`| ${p.c.byname} | ${p.words} | ${p.marks.length} | ${Math.round(p.words / p.marks.length)} words |`);
  writeFileSync(join(HERE, "councils-notes.md"), out.join("\n") + "\n");
  console.log("councils-notes.md written");
}
if (wrong.length) {
  console.error(`\n${wrong.length} wrong:\n` + wrong.join("\n"));
  process.exit(1);
}
console.log("Every note holds.");

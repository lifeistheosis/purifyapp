#!/usr/bin/env node
// The Fathers' notes told briefly (2.0, C15; docs/plans/v2.0/commentary-brief.md): the tool that
// writes a note's summary and cuts the Father's lines from his own words, so that nothing typed
// on the way can stand as his. Each note it writes carries the mark for a priest
// (docs/editorial-standards.md, item 34), which no reader sees.
//
//   node scripts/commentary-brief.mjs list [--min 6000] [--books matthew,mark,luke,john] [--todo]
//       The notes of that length or longer, book by book in the order given (else the Bible's),
//       each by its verse, its place in the verse's list, its Father and its work, and whether
//       it is told briefly yet. --todo leaves out those that are.
//   node scripts/commentary-brief.mjs show <book> <chapter> <verse> [<n>]
//       A verse's notes, numbered as `apply` names them, with the whole of each one's words.
//   node scripts/commentary-brief.mjs apply <drafts.json> [--write] [--replace] [--today YYYY-MM-DD]
//       Each draft is { book, chapter, verse, n, author, digest, passages: [{ from, to }] }: our
//       summary, and his lines by their first and last words, copied from `show`. Every draft is
//       checked and cut first; with --write, and only when every one passed, they are written
//       into the notes' files. Without --write it only says what it would write.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { applyDraft } from "./lib/commentary-brief.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NOTES = path.join(ROOT, "data", "bible", "commentary");
const BIBLE = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bible", "books.json"), "utf8")).map((b) => b.slug);

const [command, ...rest] = process.argv.slice(2);
const has = (name) => rest.includes(`--${name}`);
const option = (name, fallback) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 && rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[i + 1] : fallback;
};
const plain = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--") && ["min", "books", "today"].includes(rest[i - 1].slice(2))));

const fileOf = (book, chapter) => path.join(NOTES, book, `${chapter}.json`);
const readChapter = (book, chapter) => JSON.parse(fs.readFileSync(fileOf(book, chapter), "utf8"));
const chaptersOf = (book) =>
  fs
    .readdirSync(path.join(NOTES, book))
    .filter((f) => /^\d+\.json$/.test(f))
    .map((f) => Number(f.slice(0, -5)))
    .sort((a, b) => a - b);
const versesOf = (doc) => Object.keys(doc).sort((a, b) => Number(a) - Number(b));
const books = () => BIBLE.filter((b) => fs.existsSync(path.join(NOTES, b)));

function list() {
  const min = Number(option("min", "6000"));
  const asked = option("books", "");
  const order = asked ? asked.split(",").map((b) => b.trim()).filter(Boolean) : books();
  const unknown = order.filter((b) => !fs.existsSync(path.join(NOTES, b)));
  if (unknown.length) throw new Error(`no notes for ${unknown.join(", ")}`);
  let count = 0;
  let told = 0;
  for (const book of order)
    for (const chapter of chaptersOf(book)) {
      const doc = readChapter(book, chapter);
      for (const verse of versesOf(doc))
        doc[verse].forEach((note, n) => {
          if ((note.text ?? "").length < min || note.summary === true) return;
          if (note.digest) told++;
          if (note.digest && has("todo")) return;
          count++;
          const brief = note.digest ? ", told briefly" : "";
          console.log(`${book} ${chapter}:${verse} [${n}] ${note.author}, ${note.work} (${note.text.length} characters${brief})`);
        });
    }
  console.log(`\n${count} notes listed${has("todo") ? `, ${told} more told briefly already` : `, ${told} of them told briefly`}.`);
}

function show() {
  const [book, chapter, verse, only] = plain;
  if (!book || !chapter || !verse) throw new Error("show <book> <chapter> <verse> [<n>]");
  const list = readChapter(book, chapter)[verse];
  if (!Array.isArray(list)) throw new Error(`no notes at ${book} ${chapter}:${verse}`);
  list.forEach((note, n) => {
    if (only !== undefined && String(n) !== only) return;
    const ours = note.summary === true ? " (a summary of ours: nothing in it can be cut as his)" : "";
    console.log(`\n[${n}] ${note.author}, ${note.work} (${note.citation}), ${note.text.length} characters${ours}`);
    if (note.digest) console.log(`Told briefly: ${note.digest}`);
    console.log(`\n${note.text}\n`);
  });
}

function apply() {
  const [draftsFile] = plain;
  if (!draftsFile) throw new Error("apply <drafts.json> [--write] [--replace] [--today YYYY-MM-DD]");
  const drafts = JSON.parse(fs.readFileSync(path.resolve(draftsFile), "utf8"));
  if (!Array.isArray(drafts)) throw new Error("the drafts are a list");
  const today = option("today", new Date().toISOString().slice(0, 10));
  const chapters = new Map();
  const problems = [];
  for (const draft of drafts) {
    const where = `${draft.book} ${draft.chapter}:${draft.verse} [${draft.n}] ${draft.author}`;
    const key = `${draft.book}/${draft.chapter}`;
    if (!fs.existsSync(fileOf(draft.book, draft.chapter))) {
      problems.push(`${where}: no notes for that chapter`);
      continue;
    }
    if (!chapters.has(key)) chapters.set(key, { book: draft.book, chapter: draft.chapter, doc: readChapter(draft.book, draft.chapter) });
    const { doc } = chapters.get(key);
    const out = applyDraft(doc, draft, today, { replace: has("replace") });
    if (out.problem) {
      problems.push(`${where}: ${out.problem}`);
      continue;
    }
    doc[String(draft.verse)][draft.n] = out.note;
    console.log(`${where}: ${out.note.passages.length} passage(s), summary of ${out.note.digest.length} characters`);
    // A trial run shows his lines as they were cut, to be read against the summary before --write.
    if (!has("write")) for (const words of out.note.passages) console.log(`    | ${words.replace(/\s+/g, " ")}`);
  }
  if (problems.length) {
    console.error(`\n${problems.length} of ${drafts.length} drafts cannot be written, so none is:\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  if (!has("write")) {
    console.log(`\nEvery draft passed (${drafts.length}). Nothing written: --write writes them.`);
    return;
  }
  for (const { book, chapter, doc } of chapters.values()) fs.writeFileSync(fileOf(book, chapter), `${JSON.stringify(doc, null, 2)}\n`);
  console.log(`\nWritten: ${drafts.length} notes in ${chapters.size} chapter files, each marked for a priest from ${today}.`);
}

try {
  if (command === "list") list();
  else if (command === "show") show();
  else if (command === "apply") apply();
  else {
    console.error("node scripts/commentary-brief.mjs list | show | apply (the header of this file says how)");
    process.exit(2);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

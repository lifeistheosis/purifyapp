#!/usr/bin/env node
// His 87 notes, each by its number: where it stands (his word, January 1, 2027: "I want every single note accounted for
// just as I gave it to you"). status.json is the one place where a state is changed.
//
//   node docs/plans/update-notes/status.mjs                       proves the list, writes status.md
//   node docs/plans/update-notes/status.mjs --check               proves the list, and that status.md is up to date
//   node docs/plans/update-notes/status.mjs --page <file> [--own <file>]
//                                                                 also the rows of goals/notes-87 for his page; the three
//                                                                 notes of the chat alone come from a file outside the repository
//
// It refuses: a number missing or double, a note that notes.md does not hold in his own words, a state nobody knows, a
// note with nothing said of what is left, an "Open" of his that nobody answers or asks, a paper or a commit that is not there.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, "../../..");
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };
const { states, notes, open } = JSON.parse(readFileSync(join(here, "status.json"), "utf8"));
const words = readFileSync(join(here, "notes.md"), "utf8");
const wrong = [];

/** Each note of his as notes.md holds it, by its number. */
const his = new Map();
for (const part of words.split(/^(?=\*\*N\d+\*\*)/m)) { const n = part.match(/^\*\*N(\d+)\*\*/); if (n) his.set(Number(n[1]), part.split(/^## /m)[0]); }

const named = new Map(states.map((s) => [s.id, s]));
for (let n = 1; n <= 87; n++) {
  const all = notes.filter((x) => x.n === n), x = all[0];
  if (all.length !== 1) { wrong.push(`N${n} stands ${all.length} times`); continue; }
  if (!named.has(x.state)) wrong.push(`N${n}: no such state, ${x.state}`);
  if (x.state === "chat") { if (his.has(n) || x.t || x.say) wrong.push(`N${n} belongs to the chat alone`); continue; }
  if (!his.has(n)) wrong.push(`N${n} is not in notes.md`);
  for (const k of ["t", "say", "left", "who"]) if (!x[k]) wrong.push(`N${n} says nothing under "${k}"`);
  if (/[—–]/.test(`${x.t}${x.say}${x.left}`)) wrong.push(`N${n} has a long dash`);
  for (const p of x.see ?? []) {
    if (/^[0-9a-f]{7,40}$/.test(p)) { try { execFileSync("git", ["merge-base", "--is-ancestor", p, "HEAD"], { cwd: root, stdio: "ignore" }); } catch { wrong.push(`N${n}: commit ${p} is not in this branch`); } }
    else if (!existsSync(join(here, p)) && !existsSync(join(root, p))) wrong.push(`N${n}: no such paper, ${p}`);
  }
  if (!x.see?.length) wrong.push(`N${n} names no paper and no commit`);
}
if (notes.length !== 87) wrong.push(`${notes.length} notes, not 87`);
for (const [n, text] of his) if (/\bOpen: /.test(text) && !open.some((o) => o.n === n)) wrong.push(`N${n} has an Open line that nobody answers`);
for (const o of open) if (!o.ask || !o.is) wrong.push(`N${o.n}: an Open line with no word on it`);
if (wrong.length) { console.error(wrong.join("\n")); process.exit(1); }

const of = (id) => notes.filter((x) => x.state === id);
const link = (p) => (/^[0-9a-f]{7,40}$/.test(p) ? `\`${p}\`` : `\`${p}\``);
const md = `# His 87 notes, one by one

Written by \`node docs/plans/update-notes/status.mjs\` from \`status.json\`; change a state there and nowhere else. His own words: \`notes.md\`. What was asked of him and what he said: \`asks.md\`.

His word, January 1, 2027: "I want to make it clear I want every single note accounted for just as I gave it to you." So every number from 1 to 87 stands here, and 2.1 goes to no store before every one is in. Not held for: N9, N53, N74, N76, N83, N85, which have a day or a place of their own.

| State | How many | Which | What it means |
|---|---|---|---|
${states.map((s) => `| ${s.name} | ${of(s.id).length} | ${of(s.id).map((x) => x.n).join(", ")} | ${s.means} |`).join("\n")}

**"What he reads"** is the line on his page, in the words that speak to him.

| N | The note | State | What he reads | What is left | Whose | See |
|---|---|---|---|---|---|---|
${[...notes].sort((a, b) => a.n - b.n).map((x) => x.state === "chat" ? `| ${x.n} | In the chat with him alone | ${named.get(x.state).name} | | | | |` : `| ${x.n} | ${x.t} | ${named.get(x.state).name} | ${x.say} | ${x.left} | ${x.who}${x.by ? `, by ${x.by}` : ""} | ${(x.see ?? []).map(link).join(", ")} |`).join("\n")}

## Every "Open" line of his, and what became of it

A line that is open is asked of him, never guessed.

| N | What was open | What became of it |
|---|---|---|
${open.map((o) => `| ${o.n} | ${o.ask} | ${o.is} |`).join("\n")}
`;
const out = join(here, "status.md");
if (process.argv.includes("--check")) { if (!existsSync(out) || readFileSync(out, "utf8") !== md) { console.error("status.md is older than status.json: run this without --check"); process.exit(1); } }
else writeFileSync(out, md);

const page = arg("--page");
if (page) {
  const own = arg("--own") ? JSON.parse(readFileSync(arg("--own"), "utf8")) : [];
  const parts = [...notes].sort((a, b) => a.n - b.n).map((x) => {
    const y = x.state === "chat" ? own.find((o) => o.n === x.n) : x;
    if (!y) { console.error(`N${x.n}: its words for his page are missing (--own)`); process.exit(1); }
    return { t: `${x.n}. ${y.t}`, say: y.say, ...(x.state === "done" ? { done: true } : { who: y.who.split(",")[0] }), ...(y.by && x.state !== "done" ? { by: y.by } : {}) };
  });
  writeFileSync(page, JSON.stringify({ parts }));
}
console.log(`87 of 87. ${states.map((s) => `${s.name}: ${of(s.id).length}`).join(". ")}.`);

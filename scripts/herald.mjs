#!/usr/bin/env node
// The Herald in one command (docs/HERALD.md): what this version has that readers have not been told of, whether each
// thing is told and where, and what is due by when. Nothing here is a matter of taste: every line is a yes or a no.
//
//   node scripts/herald.mjs                  where the update stands, on one screen; exits 1 while a line says NO
//   node scripts/herald.mjs find             write what is new into the checklist, with a blank for a person to fill
//   node scripts/herald.mjs day 2027-01-01   the one day: the note, the red outlines, the bell, the drop and the message
//                                            the older apps show all take it
//
// The rules are lib/whatsNew/herald.ts, held on every push by lib/whatsNew/__tests__/herald.test.ts. This adds what only
// git and the calendar can say.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { register } from "node:module";

import { ownIds } from "../lib/release/ahead.mjs";
import { contentIds, fromTree } from "./lib/content-ids.mjs";
import { found } from "./lib/herald-found.mjs";

if (!process.features?.typescript) {
  console.error("This needs a Node that reads TypeScript (22.18 or newer).");
  process.exit(1);
}
register(new URL("./lib/alias-hooks.mjs", import.meta.url));
register(
  `data:text/javascript,${encodeURIComponent(`export async function resolve(specifier, context, next) {
  const found = await next(specifier, context);
  return found.url.endsWith(".ts") ? { ...found, format: "module-typescript" } : found.url.endsWith(".json") ? { ...found, importAttributes: { type: "json" } } : found;
}`)}`,
);
const { NOT_TOLD, accountProblems, libraryProblems, noteProblems } = await import("../lib/whatsNew/herald.ts");
const { countdown, dueDays, isDay, localDay, longDay } = await import("../lib/drop/days.ts");
const { UPDATE_MINIMUM, goesWithout } = await import("../lib/release/updateMinimum.ts");

const json = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const writeJson = (p, v) => fs.writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`);
const stop = (text) => {
  console.error(text);
  process.exit(1);
};
const node = (...args) => spawnSync(process.execPath, args, { stdio: "inherit" }).status === 0;

const version = fs.readFileSync("lib/whatsNew/version.ts", "utf8").match(/CURRENT_VERSION = "(\d+\.\d+)/)?.[1];
const draftPath = `docs/plans/v${version}/patch-note-${version}.json`;
const listPath = `data/changelog/checklists/${version}.json`;
const dropPath = `docs/plans/v${version}/drop.json`;
const baseline = json("data/release/content-baseline.json");
const [cmd, arg] = process.argv.slice(2);

if (cmd === "day") {
  if (!isDay(arg)) stop(`"${arg ?? ""}" is not a day: write it as 2027-01-01.`);
  writeJson(draftPath, { ...json(draftPath), date: arg });
  // The message the older apps ask the website for is told on its own date, so it moves with the day (lib/whatsNew/board.ts).
  if (!node("scripts/release.mjs", "note", version) || !node("scripts/drop.mjs", "day", version, arg) || !node("scripts/release.mjs", "board", version)) process.exit(1);
  console.log(`\nPurify ${version} opens on ${longDay(arg)}, everywhere at once and by itself.`);
} else if (cmd === "find") {
  const list = json(listPath);
  const had = list.found ?? {};
  const now = found(baseline.commit);
  writeJson(listPath, { ...list, found: Object.fromEntries(now.map((f) => [f.id, had[f.id] ?? ""])) });
  for (const f of now.filter((f) => !had[f.id])) console.log(`${f.id}\n    ${f.words.slice(0, 3).join(" / ").slice(0, 110)}`);
  console.log(`\n${now.length} found since ${baseline.version}, in ${listPath}. For each: the note's line that tells it, or { "not": "${Object.keys(NOT_TOLD).join(" | ")}", "why": "..." }.`);
} else if (cmd) stop("Usage: node scripts/herald.mjs [find | day <2027-01-01>]");
else status();

function status() {
  let no = 0;
  const line = (ok, text) => {
    if (!ok) no += 1;
    console.log(`  ${ok ? "ok" : "NO"}  ${text}`);
  };
  const note = json(draftPath);
  const list = json(listPath);
  const manifest = json("data/library/new.json");
  const drop = fs.existsSync(dropPath) ? json(dropPath) : null;
  const today = localDay();

  console.log(`Purify ${version}, against ${baseline.version}, the last in the stores\n`);

  const now = found(baseline.commit);
  const silent = Object.values(list.found ?? {}).flat().filter((a) => typeof a !== "string").length;
  console.log("1. Found, not remembered");
  const accounts = accountProblems(now.map((f) => f.id), list.found, note.items);
  line(!accounts.length, `${now.length} new things found: each is told, or has its reason (${silent} not told)`);
  for (const p of accounts) console.log(`        ${p}`);
  const own = manifest.rows.map((r) => r.href);
  const counts = Object.entries(manifest.sections).map(([k, v]) => [k, v.filter((h) => !own.includes(h)).length]).filter(([, n]) => n);
  line(spawnSync(process.execPath, ["scripts/new-in-release.mjs", "--check"], { stdio: "ignore" }).status === 0, `the library is counted: ${counts.map(([k, n]) => `${n} ${k}`).join(", ")}`);
  const untold = libraryProblems(note.items, manifest.sections);
  line(!untold.length, "and all of it is told: up to three of a section by name, more by their number");
  for (const p of untold) console.log(`        ${p}`);

  console.log("\n2. Enough for an update (his minimum)");
  const have = ownIds(contentIds(fromTree()), json("data/release/ahead.json"), version);
  for (const [kind, { min }] of Object.entries(UPDATE_MINIMUM)) {
    const n = have[kind].filter((id) => !baseline.ids[kind].includes(id)).length;
    const without = n < min ? goesWithout(version, kind) : null;
    line(n >= min || Boolean(without), `${kind}: ${n} of ${min}${without ? `, and ${version} goes without: his yes of ${longDay(without)}` : ""}`);
  }

  console.log("\n3. One list, in one form");
  const form = noteProblems(note.items, manifest.sections);
  line(!form.length, `the note: ${note.items.length} lines, in their parts and their order`);
  for (const p of form) console.log(`        ${p}`);
  const entry = json("data/changelog/entries.json").find((e) => e.version === version);
  line(JSON.stringify(entry?.items) === JSON.stringify(note.items), "the app carries the same list");

  console.log("\n4. One day");
  const day = drop?.day ?? null;
  line(Boolean(day) && note.date === day && manifest.day === day, day ? `${longDay(day)}, ${countdown(day, today)}: the note, the marks, the bell and the drop open on it` : `no day yet: node scripts/herald.mjs day <day>`);
  line(drop?.notes?.find((n) => n.version === version)?.state === "accepted", "his yes on the note");
  if (day) {
    const what = { ready: "the note has his yes, and what is short is in", submit: "the final build: the gate, his walk on a phone, then both stores", web: "it opens by itself; the posts go out", stores: "the email, once a store serves it", after: "the follow-up", numbers: "the first week's numbers" };
    for (const due of dueDays(day)) console.log(`      ${`${due.word} ${longDay(due.on)}`.padEnd(24)}${what[due.moment]}`);
  }
  console.log(no ? `\n${no} thing(s) not ready.` : "\nReady.");
  process.exit(no ? 1 : 0);
}

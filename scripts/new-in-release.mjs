#!/usr/bin/env node
// Writes data/library/new.json: what the version being made has that the last store build did not, which is what the
// app outlines in red (lib/library/newMarks.ts). Read from the two trees, so it is never kept by hand: 2.1 came to its
// website push still outlining 2.0's things, with none of its own thirty saints (2026-12-25).
//
//   node scripts/new-in-release.mjs          write it
//   node scripts/new-in-release.mjs --check  say what it would hold, and fail if the file differs
//
// The library's things are the files under data/ that are not in the last store build's commit
// (data/release/content-baseline.json). A new part of the app (the prayer rope) is no file: it is a line of the
// version's own note that names its address (data/changelog/entries.json), so the note and the outlines agree. Prayers
// has both: its new parts, and the prayers that joined its book.
//
// It is what the version's own build carries, and the website goes on after that build is cut. What was put up since
// is named in data/release/ahead.json and left out here; the next version finds it new by itself. And once the stores
// serve the version, the last store build is its own: its list then stands as it was made.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { hrefOf, isAhead, ownIds } from "../lib/release/ahead.mjs";
import { contentIds, fromTree } from "./lib/content-ids.mjs";

const root = process.cwd();
const json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const release = fs.readFileSync(path.join(root, "lib/whatsNew/version.ts"), "utf8").match(/CURRENT_VERSION = "(\d+\.\d+)/)?.[1];
const baseline = json("data/release/content-baseline.json");
const note = json("data/changelog/entries.json").find((e) => e.version === release);
if (!release || !note) throw new Error(`no note for ${release} in data/changelog/entries.json`);
if (baseline.version === release) {
  if (json("data/library/new.json").release !== release) throw new Error(`the stores serve ${release}, and data/library/new.json is not its list`);
  console.log(`data/library/new.json is ${release}'s, and the stores serve it: it stands as it was made.`);
  process.exit(0);
}

try {
  execFileSync("git", ["cat-file", "-e", `${baseline.commit}^{commit}`], { cwd: root, stdio: "ignore" });
} catch {
  execFileSync("git", ["fetch", "--quiet", "--depth=1", "origin", baseline.commit], { cwd: root, stdio: "inherit" });
}
const was = new Set(execFileSync("git", ["ls-tree", "-r", "--name-only", baseline.commit, "data"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).split("\n"));
const files = (dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(".json") && !was.has(`${dir}/${f}`)).map((f) => f.slice(0, -5)).sort();

const ahead = json("data/release/ahead.json");
const own = (href) => !isAhead(ahead, release, href);
const now = ownIds(contentIds(fromTree(root)), ahead, release);
const added = (kind) => now[kind].filter((id) => !baseline.ids[kind].includes(id)).map((id) => hrefOf(kind, id));

const works = fs.readdirSync(path.join(root, "data/saints"), { withFileTypes: true }).filter((d) => d.isDirectory())
  .flatMap((d) => files(`data/saints/${d.name}`).map((w) => `/saints/${d.name}/${w}`)).filter(own).sort();

const library = {
  saints: added("saints"),
  reading: works,
  history: added("history"),
  councils: files("data/councils").map((id) => `/councils/${id}`).filter(own),
  theology: ["theology", "topics", "heresies", "apologetics"].flatMap((k) => files(`data/${k}`).map((id) => `/${k}/${id}`)).filter(own),
  chants: added("chants"),
};
// The app's own new parts, by where each stands: a door of Discover, a row of Prayers, a row of Settings.
const PARTS = { calendar: "/calendar", parishes: "/parishes", prayers: "/prayers/", settings: "/settings/" };
const named = note.items.flatMap((it) => (typeof it === "object" && it.title && !it.category && it.href ? [it.href] : []));
const parts = Object.fromEntries(Object.entries(PARTS).map(([part, at]) => [part, named.filter((h) => (at.endsWith("/") ? h.startsWith(at) : h === at))]));
parts.prayers.push(...added("prayers"));

const day = new Date(`${note.date} 12:00 UTC`).toISOString().slice(0, 10);
// The moment it is all told of (lib/whatsNew/opens.ts): the first minute of that day in New York, winter or summer.
const five = Date.parse(`${day}T05:00:00Z`);
const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }).format(five));
const opens = new Date(five - hour * 3_600_000).toISOString();
// Its tour is the same rows, in the same words (lib/whatsNew/tour.ts).
const rows = note.items.flatMap((it) => (typeof it === "object" && it.title && !it.category && it.href && it.say?.length === 2 ? [{ href: it.href, say: it.say }] : []));
const out = { release, day, opens, since: { version: baseline.version, commit: baseline.commit }, rows, sections: { ...library, ...parts } };
for (const [k, v] of Object.entries(out.sections)) if (v.length) console.log(`${String(v.length).padStart(3)} ${k}`);

const file = path.join(root, "data/library/new.json");
const text = JSON.stringify(out, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (fs.readFileSync(file, "utf8") === text) console.log("data/library/new.json is this version's.");
  else {
    console.error("data/library/new.json is not what this version adds. Run: node scripts/new-in-release.mjs");
    process.exit(1);
  }
} else {
  fs.writeFileSync(file, text);
  console.log(`wrote data/library/new.json for ${release}, counted from ${baseline.version}`);
}

#!/usr/bin/env node
// Records what the newest store build carried (its saints, chants, history
// stories and prayers, by id) in data/release/content-baseline.json, so the
// next update's new ones can be counted against it ("A minimum for every
// update", CLAUDE.md). Run it once each time a store build is added to
// data/release/live-apps.json; lib/release/__tests__/updateMinimum.test.ts
// fails until it is.
//
//   node scripts/content-baseline.mjs          the newest build in live-apps.json
//   node scripts/content-baseline.mjs --check  say what it would write, write nothing

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { KINDS, contentIds, fromCommit } from "./lib/content-ids.mjs";

const root = process.cwd();
const live = JSON.parse(fs.readFileSync(path.join(root, "data/release/live-apps.json"), "utf8"));
const newest = live.builds[live.builds.length - 1];
if (!newest?.commit) throw new Error("data/release/live-apps.json names no build");

// A shallow clone may not hold the build's commit: fetch that one commit alone.
try {
  execFileSync("git", ["cat-file", "-e", `${newest.commit}^{commit}`], { cwd: root, stdio: "ignore" });
} catch {
  execFileSync("git", ["fetch", "--quiet", "--depth=1", "origin", newest.commit], { cwd: root, stdio: "inherit" });
}

const ids = contentIds(fromCommit(newest.commit, root));
const out = { version: newest.version, commit: newest.commit, ids };
for (const kind of KINDS) console.log(`${newest.version} carried ${ids[kind].length} ${kind}`);

if (process.argv.includes("--check")) process.exit(0);
const file = path.join(root, "data/release/content-baseline.json");
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log(`wrote ${path.relative(root, file)}`);

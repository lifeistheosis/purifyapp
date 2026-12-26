// What a version has that the last store build did not, found by comparing the two trees, so that no one has to
// remember it (the Herald, docs/HERALD.md). 2.1's note was written from memory and left out the new bell.
//
// Two things give a new part of the app away, whoever built it and whatever they called it: a page that was not there,
// and words that were not there. Every word a reader sees is in the English catalog under a family of its own
// (church.*, prayers.rope.*), so a family that was not there, or one that grew by GREW words, is something to tell or
// to give a reason for. The library's own things (saints, stories, chants, prayers) are counted by
// scripts/new-in-release.mjs.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/** A family that was there already is listed once it has this many new words. */
export const GREW = 3;

const CATALOG = "lib/i18n/messages/en.json";

/** "prayers.rope.title" is of the family "prayers.rope", "settings.church" of "settings". */
export function family(key) {
  const parts = key.split(".");
  return parts.length > 2 ? parts.slice(0, 2).join(".") : parts[0];
}

/** The families with new words, those that were not there first, each with a few of its words to know it by. */
export function newWords(was, now) {
  const had = new Set(Object.keys(was).map(family));
  const fresh = new Map();
  for (const key of Object.keys(now)) if (!(key in was)) fresh.set(family(key), [...(fresh.get(family(key)) ?? []), now[key]]);
  return [...fresh]
    .filter(([name, words]) => !had.has(name) || words.length >= GREW)
    .map(([name, words]) => ({ id: `words:${name}`, whole: !had.has(name), words }))
    .sort((a, b) => Number(b.whole) - Number(a.whole) || a.id.localeCompare(b.id));
}

/** A page's address from its file: "app/(app)/prayers/prayer-rope/page.tsx" is /prayers/prayer-rope. */
export function addressOf(file) {
  const parts = file.split("/").slice(1, -1).filter((p) => !/^\(.*\)$/.test(p));
  return `/${parts.join("/")}`;
}

/** The pages a reader can open that were not there. The admin's are his alone and never told. */
export function newPages(was, now) {
  const pages = (files) => new Set(files.filter((f) => /^app\/.*\/page\.tsx$/.test(f) && !f.startsWith("app/admin/")).map(addressOf));
  const had = pages(was);
  return [...pages(now)].filter((p) => !had.has(p)).sort().map((p) => ({ id: `page:${p}`, whole: true, words: [] }));
}

/** Everything found between a commit and the tree as it stands. */
export function found(commit, root = process.cwd()) {
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
  try {
    execFileSync("git", ["cat-file", "-e", `${commit}^{commit}`], { cwd: root, stdio: "ignore" });
  } catch {
    execFileSync("git", ["fetch", "--quiet", "--depth=1", "origin", commit], { cwd: root, stdio: "inherit" });
  }
  const lines = (text) => text.split("\n").filter(Boolean);
  const pages = newPages(lines(git("ls-tree", "-r", "--name-only", commit, "app")), lines(git("ls-files", "--cached", "--others", "--exclude-standard", "app")));
  const words = newWords(JSON.parse(git("show", `${commit}:${CATALOG}`)), JSON.parse(fs.readFileSync(path.join(root, CATALOG), "utf8")));
  return [...pages, ...words];
}

#!/usr/bin/env node
// Nothing lives only in a chat's machine (the owner's word, 2026-12-17: "look at our other chats. ensure this never
// happens again"; CLAUDE.md). A cloud chat's machine is wiped when the chat is closed. On 2026-12-17 the chat "SSM New
// Videos" was closed holding the Nigeria film's 12:28 cut (its full-size film and its whole folder,
// /home/user/purify-nigeria, in no repository), its step log, a layer system never committed in purify-ads, and its
// hand-over prompt. Four times it had answered the stop hook with "holding everything locally, since you decide
// pushes", and that hook watched this repository alone.
//
// The Stop hook (.claude/settings.json) runs this as a turn ends. In a cloud machine (a CCR_ variable set) it reads every
// folder beside this checkout: in each git repository, the changes not committed (ignored files aside) and the commits
// no remote branch has; outside them, the files changed in the last three days. When any are there it names them and
// holds the end of the turn once (exit 2, the words on stderr, which the chat reads); asked again in the same stop
// (stop_hook_active) it lets the turn end, so it never loops. On his PC it does nothing. A repository in the middle of a
// native build (.native-export-stash: 29 trees set aside, which git shows as deleted) is passed over, so nothing ever
// tells a chat to commit that deletion. lib/build/__tests__/keepCheck.test.ts holds it.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** How far back a loose file counts as work of this chat's. */
export const DAYS = 3;
const SKIP = new Set(["node_modules", ".git", ".next", "out", ".cache", ".native-export-stash", "__pycache__", ".venv", "venv"]);
/** How many entries of one folder are read before it is called too big to be read whole. */
export const MOST_ENTRIES = 200_000;

/** @typedef {Record<string, string | undefined>} Env */

/** A cloud machine: the platform sets CCR_ variables there, and never on his PC. @param {Env | undefined} env */
export const inCloud = (env) => Object.keys(env || {}).some((k) => k.startsWith("CCR_"));

const git = (dir, args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 15000, maxBuffer: 64 * 1024 * 1024 });
const plural = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
const mb = (b) => (b >= 1048576 ? `${Math.round(b / 1048576)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** One repository: changes not committed, and commits on a local branch that no remote branch has. */
export function repoState(dir) {
  if (fs.existsSync(path.join(dir, ".native-export-stash"))) return { busy: true, changed: 0, unpushed: 0 };
  const changed = git(dir, ["status", "--porcelain"]).split("\n").filter(Boolean).length;
  const count = (...more) => Number(git(dir, ["rev-list", "--count", "--branches", "--not", "--remotes", ...more]).trim()) || 0;
  let unpushed = 0;
  try { unpushed = count(); } catch { /* no commits yet */ }
  if (unpushed) {
    // (a clone of one branch keeps no record of the others, so work pushed to a keep branch would still read as unsaved:
    // the remote is asked what its branches hold, only when something reads as unsaved, and a commit on any of them is
    // saved. Unreached, the count stands.)
    try {
      const heads = git(dir, ["ls-remote", "--heads", "origin"]).split("\n").map((l) => l.split("\t")[0]).filter((s) => /^[0-9a-f]{40}$/.test(s));
      const here = heads.filter((s) => { try { git(dir, ["cat-file", "-e", `${s}^{commit}`]); return true; } catch { return false; } });
      if (here.length) unpushed = count(...here);
    } catch { /* the remote not reached */ }
  }
  return { busy: false, changed, unpushed };
}

/**
 * Files under a folder in no repository, changed since `since` (ms): how many, their size, and whether the folder was
 * read whole. (It used to stop after 20,000 entries or eight folders down and give what it had as if that were all: on
 * January 2, 2027 it named 4 files of a checker's where 1,877 were new.) Level by level, so that in a folder too big to
 * be read whole what lies near its top is read first.
 */
export function looseState(dir, since, most = MOST_ENTRIES) {
  let files = 0, bytes = 0, seen = 0;
  for (let level = [dir]; level.length; ) {
    const next = [];
    for (const d of level) {
      let list = [];
      try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
      for (const e of list) {
        if (++seen > most) return { files, bytes, whole: false };
        if (SKIP.has(e.name)) continue;
        const p = path.join(d, e.name);
        if (e.isDirectory()) { if (!fs.existsSync(path.join(p, ".git"))) next.push(p); continue; }
        if (!e.isFile()) continue;
        try { const st = fs.statSync(p); if (st.mtimeMs >= since) { files++; bytes += st.size; } } catch { /* gone meanwhile */ }
      }
    }
    level = next;
  }
  return { files, bytes, whole: true };
}

/**
 * What in this machine would be lost with the chat: one line each, and whether the turn's end is held.
 * @param {{ home?: string, env?: Env, now?: number, active?: boolean, most?: number }} [o]
 */
export function check({ home, env = process.env, now = Date.now(), active = false, most = MOST_ENTRIES } = {}) {
  if (active || !inCloud(env) || !home || !fs.existsSync(home)) return { block: false, lines: [] };
  const since = now - DAYS * 86_400_000, lines = [];
  let entries = [];
  try { entries = fs.readdirSync(home, { withFileTypes: true }); } catch { return { block: false, lines }; }
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith(".")) continue;
    const p = path.join(home, e.name);
    if (e.isDirectory() && fs.existsSync(path.join(p, ".git"))) {
      let s;
      try { s = repoState(p); } catch { continue; }
      if (s.busy) continue;
      const bits = [];
      if (s.changed) bits.push(`${plural(s.changed, "change")} not committed`);
      if (s.unpushed) bits.push(`${plural(s.unpushed, "commit")} not pushed`);
      if (bits.length) lines.push(`- ${p}: ${bits.join(", ")}`);
    } else if (e.isDirectory()) {
      const s = looseState(p, since, most);
      if (s.files || !s.whole) lines.push(`- ${p}: ${s.files ? `${s.whole ? "" : "at least "}${plural(s.files, "file")} changed in ${DAYS} days (${mb(s.bytes)})` : "nothing new found so far"}, in no repository${s.whole ? "" : `. It is too big to be read whole (${most.toLocaleString("en-US")} entries were): look through it yourself before you say that it is saved`}`);
    } else if (e.isFile()) {
      try { if (fs.statSync(p).mtimeMs >= since) lines.push(`- ${p}: changed in ${DAYS} days, in no repository`); } catch { /* gone meanwhile */ }
    }
  }
  return { block: lines.length > 0, lines };
}

/** The words the chat reads when the end of its turn is held. */
export function message(lines) {
  return [
    "Not saved. This chat's machine is wiped when the chat is closed, and these would go with it (CLAUDE.md, \"Nothing lives only in a chat's machine\"):",
    ...lines,
    "Save them before the turn ends: commit and push (Purify's work on its branch; purify-ads work that is not ready for ssm-online on a branch of its own, keep/<topic>, which deploys nothing and needs no word from him); move loose work into a repository; send a film to the board with its full-size film. A file too big for git: tell him what it is and its size. Then end the turn.",
    "",
  ].join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let input = {};
  if (!process.stdin.isTTY) { try { input = JSON.parse(fs.readFileSync(0, "utf8") || "{}"); } catch { /* no input */ } }
  const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let r = { block: false, lines: [] };
  try { r = check({ home: path.dirname(repo), active: !!input.stop_hook_active }); } catch { /* a check that fails never holds a turn */ }
  if (r.block) { process.stderr.write(message(r.lines)); process.exit(2); }
  process.exit(0);
}

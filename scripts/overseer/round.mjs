// The website's tree for one round, made the same way each time, so that what the checker read is what goes up.
//   node scripts/overseer/round.mjs <round file>                prints the tree, what it is made of, and what main has that it lacks
//   node scripts/overseer/round.mjs <round file> --at <folder>  puts it in a folder of its own, to build and to walk
//   node scripts/overseer/round.mjs <round file> --is <commit>  says whether that commit is this very tree
//   node scripts/overseer/round.mjs <round file> --recut        writes anew each patch that a fresh copy could not lay on; the tree stays the same
//
// A round file is { "base": a commit of the branch, "of": [what is laid on it, in order], "tree": its id once it is checked }.
// "over" in place of "base": another round's file, whose base and whole list come first, so this one always stands on that as it is now.
// "of" holds a patch's path, "-" and a patch's path to take that patch out, or "commit " and an id for one commit's own change.
// It works in an index of its own: no file here is touched, and nothing is pushed.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [file, flag, value] = process.argv.slice(2);
if (!file || (flag && !["--at", "--is", "--recut"].includes(flag)) || (["--at", "--is"].includes(flag) && !value)) {
  console.error("node scripts/overseer/round.mjs <round file> [--at <folder> | --is <commit> | --recut]");
  process.exit(2);
}
const from = process.cwd();
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const stacked = (f) => {
  const own = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!own.over) return own;
  const under = stacked(path.join(root, own.over));
  return { ...own, base: under.base, of: [...under.of, ...own.of] };
};
const round = stacked(path.resolve(from, file));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "round-"));
process.on("exit", () => fs.rmSync(temp, { recursive: true, force: true }));
// A work tree of its own too: a three-way apply writes a missing file out, even when told to keep to the index.
const own = path.join(temp, "tree");
fs.mkdirSync(own);
const gitDir = execFileSync("git", ["rev-parse", "--absolute-git-dir"], { encoding: "utf8" }).trim();
const env = { ...process.env, GIT_INDEX_FILE: path.join(temp, "index"), GIT_DIR: gitDir, GIT_WORK_TREE: own };

function run(args, input) {
  const r = spawnSync("git", args, { cwd: own, env, input, maxBuffer: 1 << 30 });
  return { ok: r.status === 0, out: r.stdout.toString().trim(), raw: r.stdout, err: r.stderr.toString().trim() };
}
function git(...args) {
  const r = run(args);
  if (!r.ok) stop(`git ${args.join(" ")}\n${r.err}`);
  return r.out;
}
function stop(why) {
  console.error(why);
  process.exit(1);
}

const base = git("rev-parse", `${round.base}^{commit}`);
const main = git("rev-parse", "origin/main^{commit}");
git("read-tree", base);
console.log(`base   ${base.slice(0, 12)}  ${git("log", "-1", "--format=%cI", base)}`);

let last = git("write-tree");
const old = [];
for (const entry of round.of) {
  const back = entry.startsWith("-");
  const commit = entry.startsWith("commit ") ? git("rev-parse", `${entry.slice(7)}^{commit}`) : null;
  const patch = commit ? run(["diff-tree", "-p", "--binary", "--full-index", "-r", commit]).raw : fs.readFileSync(path.join(root, back ? entry.slice(1) : entry));
  const on = ["apply", "--cached", ...(back ? ["-R"] : [])];
  let how = "clean";
  if (!run(on, patch).ok) {
    // What it was made from has moved. This copy may still know the old file, but a fresh one does not, and stops.
    how = "by three ways";
    const r = run([...on, "--3way"], patch);
    if (!r.ok) stop(`DOES NOT GO ON: ${entry}\n${r.err}`);
  }
  const next = git("write-tree");
  if (next === last) stop(`CHANGES NOTHING: ${entry}`);
  console.log(`${back ? "less  " : "with  "} ${entry.replace(/^-/, "")}  ${git("diff", "--name-only", last, next).split("\n").length} files, ${how}`);
  if (how !== "clean" && !commit) {
    old.push(entry);
    if (flag === "--recut" && !back) fs.writeFileSync(path.join(root, entry), run(["diff", "--binary", "--full-index", last, next]).raw);
  }
  last = next;
}
const tree = last;
console.log(`tree   ${tree}`);
if (old.length && flag === "--recut") console.log(`Cut again, so that they go on in any copy. Run this once more, see the same tree, then commit them:\n  ${old.join("\n  ")}`);
else if (old.length) console.log(`A FRESH COPY STOPS AT THESE, a checker's too. Cut them again with --recut:\n  ${old.join("\n  ")}`);

const rows = git("diff", "--name-status", "--no-renames", main, tree).split("\n").filter(Boolean);
const code = rows.filter((r) => !/\t(docs|\.claude)\//.test(r));
console.log(`\nAgainst main (${main.slice(0, 12)}): ${rows.length} files, ${code.length} outside docs/`);
const sql = code.filter((r) => r.includes("\tsupabase/migrations/"));
if (sql.length) console.log(`SQL RUNS ON PRODUCTION BY ITSELF, and each wants his own typed yes:\n${sql.join("\n")}`);

// Would main bring anything this tree lacks? Merged with it, the tree must stay as it is.
const one = git("commit-tree", tree, "-p", base, "-m", "A round, to compare");
const merged = run(["merge-tree", "--write-tree", "--name-only", "--no-messages", main, one]);
const [whole, ...clash] = merged.out.split("\n").filter(Boolean);
const lacks = whole && whole !== tree ? git("diff", "--name-only", tree, whole).split("\n") : [];
const read = [...new Set([...clash, ...lacks])];
console.log(read.length ? `MAIN HOLDS THESE OTHERWISE: read each before a push\n  ${read.join("\n  ")}` : "main holds nothing that this tree lacks");

if (round.tree && round.tree !== tree) stop(`\nNOT THE TREE THAT WAS CHECKED: ${round.tree}`);
if (round.tree) console.log("It is the tree that was checked");

if (flag === "--is") {
  const theirs = git("rev-parse", `${value}^{tree}`);
  if (theirs !== tree) stop(`\n${value} IS ANOTHER TREE: ${theirs}`);
  console.log(`${value} is this very tree`);
}
if (flag === "--at") {
  const at = path.resolve(from, value);
  const commit = git("commit-tree", tree, "-p", main, "-m", `A round's tree, to check: ${path.basename(file, ".json")}`);
  execFileSync("git", ["worktree", "add", "--detach", at, commit], { cwd: root, stdio: "ignore" });
  console.log(`It stands in ${at}. When it is done with: git worktree remove --force ${at}`);
}

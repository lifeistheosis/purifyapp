#!/usr/bin/env node
// The pre-push guard (2026-11-12, at his word: "can we set up both now?").
//
// On 2026-11-11 a chat on his PC pushed the EIKON gift without running the
// gates. The stylesheet lost a closing brace, and every build of the website
// and the apps failed for hours. Two unit tests read the stylesheet now
// (lib/ui/__tests__/stylesheetCloses.test.ts and stylesheetParses.test.ts);
// this makes sure they and the other gates run before anything leaves a clone.
//
// git runs it from .githooks/pre-push, which every Claude session on this
// repository turns on at its start (.claude/settings.json). It reads what git
// is about to push and decides:
//
// 1. A push to main is refused. Main is the website, and a push to it deploys
//    purifyapp.net. Only his word allows it, as PURIFY_ALLOW_MAIN=1 on that one
//    command; the checks below still run.
// 2. A push that changes only docs (anything under docs/ or .claude/, and a
//    Markdown file at the root) goes at once. A docs file that code imports is
//    code here: the admin panel imports docs/plans/*/drop.json and the cards
//    beside them, and a broken one breaks the website's build. The JSON files
//    of a docs push must parse. The pages a chat works by (isRules) run one
//    test first, the one that keeps their strict lines strict.
// 3. Anything else runs the checks, stopping at the first failure: the two
//    stylesheet tests, the links and sitemap tests (LINK_TESTS), npm run
//    typecheck, eslint on the changed files, and the unit tests that import
//    them (vitest related). The checks read the working
//    tree, so the tree has to be exactly the commit being pushed.
//    A second try is shorter (2027-01-02: with fifteen chats on one branch, finished pages were turned away up to five
//    times, each after all of this, because somebody else's push landed meanwhile). The last commit that passed here is
//    remembered in the clone; when the next push differs from it only by what came in from others, the types are
//    checked whole again, and lint and tests only where the two meet: a test runs when it reaches both what this push
//    changes and what came in. Every other test reads exactly what it read when it passed (secondTry). A push to main
//    never takes this shorter way.
// 4. PURIFY_SKIP_GUARD=1 skips the checks with a loud warning: an emergency,
//    at the overseer's word only. It never lifts the refusal of main,
//    the private check or the check on the apps in readers' hands.
// 5. A push to main (allowed) must still serve the apps in readers' hands: the
//    website runs ahead of the store builds (his word, 2026-11-28), so
//    scripts/apps-compat.mjs holds what main is about to be to the commits in
//    data/release/live-apps.json, and refuses what would fail them.
//
// docs/OPERATIONS.md, "The push guard", says the same for people. Everything that
// decides is a pure function, and lib/build/__tests__/pushGuard.test.ts
// imports this file as it is; git and the checks run only from main() below.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { privatePlaces } from "./private-check.mjs";

export const MAIN_REF = "refs/heads/main";

/** First, because they are quick and they guard the fault that started this. */
export const STYLESHEET_TESTS = ["lib/ui/__tests__/stylesheetCloses.test.ts", "lib/ui/__tests__/stylesheetParses.test.ts"];

/**
 * The website's links and sitemap, held on every push of code (Search Console's report, 2026-12-19, his "let's fix
 * these"): a link the code writes to a page the website does not have, or through a redirect, a sitemap that misses a
 * section or lists a page twice, and a made-up address answered 200 all fail here, before a search engine sees them.
 * They read the app's folders, not its imports, so vitest related would never pick them up; they run every time.
 */
export const LINK_TESTS = ["lib/seo/__tests__/internalLinks.test.ts", "lib/seo/__tests__/sitemap.test.ts", "lib/seo/__tests__/unknownAddress.test.ts", "lib/seo/__tests__/saintLinks.test.ts"];

/**
 * The rules a chat works by, short and strict (his word, 2026-12-25: "ensure whatever is in that rule set doesn't actually
 * ruin our actual workflow"). Those pages are docs, so without this a push of them alone would soften a rule unseen.
 */
export const RULES_TEST = "lib/build/__tests__/guardrails.test.ts";

/** What holds the words of all languages together: asked on every second try, since new words alone wake no other test there. */
export const WORDS_TESTS = ["lib/i18n/__tests__/catalogs.test.ts"];

/** Runs the unit tests that reach a change, in one run however long the list is. */
export const RELATED = "scripts/lib/related-tests.mjs";

/** A change to one of these can turn any check: then a second try is a first one. */
const STARTS_OVER = /^(?:package(?:-lock)?\.json|tsconfig\.json|(?:vitest|eslint|next)\.config\.\w+|scripts\/push-guard\.mjs|scripts\/lib\/related-tests\.mjs)$/;
/** A catalog of the app's words. */
const WORDS = /^lib\/i18n\/messages\/[^/]+\.json$/;

/** The packages the checks run, each proved installed by its package.json. */
export const TOOLS = ["typescript", "eslint", "vitest", "next"];

/** What eslint reads: .js, .mjs, .cjs, .ts, .mts, .cts, .jsx, .tsx. */
const LINTED = /\.(?:[cm]?[jt]s|[jt]sx)$/i;
/** What vitest related can trace through imports: the same, and JSON. */
const TRACED = /\.(?:[cm]?[jt]s|[jt]sx|json)$/i;

/** Where code can import a docs file from: every script and source file outside docs/ and .claude/. */
const CODE_FILES = ["*.ts", "*.tsx", "*.js", "*.jsx", "*.mjs", "*.cjs", "*.mts", "*.cts", ":(exclude)docs/**", ":(exclude).claude/**"];
/** An import specifier that reaches into docs/: "@/docs/..." or "../docs/...". */
const DOCS_SPECIFIER = String.raw`["'](@/docs/[^"']+|(\.\./)+docs/[^"']+)["']`;

/**
 * Variables git sets for a hook so that its own commands find this
 * repository. A check must not inherit them: a test that makes a repository of
 * its own would otherwise write into this one.
 */
const GIT_LOCATORS = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_OBJECT_DIRECTORY", "GIT_ALTERNATE_OBJECT_DIRECTORIES", "GIT_COMMON_DIR", "GIT_PREFIX", "GIT_QUARANTINE_PATH", "GIT_NAMESPACE"];

const BAR = "!".repeat(72);

/** The loud warning a skipped guard prints. */
export const SKIP_WARNING = [
  BAR,
  "!! PUSH GUARD SKIPPED (PURIFY_SKIP_GUARD=1): NO TYPES, LINT OR TESTS WERE RUN.",
  "!! Only what cannot be taken back was still checked: main, anything private, the apps in readers' hands.",
  "!! This is for an emergency, and only at the overseer's word.",
  "!! Say so in your report, and run the checks once it is over:",
  "!! npm run typecheck, npm run test:unit and npm run lint.",
  BAR,
];

/**
 * @typedef {{ localRef: string, localSha: string, remoteRef: string, remoteSha: string }} RefUpdate
 *   One line of what git hands a pre-push hook.
 * @typedef {{ remoteRef: string, localSha: string, files: string[] }} Push
 *   One ref's push: the commit it sends and the files it changes on the remote.
 * @typedef {{ kind: "refuse", step: string, lines: string[] }} Refuse
 * @typedef {{ kind: "allow", lines: string[], json: Array<{ sha: string, file: string }> }} Allow
 *   json: the JSON files a docs push changes. Each one its commit still has must parse.
 * @typedef {{ kind: "rules", lines: string[], json: Array<{ sha: string, file: string }> }} Rules
 *   A docs push with a page of the rules in it: its JSON must parse, and the rules' test must pass.
 * @typedef {{ kind: "check", lines: string[], files: string[], lint: string[], related: string[], rules: boolean }} Check
 *   rules: a page of the rules is among them.
 */

/** A sha of zeros: git's way of saying that a ref is new on the remote, or is being deleted. */
export function isZero(/** @type {string | null | undefined} */ sha) {
  return /^0+$/.test(String(sha ?? ""));
}

/**
 * The lines git writes to a pre-push hook, one per ref:
 * "<local ref> <local sha> <remote ref> <remote sha>". A line it cannot read
 * throws, and the push is refused: a guard that guesses is no guard.
 * @param {string | null | undefined} text
 * @returns {RefUpdate[]}
 */
export function parseUpdates(text) {
  return String(text ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s+/);
      if (parts.length !== 4 || !/^[0-9a-f]+$/i.test(parts[1]) || !/^[0-9a-f]+$/i.test(parts[3])) {
        throw new Error(`cannot read this line from git: "${line}"`);
      }
      const [localRef, localSha, remoteRef, remoteSha] = parts;
      return { localRef, localSha, remoteRef, remoteSha };
    });
}

/**
 * Whether a file is docs by where it stands: under docs/ or .claude/, or a
 * Markdown file at the root (CLAUDE.md, AGENTS.md, README.md). Whether code
 * imports it is asked apart, by importedDocs.
 * @param {string} file a path from the root of the repository
 */
export function isDocs(file) {
  const f = String(file).replace(/\\/g, "/");
  return f.startsWith("docs/") || f.startsWith(".claude/") || /^[^/]+\.md$/i.test(f);
}

/**
 * A page a chat works by, or the settings that close the way around this guard: what RULES_TEST reads and holds.
 * @param {string} file a path from the root of the repository
 */
export function isRules(file) {
  const f = String(file).replace(/\\/g, "/");
  return /^(?:CLAUDE\.md|AGENTS\.md|\.claude\/settings\.json|docs\/OPERATIONS\.md|docs\/NOW\.md)$/.test(f) || /^(?:\.claude\/rules|docs\/roles|docs\/history\/guardrails)\//.test(f);
}

/**
 * Which docs files code imports, from the specifiers found in code: an
 * "@/docs/..." from anywhere, a "../docs/..." from the file that holds it. A
 * specifier built from a template ("v${release}/cards/${file}") matches
 * whatever stands in each "${...}".
 * @param {Array<{ file: string, spec: string }>} found
 * @returns {(file: string) => boolean}
 */
export function importedDocs(found) {
  const exact = new Set();
  /** @type {RegExp[]} */
  const patterns = [];
  for (const { file, spec } of found) {
    const bare = String(spec).replace(/^["']|["']$/g, "").replace(/[?#].*$/, "");
    const target = bare.startsWith("@/") ? bare.slice(2) : path.posix.normalize(path.posix.join(path.posix.dirname(String(file).replace(/\\/g, "/")), bare));
    if (!target.startsWith("docs/")) continue;
    if (!target.includes("${")) {
      exact.add(target);
      continue;
    }
    const source = target
      .split(/\$\{[^}]*\}/)
      .map((piece) => piece.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("[^/]*");
    patterns.push(new RegExp(`^${source}$`));
  }
  return (file) => exact.has(file) || patterns.some((p) => p.test(file));
}

/** The refusal of main. True when one of the refs is main and his word is not on the command. */
export function refusesMain(/** @type {Array<{ remoteRef: string }>} */ refs, /** @type {Record<string, string | undefined>} */ env) {
  return refs.some((r) => r.remoteRef === MAIN_REF) && env.PURIFY_ALLOW_MAIN !== "1";
}

const plural = (/** @type {number} */ n, /** @type {string} */ word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const listed = (/** @type {string[]} */ files) => [...files.slice(0, 12).map((f) => `  ${f}`), ...(files.length > 12 ? [`  and ${files.length - 12} more`] : [])];

/**
 * What to do with a push, from facts gathered beforehand. Pure: main() gathers
 * the facts from git and the working tree, and runs what this asks for.
 * @param {object} facts
 * @param {Push[]} facts.pushes one per ref git is about to push
 * @param {Record<string, string | undefined>} facts.env
 * @param {(file: string) => boolean} [facts.imported] true for a docs file that code imports
 * @param {boolean} [facts.installed] node_modules holds what the checks run (TOOLS)
 * @param {string} [facts.head] the commit checked out
 * @param {string[]} [facts.dirty] the paths where the working tree is not that commit
 * @param {(file: string) => boolean} [facts.exists] the file stands in the working tree
 * @returns {Refuse | Allow | Rules | Check}
 */
export function decide({ pushes, env, imported = () => false, installed = true, head = "", dirty = [], exists = () => true }) {
  if (refusesMain(pushes, env)) {
    return {
      kind: "refuse",
      step: "main",
      lines: [
        "push guard: refused. This push changes main.",
        "Main is the website: a push to it deploys purifyapp.net, and only his word allows it.",
        "With his word, and for that one command only: PURIFY_ALLOW_MAIN=1 git push ...",
      ],
    };
  }
  /** @type {string[]} */
  const said = pushes.some((p) => p.remoteRef === MAIN_REF) ? ["push guard: main is allowed for this command (PURIFY_ALLOW_MAIN=1, his word)."] : [];
  if (env.PURIFY_SKIP_GUARD === "1") return { kind: "allow", lines: [...said, ...SKIP_WARNING], json: [] };

  const files = [...new Set(pushes.flatMap((p) => p.files))].sort();
  if (!files.length) {
    return { kind: "allow", lines: [...said, "push guard: nothing new to check. Every commit in this push is already on the remote."], json: [] };
  }
  const isCode = (/** @type {string} */ f) => !isDocs(f) || imported(f);
  const code = files.filter(isCode);
  const rules = files.some(isRules);
  const json = pushes.flatMap((p) => p.files.filter((f) => /\.json$/i.test(f)).map((file) => ({ sha: p.localSha, file })));
  if (!code.length && !rules) {
    return { kind: "allow", lines: [...said, `push guard: docs only (${plural(files.length, "file")}), so no checks.`], json };
  }

  if (!installed) {
    return {
      kind: "refuse",
      step: "node_modules",
      lines: ["push guard: refused. node_modules is missing or incomplete, so the checks cannot run.", "Run npm ci, then push."],
    };
  }
  const away = pushes.filter((p) => p.files.length && p.localSha !== head);
  if (away.length) {
    return {
      kind: "refuse",
      step: "checkout",
      lines: [
        `push guard: refused. The checks read the working tree, which is at ${head.slice(0, 9) || "no commit"}, but this push sends:`,
        ...away.map((p) => `  ${p.localSha.slice(0, 9)} to ${p.remoteRef}`),
        "Check out what you push, then push it.",
      ],
    };
  }
  const changed = [...new Set(dirty)].filter((f) => (code.length > 0 && isCode(f)) || (rules && isRules(f))).sort();
  if (changed.length) {
    return {
      kind: "refuse",
      step: "working tree",
      lines: [
        "push guard: refused. The checks read the working tree, and it differs from the commit being pushed here:",
        ...listed(changed),
        "Commit them, or put them aside with git stash -u (and git stash pop after the push), then push.",
      ],
    };
  }
  if (!code.length) return { kind: "rules", lines: [...said, `push guard: docs only (${plural(files.length, "file")}), the rules among them. Running their test:`], json };
  const standing = code.filter(exists);
  return {
    kind: "check",
    lines: [...said, `push guard: ${plural(files.length, "file")} changed, ${code.length} of them code. Running the checks (a few minutes):`],
    files,
    lint: standing.filter((f) => LINTED.test(f)),
    related: standing.filter((f) => TRACED.test(f)),
    rules,
  };
}

/**
 * Whether a JSON of words only gained some: every old key still says what it said, so what a test found in it still holds.
 * @param {string} before
 * @param {string} after
 */
export function onlyGained(before, after) {
  try {
    const [was, is] = [JSON.parse(before), JSON.parse(after)];
    return Object.entries(was).every(([key, value]) => JSON.stringify(is[key]) === JSON.stringify(value));
  } catch {
    return false;
  }
}

/**
 * What a push still has to answer for, when a commit has already passed every check in this clone. Pure.
 * @param {Check} plan what this push checks on a first try
 * @param {Array<{ file: string, gained?: boolean }> | null} since the files in which that commit and this one differ, mine and
 *   others' alike (gained: words were only added to it); null when nothing has passed here yet
 * @returns {{ lint: string[], related: string[], since: string[], rules: boolean } | null} null: check from the start.
 *   Otherwise lint these files, run the tests that reach both a file of `related` and one of `since`, and the rules' own test
 *   when a page of the rules is among what either side changed.
 */
export function secondTry(plan, since) {
  if (!since || since.some(({ file }) => STARTS_OVER.test(file))) return null;
  const moved = new Set(since.map(({ file }) => file));
  // Not one file of it stood here when the checks passed: that is new work, not the same work once more.
  if ([...plan.lint, ...plan.related].every((f) => moved.has(f))) return null;
  return {
    lint: plan.lint.filter((f) => moved.has(f)),
    related: plan.related,
    since: since.filter(({ file, gained }) => TRACED.test(file) && !gained).map(({ file }) => file),
    rules: plan.rules || since.some(({ file }) => isRules(file)),
  };
}

/**
 * The last lines of a check's output, enough to see why it failed.
 * @param {string} text
 * @param {number} [count]
 */
export function tail(text, count = 120) {
  const lines = String(text).replace(/\s+$/, "").split(/\r?\n/);
  return lines.length > count ? [`(the first ${lines.length - count} lines are cut)`, ...lines.slice(-count)] : lines;
}

// ---------------------------------------------------------------------------
// git and the working tree. Nothing above this line runs a command.

/**
 * @param {string[]} args
 * @param {string} cwd
 */
function git(args, cwd) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  if (r.error) throw r.error;
  return r;
}

/**
 * @param {string[]} args
 * @param {string} cwd
 */
function gitOut(args, cwd) {
  const r = git(args, cwd);
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${String(r.stderr).trim()}`);
  return String(r.stdout);
}

const byNul = (/** @type {string} */ text) => text.split("\0").filter(Boolean);

/**
 * The files one ref's push changes on the remote. Against the remote's tip
 * when git names one that is here; for a ref that is new on the remote,
 * against where the new commits join what the remote already has (its
 * remote-tracking refs). A delete changes no file.
 * @param {RefUpdate} update
 * @param {{ cwd: string, remote: string }} where
 * @returns {string[]}
 */
export function pushedFiles(update, { cwd, remote }) {
  if (isZero(update.localSha)) return [];
  const local = update.localSha;
  const diff = (/** @type {string} */ base) => byNul(gitOut(["diff", "--name-only", "-z", "--no-renames", base, local], cwd));
  if (!isZero(update.remoteSha) && git(["cat-file", "-e", `${update.remoteSha}^{commit}`], cwd).status === 0) {
    return diff(update.remoteSha).sort();
  }
  const tracked = gitOut(["for-each-ref", "--count=1", "--format=%(refname)", `refs/remotes/${remote}/`], cwd).trim();
  const known = tracked ? `--remotes=${remote}` : "--remotes";
  const lines = gitOut(["rev-list", "--boundary", local, "--not", known], cwd).split("\n").filter(Boolean);
  if (!lines.length) return [];
  const bases = lines.filter((l) => l.startsWith("-")).map((l) => l.slice(1));
  if (!bases.length) return byNul(gitOut(["ls-tree", "-r", "--name-only", "-z", local], cwd)).sort();
  return [...new Set(bases.flatMap(diff))].sort();
}

/**
 * The import specifiers that reach into docs/, as the commit has them.
 * @param {string} sha
 * @param {string} cwd
 * @returns {Array<{ file: string, spec: string }>}
 */
export function docsSpecifiers(sha, cwd) {
  const r = git(["grep", "-z", "-o", "-I", "-E", DOCS_SPECIFIER, sha, "--", ...CODE_FILES], cwd);
  if (r.status === 1) return [];
  if (r.status !== 0) throw new Error(`git grep failed: ${String(r.stderr).trim()}`);
  return String(r.stdout)
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [where, spec = ""] = line.split("\0");
      return { file: where.slice(where.indexOf(":") + 1), spec };
    });
}

/**
 * The paths where the working tree is not the commit checked out: changed,
 * staged, deleted or untracked (ignored files are not counted).
 * @param {string} cwd
 */
function dirtyPaths(cwd) {
  const entries = byNul(gitOut(["status", "--porcelain=v1", "-z", "--untracked-files=normal"], cwd));
  /** @type {string[]} */
  const paths = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    paths.push(entry.slice(3));
    // A rename or a copy is followed by the path it came from.
    if (/[RC]/.test(entry.slice(0, 2))) paths.push(entries[(i += 1)] ?? "");
  }
  return paths.filter(Boolean);
}

/**
 * Next writes next-env.d.ts and .next/types, and a fresh clone has neither:
 * without them typecheck fails on every image import. The file is ignored by
 * git, and making it takes a second.
 * @param {string} root
 */
function nextTypesMissing(root) {
  const env = path.join(root, "next-env.d.ts");
  if (!existsSync(env)) return true;
  const text = readFileSync(env, "utf8");
  const wanted = [...text.matchAll(/^\s*import\s+["'](\.[^"']+)["']/gm), ...text.matchAll(/<reference\s+path=["']([^"']+)["']/g)].map((m) => m[1]);
  return wanted.some((rel) => !existsSync(path.join(root, rel)));
}

/**
 * The script of a package's command, run with this node so that nothing
 * depends on a shell (Windows included).
 * @param {string} root
 * @param {string} pkg
 * @param {string} name
 */
function binOf(root, pkg, name) {
  const json = JSON.parse(readFileSync(path.join(root, "node_modules", pkg, "package.json"), "utf8"));
  const rel = typeof json.bin === "string" ? json.bin : json.bin?.[name];
  return path.join(root, "node_modules", pkg, rel);
}

const seconds = (/** @type {number} */ ms) => (ms < 60_000 ? `${Math.round(ms / 1000)}s` : `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`);

/**
 * Splits a long list of files into runs that fit on one command line
 * (Windows allows about 32,000 characters).
 * @param {string[]} files
 */
function batches(files, limit = 8000) {
  /** @type {string[][]} */
  const out = [];
  let current = /** @type {string[]} */ ([]);
  let size = 0;
  for (const f of files) {
    if (current.length && size + f.length + 1 > limit) {
      out.push(current);
      current = [];
      size = 0;
    }
    current.push(f);
    size += f.length + 1;
  }
  if (current.length) out.push(current);
  return out;
}

/** What to type to see a failure again; a very long one names the whole run instead. */
const again = (/** @type {string} */ command, /** @type {string} */ whole) => (command.length > 600 ? whole : command);

const say = (/** @type {string} */ line) => process.stderr.write(`${line}\n`);

/**
 * Runs one check with its output held back, and shows the end of it only when
 * the check fails.
 * @param {{ name: string, command: string, args: string[], shell?: boolean, reproduce: string, hint?: (output: string) => string | null }} step
 * @param {{ root: string, env: NodeJS.ProcessEnv }} where
 */
function run(step, { root, env }) {
  process.stderr.write(`  ${step.name} ... `);
  const started = Date.now();
  const r = spawnSync(step.command, step.args, { cwd: root, env, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, shell: step.shell ?? false });
  const took = seconds(Date.now() - started);
  if (!r.error && r.status === 0) {
    say(`ok (${took})`);
    return true;
  }
  say(`FAILED (${took})`);
  const output = r.error ? String(r.error) : `${r.stdout ?? ""}\n${r.stderr ?? ""}`;
  for (const line of tail(output)) say(`    ${line}`);
  say(`push guard: refused at "${step.name}". To see it again: ${step.reproduce}`);
  const hint = step.hint?.(output);
  if (hint) say(hint);
  return false;
}

/**
 * Runs lanes of checks side by side, each lane one after the other, and stops them all at the first failure.
 * @param {Array<Array<{ name: string, command: string, args: string[], shell?: boolean, reproduce: string, hint?: (output: string) => string | null }>>} lanes
 * @param {{ root: string, env: NodeJS.ProcessEnv }} where
 */
async function runSideBySide(lanes, { root, env }) {
  /** @type {Set<import("node:child_process").ChildProcess>} */
  const running = new Set();
  let failed = false;
  const one = (/** @type {(typeof lanes)[0][0]} */ step) =>
    new Promise((/** @type {(ok: boolean) => void} */ done) => {
      const started = Date.now();
      const child = spawn(step.command, step.args, { cwd: root, env, shell: step.shell ?? false });
      running.add(child);
      let output = "";
      child.stdout.on("data", (d) => (output += d));
      child.stderr.on("data", (d) => (output += d));
      const end = (/** @type {boolean} */ ok) => {
        running.delete(child);
        if (failed) return done(false);
        say(`  ${step.name} ... ${ok ? "ok" : "FAILED"} (${seconds(Date.now() - started)})`);
        if (ok) return done(true);
        failed = true;
        for (const other of running) other.kill();
        for (const line of tail(output)) say(`    ${line}`);
        say(`push guard: refused at "${step.name}". To see it again: ${step.reproduce}`);
        const hint = step.hint?.(output);
        if (hint) say(hint);
        done(false);
      };
      child.on("error", (error) => ((output += String(error)), end(false)));
      child.on("close", (code) => end(code === 0));
    });
  const lane = async (/** @type {(typeof lanes)[0]} */ steps) => {
    for (const step of steps) if (failed || !(await one(step))) return false;
    return true;
  };
  return (await Promise.all(lanes.map(lane))).every(Boolean);
}

/** Where a check runs: the root of the repository, with nothing git set for the hook. */
function whereChecksRun(/** @type {string} */ root) {
  const env = { ...process.env };
  for (const name of GIT_LOCATORS) delete env[name];
  return { root, env };
}

/** The rules are still short, and their strict lines still strict. */
function rulesHold(/** @type {string} */ root) {
  return run(
    {
      name: "the rules, short and strict",
      command: process.execPath,
      args: [binOf(root, "vitest", "vitest"), "run", RULES_TEST],
      reproduce: `npx vitest run ${RULES_TEST}`,
      hint: () => "A strict rule is reworded, never softened: to change one is his to do. See the table in that test.",
    },
    whereChecksRun(root),
  );
}

/**
 * The checks of an app push, stopping at the first failure: in order on a first try, side by side on a second.
 * @param {Check} plan
 * @param {string} root
 * @param {ReturnType<typeof secondTry>} [second] what is left to ask, when this clone has passed before
 */
export async function runChecks(plan, root, second = null) {
  const where = whereChecksRun(root);
  const node = process.execPath;
  const vitest = binOf(root, "vitest", "vitest");
  const win = process.platform === "win32";
  const started = Date.now();
  const passed = () => (say(`push guard: every check passed (${seconds(Date.now() - started)}).`), true);
  /** The unit tests that reach a file of every one of these lists. */
  const reaching = (/** @type {string} */ name, /** @type {string[][]} */ reach) => {
    const asked = path.join(mkdtempSync(path.join(os.tmpdir(), "push-guard-")), "asked.json");
    process.once("exit", () => rmSync(path.dirname(asked), { recursive: true, force: true }));
    writeFileSync(asked, JSON.stringify({ root, reach }));
    return { name, command: node, args: [path.join(root, RELATED), asked], reproduce: again(`npx vitest related --run --passWithNoTests ${reach[reach.length - 1].join(" ")}`, "npm run test:unit") };
  };
  const typecheck = {
    name: "typecheck",
    command: win ? "npm run typecheck" : "npm",
    args: win ? [] : ["run", "typecheck"],
    shell: win,
    reproduce: "npm run typecheck",
    hint: (/** @type {string} */ out) => {
      const errors = out.split(/\r?\n/).filter((l) => /error TS\d+/.test(l));
      return errors.length && errors.every((l) => /^\.next[\\/]/.test(l))
        ? "Every error is in .next/, which Next generates and which goes stale: rm -rf .next && npx next typegen, then push."
        : null;
    },
  };
  const eslint = binOf(root, "eslint", "eslint");
  const linting = (/** @type {string[]} */ files) =>
    batches(files).map((group) => ({ name: `eslint (${plural(group.length, "file")})`, command: node, args: [eslint, "--no-warn-ignored", ...group], reproduce: again(`npx eslint --no-warn-ignored ${group.join(" ")}`, "npm run lint") }));

  if (second) {
    if (nextTypesMissing(root) && !run({ name: "next typegen (its types were missing)", command: node, args: [binOf(root, "next", "next"), "typegen"], reproduce: "npx next typegen" }, where)) return false;
    const quick = [...STYLESHEET_TESTS, ...LINK_TESTS, ...WORDS_TESTS, ...(second.rules ? [RULES_TEST] : [])];
    const tests = [
      { name: "styles, links and words", command: node, args: [vitest, "run", ...quick], reproduce: `npx vitest run ${quick.join(" ")}` },
      ...(second.related.length && second.since.length ? [reaching("unit tests where the two meet", [second.related, second.since])] : []),
    ];
    return (await runSideBySide([[typecheck], linting(second.lint), tests], where)) && passed();
  }

  if (!run({ name: "stylesheet tests", command: node, args: [vitest, "run", ...STYLESHEET_TESTS], reproduce: `npx vitest run ${STYLESHEET_TESTS.join(" ")}` }, where)) return false;
  if (!run({ name: "links and sitemap", command: node, args: [vitest, "run", ...LINK_TESTS], reproduce: `npx vitest run ${LINK_TESTS.join(" ")}` }, where)) return false;
  if (plan.rules && !rulesHold(root)) return false;
  if (nextTypesMissing(root) && !run({ name: "next typegen (its types were missing)", command: node, args: [binOf(root, "next", "next"), "typegen"], reproduce: "npx next typegen" }, where)) return false;
  if (!run(typecheck, where)) return false;

  for (const step of linting(plan.lint)) if (!run(step, where)) return false;
  if (!plan.lint.length) say("  eslint ... no changed script or source file");

  if (plan.related.length && !run(reaching(`unit tests related to ${plural(plan.related.length, "file")}`, [plan.related]), where)) return false;
  if (!plan.related.length) say("  unit tests ... no changed file that a test can import");
  return passed();
}

/** Where this clone keeps the last commit that passed: inside .git, so it is never committed and each worktree has its own. */
const passFile = (/** @type {string} */ root) => path.resolve(root, gitOut(["rev-parse", "--git-path", "push-guard-passed"], root).trim());

/** Remembers that every check has passed on this commit. Nothing hangs on it: without it the next try is a first one. */
function rememberPass(/** @type {string} */ sha, /** @type {string} */ root) {
  try {
    writeFileSync(passFile(root), `${sha}\n`);
  } catch {
    // The next push checks from the start.
  }
}

/**
 * The files in which the last commit that passed here and this one differ, and whether a catalog among them only gained
 * words. Null when nothing has passed here yet, or when that commit is gone. The two are laid side by side as they stand,
 * so it is the same for a merge and for a rebase.
 * @param {string} head
 * @param {string} root
 */
function sincePass(head, root) {
  try {
    const sha = readFileSync(passFile(root), "utf8").trim();
    if (!/^[0-9a-f]{40,64}$/.test(sha) || git(["cat-file", "-e", `${sha}^{commit}`], root).status !== 0) return null;
    const show = (/** @type {string} */ at, /** @type {string} */ file) => git(["show", `${at}:${file}`], root).stdout ?? "";
    return byNul(gitOut(["diff", "--name-only", "-z", "--no-renames", sha, head], root)).map((file) => ({ file, gained: WORDS.test(file) && onlyGained(show(sha, file), show(head, file)) }));
  } catch {
    return null;
  }
}

/** git hands the refs on stdin; a person running this by hand gets told how. */
async function readStdin() {
  if (process.stdin.isTTY) return null;
  let text = "";
  for await (const chunk of process.stdin) text += chunk;
  return text;
}

/**
 * The hook. Returns the exit code: 0 lets the push go, anything else stops it.
 * @param {string[]} args what git passes: the remote's name, then its address
 */
export async function main(args) {
  const text = await readStdin();
  if (text === null) {
    say("This is git's pre-push hook (.githooks/pre-push). To try it by hand:");
    say("  printf '%s\\n' '<local ref> <local sha> <remote ref> <remote sha>' | node scripts/push-guard.mjs origin");
    return 2;
  }
  const remote = args[0] || "origin";
  const env = process.env;
  try {
    const updates = parseUpdates(text);
    if (!updates.length) return 0;
    // The refusal of main needs nothing from git, so it comes first. The bypass comes after the two checks of what
    // cannot be taken back: something private made public, and an app in readers' hands broken.
    const early = () => {
      const plan = decide({ pushes: updates.map((u) => ({ ...u, files: [] })), env });
      for (const line of plan.lines) say(line);
      return plan.kind === "refuse" ? 1 : 0;
    };
    if (refusesMain(updates, env)) return early();
    const root = gitOut(["rev-parse", "--show-toplevel"], process.cwd()).trim();
    if (!nothingPrivate(updates, root, remote)) return 1;
    if (!appsStillServed(updates, root)) return 1;
    if (env.PURIFY_SKIP_GUARD === "1") return early();
    if (!datesStand(updates, root)) return 1;
    const pushes = updates.map((u) => {
      const files = pushedFiles(u, { cwd: root, remote });
      const peeled = isZero(u.localSha) ? u.localSha : gitOut(["rev-parse", "--verify", "--quiet", `${u.localSha}^{commit}`], root).trim();
      return { remoteRef: u.remoteRef, localSha: peeled, files };
    });
    const found = [...new Set(pushes.filter((p) => p.files.length).map((p) => p.localSha))].flatMap((sha) => docsSpecifiers(sha, root));
    const plan = decide({
      pushes,
      env,
      imported: importedDocs(found),
      installed: TOOLS.every((pkg) => existsSync(path.join(root, "node_modules", pkg, "package.json"))),
      head: gitOut(["rev-parse", "HEAD"], root).trim(),
      dirty: dirtyPaths(root),
      exists: (f) => existsSync(path.join(root, f)),
    });
    for (const line of plan.lines) say(line);
    if (plan.kind === "refuse") return 1;
    if (plan.kind === "allow" || plan.kind === "rules") {
      for (const { sha, file } of plan.json) {
        if (git(["cat-file", "-e", `${sha}:${file}`], root).status !== 0) continue; // deleted by this push
        try {
          JSON.parse(gitOut(["show", `${sha}:${file}`], root));
        } catch (error) {
          say(`push guard: refused. ${file} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
          return 1;
        }
      }
      return plan.kind === "allow" || rulesHold(root) ? 0 : 1;
    }
    const head = gitOut(["rev-parse", "HEAD"], root).trim();
    // main is the website: it is checked from the start each time.
    const since = pushes.some((p) => p.remoteRef === MAIN_REF) ? null : sincePass(head, root);
    if (since && !since.length) {
      say("push guard: this very commit has passed every check here already, so it goes at once.");
      return 0;
    }
    const second = secondTry(plan, since);
    if (second) say(`push guard: a second try. This work passed here before and ${plural(since?.length ?? 0, "file")} changed since: the types whole, the rest where the two meet.`);
    if (!(await runChecks(plan, root, second))) return 1;
    rememberPass(head, root);
    return 0;
  } catch (error) {
    say(`push guard: refused, because it could not finish: ${error instanceof Error ? error.message : String(error)}`);
    say("A guard that cannot check lets nothing through. If this is the guard's own fault, tell the overseer.");
    return 1;
  }
}

/**
 * Nothing private goes into a public repository (scripts/private-check.mjs; CLAUDE.md, "Never write down"): read in each
 * commit this push makes public, its message too, since taking a line out in a later commit leaves it in the history.
 */
function nothingPrivate(/** @type {{ localSha: string }[]} */ updates, /** @type {string} */ root, /** @type {string} */ remote) {
  const shas = [...new Set(updates.map((u) => u.localSha).filter((sha) => !isZero(sha)))];
  const fresh = shas.length ? gitOut(["rev-list", "--no-merges", ...shas, "--not", `--remotes=${remote}`], root).split("\n").filter(Boolean) : [];
  const found = fresh.flatMap((sha) =>
    privatePlaces(gitOut(["show", "--format=", "--unified=0", "--no-color", "--no-ext-diff", sha], root), gitOut(["show", "--no-patch", "--format=%B", sha], root)).map(({ what, where }) => `${what}, in ${where} (${sha.slice(0, 9)})`),
  );
  if (!found.length) return true;
  say("push guard: refused. This repository is public, and these commits would put in it:");
  for (const line of listed([...new Set(found)])) say(line);
  say('Take it out of the commit itself (git commit --amend, or a soft reset), and tell it to him in the chat (CLAUDE.md, "Never write down").');
  say('If the figure or the address is made up, say "made up" on its line.');
  return false;
}

/**
 * The store builds in readers' hands are still served by what main is about to
 * be (scripts/apps-compat.mjs; his word, 2026-11-28: "always ensure the public
 * silent v2.0 on the website doesnt interfere with the mobiles live version").
 * Only a push to main is held to it, and a main from before the check has none.
 */
function appsStillServed(/** @type {{ remoteRef: string; localSha: string }[]} */ updates, /** @type {string} */ root) {
  const script = path.join(root, "scripts", "apps-compat.mjs");
  for (const u of updates) {
    if (u.remoteRef !== MAIN_REF || isZero(u.localSha) || !existsSync(script)) continue;
    say("push guard: main is the website, ahead of the store builds; checking it still serves them (scripts/apps-compat.mjs) ...");
    const r = spawnSync(process.execPath, [script, "--web", u.localSha], { cwd: root, encoding: "utf8" });
    for (const line of `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n")) if (line) say(`  ${line}`);
    if (r.status !== 0) {
      say("push guard: refused. Main would fail an app in readers' hands; see above, mend it, and push again.");
      return false;
    }
  }
  return true;
}

/**
 * The sitemap tells Google the day each page's words changed (scripts/page-dates.mjs), and Google believes it only while
 * it holds: a push to main carries the days of what it changes. Read from the tree the guard stands in, so only when
 * that is what is pushed.
 */
function datesStand(/** @type {{ remoteRef: string; localSha: string }[]} */ updates, /** @type {string} */ root) {
  const script = path.join(root, "scripts", "page-dates.mjs");
  const head = gitOut(["rev-parse", "HEAD"], root).trim();
  if (!updates.some((u) => u.remoteRef === MAIN_REF && u.localSha === head) || !existsSync(script)) return true;
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", script, "--check"], { cwd: root, encoding: "utf8" });
  if (r.status === 0) return true;
  for (const line of `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n")) if (line) say(`  ${line}`);
  say("push guard: refused. Some pages on their way to the website have no day in the sitemap yet; see above, and push again.");
  return false;
}

/** True when node was started on this file (not when a test imports it). */
function startedHere() {
  if (process.argv.includes("--hook")) return true;
  if (!process.argv[1]) return false;
  try {
    const a = realpathSync.native(process.argv[1]);
    const b = realpathSync.native(fileURLToPath(import.meta.url));
    return process.platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b;
  } catch {
    return false;
  }
}

// exitCode, not exit(): on Windows and macOS a write to a pipe or a terminal
// can still be on its way, and exit() would cut the refusal short.
if (startedHere()) {
  main(process.argv.slice(2).filter((a) => a !== "--hook")).then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      say(`push guard: refused, because it failed: ${error instanceof Error ? error.stack : String(error)}`);
      process.exitCode = 1;
    },
  );
}

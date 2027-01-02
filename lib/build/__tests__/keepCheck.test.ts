// Nothing lives only in a chat's machine (the owner's word, 2026-12-17: "look at our other chats. ensure this never
// happens again"; CLAUDE.md). The chat "SSM New Videos" was closed, and its machine wiped, holding the Nigeria film's
// 12:28 cut in a folder in no repository and a layer system never committed in purify-ads; the stop hook it had watched
// this repository alone. scripts/keep-check.mjs, the Stop hook of .claude/settings.json, reads every folder beside the
// checkout as a turn ends and holds the end once while anything there is unsaved.
//
// What would go wrong if this broke: a chat ends its turns with work only in its machine and loses it when it is
// closed; or the hook holds every turn of every chat for nothing, loops, or tells a chat in the middle of a native
// build to commit the 29 trees the build has set aside.

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { check, DAYS, inCloud, looseState, message, repoState } from "@/scripts/keep-check.mjs";

const ROOT = path.resolve(__dirname, "../../..");
const SCRIPT = path.join(ROOT, "scripts/keep-check.mjs");
const CLOUD = { CCR_AGENT_PROXY_ENABLED: "true" };
const DAY = 86_400_000;
const home = fs.mkdtempSync(path.join(os.tmpdir(), "keep-home-"));
afterAll(() => fs.rmSync(home, { recursive: true, force: true }));

const git = (dir: string, ...args: string[]) =>
  execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const write = (file: string, text = "x", ageDays = 0) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  if (ageDays) { const t = new Date(Date.now() - ageDays * DAY); fs.utimesSync(file, t, t); }
};
/** A repository with one commit pushed to its own bare remote. */
const repo = (name: string) => {
  const remote = path.join(home, ".remotes", `${name}.git`), dir = path.join(home, name);
  fs.mkdirSync(remote, { recursive: true });
  execFileSync("git", ["init", "-q", "--bare", remote]);
  fs.mkdirSync(dir, { recursive: true });
  git(dir, "init", "-q", "-b", "main");
  write(path.join(dir, "README.md"), "a repository\n");
  git(dir, "add", "-A"); git(dir, "commit", "-q", "-m", "first");
  git(dir, "remote", "add", "origin", remote); git(dir, "push", "-q", "origin", "main");
  return dir;
};

describe("only in a cloud machine, and never twice in one stop", () => {
  it("knows a cloud machine by the platform's CCR_ variables", () => {
    expect(inCloud(CLOUD)).toBe(true);
    expect(inCloud({ HOME: "C:\\Users\\Leona", PATH: "x" })).toBe(false);
    expect(inCloud(undefined)).toBe(false);
  });
  it("holds nothing on his PC, nor when it has already held this stop", () => {
    write(path.join(home, "loose-a", "notes.md"));
    expect(check({ home, env: {} }).block).toBe(false);
    expect(check({ home, env: CLOUD, active: true }).block).toBe(false);
    expect(check({ home, env: CLOUD }).block).toBe(true);
    fs.rmSync(path.join(home, "loose-a"), { recursive: true });
  });
});

describe("what it names in a cloud machine", () => {
  it("passes a machine where everything is saved", () => {
    repo("clean");
    write(path.join(home, ".hidden", "cache.bin"));
    write(path.join(home, "old-folder", "kept.md"), "x", DAYS + 7);
    expect(check({ home, env: CLOUD })).toEqual({ block: false, lines: [] });
  });

  it("names changes not committed and commits not pushed, in every repository", () => {
    const a = repo("changed");
    write(path.join(a, "new.md"));
    write(path.join(a, "README.md"), "edited\n");
    expect(repoState(a)).toEqual({ busy: false, changed: 2, unpushed: 0 });
    const b = repo("ahead");
    write(path.join(b, "more.md")); git(b, "add", "-A"); git(b, "commit", "-q", "-m", "two");
    write(path.join(b, "again.md")); git(b, "add", "-A"); git(b, "commit", "-q", "-m", "three");
    expect(repoState(b)).toEqual({ busy: false, changed: 0, unpushed: 2 });
    const r = check({ home, env: CLOUD });
    expect(r.block).toBe(true);
    expect(r.lines).toContain(`- ${a}: 2 changes not committed`);
    expect(r.lines).toContain(`- ${b}: 2 commits not pushed`);
    git(a, "add", "-A"); git(a, "commit", "-q", "-m", "saved"); git(a, "push", "-q", "origin", "main");
    git(b, "push", "-q", "origin", "main");
    expect(check({ home, env: CLOUD }).block).toBe(false);
  });

  it("counts work pushed to a keep branch as saved, in a clone that follows one branch only", () => {
    const c = repo("one-branch");
    git(c, "config", "remote.origin.fetch", "+refs/heads/main:refs/remotes/origin/main");
    git(c, "checkout", "-q", "-b", "held/look");
    write(path.join(c, "look.md")); git(c, "add", "-A"); git(c, "commit", "-q", "-m", "held");
    git(c, "checkout", "-q", "main");
    expect(repoState(c).unpushed).toBe(1);
    git(c, "push", "-q", "origin", "held/look:refs/heads/keep/look");
    expect(git(c, "rev-list", "--count", "--branches", "--not", "--remotes").trim()).toBe("1"); // (no record of it here)
    expect(repoState(c).unpushed).toBe(0);
    expect(check({ home, env: CLOUD }).block).toBe(false);
  });

  it("names a folder in no repository with fresh work in it, and a loose file, by how much", () => {
    const f = path.join(home, "purify-nigeria");
    write(path.join(f, "visuals", "source", "core.py"), "print(1)\n");
    write(path.join(f, "visuals", "v6", "cut.mp4"), "x".repeat(3 * 1048576));
    write(path.join(f, "node_modules", "dep", "index.js"));
    write(path.join(f, "old.txt"), "x", DAYS + 2);
    expect(looseState(f, Date.now() - DAYS * DAY)).toEqual({ files: 2, bytes: 9 + 3 * 1048576, whole: true });
    write(path.join(home, "handoff.md"), "the log\n");
    const r = check({ home, env: CLOUD });
    expect(r.lines).toEqual([`- ${path.join(home, "handoff.md")}: changed in ${DAYS} days, in no repository`, `- ${f}: 2 files changed in ${DAYS} days (3 MB), in no repository`]);
    fs.rmSync(f, { recursive: true }); fs.rmSync(path.join(home, "handoff.md"));
  });

  it("says so when a folder is too big to be read whole, and never gives a part as if it were all", () => {
    const f = path.join(home, "pictures");
    for (let n = 0; n < 12; n++) write(path.join(f, `run-${n}`, "look.png"));
    const r = check({ home, env: CLOUD, most: 15 });
    expect(looseState(f, 0, 15)).toMatchObject({ whole: false });
    expect(r.block).toBe(true);
    expect(r.lines[0]).toMatch(/^- .*pictures: at least \d+ files? changed .* too big to be read whole \(15 entries were\)/);
    // (nothing new among what was read is no word that nothing is new)
    expect(check({ home, env: CLOUD, most: 5 }).lines[0]).toMatch(/pictures: nothing new found so far.*too big to be read whole/);
    expect(check({ home, env: CLOUD }).lines[0]).toMatch(/pictures: 12 files changed/);
    fs.rmSync(f, { recursive: true });
  });
  it("reads a folder to its very bottom", () => {
    const f = path.join(home, "deep");
    write(path.join(f, ...Array.from({ length: 14 }, (_, n) => `d${n}`), "kept.md"));
    expect(looseState(f, 0)).toMatchObject({ files: 1, whole: true });
    fs.rmSync(f, { recursive: true });
  });

  it("passes over a repository in the middle of a native build: its set-aside trees are never counted", () => {
    const p = repo("building");
    fs.rmSync(path.join(p, "README.md"));
    fs.mkdirSync(path.join(p, ".native-export-stash"));
    expect(repoState(p).busy).toBe(true);
    expect(check({ home, env: CLOUD }).block).toBe(false);
    fs.rmSync(path.join(p, ".native-export-stash"), { recursive: true });
    expect(check({ home, env: CLOUD }).lines).toEqual([`- ${p}: 1 change not committed`]);
    git(p, "checkout", "--", "README.md");
  });

  it("tells the chat what to do, in the house's words", () => {
    const text = message(["- /home/user/purify-ads: 3 changes not committed"]);
    expect(text).toMatch(/Nothing lives only in a chat's machine/);
    expect(text).toMatch(/keep\/<topic>, which deploys nothing and needs no word from him/);
    expect(text).toMatch(/full-size film/);
    expect(text).not.toMatch(/\u2014/);
  });
});

describe("as the Stop hook runs it", () => {
  const run = (input: string, env: Record<string, string>) => spawnSync(process.execPath, [SCRIPT], { input, env: { NODE_ENV: "test" as const, PATH: process.env.PATH, ...env }, encoding: "utf8" });
  it("lets a turn end at once on his PC", () => {
    const r = run("{}", {});
    expect(r.status).toBe(0);
    expect(r.stderr).toBe("");
  });
  it("lets the turn end when it has already held it once", () => {
    expect(run(JSON.stringify({ stop_hook_active: true }), CLOUD).status).toBe(0);
  });
  it("is wired as the Stop hook, beside the session's start", () => {
    const settings = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude/settings.json"), "utf8"));
    const stop = settings.hooks.Stop.flatMap((h: { hooks: { command: string }[] }) => h.hooks.map((x) => x.command));
    // (by the project's own folder, so a chat that has moved to another folder is still checked)
    expect(stop).toContain('node "${CLAUDE_PROJECT_DIR:-.}/scripts/keep-check.mjs"');
    expect(settings.hooks.SessionStart).toBeTruthy();
  });
});

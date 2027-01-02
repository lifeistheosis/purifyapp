// A build is cut from the very commit its checker read, while others go on pushing to the branch
// (2027-01-01). Each store workflow takes that commit as its input "tree", builds it and no other,
// and says it: on the run's page and on the download's. What would go wrong if this broke: a build
// nobody checked goes to the store, or the page names a commit that is not in the file.
//
// The step that holds it is taken out of the workflow and run here, on a repository made for it.

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

const FILES = [".github/workflows/android-apk.yml", ".github/workflows/ios-release.yml"];
const NAME = "      - name: Name the commit that is built\n";
/** The text after each checkout, up to the next: one for each job. */
const jobs = (file: string) => fs.readFileSync(file, "utf8").split("uses: actions/checkout@").slice(1);
/** The step's own script, as the runner gets it. */
const script = (job: string) => {
  const step = job.slice(job.indexOf(NAME) + NAME.length);
  const body = step.slice(step.indexOf("        run: |\n") + "        run: |\n".length);
  const lines = body.split("\n");
  const end = lines.findIndex((l) => l.trim() !== "" && !l.startsWith("          "));
  return lines.slice(0, end).map((l) => l.slice(10)).join("\n").trim();
};

describe.each(FILES)("%s builds the commit it is given", (file) => {
  const yml = fs.readFileSync(file, "utf8");

  it("takes a commit, and the branch's head when none is given", () => {
    expect(yml).toMatch(/\n {6}tree:\s*\n\s*description:[^\n]*\n\s*type: string\s*\n\s*required: false\n/);
  });

  it("checks that commit out in every job, and names it before anything of it is run", () => {
    const all = jobs(file);
    expect(all).toHaveLength(file.includes("ios") ? 3 : 1);
    for (const job of all) {
      expect(job).toMatch(/^v4\n\s+with:\n\s+ref: \$\{\{ inputs\.tree \}\}\n/);
      // Nothing stands between the checkout and the step but the lines above.
      expect(job.slice(0, job.indexOf(NAME)).match(/- (?:name|uses|run):/g)).toBeNull();
      // The input reaches the script as a value, never as a piece of it.
      expect(script(job)).not.toContain("${{");
    }
    expect(new Set(all.map(script)).size).toBe(1);
  });

  it("names it on the run's page and on every download's", () => {
    expect(yml).toMatch(/\nrun-name: \$\{\{ inputs\.tree && format\('[^']*\{0\}', inputs\.tree\) \|\| '' \}\}\n/);
    const downloads = yml.split("uses: softprops/action-gh-release@").slice(1);
    expect(downloads.length).toBeGreaterThan(0);
    for (const step of downloads) expect(step.slice(0, step.indexOf("files:"))).toMatch(/Built from\s+commit \$\{\{ env\.BUILT \}\}\./);
  });

  it("leaves the build's number to the run", () => {
    expect(yml).toContain(file.includes("ios") ? 'BUILD_NUMBER="${BUILD_NUMBER_INPUT:-${{ github.run_number }}}"' : "ANDROID_VERSION_CODE: ${{ github.run_number }}");
  });
});

describe("the step that names it", () => {
  let dir = "";
  let commit = "";
  const git = (...a: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { encoding: "utf8" }).trim();

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "built-commit-"));
    git("init", "-q");
    git("commit", "-q", "--allow-empty", "--no-verify", "-m", "one");
    commit = git("rev-parse", "HEAD");
    // GitHub's answer, as the test says it.
    fs.mkdirSync(path.join(dir, "bin"));
    fs.writeFileSync(path.join(dir, "bin/gh"), '#!/bin/sh\necho "$*" >> "$ASKED"\n[ -n "$SAYS" ] || exit 1\necho "$SAYS"\n', { mode: 0o755 });
  });
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  const run = (tree: string, says = "ahead") => {
    const at = (name: string) => path.join(dir, name);
    for (const f of ["env", "summary", "asked"]) fs.writeFileSync(at(f), "");
    const env = { ...process.env, PATH: `${at("bin")}:${process.env.PATH}`, TREE: tree, SAYS: says, ASKED: at("asked"), GITHUB_ENV: at("env"), GITHUB_STEP_SUMMARY: at("summary"), GITHUB_REPOSITORY: "o/r", GITHUB_SHA: "f".repeat(40) };
    const done = spawnSync("bash", ["-e", "-c", script(jobs(FILES[0])[0])], { cwd: dir, env, encoding: "utf8" });
    return { ok: done.status === 0, said: done.stdout, env: fs.readFileSync(at("env"), "utf8"), page: fs.readFileSync(at("summary"), "utf8"), asked: fs.readFileSync(at("asked"), "utf8") };
  };

  it("names the head when no commit was asked for, and asks nobody", () => {
    expect(run("")).toMatchObject({ ok: true, env: `BUILT=${commit}\n`, page: `Built from commit ${commit}\n`, asked: "" });
  });

  it("names the commit asked for, which the branch holds", () => {
    for (const says of ["ahead", "identical"]) expect(run(commit, says)).toMatchObject({ ok: true, env: `BUILT=${commit}\n`, page: `Built from commit ${commit}\n` });
    expect(run(commit).asked).toContain(`repos/o/r/compare/${commit}...${"f".repeat(40)}`);
  });

  it("stops at anything but the whole id of what was checked out", () => {
    for (const wrong of [commit.slice(0, 9), "main", ` ${commit}`, "a".repeat(40)]) {
      expect(run(wrong), wrong).toMatchObject({ ok: false, env: "", page: "" });
    }
  });

  it("stops at a commit the branch does not hold, and when GitHub does not say", () => {
    for (const says of ["diverged", "behind", ""]) expect(run(commit, says), says).toMatchObject({ ok: false, env: "", page: "" });
  });
});

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Every small script a page of the website runs carries the page's nonce. The policy (lib/security/headers.ts) only
 * reports for now, so one without it still runs, and each opening of its page writes a row at /api/csp-report: the
 * calendar's did, found on 2026-12-26 before 2.1's website went up. The day the policy is enforced it would not run.
 */

const ROOT = process.cwd();
/** Drawn in the apps alone, whose export has no policy and no nonce. */
const APPS_ALONE = ["components/native/LaunchFrame.tsx"];

function files(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" ? [] : files(rel);
    return e.name.endsWith(".tsx") ? [rel] : [];
  });
}

/** Each <script ...> a file draws, its comments left out. */
const scripts = (code: string) => code.replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, "").match(/<script\b[\s\S]*?\/>/g) ?? [];

describe("a page's own small scripts", () => {
  it("carry the page's nonce, each one", () => {
    const drawn = [...files("app"), ...files("components")].flatMap((f) => scripts(fs.readFileSync(path.join(ROOT, f), "utf8")).map((s) => ({ f, s })));
    const run = drawn.filter(({ s }) => !s.includes("application/ld+json"));
    // The root layout's ten, the calendar's, Discover's and the two consoles'.
    expect(run.length).toBeGreaterThanOrEqual(14);
    expect(run.filter(({ f, s }) => !/\bnonce=\{nonce\}/.test(s) && !APPS_ALONE.includes(f)).map(({ f }) => f)).toEqual([]);
  });
});

// A local export compiles afresh (2026-12-18). `next build` keeps Turbopack's compiled modules on disk
// (.next/cache/turbopack) and reused them: an export cut from the branch's head at 22:28 carried a stylesheet
// older than 17:40, its JavaScript current but app/globals.css as it stood hours before. A walk of such an export
// walks styles that are not the code's. scripts/native-build.mjs now removes the folder before it builds.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const src = readFileSync(join(process.cwd(), "scripts/native-build.mjs"), "utf8");

describe("a native export", () => {
  it("removes Turbopack's compiled modules before it builds, so nothing it walks is older than the code", () => {
    const clear = src.indexOf('fs.rmSync(path.join(ROOT, ".next", "cache", "turbopack"), { recursive: true, force: true });');
    const build = src.indexOf('await buildWithTheWebsiteSetAside("next build"');
    expect(clear).toBeGreaterThan(0);
    expect(build).toBeGreaterThan(clear);
  });
});

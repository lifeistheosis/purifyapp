// A screen that failed only because the website changed under it (2.0, his
// word of 2026-11-29: "mid showcase it hits a wall and then refreshes and
// fixes itself (fix it so that there is no hit a wall bug)"). What a reader
// would notice if this broke: "We hit a wall." after a silent drop, where a
// load of the page would have brought the new build; or a page that reloads
// without end.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { isStaleBuildError, mayReload, RELOAD_WINDOW_MS, reloadKey } from "@/lib/errors/staleBuild";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("a part of the website's code that did not come", () => {
  it("is told from any other failure", () => {
    expect(isStaleBuildError(Object.assign(new Error("Loading chunk 4821 failed."), { name: "ChunkLoadError" }))).toBe(true);
    expect(isStaleBuildError(new Error("Loading chunk app/plans/page-3f2a failed. (error: https://purifyapp.net/_next/static/chunks/x.js)"))).toBe(true);
    expect(isStaleBuildError(new Error("Loading CSS chunk 77 failed."))).toBe(true);
    expect(isStaleBuildError(new TypeError("Failed to fetch dynamically imported module: https://purifyapp.net/_next/static/chunks/a.js"))).toBe(true);
    expect(isStaleBuildError(new TypeError("Importing a module script failed."))).toBe(true);
    expect(isStaleBuildError(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(false);
    expect(isStaleBuildError(null)).toBe(false);
    expect(isStaleBuildError("Loading chunk 1 failed")).toBe(false);
  });

  it("loads the page again once a minute at most", () => {
    expect(mayReload(10_000, null)).toBe(true);
    expect(mayReload(10_000, 9_000)).toBe(false);
    expect(mayReload(10_000 + RELOAD_WINDOW_MS + 1, 10_000)).toBe(true);
    expect(mayReload(5_000, 10_000)).toBe(true);
    expect(reloadKey("/plans")).toBe("purify:stale-reload:/plans");
  });

  it("loads the page again from the error screen, and shows the wall only otherwise", () => {
    const screen = read("app/error.tsx");
    expect(screen).toContain("isStaleBuildError(error)");
    expect(screen).toContain("window.location.reload()");
    expect(screen).toMatch(/if \(reloading\) return <main className="min-h-screen bg-night" aria-busy="true" \/>;/);
  });

  it("tells the server which build a move comes from, on the website only", () => {
    const config = read("next.config.ts");
    expect(config).toContain("...(process.env.RENDER_GIT_COMMIT ? { deploymentId: process.env.RENDER_GIT_COMMIT } : {}),");
    // The apps' export is one build each: the id is in the website's branch alone.
    const native = config.slice(config.indexOf("const nextConfig"), config.indexOf(": {\n      ...AGENT_RULES,\n      // BUILD MEMORY"));
    expect(native).not.toContain("deploymentId");
  });
});

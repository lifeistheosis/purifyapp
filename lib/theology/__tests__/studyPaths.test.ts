// Theology's four ways in the sitemap (2.0): every entry file of each
// section has its page listed, read from the folder, with no list to keep.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { studyPaths } from "@/lib/theology/studyPaths";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const slugs = (dir: string) =>
  fs
    .readdirSync(path.join(ROOT, "data", dir))
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => f.replace(/\.json$/, ""));

describe("Theology's pages in the sitemap", () => {
  const paths = new Set(studyPaths());
  for (const [dir, route] of [
    ["theology", "/theology"],
    ["topics", "/topics"],
    ["heresies", "/heresies"],
    ["apologetics", "/apologetics"],
  ] as const) {
    it(`lists ${route} and every file of data/${dir}`, () => {
      expect(paths.has(route)).toBe(true);
      for (const slug of slugs(dir)) expect(paths.has(`${route}/${slug}`), `${route}/${slug}`).toBe(true);
    });
  }
  it("is wired into app/sitemap.ts", () => {
    expect(fs.readFileSync(path.join(ROOT, "app", "sitemap.ts"), "utf8")).toContain("studyPaths()");
  });
});

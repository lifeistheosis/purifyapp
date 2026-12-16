import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { problems, SITE, ADMIN, faceOf } from "../../../scripts/fonts/google-fonts.mjs";

// His word, 2026-12-16: "Fix the fonts". Render's build failed twice in two days fetching Lora from Google Fonts, so
// the website's and the admin's faces are kept in the project (app/fonts/google, app/admin/fonts/google) and set by
// next/font/local with Google's own rules. These hold that: no build asks Google, and the copies are the list's.
const ROOT = process.cwd();
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
const walk = (dir: string): string[] =>
  readdirSync(join(ROOT, dir)).flatMap((n) => {
    const p = join(dir, n);
    return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
  });

describe("the Google faces, kept in the project", () => {
  it("are what the faces' list says, each file the one Google served, nothing changed by hand", () => {
    expect(problems()).toEqual([]);
  });

  it("are asked of Google by nothing a build reads", () => {
    const code = ["app", "components", "lib"].flatMap(walk).filter((f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f) && !f.includes("__tests__"));
    expect(code.filter((f) => /from ["']next\/font\/google["']/.test(read(f)))).toEqual([]);
  });

  it("are set where they always were: the website's on every page, the admin's under /admin alone", () => {
    expect(read("app/layout.tsx")).toContain('import "./fonts/google";');
    expect(read("app/admin/layout.tsx")).toContain('import { ADMIN_FACES } from "./fonts/google";');
    // The admin's stay in the tree scripts/native-build.mjs keeps out of the apps.
    expect(ADMIN.dir.startsWith("app/admin/")).toBe(true);
  });

  it("give every face its variable as next/font/google did, with its fallback", () => {
    const css = read("app/fonts/google/faces.css");
    for (const f of SITE.faces.map(faceOf)) {
      expect(css).toContain(`${f.variable}: "${f.family}", "${f.family} Fallback";`);
      expect(css).toContain(`font-family: "${f.family} Fallback"; src: local("${f.metrics.fallbackFont}");`);
    }
  });

  it("preload what they always preloaded: the Latin parts of DM Sans, DM Serif Display and Lora, nothing else", () => {
    const preloaded = (JSON.parse(read("app/fonts/google/fonts.json")).faces as { family: string; parts: { subset: string; preload: boolean }[] }[])
      .flatMap((f) => f.parts.filter((p) => p.preload).map((p) => `${f.family} ${p.subset}`))
      .sort();
    expect(preloaded).toEqual(["DM Sans latin", "DM Sans latin-ext", "DM Serif Display latin", "DM Serif Display latin-ext", "Lora latin", "Lora latin-ext"]);
  });
});

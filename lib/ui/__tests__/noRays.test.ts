// No light rays (CLAUDE.md, the owner's word of 2026-11-08). A burst of
// separate beams behind a thing, a repeating conic gradient, is vibe-coded AI
// slop: he caught it behind the Pantocrator in the 1.8 promo's edit frames,
// then had the app's own two taken out (the Dome light banner and the gift
// box's opening). Light is a soft pool or nothing, everywhere the app draws.
// scripts/mock-check.mjs holds mockups to the same, and
// lib/marketing/__tests__/promoLooks.test.ts the promo.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { bandOf } from "@/components/community/profile/art/band";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const ROOTS = ["app", "components", "lib"];
const KINDS = /\.(css|tsx?|mjs)$/;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "__tests__") continue;
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) walk(file, out);
    else if (KINDS.test(name)) out.push(file);
  }
  return out;
}

describe("no light rays in the app", () => {
  const files = ROOTS.flatMap((r) => walk(path.join(ROOT, r)));

  it("reads the app's code", () => {
    expect(files.length).toBeGreaterThan(500);
  });

  it("draws no repeating conic gradient anywhere", () => {
    const found = files.filter((f) => /repeating-conic-gradient/.test(readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));
    expect(found).toEqual([]);
  });

  // White rays turning from above until 2026-11-08, a pool of soft light after that; since N41 the cloth's own threads
  // turn white from the top down, and nothing shines past them (components/community/profile/art/band.ts).
  it("the Dome light banner is its cloth's threads, lit from above, keeping its id so a chosen banner stays chosen", () => {
    const { lit } = bandOf({ bannerColor: "#7d1d27", themePrimary: null, themeAccent: null, bannerMotion: "rays" });
    const drawn = decodeURIComponent((lit!.rest as { backgroundImage: string }).backgroundImage);
    expect(lit!.light).toBe("rays");
    expect(drawn).toMatch(/<linearGradient[^>]*x1='0'[^>]*x2='0'/);
    expect(drawn).not.toMatch(/radialGradient|conic/);
    expect(readFileSync(path.join(ROOT, "lib/profile/cosmetics.ts"), "utf8")).toContain('"rays"');
  });

  // Until 2.1 it opened in a flood of light, with embers and a mandorla. He asked for it anew on 2026-12-26.
  it("the gift box opens with no light at all: nothing behind it, nothing on it, nothing blurred", () => {
    const css = readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
    const from = css.indexOf("/* ── Gift box ─");
    const styles = css.slice(from, css.indexOf("\n/* ── ", from + 10));
    expect(styles.length).toBeGreaterThan(4000);
    const box = ["GiftBox", "TiedBox"].map((f) => readFileSync(path.join(ROOT, `components/gifts/${f}.tsx`), "utf8")).join("\n");
    const code = (styles + box).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code).not.toMatch(/radial-gradient|conic-gradient|blur\(|backdrop-filter|mix-blend|gift-(flood|ember|mandorla|rays)/);
  });
});

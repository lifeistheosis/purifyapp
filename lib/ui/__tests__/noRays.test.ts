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

  it("the Dome light banner is a soft light from above, keeping its id so a chosen banner stays chosen", () => {
    const css = readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
    const dome = css.slice(css.indexOf(".banner-motion-rays::before {"), css.indexOf(".banner-motion-rays::after"));
    expect(dome).toContain("radial-gradient(closest-side");
    expect(dome).toContain("animation: bm-dome");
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

// The tour's quiet and its moves, on every screen. On a computer first (his word, 2026-11-29: "the take
// the tour system is laggy on pc"): the quiet over the page greyed what was behind it with a backdrop
// filter, which is drawn again over the whole screen on every frame the page or the light moves; through
// the seven stops of 1.9 at 1402 by 886 that was 135 frames over 25ms, and 45 with a plain dark. Then on a
// phone (build 108 note 5, his word of 2026-12-06: "the tour is buggy overrall and laggy"): the Android web
// view drops frames under such a filter, as the house found under the gift box and the verse card, so the
// quiet only darkens everywhere and the night lifts away without a blur; and between two pages of the story
// the screen goes to the night (the dip), opacity alone.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { DIP_LIFT_MS, DIP_MS } from "@/lib/whatsNew/tourDom";

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

/** The body of the block that opens at the first `{` after `from`, braces balanced. */
function blockAt(from: number): string {
  const open = css.indexOf("{", from);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error("unbalanced block");
}

/** The tour's block of app/globals.css, comments taken out. */
function tourBlock(): string {
  const from = css.indexOf("/* ── What's New: the tour (1.8)");
  expect(from).toBeGreaterThanOrEqual(0);
  // The tour's block ends where the next section begins, as lib/whatsNew/__tests__/tourLook.test.ts cuts it.
  const to = css.indexOf("/* Emoji and symbols in readers' own words", from);
  expect(to).toBeGreaterThan(from);
  return css.slice(from, to).replace(/\/\*[\s\S]*?\*\//g, "");
}

/** The body of the rule whose head is exactly `head`, inside `within`. */
function rule(within: string, head: string): string {
  const at = within.indexOf(`${head} {`);
  expect(at, head).toBeGreaterThanOrEqual(0);
  const open = within.indexOf("{", at);
  return within.slice(open + 1, within.indexOf("}", open));
}

function keyframes(name: string): string {
  const at = css.indexOf(`@keyframes ${name} {`);
  expect(at, name).toBeGreaterThanOrEqual(0);
  return blockAt(at);
}

/** Milliseconds of the first duration in an animation or transition value. */
function ms(value: string): number {
  const m = /(\d+)ms/.exec(value);
  expect(m, value).not.toBeNull();
  return Number(m![1]);
}

describe("the tour's quiet, on every screen", () => {
  it("only darkens: no filter greys the page, as it comes, while it stands or as it goes", () => {
    const block = tourBlock();
    expect(block).not.toMatch(/backdrop-filter/);
    expect(block).not.toMatch(/@supports \(backdrop-filter/);
    const shown = rule(block, ".tour-hush[data-shown] .tour-hush-veil");
    expect(shown).toContain("background: rgb(0 0 0 / 0.6);");
    expect(shown).toContain("animation: tour-hush-dark ");
    expect(keyframes("tour-hush-dark")).not.toContain("filter");
    const leaving = rule(block, ".tour-root[data-exiting] .tour-hush-veil");
    expect(leaving).toContain("background: transparent;");
    expect(leaving).not.toMatch(/filter/);
  });

  it("is no longer held apart for a computer: one rule for every screen", () => {
    const head = "@media (hover: hover) and (pointer: fine)";
    for (let at = css.indexOf(head); at >= 0; at = css.indexOf(head, at + 1)) {
      expect(blockAt(at), "a computer-only rule for the tour's quiet").not.toContain(".tour-hush-veil");
    }
  });

  it("lifts the night away without a blur, its words gone before the night", () => {
    const block = tourBlock();
    const night = rule(block, ".tour-night[data-leaving]");
    const words = rule(block, ".tour-night[data-leaving] > *");
    expect(words).toContain("animation: tour-lift-clear ");
    // Filmed on the export for build 108: the night went first and Welcome back stood over Today.
    expect(ms(words)).toBeLessThan(ms(night) / 2 + 1);
    const clear = keyframes("tour-lift-clear");
    expect(clear).toContain("opacity: 0;");
    expect(clear).not.toContain("filter");
    expect(css).not.toContain("@keyframes tour-lift {");
  });
});

describe("the night between two pages of the story", () => {
  it("is drawn by opacity alone, at the engine's own lengths, and never takes a tap", () => {
    const block = tourBlock();
    const dip = rule(block, ".tour-dip");
    expect(dip).toContain("pointer-events: none;");
    expect(dip).toContain("background: var(--color-night);");
    expect(dip).toContain("opacity: 0;");
    expect(dip).toMatch(/transition: opacity \d+ms var\(--ease-house\);/);
    expect(ms(dip)).toBe(DIP_LIFT_MS);
    const on = rule(block, ".tour-root[data-dip] .tour-dip");
    expect(on).toContain("opacity: 1;");
    expect(ms(on)).toBe(DIP_MS);
  });

  it("goes with the rest at Skip, and stands still with Purify's motion off", () => {
    const block = tourBlock();
    expect(block).toMatch(/\.tour-root\[data-exiting\] \.tour-dip,[^{]*\{\s*opacity: 0;/);
    expect(block).toMatch(/:where\(\[data-motion="reduce"\]\) \.tour-dip,/);
  });
});

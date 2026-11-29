// The tour on a computer (his word, 2026-11-29: "the take the tour system is laggy on pc"). The quiet
// over the page greyed what was behind it with a backdrop filter, which is drawn again over the whole
// screen on every frame the page or the light moves; through the seven stops of 1.9 at 1402 by 886 that
// was 135 frames over 25ms, and 45 with a plain dark. On a computer the quiet only darkens, as it already
// did where a web view cannot grey, and the night lifts away without a blur. Phones keep the grey.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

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

/** The body of the rule whose head is exactly `head`, inside `within`. */
function rule(within: string, head: string): string {
  const at = within.indexOf(`${head} {`);
  expect(at, head).toBeGreaterThanOrEqual(0);
  const open = within.indexOf("{", at);
  return within.slice(open + 1, within.indexOf("}", open));
}

/** Every `@media (hover: hover) and (pointer: fine)` block that speaks of the tour's quiet. */
function computerBlock(): string {
  const head = "@media (hover: hover) and (pointer: fine)";
  for (let at = css.indexOf(head); at >= 0; at = css.indexOf(head, at + 1)) {
    const body = blockAt(at);
    if (body.includes(".tour-hush-veil")) return body;
  }
  throw new Error("no computer block for the tour's quiet");
}

function keyframes(name: string): string {
  const at = css.indexOf(`@keyframes ${name} {`);
  expect(at, name).toBeGreaterThanOrEqual(0);
  return blockAt(at);
}

describe("the tour's quiet on a computer", () => {
  it("only darkens: no filter greys the page, in it, as it comes or as it goes", () => {
    const block = computerBlock();
    const shown = rule(block, ".tour-hush[data-shown] .tour-hush-veil");
    expect(shown).toMatch(/(^|[^-])backdrop-filter: none;/);
    expect(shown).toContain("-webkit-backdrop-filter: none;");
    expect(shown).toContain("animation-name: tour-hush-dark;");
    expect(keyframes("tour-hush-dark")).not.toContain("filter");

    const leaving = rule(block, ".tour-root[data-exiting] .tour-hush-veil");
    expect(leaving).toMatch(/(^|[^-])backdrop-filter: none;/);
    expect(leaving).not.toMatch(/transition:[^;]*filter/);
  });

  it("lifts the night away without a blur", () => {
    expect(rule(computerBlock(), ".tour-night[data-leaving] > *")).toContain("animation-name: tour-lift-clear;");
    const clear = keyframes("tour-lift-clear");
    expect(clear).toContain("opacity: 0;");
    expect(clear).not.toContain("filter");
  });

  it("keeps the grey on a phone", () => {
    const at = css.indexOf("@supports (backdrop-filter: grayscale(1))");
    expect(at).toBeGreaterThanOrEqual(0);
    expect(rule(blockAt(at), ".tour-hush[data-shown] .tour-hush-veil")).toContain("backdrop-filter: grayscale(1) brightness(0.42);");
  });
});

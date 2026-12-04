import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const STRIP = readFileSync(path.resolve(__dirname, "..", "..", "..", "components/admin/AttentionStrip.tsx"), "utf8");

/**
 * The quiet line above Money's name ("Nothing is broken. 8 checks passed.
 * checked just now") moved the page on his phone (his word, 2026-12-04: "the
 * checks passed notification moves the whole entire UI down"): its clock
 * wrapped to a second line, and the skeleton before it stood taller than the
 * line. Checking or clear, it is now one fixed row that cannot wrap.
 */
describe("the quiet line holds one fixed row", () => {
  const row = /const QUIET_ROW =\s*"([^"]+)"/.exec(STRIP)?.[1] ?? "";
  const checking = STRIP.slice(STRIP.indexOf('summary.state === "checking"'), STRIP.indexOf('summary.state === "clear"'));
  const clear = STRIP.slice(STRIP.indexOf('summary.state === "clear"'), STRIP.indexOf("const worst"));

  it("is a fixed height that never wraps", () => {
    expect(row).toMatch(/(^|\s)h-5(\s|$)/);
    expect(row).toMatch(/whitespace-nowrap/);
    expect(row).toMatch(/overflow-hidden/);
    expect(row).not.toMatch(/flex-wrap|min-h-/);
  });

  it("is the same row checking and clear", () => {
    expect(checking).toContain("className={QUIET_ROW}");
    expect(clear).toContain("className={QUIET_ROW}");
    // The skeleton fits inside the row, as the line's own text does.
    const h = Number(/<Skeleton[^>]*\bh=\{(\d+)\}/.exec(checking)?.[1] ?? "99");
    expect(h).toBeLessThanOrEqual(16);
  });

  it("cuts the clock short before the sentence", () => {
    expect(clear).toMatch(/<span role="status" className="shrink-0">/);
    expect(clear).toMatch(/className="min-w-0 truncate">\{h\.meta\}/);
  });
});

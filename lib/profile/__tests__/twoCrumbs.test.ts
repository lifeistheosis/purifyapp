// Two crumbs round 1's checker found (2026-12-27): a sample of a name's colour under 4.5 to 1, and a tile's word cut at its end.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { cn } from "@/lib/cn";

const css = readFileSync("app/globals.css", "utf8");
const shelf = readFileSync("components/you/KeptShelf.tsx", "utf8");
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

describe("the two crumbs", () => {
  // The lightest ground a sample stands on: Monastery's, in the editor.
  const ground = "#171e2b";
  const names = [...css.matchAll(/^\.name-color-(\w+) \{ (?:color|background-image): ([^}]+)\}/gm)];
  it("finds the eleven colours of a name", () => expect(names).toHaveLength(11));
  it.each(names.map((m) => [m[1]!, m[2]!]))("%s reads at 4.5 to 1 in every shade", (_, value) => {
    for (const [shade] of value.matchAll(/#[0-9a-f]{6}/g)) expect((light(shade) + 0.05) / (light(ground) + 0.05), shade).toBeGreaterThanOrEqual(4.5);
  });

  it("draws a word of ten letters smaller, and a name of two short words as it was", () => {
    const rule = new RegExp(shelf.match(/const LONG_WORD = \/(.+)\/u;/)![1]!, "u");
    expect(["წმინდანები", "საკითხავები"].every((w) => rule.test(w))).toBe(true);
    expect(["Saints", "Mga sulatin", "მუხლები"].some((w) => rule.test(w))).toBe(false);
  });

  it("keeps the name's line height beside its size", () => {
    // The class merge drops a leading that stands before a size, and every tile's name then stood 3px higher.
    const [, first, last] = shelf.match(/cn\("([^"]+)", LONG_WORD\.test\(name\) \? "text-\[14px\]" : "text-\[16px\]", "([^"]+)"\)/)!;
    for (const size of ["text-[14px]", "text-[16px]"]) expect(cn(first, size, last).split(" ")).toEqual(expect.arrayContaining([size, "leading-[1.15]"]));
  });
});

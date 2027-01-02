// Build 103 note 3, the owner, 2026-12-05: "everytime the plus window comes up
// its laggy". Tapping Plus drew the whole sheet inside the tap, all fourteen
// parts, the reviews and the plans (about 700 pieces), and at a phone's speed
// the tap held the phone 0.18 to 0.22s, 0.2 to 0.32s the first time. It
// now rises with its first screen and draws the rest once it has risen
// (lib/premium/sheetParts.ts). Each test here fails on the code of build 103.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { PLUS_ROWS, rowsHere } from "../plusRows";
import { FIRST_PARTS, PARTS_A_STEP, nextParts } from "../sheetParts";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

/** The source of one function, from its name to the next export. */
function fn(file: string, name: string): string {
  const text = read(file);
  const at = text.indexOf(`function ${name}(`);
  expect(at, `${name} in ${file}`).toBeGreaterThan(-1);
  const end = text.indexOf("\nexport ", at + 1);
  return text.slice(at, end === -1 ? undefined : end);
}

describe("the parts the Plus sheet rises with", () => {
  it("are the first screen's two, never the whole list", () => {
    for (const desktopApp of [false, true]) {
      const total = rowsHere(PLUS_ROWS, { desktopApp }).length;
      expect(total).toBeGreaterThan(FIRST_PARTS * 3);
    }
    expect(FIRST_PARTS).toBe(2);
  });

  it("grow a step at a time to all of them, and never past", () => {
    const total = rowsHere(PLUS_ROWS, { desktopApp: false }).length;
    const steps = [FIRST_PARTS];
    while (steps.at(-1)! < total) steps.push(nextParts(steps.at(-1)!, total));
    expect(steps.at(-1)).toBe(total);
    expect(steps.length - 1).toBe(Math.ceil((total - FIRST_PARTS) / PARTS_A_STEP));
    expect(nextParts(total, total)).toBe(total);
  });

  it("are counted from each opening, the first step once the sheet has risen, the rest when the phone is free", () => {
    const hook = fn("lib/premium/sheetParts.ts", "useSheetParts");
    // Reset in the drawing that opens it, not in an effect after it: the tap never draws more than the first screen.
    expect(hook).toMatch(/if \(open !== wasOpen\) \{[\s\S]*?if \(open\) setShown\(FIRST_PARTS\)/);
    expect(hook).toMatch(/setTimeout\(grow, SHEET_RISE_MS\)/);
    expect(hook).toMatch(/return whenFree\(grow\)/);
    expect(hook).toMatch(/startTransition\(/);
  });
});

describe("the upgrade sheet", () => {
  const sheet = fn("components/billing/UpgradeModal.tsx", "UpgradeSheet");

  it("draws only the parts shown", () => {
    expect(sheet).toMatch(/useSheetParts\(feature !== null && !done, partsTotal\)/);
    expect(sheet).toMatch(/<PlusParts lead=\{feature\} upTo=\{parts\}/);
  });

  it("draws the library and the reviews after the last part, not in the tap", () => {
    // (The library a computer shows at the left is hidden on a phone, and its picture is asked for only where it is seen.)
    const after = /\{allParts \? \(\s*<>([\s\S]*?)<\/>\s*\) : null\}/.exec(sheet)?.[1] ?? "";
    expect(after).toMatch(/<KeptCard className="[^"]*\blg:hidden" \/>/);
    expect(after).toContain("<PlusReviews ");
    expect(sheet.match(/<PlusReviews /g)).toHaveLength(1);
    expect(sheet.match(/<KeptCard /g)).toHaveLength(2);
    expect(sheet).toMatch(/<KeptCard fills className="hidden [^"]*\blg:flex" \/>/);
    expect(fn("components/billing/KeptPaywall.tsx", "KeptCard")).toContain('loading="lazy"');
  });

  it("holds a screen's height until every part stands, so it rises at the height it keeps", () => {
    expect(sheet).toMatch(/className=\{allParts \? undefined : "min-h-\[100dvh\]"\}/);
  });

  it("is held to the wall's own count: it slices by upTo, and a tile's width is settled from the whole list", () => {
    const list = fn("components/billing/PlusParts.tsx", "PlusParts");
    expect(list).toContain("rows.slice(0, Math.min(upTo ?? rows.length, now)).map((row, i) => (");
    // Settled from all of them, so a tile drawn in the first step is as wide as it will stay.
    expect(list).toContain("const sizes = tileSizes(rows.map((r) => r.id), led);");
    // What stays free is the dock's, just above Join Plus, and is said once there (2.1, the fifty, 44).
    expect(list).not.toContain('t("plus.general.keep")');
  });
});

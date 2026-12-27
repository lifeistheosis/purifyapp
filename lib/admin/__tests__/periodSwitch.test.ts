import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The period switches are 44px on a phone (his word, 2026-12-14: "yes make the period buttons 44px"). Segmented's
 * `tall` asked for it with Tailwind's min-h-11, which never applied: app/admin/admin-theme.css is unlayered, so its
 * own `.adm .adm-seg-btn { min-height: 38px }` on a touch screen beat the utility class, and the Map's Now, Today,
 * 7 days and 30 days measured 38px (checkMock, 2026-12-14). The height is the sheet's own now; the walk of
 * app/admin/live-preview?tab=map measures it.
 */

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
const css = read("app/admin/admin-theme.css");
const parts = read("components/admin/daily/parts.tsx");

describe("the period switches on a phone", () => {
  it("are 44px tall on a touch screen, set by the admin's own sheet", () => {
    const coarse = css.match(/@media \(pointer: coarse\) \{[\s\S]*?\n\}/g) ?? [];
    expect(coarse.some((block) => /\.adm \.adm-seg-btn\.adm-seg-tall \{\s*min-height: 44px;\s*min-width: 44px;\s*\}/.test(block))).toBe(true);
  });

  it("wear that class when tall, not a utility class the sheet beats", () => {
    expect(parts).toContain('(tall ? " adm-seg-tall" : "")');
    expect(parts).not.toMatch(/tall \? " min-h-11/);
  });

  it("are the tall switch on Traffic, the Map and Money", () => {
    expect(read("components/admin/tabs/TrafficViews.tsx").match(/label="Period"[^\n]*stretch tall/g)).toHaveLength(2);
    expect(read("components/admin/tabs/MoneyOverviewTab.tsx")).toMatch(/<Segmented<MoneyPeriod>[\s\S]{0,300}?stretch="words"\s+tall/);
  });
});

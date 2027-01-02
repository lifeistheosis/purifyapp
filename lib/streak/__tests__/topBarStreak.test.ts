// The streak at the top right (2.0). His word, 2026-12-05: "also bring back the streak on the app
// (yes technically we still have the streak but put it visually on the top right and we will work on
// the streak system based off what I tell you", and his yes to the drawing
// (docs/plans/v2.0/streak-top/). How the streak counts is unchanged until he says how. Every test
// here fails on build 106's code.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const STREAK = code("components/streak/TopBarStreak.tsx");

describe("the streak at the top right", () => {
  it("stands first in the one bar's row, before the Premium pill, the same on every tab", () => {
    const bar = code("components/mobile/MobileHeader.tsx");
    expect(bar).toContain('import { TopBarStreak } from "@/components/streak/TopBarStreak";');
    const row = bar.indexOf("data-tab-actions");
    expect(bar.indexOf("<TopBarStreak />")).toBeGreaterThan(row);
    expect(bar.indexOf("<TopBarStreak />")).toBeLessThan(bar.indexOf("<MobilePremiumButton"));
  });

  it("is the flame of the reader's tier and the day's count, a 44px target that opens the streak's sheet", () => {
    expect(STREAK).toContain("<StreakFlame size={20} state={state} tier={tier} />");
    expect(STREAK).toContain("const tier = tierLevel(Math.max(days, 1));");
    expect(STREAK).toContain('aria-label={view.current > 0 ? tn("streak.count", view.current) : t("streak.title")}');
    expect(STREAK).toContain('aria-haspopup="dialog"');
    expect(STREAK).toMatch(/className="[^"]*\bh-11 min-w-11\b[^"]*"/);
    expect(STREAK).toContain("<StreakSheet open={open} onClose={() => setOpen(false)} />");
  });

  // The fifty, 14 (his yes of 2026-12-14): a lapsed reader saw "0" beside the flame and "0 days in a row"
  // in its sheet. The grey flame alone, and the sheet says how to begin again.
  it("shows no zero once a streak has lapsed, by the flame or in its sheet", () => {
    // Before the flame leaps the bar still shows the days before today, and on the very first day there are none.
    expect(STREAK).toContain("const days = waits ? view.current - 1 : view.current;");
    expect(STREAK).toContain('{days > 0 ? <span className={state === "lit" ? "text-paper" : "text-paper/75"}>{days}</span> : null}');
    const sheet = read("components/streak/StreakSheet.tsx");
    expect(sheet).toMatch(/\{view\.current > 0 \? \(\s*<>\s*<Count days=\{view\.current\}/);
    expect(sheet).toContain('seen.current > 0 ? "streak.notYet" : "streak.start"');
  });

  it("is lit once today is kept, waits while the streak is going, and is out once it is gone; nothing before a first day", () => {
    // `waits` is the moment before the flame leaps, when the day has just been kept.
    expect(STREAK).toContain('const state = view.keptToday && !waits ? "lit" : view.current > 0 ? "pending" : "out";');
    expect(STREAK).toContain("if (view.best === 0 && !view.keptToday) return null;");
  });

  it("holds its room until the streak is read, where the device keeps a kept day, so the title never moves", () => {
    expect(STREAK).toMatch(/if \(!view\.ready\) return <span aria-hidden data-bar-streak-hold="" className="hidden h-11 w-\[52px\] \[html\[data-kept\]_&\]:inline-block" \/>;/);
    // The mark it reads is set before the first paint (lib/streak/streakPrepaint.ts).
    expect(read("lib/streak/streakPrepaint.ts")).toContain("document.documentElement.setAttribute('data-kept','')");
  });

  it("leaves Today, each thing once: the rope stays on the You tab, and the evening has one line, by what keeps the day", () => {
    const today = code("components/today/TodayMobileV3.tsx");
    expect(today).not.toMatch(/StreakRow|StreakAtRisk/);
    // From six in the evening, a streak going and the day not kept: said beside Begin, which keeps it.
    const first = code("components/today/FirstScreen.tsx");
    expect(first).toMatch(/\{app && atRisk \? \(\s*<span data-flame="">[\s\S]{0,200}\{t\("todayNew\.keepsFlame"\)\}/);
    expect(first.match(/todayNew\.keepsFlame/g)).toHaveLength(1);
    expect(read("components/you/LifeKept.tsx")).toContain('import { StreakRope } from "@/components/today/StreakRow";');
  });
});

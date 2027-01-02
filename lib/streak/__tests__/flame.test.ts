// The streak's flame, moving (his word of January 1, 2027: "make a high retention animation on the flame for when it's
// completed, going to die out, and static"). What holds it to his rules: nothing shines behind it, it stands still for a
// reader who asked for less motion, it leaps once for a day, and it keeps the phone's battery.

import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const read = (f: string) => readFileSync(f, "utf8");
const bare = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const flame = bare(read("components/streak/flame.css"));
const sheet = bare(read("components/streak/streak-sheet.css"));
/** Each movement by its name, with all it changes. */
const moves = (css: string) => [...css.matchAll(/@keyframes ([\w-]+) \{([\s\S]*?)\n\}/g)].map((m) => ({ name: m[1], body: m[2] }));

describe("the flame", () => {
  it("has nothing that shines behind it", () => {
    for (const f of ["components/streak/flame.css", "components/streak/streak-sheet.css", "components/streak/StreakFlame.tsx", "components/streak/LivingFlame.tsx", "components/streak/StreakSheet.tsx"])
      expect(bare(read(f)).replace(/^\s*\/\/.*$/gm, ""), f).not.toMatch(/radial-gradient|box-shadow|drop-shadow|blur\(|text-shadow/);
    expect(read("app/globals.css")).not.toMatch(/streak-(?:glow|flicker|pulse|relight)/);
  });

  it("changes its place, its size, its lean and its opacity alone, so the graphics chip does the work", () => {
    const all = [...moves(flame), ...moves(sheet)];
    expect(all.length).toBeGreaterThan(10);
    for (const m of all) {
      const changed = [...m.body.matchAll(/([\w-]+)\s*:/g)].map((x) => x[1]).filter((p) => !["transform", "opacity", "animation-timing-function"].includes(p));
      expect(changed, m.name).toEqual([]);
    }
  });

  it("is never `none` where it moves: an iPhone forgets the turning point of such an element, and the tip tore off", () => {
    expect(flame).not.toMatch(/transform:\s*none/);
    expect(flame).toMatch(/\.fl,\s*\.fl-shape,\s*\.fl-fire,\s*\.fl-fire i,\s*\.fl-tip \{\s*transform: scale\(1\);/);
  });

  it("stands still where a reader asked for less motion, and its sheet with it", () => {
    expect(flame).toMatch(/:where\(\[data-motion="reduce"\]\) :is\(\.fl, \.fl-shape, \.fl-fire, \.fl-fire i, \.fl-tip\) \{\s*animation: none !important;/);
    const bar = read("components/streak/TopBarStreak.tsx");
    const body = read("components/streak/StreakSheet.tsx");
    // The moment itself is not begun: the day simply stands kept.
    expect(bar).toMatch(/const due = [^;]*!still[^;]*;/);
    expect(body).toMatch(/!still && view\.keptToday && momentDue\("sheet"\)/);
  });

  it("burns only where it is seen: a closed sheet holds no flame, and the bar's own stands still but at its two moments", () => {
    expect(read("components/streak/StreakSheet.tsx")).toContain("{open ? <StreakBody onClose={onClose} /> : null}");
    const bar = read("components/streak/TopBarStreak.tsx");
    expect(bar).toMatch(/moment === null && !view\.atRisk \? \(\s*<StreakFlame /);
    // In the evening it asks three times on Today, and nowhere else.
    expect(bar).toContain("breaths={today ? 3 : 0}");
  });
});

describe("the moment the day is kept", () => {
  const kept = new Map<string, string>();
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 0, 2, 9, 0));
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) } });
  });
  afterEach(() => {
    kept.clear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("is seen once a day in the bar and once in the sheet, each on its own", async () => {
    const { momentDue, momentSeen } = await import("../moment");
    expect([momentDue("bar"), momentDue("sheet")]).toEqual([true, true]);
    momentSeen("bar");
    expect([momentDue("bar"), momentDue("sheet")]).toEqual([false, true]);
    momentSeen("sheet");
    expect([momentDue("bar"), momentDue("sheet")]).toEqual([false, false]);
    vi.setSystemTime(new Date(2027, 0, 3, 9, 0));
    expect([momentDue("bar"), momentDue("sheet")]).toEqual([true, true]);
  });

  it("is missed, and never comes back again and again, where the browser keeps nothing", async () => {
    const shut = () => {
      throw new Error("denied");
    };
    vi.stubGlobal("window", { localStorage: { getItem: shut, setItem: shut } });
    const { momentDue, momentSeen } = await import("../moment");
    expect(momentDue("bar")).toBe(false);
    expect(() => momentSeen("bar")).not.toThrow();
  });
});

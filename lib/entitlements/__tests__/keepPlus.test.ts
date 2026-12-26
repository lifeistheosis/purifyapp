import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { endsAtChristmas, givenPlusEnds, keepPlusAsk, keepPlusAskedKey, keepPlusMayOpenOn } from "@/lib/entitlements/keepPlus";

/** Plus that was given can be kept, and whoever pays is never asked (his word, 2026-12-25; lib/entitlements/keepPlus.ts). */
const END = "2027-01-02T04:59:00+00:00";
const plan = (over = {}) => ({ tier: "plus" as const, source: "comp", plusUntil: END, ...over });
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

describe("given Plus, and the way to keep it", () => {
  const during = new Date("2026-12-28T12:00:00Z");
  it("is Plus nobody pays for, with an end", () => {
    expect(givenPlusEnds(plan(), during)).toBe(END);
    for (const source of ["google", "apple", "stripe", "gift", "lifetime", "legacy", null]) expect(givenPlusEnds(plan({ source }), during), String(source)).toBeNull();
    expect(givenPlusEnds(plan({ tier: "pro" }), during)).toBeNull();
    expect(givenPlusEnds(plan({ plusUntil: "2099-01-01T00:00:00Z" }), during), "with no end to speak of").toBeNull();
    expect(givenPlusEnds(plan(), new Date("2027-01-02T05:00:00Z")), "once it is over").toBeNull();
    expect(givenPlusEnds(null, during)).toBeNull();
  });

  it("the window opens in the last two days, on a resting page, once for each end", () => {
    expect(keepPlusAsk(plan(), new Date("2026-12-31T04:58:00Z"))).toBeNull();
    expect(keepPlusAsk(plan(), new Date("2026-12-31T05:00:00Z"))).toBe(END);
    for (const p of ["/", "/prayers/today", "/discover", "/account"]) expect(keepPlusMayOpenOn(p), p).toBe(true);
    // The apps' addresses end in a slash. Until 2026-12-26 it could open there on Today alone.
    for (const p of ["/prayers/today/", "/discover/", "/account/"]) expect(keepPlusMayOpenOn(p), p).toBe(true);
    expect(keepPlusMayOpenOn("/journal/")).toBe(false);
    for (const p of ["/prayers/morning", "/bible/john/1", "/saints/basil-the-great", "/pricing", "/signin", "/shop/checkout", "/journal"]) expect(keepPlusMayOpenOn(p), p).toBe(false);
    expect(keepPlusAskedKey(END)).toBe("purify:keep-plus.2027-01-02");
  });

  it("wears the holly only at Christmas", () => {
    expect(endsAtChristmas(END)).toBe(true);
    expect(endsAtChristmas("2027-05-20T04:59:00Z")).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "public/premium/keep-plus.webp"))).toBe(true);
  });

  it("asks nothing of a device that does not know its reader to hold Plus, and loads the window only for them", () => {
    const host = read("components/billing/KeepPlusHost.tsx");
    expect(host).toMatch(/cachedPremiumTier\(\) !== "plus"\) return;/);
    expect(host).toMatch(/const loadWindow = \(\) => import\("\.\/KeepPlus"\)/);
    expect(host).toMatch(/if \(day && !asked\(day\)\) void attempt\(day\);/);
    // Looked for again while the app's own opening is still up: it looked once, and gave up, on the first page of the day.
    expect(host).toMatch(/if \(busy\(\)\) \{\s*stood = true;\s*if \(Date\.now\(\) - since < PATIENCE_MS\) timer = window\.setTimeout\(\(\) => void attempt\(day\), RETRY_MS\);/);
    expect(read("components/layout/RootFrame.tsx").match(/<KeepPlusHost \/>/g)).toHaveLength(1);
  });

  it("the Plus page sells to them, and never says You have Plus to someone it is about to show the plans to", () => {
    const web = read("components/billing/WebPaywall.tsx");
    expect(web).toContain('(held === "plus" && !given)');
    expect(web).toContain('phase === "loading" || askingGiven');
    expect(read("components/premium/PlanScreen.tsx")).toMatch(/givenPlusEnds\(plan\) \? \([\s\S]{0,160}plus\.screen\.keepIt/);
  });
});

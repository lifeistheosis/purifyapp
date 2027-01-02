// The store's own rating window (N73). What a reader would notice if this broke: being asked on a first visit, in prayer or
// while they read, twice in one version, or by a line of Purify's own before the store's.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { calmPage, DAYS_APART, DAYS_OPEN, FIRST_WEEK, mayAsk, MOMENT_MS, openedOn, STILL_MS, type ReviewMemory } from "@/lib/review/rules";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const day = (n: number) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);
const opened = (...days: number[]) => days.reduce<ReviewMemory | null>((was, n) => openedOn(was, day(n)), null);

describe("whom the window may come to", () => {
  it("no one on a first visit, nor in the first week, however often they come", () => {
    expect(mayAsk(null, day(0), "2.1")).toBe(false);
    expect(mayAsk(opened(0), day(0), "2.1")).toBe(false);
    expect(mayAsk(opened(0, 1, 2, 3, 4, 5, 6), day(6), "2.1")).toBe(false);
    expect(mayAsk(opened(0, 1, 2, 3, 4, 5, 6, 7), day(7), "2.1")).toBe(true);
    expect([FIRST_WEEK, DAYS_OPEN]).toEqual([7, 4]);
  });

  it("no one who has hardly been here", () => {
    expect(mayAsk(opened(0, 30, 60), day(60), "2.1")).toBe(false);
    expect(mayAsk(opened(0, 30, 60, 61), day(61), "2.1")).toBe(true);
  });

  it("counts a day once, and nothing for a clock set back", () => {
    expect(opened(0, 0, 0)?.days).toBe(1);
    expect(opened(0, 5, 2)).toEqual({ first: day(0), last: day(5), days: 2 });
  });

  it("never twice in a version, and in the next one not before the months are over", () => {
    const asked = { ...opened(0, 1, 2, 10)!, version: "2.1", asked: day(10) };
    expect(mayAsk(asked, day(10 + 400), "2.1")).toBe(false);
    expect(mayAsk(asked, day(10 + DAYS_APART - 1), "2.5")).toBe(false);
    expect(mayAsk(asked, day(10 + DAYS_APART), "2.5")).toBe(true);
    // Apple shows it three times in 365 days: the fourth asking would fall outside the year.
    expect(DAYS_APART * 3).toBeGreaterThan(365);
  });
});

describe("where it may come", () => {
  it("only on the tabs where a reader looks around, as the website and the apps write them", () => {
    for (const p of ["/", "/discover", "/discover/", "/prayers", "/prayers/", "/account/"]) expect(calmPage(p), p).toBe(true);
    for (const p of ["/bible", "/bible/john/1/", "/prayers/morning/", "/prayers/prayer-rope/", "/plans/psalter/", "/saints/", "/reading/", "/journal/", "/account/streak/", "/premium/", "/signin/"]) expect(calmPage(p), p).toBe(false);
  });

  it("once the reader has been still, last of all the windows, with nothing playing and nothing open", () => {
    expect(STILL_MS).toBeGreaterThanOrEqual(3000);
    const host = read("components/review/ReviewHost.tsx");
    for (const w of ['mayTakeTurn("review")', "isOverlayOpen()", "launchCoverUp()", 'getTourState().phase !== "idle"', "getAudioSnapshot().playing", "Date.now() - touched < STILL_MS"]) expect(host, w).toContain(w);
    expect(read("lib/ui/windowTurns.ts")).toMatch(/const ORDER = \[[^\]]*"today", "review"\] as const/);
    // No words of ours come with it, before or after.
    expect(host).not.toMatch(/useTranslate|\bt\(|<div|<Sheet/);
  });
});

describe("what the phone keeps", () => {
  const kept = new Map<string, string>();
  beforeEach(() => {
    kept.clear();
    vi.resetModules();
    vi.useFakeTimers({ now: Date.UTC(2027, 0, 20, 12) });
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) } });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("is marked as asked before the store is, so what goes wrong there never asks again", async () => {
    const s = await import("@/lib/review/store");
    for (const n of [0, 1, 2, 9]) s.noteOpened(day(n));
    expect(s.mayAskNow(day(9), "2.1")).toBe(true);
    expect(s.noteAsked(day(9), "2.1")).toBe(true);
    expect(s.mayAskNow(day(9), "2.1")).toBe(false);
    expect(read("components/review/ReviewHost.tsx")).toMatch(/if \(noteAsked\(\)\) void store\.api\.ask\(\)/);
  });

  it("asks no one whose phone cannot keep it, nor one whose memory was spoiled", async () => {
    const s = await import("@/lib/review/store");
    expect(s.noteAsked(day(9), "2.1")).toBe(false);
    kept.set(s.REVIEW_KEY, "not json");
    expect(s.mayAskNow(day(9), "2.1")).toBe(false);
    for (const n of [0, 1, 2, 9]) s.noteOpened(day(n));
    window.localStorage.setItem = () => {
      throw new Error("full");
    };
    expect(s.noteAsked(day(9), "2.1")).toBe(false);
  });

  it("lets a moment go that found no calm page within half an hour", async () => {
    const s = await import("@/lib/review/store");
    expect(s.momentWaiting()).toBeNull();
    s.finishedSomething("rope");
    vi.advanceTimersByTime(MOMENT_MS - 1);
    expect(s.momentWaiting()).toBe("rope");
    vi.advanceTimersByTime(1);
    expect(s.momentWaiting()).toBeNull();
  });
});

describe("the three moments", () => {
  it("are a plan's last day, a week made whole by the reader's own mark, and a rope's last knot", () => {
    expect(read("lib/plans/progress.ts")).toMatch(/plan\.days\.every\([\s\S]{0,260}finishedSomething\("plan"\);/);
    expect(read("lib/streak/useStreak.ts")).toMatch(/if \(own && compose\(true, signedIn\)\.current % 7 === 0\) finishedSomething\("week"\);/);
    expect(read("components/prayers/PrayerRope.tsx")).toMatch(/if \(ropeDone\(n, choice\.knotCount\)\) finishedSomething\("rope"\);/);
  });
});

describe("the iPhone's half", () => {
  it("asks the system by its own two calls, is registered, and is built into the app", () => {
    const swift = read("ios/App/App/StoreReviewPlugin.swift");
    expect(swift).toContain('public let jsName = "StoreReview"');
    expect(read("components/review/ReviewHost.tsx")).toContain('nativePlugin<{ ask(): Promise<void> }>("StoreReview")');
    expect(swift).toMatch(/#available\(iOS 16\.0, \*\)[\s\S]*AppStore\.requestReview\(in: scene\)[\s\S]*SKStoreReviewController\.requestReview\(in: scene\)/);
    expect(read("ios/App/App/PurifyBridgeViewController.swift")).toContain("registerPluginInstance(StoreReviewPlugin())");
    expect(read("ios/App/App.xcodeproj/project.pbxproj").match(/StoreReviewPlugin\.swift/g)?.length).toBe(6);
  });
});

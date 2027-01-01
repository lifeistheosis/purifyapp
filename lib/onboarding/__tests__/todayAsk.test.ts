// The first week on the website's Today. What a reader would notice if this broke: the days the welcome named never
// heard of again; two cards asking at once; "Your first week" over someone who has read here for a year; or an offer of
// reminders on a phone's browser that cannot hold them.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { todayHref } from "../today";
import { inTheirWeek, isQuestion, todayAsk } from "../todayAsk";
import { WEEK_LENGTH, type WeekState } from "../week";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
/** The seven days by name, which only the first steps promise (../week.ts, planFirstWeek). */
const plan = ["gospelJohn", "nicaea", "leo", "jesusPrayer", "carthage", "firstLiturgy", "parish"] as const;
const at = (n: number, day: string | null): WeekState => ({ at: n, day, passed: 0, plan });

describe("whose week it is", () => {
  it("is theirs from the day they answered", () => {
    expect(inTheirWeek(at(0, null), "2026-12-27", "2026-12-27")).toBe(true);
    expect(inTheirWeek(at(0, null), "2026-12-27", "2027-01-03")).toBe(true);
  });

  it("goes on for one who comes every few days, and is let go after more than a week away", () => {
    expect(inTheirWeek(at(3, "2027-01-08"), "2026-12-27", "2027-01-12")).toBe(true);
    expect(inTheirWeek(at(3, "2027-01-08"), "2026-12-27", "2027-01-16")).toBe(false);
  });

  it("is over the day after its seventh is kept", () => {
    expect(inTheirWeek(at(WEEK_LENGTH, "2027-01-02"), "2026-12-27", "2027-01-02")).toBe(true);
    expect(inTheirWeek(at(WEEK_LENGTH, "2027-01-02"), "2026-12-27", "2027-01-03")).toBe(false);
  });

  it("is nobody's who answered long ago, before the day was kept, or by a clock set ahead", () => {
    expect(inTheirWeek(at(0, null), "2026-10-01", "2026-12-27")).toBe(false);
    expect(inTheirWeek(at(0, null), null, "2026-12-27")).toBe(false);
    expect(inTheirWeek(at(0, null), "2027-02-01", "2026-12-27")).toBe(false);
  });

  // A step is kept in silence by whoever reads John 1 to its end, or says the day's readings, however long ago they
  // answered (the checker's two readers of December 27).
  it("is nobody's who answered long ago and keeps a day of it today, by reading as they always do", () => {
    for (const n of [1, 3]) for (const day of ["2027-01-12", "2027-01-13"]) expect(inTheirWeek(at(n, day), "2026-10-15", "2027-01-13")).toBe(false);
    expect(inTheirWeek(at(5, "2027-01-24"), "2026-12-27", "2027-01-24")).toBe(true);
    expect(inTheirWeek(at(5, "2027-01-25"), "2026-12-27", "2027-01-25")).toBe(false);
  });

  it("is nobody's who was never promised seven days by name: whoever answered before the first steps, or in the old welcome", () => {
    expect(inTheirWeek({ at: 0, day: null, passed: 0 }, "2026-12-27", "2026-12-27")).toBe(false);
    expect(inTheirWeek({ at: 2, day: "2026-12-27", passed: 0 }, "2026-12-26", "2026-12-27")).toBe(false);
  });
});

describe("one thing at a time", () => {
  const o = { inWeek: true, waiting: false, kept: true, behind: 1, keep: "open" as const, signedIn: false, mayRemind: true, streakAsks: false, passed: false };

  it("the day first, and once it is kept the offer", () => {
    expect(todayAsk({ ...o, waiting: true, kept: false })).toBe("day");
    expect(todayAsk(o)).toBe("account");
    expect(todayAsk({ ...o, keep: "in", signedIn: true })).toBe("reminders");
  });

  it("back from the card's own sign-in it stands once more, so that it can offer the reminders", () => {
    expect(todayAsk({ ...o, keep: "asked", signedIn: true, mayRemind: false })).toBe("account");
    expect(todayAsk({ ...o, keep: "asked" })).toBe("account");
  });

  it("nothing is offered before a first day, or once answered", () => {
    expect(todayAsk({ ...o, behind: 0, kept: false })).toBeNull();
    expect(todayAsk({ ...o, keep: "done" })).toBe("kept");
    expect(todayAsk({ ...o, keep: "done", kept: false })).toBeNull();
  });

  it("no reminders where the browser cannot hold them, and no account to someone who has one", () => {
    expect(todayAsk({ ...o, keep: "in", signedIn: true, mayRemind: false })).toBe("kept");
    expect(todayAsk({ ...o, signedIn: true })).toBe("kept");
    expect(todayAsk({ ...o, keep: "in", signedIn: false })).toBe("kept");
  });

  it("the evening's streak comes before the offer, and waits for a new reader's day", () => {
    expect(todayAsk({ ...o, streakAsks: true })).toBe("kept");
    expect(todayAsk({ ...o, waiting: true, kept: false, streakAsks: true })).toBe("day");
  });

  it("a day closed unopened is an answer: nothing comes in its place", () => {
    expect(todayAsk({ ...o, kept: false, passed: true })).toBeNull();
    expect(todayAsk({ ...o, kept: false, passed: true, keep: "in", signedIn: true })).toBeNull();
  });

  it("nothing outside their week", () => expect(todayAsk({ ...o, inWeek: false, waiting: true })).toBeNull());

  it("what is a question waits for the windows; the word that a day is kept does not", () => {
    expect([isQuestion("day"), isQuestion("account"), isQuestion("reminders"), isQuestion("kept"), isQuestion(null)]).toEqual([true, true, true, false, false]);
  });
});

describe("where it stands", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("on the website's Today, right under its first screen, and before the evening's streak", () => {
    const page = read("components/prayers/PrayersTodayClient.tsx");
    expect(page).toContain("const ask = useTodayAsk();");
    const drawn = page.slice(page.indexOf("return ("));
    expect(drawn.indexOf("{first}\n")).toBeGreaterThan(-1);
    expect(drawn.indexOf("<WeekOnToday ask={ask} />")).toBeGreaterThan(drawn.indexOf("{first}\n"));
    expect(drawn.indexOf("<WeekOnToday ask={ask} />")).toBeLessThan(drawn.indexOf("<StreakAtRisk"));
    expect(drawn).toContain('<StreakAtRisk waits={ask === "day"}');
  });

  it("Back to Today and the way back from signing in lead to Today: the app's own first screen, and the website's page", () => {
    vi.stubGlobal("window", { navigator: {}, location: { hostname: "purifyapp.net", protocol: "https:" } });
    expect(todayHref()).toBe("/prayers/today");
    vi.stubGlobal("window", { androidBridge: { postMessage() {} }, Capacitor: { getPlatform: () => "android", isNativePlatform: () => true }, navigator: {}, location: { hostname: "localhost", protocol: "https:" } });
    expect(todayHref()).toBe("/");
    expect(read("components/onboarding/DayFrame.tsx")).toContain("href={todayHref()}");
    expect(read("components/onboarding/DayFrame.tsx")).not.toContain('href="/"');
    expect(read("components/onboarding/RoadCards.tsx")).toContain("href={`/signin?next=${todayHref()}`}");
  });

  // The build's name is told to the server alone (lib/platform/buildTarget.ts): in the browser every app says it is the website.
  it("asks the device whether it is the app, and never the build", () => {
    for (const f of ["components/onboarding/WeekOnToday.tsx", "lib/onboarding/useWeekHold.ts", "lib/onboarding/today.ts"]) {
      expect(read(f), f).not.toContain('from "@/lib/platform/buildTarget"');
      expect(read(f), f).toMatch(/isNativeClient\(\)|useIsNative\(\)/);
    }
  });
});

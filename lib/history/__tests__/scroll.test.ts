// Where a reader is in Orthodox History, kept on the device for a day: the event they opened last, which Today leads
// back into ("Continue in history", components/prayers/TodayPersonalRail.tsx).
//
// Until 2.2 it was a row of the one long timeline and a place on the screen, put back on Back by a page that watched
// itself for a second. The ages' pages are short, and Back finds its link by the app's own rule (lib/ui/returnPlace.ts).
//
// What a reader would notice if this broke: Today offers an event they never opened, or one from last month, or nothing
// an hour after they read one.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { keepPlace, keptPlace } from "../scroll";

const KEY = "purify.history.scroll";
const kept = new Map<string, string>();

beforeEach(() => {
  kept.clear();
  vi.useFakeTimers({ now: new Date("2027-01-02T12:00:00Z") });
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => void kept.set(k, v),
    },
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the event a reader opened last", () => {
  it("is kept for a day, the latest one alone", () => {
    expect(keptPlace()).toBeNull();
    keepPlace("pentecost");
    keepPlace("first-council-of-nicaea");
    expect(keptPlace()).toBe("first-council-of-nicaea");
    vi.advanceTimersByTime(23 * 60 * 60 * 1000);
    expect(keptPlace()).toBe("first-council-of-nicaea");
    vi.advanceTimersByTime(2 * 60 * 60 * 1000);
    expect(keptPlace()).toBeNull();
  });

  it("is read from what the timeline kept before the ages came", () => {
    kept.set(KEY, JSON.stringify({ anchorSlug: "pentecost", offsetPx: -40, savedAt: Date.now() - 1000 }));
    expect(keptPlace()).toBe("pentecost");
  });

  it("is believed only when it is an event's name with a time: what is kept on a device can be anything", () => {
    for (const odd of ["", "{", "null", "[]", '"pentecost"', JSON.stringify({ anchorSlug: "pentecost" }), JSON.stringify({ anchorSlug: "../account", savedAt: Date.now() }), JSON.stringify({ anchorSlug: 4, savedAt: Date.now() })]) {
      kept.set(KEY, odd);
      expect(keptPlace(), odd).toBeNull();
    }
  });

  it("is nothing, and no fault, on a device that keeps nothing", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("no storage");
        },
        setItem: () => {
          throw new Error("no storage");
        },
      },
    });
    expect(() => keepPlace("pentecost")).not.toThrow();
    expect(keptPlace()).toBeNull();
  });

  it("is kept by the event's own page, and Today opens it there", () => {
    const read = (f: string) => readFileSync(join(process.cwd(), f), "utf8");
    expect(read("app/(app)/history/[slug]/page.tsx")).toContain("<KeepPlace slug={meta.slug} />");
    expect(read("components/prayers/TodayPersonalRail.tsx")).toContain("keptPlace()");
  });
});

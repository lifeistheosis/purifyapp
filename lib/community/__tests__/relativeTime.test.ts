import { describe, expect, it } from "vitest";

import { LOCALES } from "@/lib/i18n/locales";

import { relativeTime, shortTime } from "../relativeTime";
import { timeAgo } from "../types";

describe("relativeTime", () => {
  const now = Date.parse("2026-10-02T12:00:00Z");

  it("says how long ago, in the reader's language", () => {
    expect(relativeTime("2026-10-02T09:00:00Z", "en", now)).toBe("3 hours ago");
    expect(relativeTime("2026-10-01T12:00:00Z", "en", now)).toBe("yesterday");
    expect(relativeTime("2026-10-02T09:00:00Z", "es", now)).toBe("hace 3 horas");
  });

  it("calls a moment ago now, and a bad date nothing", () => {
    expect(relativeTime("2026-10-02T11:59:50Z", "en", now)).toBe("now");
    expect(relativeTime("not a date", "en", now)).toBe("");
  });
});

describe("shortTime, the line under a name", () => {
  const now = Date.parse("2026-10-02T12:00:00Z");
  const ago = (seconds: number) => new Date(now - seconds * 1000).toISOString();
  const AGES = [0, 59, 60, 3600, 23 * 3600, 86_400, 29 * 86_400, 30 * 86_400, 359 * 86_400, 364 * 86_400, 366 * 86_400, 800 * 86_400];

  it("writes English as the feed always did", () => {
    for (const age of AGES) expect(shortTime(ago(age), "en", now), `${age}s`).toBe(timeAgo(ago(age), now));
    expect(shortTime(ago(3 * 3600), "en", now)).toBe("3h");
  });

  it("writes every other language in its own short way, and leaves no English in it", () => {
    expect(shortTime(ago(2 * 86_400), "fr", now)).toBe("2j");
    expect(shortTime(ago(3 * 3600), "ru", now).replace(/\s/g, " ")).toBe("3 ч");
    expect(shortTime(ago(10), "es", now)).toBe("ahora");
    for (const { code } of LOCALES) {
      if (code === "en") continue;
      for (const age of AGES) {
        const said = shortTime(ago(age), code, now);
        expect(said, `${code}, ${age}s`).not.toBe("");
        expect(said, `${code}, ${age}s`).not.toMatch(/just now|\dmo$|\dy$/);
        // One line beside a name: never a sentence.
        expect(said.length, `${code}: ${said}`).toBeLessThan(14);
      }
    }
  });

  it("tells a month from a minute, which are one letter in many languages", () => {
    for (const { code } of LOCALES) expect(shortTime(ago(5 * 30 * 86_400), code, now), code).not.toBe(shortTime(ago(5 * 60), code, now));
  });

  it("reads a clock that runs ahead as now, and a bad date as nothing", () => {
    expect(shortTime(new Date(now + 60_000).toISOString(), "fr", now)).toBe("maintenant");
    expect(shortTime("not a date", "fr", now)).toBe("");
    expect(shortTime("not a date", "en", now)).toBe("");
  });
});

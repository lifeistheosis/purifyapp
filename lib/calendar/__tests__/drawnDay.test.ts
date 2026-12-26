// The website's calendar carries the day it is drawn for (2026-12-24). A search engine had found one word on it: the page
// waited for the reader's own day, and drew nothing until it knew it. The apps' page still carries none
// (noFrozenDay.test.ts, and lib/calendar/useToday.ts for the bug that taught it).

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const build = vi.hoisted(() => ({ IS_STATIC_EXPORT: false }));
const jar = vi.hoisted(() => ({ style: undefined as string | undefined }));
vi.mock("@/lib/platform/buildTarget", () => build);
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (jar.style ? { value: jar.style } : undefined) }) }));

import { drawnDay, otherDayPrepaint } from "@/lib/calendar/serverDay.server";

afterEach(() => {
  build.IS_STATIC_EXPORT = false;
  jar.style = undefined;
});

describe("the day the website draws the calendar for", () => {
  it("is New York's, not the server's, and on the calendar the reader keeps", async () => {
    const nineAtNight = new Date("2026-12-25T02:00:00Z");
    expect(await drawnDay(nineAtNight)).toEqual({ day: "2026-12-24", style: "new" });
    jar.style = "old";
    expect(await drawnDay(nineAtNight)).toEqual({ day: "2026-12-24", style: "old" });
  });

  it("is none in the apps' export, where it would stand still", async () => {
    build.IS_STATIC_EXPORT = true;
    expect(await drawnDay()).toBeNull();
  });

  it("is kept from a reader whose own day is another, before anything is painted", () => {
    const marks = (day: string, now: Date) => {
      const set: string[] = [];
      const run = new Function("document", "Date", otherDayPrepaint(day));
      run({ documentElement: { setAttribute: (name: string) => set.push(name) } }, class { constructor() { return now; } });
      return set;
    };
    expect(marks("2026-12-24", new Date(2026, 11, 24, 9))).toEqual([]);
    expect(marks("2026-12-24", new Date(2026, 11, 25, 1))).toEqual(["data-other-day"]);
    expect(marks("2027-01-03", new Date(2027, 0, 3, 1))).toEqual([]);
    expect(read("app/globals.css")).toMatch(/html\[data-other-day\] \[data-calendar-drawn\] \{\s*visibility: hidden;/);
  });

  it("leaves that reader the calendar's outline, never an empty page, until their own day is known", () => {
    const client = read("components/calendar/CalendarClient.tsx");
    expect(client).toMatch(/\{own \? null : \(\s*<div aria-hidden className="calendar-waits absolute inset-x-0 top-0">\s*<CalendarSkeleton \/>/);
    // And no reader whose day it is ever sees the outline over it.
    expect(read("app/globals.css")).toMatch(/html:not\(\[data-other-day\]\) \.calendar-waits \{\s*display: none;/);
  });

  it("gives way to the reader's own day as soon as that is known", () => {
    const client = read("components/calendar/CalendarClient.tsx");
    expect(client).toContain("const today = useMemo(() => own ?? parseDayParam(drawn?.day ?? null), [own, drawn?.day]);");
    expect(client).toContain("const persistedStyle = own ? ownStyle : (drawn?.style ?? ownStyle);");
    expect(client).toContain('<div data-calendar-drawn={own ? undefined : ""}>');
    // The apps' page still waits for the device behind its outline.
    expect(read("app/(app)/calendar/page.tsx")).toMatch(/\{drawn \? \(\s*<CalendarClient drawn=\{drawn\} \/>\s*\) : \(\s*<Suspense fallback=\{<CalendarSkeleton \/>\}>\s*<CalendarClient \/>/);
  });
});

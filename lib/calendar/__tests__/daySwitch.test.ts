import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { FIRST_SAINT_SIZES, ROW_PICTURE_SIZES, dayPictures, isoShift } from "@/components/calendar/dayPictures";
import { commemorationsOn, shiftForStyle } from "@/lib/calendar/orthodox";

/**
 * Switching days on the computer's calendar (his word, 2026-12-17: "on the site can we optimize the switching
 * between days on the calendar?").
 *
 * Measured on build 112's export at 1440 wide, three clicks: the new day was in the page 20 to 31ms after the
 * click, and then the whole page, the month, its marks and the bar over it, dissolved into itself, settling 389 to
 * 419ms after the click. On the website each icon of the new day then came through the image optimizer, about
 * 0.2s each, into an empty frame. Now:
 *   - a day chosen on the computer's month moves its panel alone: the month stands still, the ring is on the day at
 *     once, and the panel's words cross-fade in the fast duration (lib/ui/inPageMove.ts, rest "still");
 *   - a month turned, Today and the reckoning still move the page, as a page switch;
 *   - the website asks for a day's pictures ahead: the day the pointer rests on, and the days either side of the
 *     chosen one, as the panel will ask for them.
 *
 * What it cannot see: the screen. scripts/export-walk.mjs (section 80) clicks a day at 1440 wide and reads what
 * moves and when it settles.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const CAL = read("components/calendar/PhoneCalendar.tsx");
const GRID = read("components/calendar/CalendarGrid.tsx");
const PICS = read("components/calendar/dayPictures.ts");

describe("a day chosen on the month moves its panel alone, on a computer and on a phone", () => {
  it("the month's grid chooses days with chooseDayHere", () => {
    expect(CAL).toMatch(/<CalendarGrid[\s\S]{0,300}inPlace=\{chooseDayHere\}/);
  });

  it("chooseDayHere changes the address inside a move of the day's panel, the rest still", () => {
    const fn = CAL.slice(CAL.indexOf("function chooseDayHere"), CAL.indexOf("function chooseDayHere") + 700);
    expect(fn).toContain('const panel = document.querySelector("[data-cal-day]");');
    expect(fn).toContain('movePageUntil(() => window.history.replaceState(null, "", href), awaitArrival(DAY_ARRIVED), { grows: [panel], rest: "still" });');
    // A click with a modifier is still a link.
    expect(fn).toMatch(/e\.metaKey \|\| e\.ctrlKey \|\| e\.shiftKey \|\| e\.altKey\) return;/);
  });

  it("the panel it names is the day's section", () => {
    expect(CAL).toMatch(/<section\s+ref=\{dayRef\}\s+data-cal-section="day"\s+data-cal-day/);
  });

  it("the phone's days choose with chooseDayHere too (his word the same day: \"do the same for the phone calendar\")", () => {
    const cell = CAL.slice(CAL.indexOf("const DayCell = memo("), CAL.indexOf("const DayCell = memo(") + 900);
    expect(cell).toMatch(/replace\s*scroll=\{false\}\s*onClick=\{chooseDayHere\}/);
  });

  it("a month turned, Today and the reckoning still move the page", () => {
    expect(CAL).toContain("(step: 1 | -1) => turnTo(step === 1 ? nextHref : prevHref),");
    // The reckoning's switch (one link drawn for each), Today, and the month's two chevrons.
    expect(CAL.match(/onClick=\{stayInPlace\}/g)?.length ?? 0).toBe(4);
    expect(CAL).not.toContain("inPlace={stayInPlace}");
  });
});

describe("the website asks for a day's pictures ahead", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("the panel draws its pictures at the sizes dayPictures.ts names", () => {
    expect(CAL).toContain("sizes={first ? FIRST_SAINT_SIZES : ROW_PICTURE_SIZES}");
    expect(CAL).toContain("sizes={ROW_PICTURE_SIZES}");
    expect(CAL).not.toMatch(/sizes="42px"|sizes=\{first \? "/);
    expect(FIRST_SAINT_SIZES).toBe("(min-width: 1024px) 72px, 42px");
    expect(ROW_PICTURE_SIZES).toBe("42px");
  });

  it("a day's pictures are its saints' icons in their order, the first at its larger size, then its readings' writers", () => {
    const iso = "2026-12-15";
    const pics = dayPictures(iso, "new");
    const saints = commemorationsOn(shiftForStyle(new Date(Date.UTC(2026, 11, 15, 12)), "new"));
    const withIcons = saints.filter((c) => c.saint?.iconUrl);
    expect(withIcons.length).toBeGreaterThan(0);
    expect(pics.slice(0, withIcons.length).map((p) => p.src)).toEqual(withIcons.map((c) => c.saint!.iconUrl));
    expect(pics[0].sizes).toBe(saints[0].saint?.iconUrl ? FIRST_SAINT_SIZES : ROW_PICTURE_SIZES);
    // The day's readings wear their writers' icons (Hebrews, Mark, John on December 15).
    expect(pics.length).toBeGreaterThan(withIcons.length);
    expect(pics.slice(withIcons.length).every((p) => p.sizes === ROW_PICTURE_SIZES)).toBe(true);
  });

  it("asks once for each day, through the optimizer, as the panel's own images would", async () => {
    const made: { src: string; srcset: string; sizes: string }[] = [];
    class FakeImage {
      src = "";
      srcset = "";
      sizes = "";
      decoding = "";
      constructor() {
        made.push(this);
      }
    }
    vi.stubGlobal("window", { Image: FakeImage, location: { href: "https://purifyapp.net/calendar" } });
    const { preloadDayPictures } = await import("@/components/calendar/dayPictures");
    preloadDayPictures("2026-12-15", "new");
    const first = made.length;
    expect(first).toBe(dayPictures("2026-12-15", "new").length);
    expect(made.every((m) => m.srcset.includes("/_next/image?url=") && m.sizes !== "")).toBe(true);
    preloadDayPictures("2026-12-15", "new");
    expect(made.length).toBe(first);
  });

  it("nothing is asked for in the apps, which carry their pictures", () => {
    expect(PICS).toMatch(/if \(IS_STATIC_EXPORT \|\| typeof window === "undefined"\) return;/);
  });

  it("the month asks for the day the pointer rests on or the keyboard reaches, from one listener", () => {
    expect(GRID).toContain("onPointerOver={askAhead} onFocus={askAhead}");
    expect(GRID).toContain("if (iso) preloadDayPictures(iso, style);");
  });

  it("the days either side of the chosen one are asked for once the page is quiet", () => {
    expect(CAL).toMatch(/preloadDayPictures\(isoShift\(selectedIso, 1\), style\);\s*preloadDayPictures\(isoShift\(selectedIso, -1\), style\);/);
    expect(isoShift("2026-12-31", 1)).toBe("2027-01-01");
    expect(isoShift("2026-03-01", -1)).toBe("2026-02-28");
  });
});

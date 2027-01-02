// No empty plate stands large on Today (the Overseer's finding in Android 124, January 2, 2027: the Circumcision of Our Lord
// stood over a plate with a cross, and so did more than half the days of the year). Every day of the year is asked for, on
// each calendar: who has an icon takes the place, the feast or the saint the calendar names first is still named, and where
// nobody has one the row is words alone. The rule: lib/today/firstScreen.ts.

import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import daily from "@/data/calendar/daily-saints.json";
import profiled from "@/data/calendar/profiled-saints.json";
import { churchDayOf } from "@/lib/calendar/churchDay";
import { paschaReckoningFor } from "@/lib/calendar/pascha";
import { DAY_ICONS, daysFrom, firstSaint, rowKey } from "../firstScreen";
import { saintPicture } from "../saintFaces";

const DAYS = Object.entries(daily as Record<string, { name: string; slug?: string; kind?: string }[]>);
const noon = (ymd: string) => new Date(`${ymd}T12:00:00Z`);

/** Every day of two years, one of them a leap year, on the new calendar, the old and Finland's. */
const KEPT = (["new/slavic", "old/slavic", "new/finland"] as const).flatMap((key) => {
  const [style, order] = key.split("/") as ["new" | "old", "slavic" | "finland"];
  return daysFrom("2027-01-01", 731).map((ymd) => {
    const day = churchDayOf(noon(ymd), style, order);
    return { at: `${ymd} ${key}`, day, row: firstSaint(day, style, paschaReckoningFor(order, style)) };
  });
});

describe("the large place on Today", () => {
  it("is taken by someone with an icon on every day the app has one of anybody kept that day", () => {
    for (const { at, day, row } of KEPT) {
      if (!row) continue;
      const some = day.commemorations.some((c) => saintPicture(c.saint, false) || c.name in DAY_ICONS);
      expect(Boolean(saintPicture(row.saint, false) || row.icon), at).toBe(some);
    }
  });

  it("still names whom the calendar names first: his own row, over the one who stands for the day, or after him", () => {
    for (const { at, day, row } of KEPT) {
      if (!row) continue;
      expect([row.name, row.above, row.also].filter((n) => n === day.headline!.name), at).toHaveLength(1);
      // A feast stands over him and a saint after him, never both and never one that is himself.
      if (day.headline!.kind === "feast") expect(row.also, at).toBeNull();
      else expect(row.above, at).toBeNull();
      expect(row.above === row.name || row.also === row.name, at).toBe(false);
    }
  });

  it("gives January 1 to St. Basil, under the feast", () => {
    const row = firstSaint(churchDayOf(noon("2027-01-01"), "new"), "new", "orthodox");
    expect(row).toMatchObject({ above: "Circumcision of Our Lord", name: "St. Basil the Great", href: "/saints/basil-the-great", also: null });
  });

  it("is words alone where nobody has one, with the calendar's own line", () => {
    const row = firstSaint(churchDayOf(noon("2027-03-09"), "new"), "new", "orthodox");
    expect(row).toMatchObject({ name: "40 Martyrs of Sebaste", saint: null, icon: null, above: null, also: null, line: "Roman soldiers frozen in a lake for Christ, †320" });
    const screen = readFileSync("components/today/FirstScreen.tsx", "utf8");
    expect(screen).toMatch(/\{picture \? \(\s*<span className="tf-plate">/);
    // And no plate is left behind by a picture that cannot come.
    expect(readFileSync("components/today/first-screen.css", "utf8")).toMatch(/\.tf-plate:not\(:has\(img\)\) \{\s*display: none;/);
  });

  it("says something of him that his name has not said", () => {
    const on = (ymd: string) => firstSaint(churchDayOf(noon(ymd), "new"), "new", "orthodox")?.line;
    // "With their sons Arcadius and John", after "St. Xenophon, his wife Mary, and sons Arcadius and John".
    expect(on("2027-01-26")).toBe("Of Constantinople");
    expect(on("2027-06-24")).toBe("Greatest born of women");
    // A word more than the name has is worth saying.
    expect(on("2027-11-28")).toBe("Confessor for the holy icons");
    // The calendar's line stands by itself, unless it carries the name on.
    expect(on("2027-03-04")).toBe("Tamer of the lion, †475");
    expect(on("2027-07-14")).not.toBe("And his wife Priscilla");
  });

  it("is told apart from another day's row when only the names about it differ", () => {
    const keys = new Map<string, string>();
    for (const { row } of KEPT) {
      if (!row) continue;
      const shown = JSON.stringify([row.name, row.href, row.above, row.also]);
      expect(keys.get(rowKey(row)) ?? shown).toBe(shown);
      keys.set(rowKey(row), shown);
    }
  });

  it("is the saint whose story the streak's sheet offers", () => {
    expect(readFileSync("components/streak/StreakSheet.tsx", "utf8")).toMatch(/const his = day && firstSaint\(day, style, reckoning\);\s*const story = storyOn\(his\?\.saint\?\.slug, his\?\.on\);/);
  });
});

describe("a day's own icon", () => {
  it("belongs to a name the calendar has, is a file of the app, and opens a page that is there", () => {
    for (const [name, { src, href }] of Object.entries(DAY_ICONS)) {
      expect(DAYS.some(([, list]) => list.some((c) => c.name === name)), name).toBe(true);
      expect(existsSync(`public${src}`), src).toBe(true);
      const [, root, slug] = href.split("/");
      if (root === "saints") expect((profiled as { slug: string }[]).some((s) => s.slug === slug), href).toBe(true);
      else if (root === "councils" && slug) expect(existsSync(`data/councils/${slug}`), href).toBe(true);
      else expect(["/calendar", "/councils"]).toContain(href);
    }
  });
});

describe("the calendar's lines", () => {
  it("name a saint's page where he has one, so he never stands twice on his own day", () => {
    // He was named in the calendar's words without his page, and his page's own feast day put him there a second time, with
    // his icon: the line that led the day had none.
    for (const [date, slug] of [
      ["01-07", "john-the-baptist"],
      ["02-24", "john-the-baptist"],
      ["05-25", "john-the-baptist"],
      ["06-24", "john-the-baptist"],
      ["09-23", "john-the-baptist"],
      ["02-14", "cyril-and-methodius"],
      ["05-11", "cyril-and-methodius"],
      ["02-29", "john-cassian"],
      ["04-23", "saint-george"],
      ["06-15", "jerome-of-stridon"],
      ["07-02", "john-of-shanghai"],
      ["07-05", "sergius-of-radonezh"],
      ["09-25", "sergius-of-radonezh"],
      ["07-14", "nikodemos-the-hagiorite"],
      ["09-15", "niketas-the-goth"],
      ["10-22", "seven-sleepers-of-ephesus"],
    ])
      expect(DAYS.find(([d]) => d === date)![1].filter((c) => c.slug === slug), `${date} ${slug}`).toHaveLength(1);
  });
});

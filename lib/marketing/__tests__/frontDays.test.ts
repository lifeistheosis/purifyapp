// The day under the front page's picture (2.1; docs/plans/v2.1/suggestions/notes/15-front-page/).
import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import { daysUnderWay, fastIsKnownWrong, frontDay, frontFace, movingDay } from "@/lib/marketing/frontDays";
import { HERITAGE_STEMS } from "@/lib/marketing/heritagePictures";

const year = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i, 12)).toISOString().slice(0, 10));

describe("the days it is somewhere", () => {
  it("are New York's first, then every other one under way", () => {
    expect(daysUnderWay(new Date("2027-01-18T14:20:00Z"))).toEqual(["2027-01-18", "2027-01-19"]);
    // Just after midnight in New York, it is still the day before in Hawaii.
    expect(daysUnderWay(new Date("2027-01-18T05:30:00Z"))).toEqual(["2027-01-18", "2027-01-17"]);
    // For two hours of each day there are three.
    expect(daysUnderWay(new Date("2027-01-18T11:00:00Z"))).toEqual(["2027-01-18", "2027-01-17", "2027-01-19"]);
  });
});

describe("a day on the front page", () => {
  it("says a rule of fasting the app has words for, every day of a year, on both calendars", () => {
    for (const style of ["new", "old"] as const) {
      for (const day of year) {
        const { fast } = frontDay(day, style);
        if (fast) expect(en, day).toHaveProperty([`calendar.fast.${fast}.label`]);
      }
    }
  });

  it("says nothing of a fast the calendar is known to have wrong, and says every other", () => {
    const silent = (style: "new" | "old", days: string[]) => days.filter((day) => frontDay(day, style).fast === null);
    // The Eve of Theophany and Theophany on a Wednesday, Great Saturday, the Beheading, the Exaltation.
    expect(silent("new", year)).toEqual(["2027-01-05", "2027-01-06", "2027-05-01", "2027-08-29", "2027-09-14"]);
    // The last Saturday and Sunday before the Nativity are the Old Calendar's in January, and its Theophany is a Tuesday.
    expect(silent("old", year)).toEqual(["2027-01-02", "2027-01-03", "2027-01-18", "2027-05-01", "2027-09-11", "2027-09-27"]);
    expect(silent("new", ["2028-01-06", "2028-12-22", "2028-12-23", "2028-12-24", "2028-12-25"])).toEqual(["2028-12-23", "2028-12-24"]);
  });

  it("says it again as soon as the calendar has a rule of its own for the day", () => {
    const eve = new Date("2027-01-05T12:00:00Z");
    expect(fastIsKnownWrong(eve, "new", "noFast", 117)).toBe(true);
    expect(fastIsKnownWrong(eve, "new", "theophanyEve", 117)).toBe(false);
  });

  it("calls a saint by name and a feast by its own", () => {
    expect(frontDay("2027-01-18", "new")).toMatchObject({ name: "St. Athanasius the Great", href: "/saints/athanasius-the-great" });
    expect(frontDay("2027-03-25", "new").name).toBe("The Annunciation of the Most Holy Theotokos");
  });

  it("calls Pascha, Holy Week, the Ascension and Pentecost by name, on both calendars, and no saint's face stands by them", () => {
    for (const style of ["new", "old"] as const) {
      const named = year.filter((day) => frontDay(day, style).name === movingDay(new Date(`${day}T12:00:00Z`)));
      expect(named.map((day) => day.slice(5))).toEqual(["04-24", "04-25", "04-26", "04-27", "04-28", "04-29", "04-30", "05-01", "05-02", "06-10", "06-20"]);
      expect(frontDay("2027-05-02", style)).toMatchObject({ name: "Pascha, the Feast of Feasts", href: "/calendar", face: null });
    }
    // Finland keeps the Western Pascha: a new reader who names that Church is told its own day.
    expect(frontDay("2027-03-28", "new", "finland").name).toBe("Pascha, the Feast of Feasts");
    expect(frontDay("2027-03-28", "new").name).not.toBe("Pascha, the Feast of Feasts");
    // An ordinary Sunday after Pascha keeps the saint of its date.
    expect(frontDay("2027-05-23", "new").name).not.toBeNull();
    expect(movingDay(new Date("2027-05-23T12:00:00Z"))).toBeNull();
  });

  it("shows no picture of the heritage list, and then no face at all", () => {
    const bare = HERITAGE_STEMS[0];
    expect(frontFace({ slug: "nobody", iconUrl: `/saints/icons/${bare}.jpg` })).toBeNull();
    for (const day of year) {
      const face = frontDay(day, "new").face;
      for (const file of [face?.picture.src, face?.picture.kind === "cover" ? face.picture.fallback : null]) {
        if (file) expect(HERITAGE_STEMS, day).not.toContain(file.slice(file.lastIndexOf("/") + 1).replace(/\.\w+$/, ""));
      }
    }
  });
});

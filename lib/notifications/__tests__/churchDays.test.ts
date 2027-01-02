import { describe, expect, it } from "vitest";

import { currentSeason, shiftForStyle } from "@/lib/calendar/orthodox";
import { checkNotificationCopy } from "@/lib/push/doctrine";
import { CHURCH_DAY_NAMES, churchDayCopy } from "@/lib/push/copy";
import { GREAT_FEASTS } from "@/lib/shop/feasts";
import { greatFeastOn } from "@/lib/today/greeting";

import { churchDays, isFast, saidAt, type ChurchDayId } from "../churchDays";

/**
 * Feasts and fasts (N55). The phone is told these days once and says them a year later with no app open, so a day that
 * disagreed with the calendar would stand on a lock screen with nobody to put it right. They are held here to the app's
 * own calendar, day by day: what the calendar's page shows on a day is what the phone says of it.
 */

const DAY = 86_400_000;
const noon = (iso: string) => new Date(`${iso}T12:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const IDS = Object.keys(CHURCH_DAY_NAMES) as ChurchDayId[];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** The seasons' own names, as the calendar writes them (currentSeason). */
const FASTS: Partial<Record<ChurchDayId, string>> = {
  "great-lent": "Great Lent",
  "apostles-fast": "Apostles' Fast",
  "dormition-fast": "Dormition Fast",
  "nativity-fast": "Nativity Fast",
};

describe("the days", () => {
  for (const style of ["new", "old"] as const) {
    for (const reckoning of ["orthodox", "western"] as const) {
      it(`are the calendar's own, on each day of fifty years (${style}, ${reckoning})`, () => {
        const first = noon("2026-01-01");
        const last = noon("2076-01-01");
        const ours = new Map(churchDays(first, style, reckoning, (last.getTime() - first.getTime()) / DAY).map((d) => [iso(d.date), d.ids]));
        let before = currentSeason(new Date(first.getTime() - DAY), style, reckoning)?.label;
        for (let at = first.getTime(); at < last.getTime(); at += DAY) {
          const day = new Date(at);
          const ids = ours.get(iso(day)) ?? [];
          // The feasts: the one the calendar names is among ours, and a day it calls no great feast has none.
          const feast = greatFeastOn(day, shiftForStyle(day, style), reckoning);
          const feasts = ids.filter((id) => !isFast(id));
          if (feast) expect(feasts, iso(day)).toContain(feast.key);
          else expect(feasts, iso(day)).toEqual([]);
          // The fasts: the first day of each, as the calendar turns from one season to the next.
          const season = currentSeason(day, style, reckoning)?.label;
          for (const [id, label] of Object.entries(FASTS)) {
            // Great Lent is counted as one from its first day, and returns after the Annunciation or a Sunday: its first day alone.
            const begins = season === label && before !== label;
            expect(ids.includes(id as ChurchDayId), `${iso(day)} ${id}`).toBe(begins);
          }
          before = season;
        }
      });
    }
  }

  it("are 2027's seventeen, as his priest reads them", () => {
    const of = (style: "new" | "old", from: string, span: number, reckoning: "orthodox" | "western" = "orthodox") =>
      Object.fromEntries(churchDays(noon(from), style, reckoning, span).flatMap((d) => d.ids.map((id) => [id, iso(d.date)])));
    expect(of("new", "2027-01-01", 365)).toEqual({
      theophany: "2027-01-06",
      "meeting-of-the-lord": "2027-02-02",
      "great-lent": "2027-03-15",
      annunciation: "2027-03-25",
      "entry-into-jerusalem": "2027-04-25",
      pascha: "2027-05-02",
      ascension: "2027-06-10",
      pentecost: "2027-06-20",
      "apostles-fast": "2027-06-28",
      "dormition-fast": "2027-08-01",
      transfiguration: "2027-08-06",
      dormition: "2027-08-15",
      "nativity-of-the-theotokos": "2027-09-08",
      "exaltation-of-the-cross": "2027-09-14",
      "nativity-fast": "2027-11-15",
      "entry-of-the-theotokos": "2027-11-21",
      "nativity-of-christ": "2027-12-25",
    });
    expect(of("old", "2027-01-01", 365)).toEqual({
      "nativity-of-christ": "2027-01-07",
      theophany: "2027-01-19",
      "meeting-of-the-lord": "2027-02-15",
      "great-lent": "2027-03-15",
      annunciation: "2027-04-07",
      "entry-into-jerusalem": "2027-04-25",
      pascha: "2027-05-02",
      ascension: "2027-06-10",
      pentecost: "2027-06-20",
      "apostles-fast": "2027-06-28",
      "dormition-fast": "2027-08-14",
      transfiguration: "2027-08-19",
      dormition: "2027-08-28",
      "nativity-of-the-theotokos": "2027-09-21",
      "exaltation-of-the-cross": "2027-09-27",
      "nativity-fast": "2027-11-28",
      "entry-of-the-theotokos": "2027-12-04",
    });
    // The Orthodox Church of Finland keeps the Western Pascha.
    expect(of("new", "2027-01-01", 365, "western")).toMatchObject({ "great-lent": "2027-02-08", pascha: "2027-03-28" });
  });

  it("leave the Apostles' Fast out in a year that has none", () => {
    // Pascha on May 8, 2078: All Saints falls on July 3, after the feast of Sts. Peter and Paul.
    expect(churchDays(noon("2078-01-01"), "new", "orthodox", 365).flatMap((d) => d.ids)).not.toContain("apostles-fast");
    expect(churchDays(noon("2078-01-01"), "old", "orthodox", 365).flatMap((d) => d.ids)).toContain("apostles-fast");
  });

  it("are one where two meet, led as the Church leads it", () => {
    const on = (date: string, style: "new" | "old", reckoning: "orthodox" | "western") => churchDays(noon(date), style, reckoning, 1).map((d) => d.ids);
    // Finland, 2029: the Annunciation on Palm Sunday.
    expect(on("2029-03-25", "new", "western")).toEqual([["entry-into-jerusalem", "annunciation"]]);
    // The Old Calendar, 2010: the Meeting of the Lord on the first day of Great Lent.
    expect(on("2010-02-15", "old", "orthodox")).toEqual([["meeting-of-the-lord", "great-lent"]]);
    // The Old Calendar, 1991 and next in 2075: Pascha on the Annunciation.
    expect(on("1991-04-07", "old", "orthodox")).toEqual([["pascha", "annunciation"]]);
  });

  it("come in order, and each is told at six on the evening before, by the clock where the reader is", () => {
    const days = churchDays(noon("2027-01-02"), "new", "orthodox");
    expect(days.map((d) => d.date.getTime())).toEqual(days.map((d) => d.date.getTime()).sort((a, b) => a - b));
    for (const { date } of days) {
      const at = saidAt(date);
      expect([at.getHours(), at.getMinutes()]).toEqual([18, 0]);
      const eve = new Date(date.getTime() - DAY);
      expect([at.getFullYear(), at.getMonth(), at.getDate()]).toEqual([eve.getUTCFullYear(), eve.getUTCMonth(), eve.getUTCDate()]);
    }
  });

  it("carry the great feasts' own ids, and every one of them", () => {
    expect(IDS.filter((id) => !isFast(id)).sort()).toEqual(GREAT_FEASTS.map((f) => f.key).sort());
    expect(IDS.filter(isFast).sort()).toEqual(Object.keys(FASTS).sort());
  });
});

describe("the words", () => {
  it("clear the bar of everything Purify may say on a lock screen, each on each weekday and with each other", () => {
    for (const first of IDS) {
      for (const second of [undefined, ...IDS]) {
        if (second === first) continue;
        for (const weekday of WEEKDAYS) {
          const copy = churchDayCopy(second ? [first, second] : [first], weekday);
          expect(checkNotificationCopy(copy), `${copy.title} / ${copy.body}`).toEqual([]);
        }
      }
    }
  });

  it("say it by the weekday, so that what is read the next morning is still true", () => {
    expect(churchDayCopy(["theophany"], "Wednesday")).toEqual({ title: "The Theophany of our Lord", body: "The Church keeps it on Wednesday." });
    expect(churchDayCopy(["nativity-fast"], "Monday")).toEqual({ title: "The Nativity Fast", body: "It begins on Monday. The rule for it is in the calendar." });
    expect(churchDayCopy(["pascha"], "Sunday")).toEqual({ title: "Pascha, the Feast of Feasts", body: "The Church keeps it on Sunday, beginning in the night." });
    expect(churchDayCopy(["entry-into-jerusalem", "annunciation"], "Sunday").body).toBe("And the Annunciation of the Theotokos. The Church keeps both on Sunday.");
    expect(churchDayCopy(["meeting-of-the-lord", "great-lent"], "Monday").body).toBe("The Church keeps it on Monday. Great Lent begins the same day.");
    for (const id of IDS) expect(Object.values(churchDayCopy([id], "Monday")).join(" ")).not.toMatch(/tomorrow|tonight|this night|today/i);
  });
});

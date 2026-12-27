// The seven days shown at the end of the first steps (2.1): the ones the reader is given, with the Liturgy on its Sunday.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

import { plainPictureUrl } from "@/lib/media/streamed";

import { firstDayPicture } from "../firstPictures";
import { leanOf, roadOf } from "../road";
import { BACKGROUNDS, INTENTS, type Background, type Intent, type Level } from "../space";
import { NEW_WEEK, WEEK_LENGTH, WEEK_STEPS, afterMet, afterWeek, dayAfter, parseWeek, planFirstWeek, planOn, stepTaken, weekFor, weekNow, type WeekState } from "../week";

const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();
/** A Monday to a Sunday. */
const DAYS = Array.from({ length: 7 }, (_, i) => dayAfter("2027-01-11", i));

type Who = { background: Background; level: Level; picks: Intent[]; inParish: boolean; returning?: boolean };
const plan = (w: Who, today: string) =>
  planFirstWeek({ road: roadOf({ background: w.background, level: w.level, intent: w.picks[0], returning: !!w.returning })!, lean: leanOf(w.picks[0]), level: w.level, picks: w.picks, inParish: w.inParish }, today);

/** Everyone the questions can lead to who is outside the Church's own roads, by their first pick and a second. */
const everyone: Who[] = BACKGROUNDS.flatMap((background) =>
  INTENTS.flatMap((first, i) =>
    [[first], [first, INTENTS[(i + 4) % INTENTS.length]], [first, INTENTS[(i + 1) % INTENTS.length], INTENTS[(i + 2) % INTENTS.length]]].flatMap((picks) =>
      background === "orthodox" ? [] : [{ background, level: "inquirer" as const, picks, inParish: false }, { background, level: "learning" as const, picks, inParish: true }],
    ),
  ),
);

describe("the days they are shown", () => {
  it("are seven, no two alike, with the Liturgy on the coming Sunday, or at the week's end where that Sunday comes too soon", () => {
    for (const who of everyone) {
      for (const today of DAYS) {
        const days = plan(who, today);
        const said = `${JSON.stringify(who)} ${today}: ${days}`;
        expect(days, said).toHaveLength(WEEK_LENGTH);
        expect(new Set(days).size, said).toBe(WEEK_LENGTH);
        expect(new Set(days.map((k) => WEEK_STEPS[k].href)).size, said).toBe(WEEK_LENGTH);
        const at = days.indexOf("firstLiturgy");
        expect(weekday(dayAfter(today, at)), said).toBe(weekday(today) === 0 ? 6 : weekday(today) === 6 && !who.inParish ? 5 : 0);
        expect(at, said).toBeGreaterThan(0);
        // Whoever has not been finds a parish before it; whoever named a Church has one.
        if (who.inParish) expect(days, said).not.toContain("parish");
        else expect(days[at - 1], said).toBe("parish");
      }
    }
  });

  it("begin with their first pick", () => {
    expect(plan({ background: "catholic", level: "learning", picks: ["gospels", "liturgy"], inParish: true }, "2027-01-12")[0]).toBe("gospelJohn");
    expect(plan({ background: "none", level: "inquirer", picks: ["liturgy"], inParish: false }, "2027-01-12")[0]).toBe("trisagion");
  });

  it("are the road's own week for the practicing and for those coming back", () => {
    for (const returning of [false, true]) {
      const who: Who = { background: "orthodox", level: "practicing", picks: ["prayer"], inParish: !returning, returning };
      const road = roadOf({ background: "orthodox", level: "practicing", intent: "prayer", returning })!;
      expect(plan(who, "2027-01-12")).toEqual(weekFor({ road, lean: leanOf("prayer"), level: "practicing", picks: ["prayer"] }).map((s) => s.key));
    }
  });
});

describe("the plan, as days go by", () => {
  const who: Who = { background: "catholic", level: "inquirer", picks: ["gospels"], inParish: false };
  const begun = (today: string): WeekState => ({ ...NEW_WEEK, plan: plan(who, today) });
  const sundayOf = (w: WeekState, today: string) => dayAfter(w.day === today ? dayAfter(today) : today, planOn(w, today)!.indexOf("firstLiturgy") - w.at);

  it("keeps the Liturgy on a Sunday however many days are missed, and loses no step", () => {
    for (const start of DAYS) {
      for (const missed of [0, 1, 2, 5, 9]) {
        let w = stepTaken(begun(start), start);
        let today = dayAfter(start, 1 + missed);
        const all = [...begun(start).plan!].sort();
        while (w.at < WEEK_LENGTH) {
          const now = planOn(w, today)!;
          expect([...now].sort()).toEqual(all);
          if (now.slice(w.at).includes("firstLiturgy") && now.length - w.at > 6) expect(weekday(sundayOf(w, today)), `${start} ${missed} ${today}`).toBe(0);
          w = stepTaken(w, today);
          expect(w.plan).toEqual(now);
          today = dayAfter(today);
        }
      }
    }
  });

  it("begun on a Saturday by someone with no parish, looks for the parish before the Liturgy, and stays so", () => {
    const saturday = "2027-01-16";
    expect(weekday(saturday)).toBe(6);
    let w = begun(saturday);
    const plan0 = [...w.plan!];
    expect(plan0.slice(-2)).toEqual(["parish", "firstLiturgy"]);
    for (let today = saturday; w.at < WEEK_LENGTH; today = dayAfter(today)) {
      w = stepTaken(w, today);
      expect(w.plan, today).toEqual(plan0);
    }
    // With a Church named there is nothing to look for, and the Liturgy is the very next day.
    expect(plan({ ...who, inParish: true }, saturday)[1]).toBe("firstLiturgy");
  });

  it("is kept on the device and through every change, and an old week has none", () => {
    const w = begun("2027-01-12");
    expect(parseWeek(JSON.stringify(w)).plan).toEqual(w.plan);
    expect(parseWeek(JSON.stringify({ ...w, plan: ["elsewhere"] })).plan).toBeUndefined();
    expect(parseWeek(JSON.stringify(NEW_WEEK)).plan).toBeUndefined();
    expect(planOn(NEW_WEEK, "2027-01-12")).toBeNull();
    const o = { road: "catholic" as const, lean: leanOf("gospels"), level: "inquirer" as const, picks: ["gospels" as const] };
    expect(weekNow(NEW_WEEK, "2027-01-12", o)).toEqual(weekFor(o));
    expect(weekNow(w, "2027-01-12", o).map((s) => s.key)).toEqual(w.plan);
  });

  it("offers no Liturgy after a week that held it", () => {
    const w = begun("2027-01-12");
    const steps = w.plan!.map((k) => WEEK_STEPS[k]);
    expect(afterWeek(w, steps)).toBeNull();
    expect(afterWeek(NEW_WEEK, [...steps.filter((s) => s.key !== "firstLiturgy"), WEEK_STEPS.firstLiturgy])?.key).toBe("parish");
    expect(afterMet({ ...w, at: WEEK_LENGTH }, "2027-01-20", true).plan).toHaveLength(WEEK_LENGTH);
  });
});

describe("its picture", () => {
  it("is one the app has, for every first day anyone can be given", () => {
    const seen = new Set<string>();
    for (const who of everyone) for (const today of [DAYS[1], DAYS[6]]) seen.add(firstDayPicture(plan(who, today)[0], who.picks[0]).src);
    for (const step of Object.values(WEEK_STEPS)) seen.add(firstDayPicture(step.key, null).src);
    expect(seen.size).toBeGreaterThan(5);
    for (const src of seen) expect(fs.existsSync(`public${src}`), src).toBe(true);
  });

  it("never sets one saint's name beside another's face", () => {
    for (const step of Object.values(WEEK_STEPS)) {
      if (!step.href.startsWith("/saints/")) continue;
      for (const first of INTENTS) {
        const { src } = firstDayPicture(step.key, first);
        expect(src, step.key).toMatch(new RegExp(`${step.href.slice("/saints/".length)}|/history/media/(pentecost|council-of-chalcedon)`));
      }
    }
  });

  it("is not the icon of Nicaea or of St Ignatius, which are on the heritage list", () => {
    for (const step of Object.values(WEEK_STEPS)) for (const first of [null, ...INTENTS]) expect(firstDayPicture(step.key, first).src, step.key).not.toMatch(/first-council-of-nicaea|ignatius/);
  });

  it("is asked of the website in the apps, which carry no cover of their own for it", () => {
    // Walked in the apps' own export, 2026-12-27: asked of the app itself, the picture of day one never came.
    expect(fs.readFileSync("components/onboarding/first/Screens.tsx", "utf8")).toContain("src={plainPictureUrl(src)}");
    // And the small face by the day on the church: the website cuts it to size, and an app has nothing that could.
    expect(fs.readFileSync("components/onboarding/first/Screens.tsx", "utf8")).toContain("width={isNativeClient() ? undefined : 256}");
    expect(plainPictureUrl(firstDayPicture("gospelJohn", null).src, true)).toMatch(/^https:\/\/[^/]+\/covers\//);
    expect(plainPictureUrl("/sections/prayers.v4.jpg", true)).toBe("/sections/prayers.v4.jpg");
  });
});

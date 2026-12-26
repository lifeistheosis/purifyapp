import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import lessons from "@/data/prayers/learning/lessons.json";
import { getCouncil } from "@/lib/councils/councils";
import { HISTORY_EVENTS } from "@/lib/history/events";
import { getRuleMeta } from "@/lib/prayers/rules";
import { PATHS } from "@/lib/reading/paths";
import { getSaint } from "@/lib/saints/saints";
import { START_STEPS } from "@/lib/start/steps";

import { ROADS, type Lean, type Road } from "../road";
import { INTENTS, LEVELS, dayOneFor, type Intent, type Level } from "../space";
import {
  NEW_WEEK,
  PASSES_THAT_END,
  PAST_THE_WEEK,
  PROTESTANT_WEEKS,
  ROAD_WEEKS,
  WEEK_LENGTH,
  WEEK_STEPS,
  localDay,
  parseWeek,
  pickStep,
  roadSaint,
  stepPassed,
  stepTaken,
  keptToday,
  stepToday,
  weekFor,
  weekOver,
  type WeekStepKey,
} from "../week";

// The first week (1.9): seven steps for each road, in place of the one Day 1
// card (docs/1.9-build/notes/onboarding-fable.md, 3.4).

const messages = en as Record<string, string>;
const lessonIds = new Set((lessons as { id: string }[]).map((l) => l.id));
const keys = Object.keys(WEEK_STEPS) as WeekStepKey[];
const LEANS: readonly Lean[] = ["bible", "liturgical"];
const everyWeek = (): { name: string; week: readonly WeekStepKey[] }[] => [
  ...(Object.entries(ROAD_WEEKS) as [string, readonly WeekStepKey[]][]).map(([name, week]) => ({ name, week })),
  ...LEANS.map((lean) => ({ name: `protestant, ${lean}`, week: PROTESTANT_WEEKS[lean] })),
];

describe("the steps a week can hold", () => {
  it("each open a page that exists", () => {
    const appPage = (href: string) => fs.existsSync(path.join(process.cwd(), "app/(app)", href, "page.tsx"));
    for (const key of keys) {
      const { href } = WEEK_STEPS[key];
      const lesson = href.match(/^\/prayers\/learning\/(.+)$/);
      const council = href.match(/^\/councils\/(.+)$/);
      const saint = href.match(/^\/saints\/(.+)$/);
      const event = href.match(/^\/history\/(.+)$/);
      const readingPath = href.match(/^\/reading\/paths\/(.+)$/);
      const rule = href.match(/^\/prayers\/(creed|before-sleep|morning)$/);
      if (lesson) expect(lessonIds.has(lesson[1]), `${key}: ${href}`).toBe(true);
      else if (council) expect(getCouncil(council[1]), `${key}: ${href}`).toBeTruthy();
      else if (saint) expect(getSaint(saint[1]), `${key}: ${href}`).toBeTruthy();
      else if (event) expect(HISTORY_EVENTS.some((e) => e.slug === event[1]), `${key}: ${href}`).toBe(true);
      else if (readingPath) expect(PATHS.some((p) => p.id === readingPath[1]), `${key}: ${href}`).toBe(true);
      else if (rule) expect(getRuleMeta(rule[1])?.href, `${key}: ${href}`).toBe(href);
      else if (/^\/bible\/(john|job|psalms)\/1$/.test(href)) {
        // Pages of a book, each written at build from its own data.
      } else expect(appPage(href), `${key}: ${href}`).toBe(true);
    }
  });

  it("are never a reading plan: every plan's Begin is locked, and a first week is free end to end", () => {
    for (const key of keys) expect(WEEK_STEPS[key].href, key).not.toMatch(/^\/plans(\/|$)/);
    expect(keys).not.toContain("gospelsPlan");
  });

  it("never lead a reader to the studies that do not survive the provenance audit", () => {
    // docs/editorial-standards.md, clergy queue item 5.
    for (const key of keys) expect(WEEK_STEPS[key].href, key).not.toMatch(/^\/theology\/.+/);
    // The study library's own door is the practicing reader's alone, by their own pick.
    for (const { name, week } of everyWeek()) expect(week, name).not.toContain("theology");
  });

  it("say only words the app already has: the page's name, and a line where the app says one of that page", () => {
    for (const key of keys) {
      const step = WEEK_STEPS[key];
      expect(messages[step.titleKey], `${key} ${step.titleKey}`).toBeTruthy();
      if (step.bodyKey) expect(messages[step.bodyKey], `${key} ${step.bodyKey}`).toBeTruthy();
    }
  });

  it("name a council, a saint and an event by the page's own name", () => {
    expect(messages["onboard.week.nicaea"]).toBe(getCouncil("first-nicaea")!.byname);
    expect(messages["onboard.week.ephesus"]).toBe(getCouncil("ephesus")!.byname);
    expect(messages["onboard.week.chalcedon"]).toBe(getCouncil("chalcedon")!.byname);
    expect(messages["onboard.week.carthage"]).toBe(getCouncil("carthage-419")!.byname);
    expect(messages["onboard.week.leo"]).toBe(getSaint("leo-the-great")!.name);
    expect(messages["onboard.week.ignatius"]).toBe(getSaint("ignatius-of-antioch")!.name);
    expect(messages["onboard.week.maryOfEgypt"]).toBe(getSaint("mary-of-egypt")!.name);
    const title = (slug: string) => HISTORY_EVENTS.find((e) => e.slug === slug)!.title;
    expect(messages["onboard.week.schism"]).toBe(title("great-schism-1054"));
    expect(messages["onboard.week.afterChalcedon"]).toBe(title("non-chalcedonian-estrangement"));
    // Pentecost by its page's own bar name (SCOPE B8, his word of 2026-11-30 to the proposal): its
    // full title put two colons in the week's "Tomorrow: ..." line.
    const bar = (slug: string) => HISTORY_EVENTS.find((e) => e.slug === slug)!.shortTitle;
    expect(messages["onboard.week.pentecost"]).toBe(bar("pentecost"));
  });
});

describe("each road's week", () => {
  it("is seven steps, no page twice", () => {
    for (const { name, week } of everyWeek()) {
      expect(week, name).toHaveLength(WEEK_LENGTH);
      const hrefs = week.map((k) => WEEK_STEPS[k].href);
      expect(new Set(hrefs).size, name).toBe(WEEK_LENGTH);
    }
    // Every road has one.
    expect([...Object.keys(ROAD_WEEKS), "protestant"].sort()).toEqual([...ROADS].sort());
  });

  it("ends, outside the practicing, at the same door: a parish, or a first Liturgy", () => {
    for (const { name, week } of everyWeek()) {
      if (name === "practicing") continue;
      expect(["parish", "firstLiturgy"], name).toContain(week[WEEK_LENGTH - 1]);
      // And a first Liturgy is somewhere in every week that ends at a parish, unless the reader already goes.
      if (!["returning", "catechumen"].includes(name)) expect(week, name).toContain("firstLiturgy");
    }
  });

  it("starts each reader where the line under their pill says", () => {
    // "the Church Fathers and the early councils"
    expect(ROAD_WEEKS.catholic.slice(0, 2)).toEqual(["fathersPath", "nicaea"]);
    // "the Scriptures and the early Church"
    expect(PROTESTANT_WEEKS.bible.slice(0, 2)).toEqual(["gospelJohn", "ignatius"]);
    expect(PROTESTANT_WEEKS.liturgical[0]).toBe("gospelJohn");
    // "the Creed and the first councils"
    expect(ROAD_WEEKS.christian.slice(0, 2)).toEqual(["creed", "nicaea"]);
    // "an introduction to Orthodox Christianity": its own first step, "Begin with one short
    // prayer", the lesson What is prayer?. It was the introduction's front page, Start here, where
    // there is no one thing to do and no end to reach (the owner's "do all" of 2026-11-23).
    expect(ROAD_WEEKS.newcomer[0]).toBe("whatIsPrayer");
    expect(START_STEPS[0].href).toBe(WEEK_STEPS.whatIsPrayer.href);
  });
});

describe("one reader's week", () => {
  const week = (road: Road, picks: Intent[] = [], level: Level | null = "inquirer", lean: Lean = "bible") =>
    weekFor({ road, lean, level, picks }).map((s) => s.key);

  it("is the road's own when they picked nothing", () => {
    for (const road of ROADS.filter((r) => r !== "protestant")) expect(week(road), road).toEqual([...ROAD_WEEKS[road as keyof typeof ROAD_WEEKS]]);
    for (const lean of LEANS) expect(week("protestant", [], "inquirer", lean), lean).toEqual([...PROTESTANT_WEEKS[lean]]);
  });

  it("is led by their first pick, as Day 1 always was, and the road follows in its order", () => {
    expect(week("catholic", ["prayer"])).toEqual(["morningRule", "fathersPath", "nicaea", "leo", "jesusPrayer", "schism", "parish"]);
    // A pick the road already holds moves to the front, and nothing comes twice.
    expect(week("catholic", ["quiet"])).toEqual(["jesusPrayer", "fathersPath", "nicaea", "leo", "schism", "firstLiturgy", "parish"]);
  });

  it("gives the second and third picks the fourth and fifth days", () => {
    expect(week("catholic", ["fathers", "prayer", "gospels"])).toEqual([
      "fathersPath",
      "nicaea",
      "leo",
      "morningRule",
      "gospelJohn",
      "jesusPrayer",
      "parish",
    ]);
    // A pick the road already holds takes no day of its own: the saints are this road's St. Leo.
    expect(week("catholic", ["fathers", "prayer", "saints"])).toEqual(["fathersPath", "nicaea", "leo", "morningRule", "jesusPrayer", "schism", "parish"]);
  });

  it("keeps every one of the first three picks: none is dropped off the end of the week", () => {
    // A pick further down the road than the week reaches was counted as already held, and cut with
    // the days past the sixth: a catechumen who asked for the Gospels, then a rule of prayer, got none.
    expect(week("catechumen", ["gospels", "prayer"], "learning")[3]).toBe("morningRule");
    const lost: string[] = [];
    for (const road of ROADS) {
      for (const lean of road === "protestant" ? LEANS : LEANS.slice(0, 1)) {
        for (const level of [...LEVELS, null] as (Level | null)[]) {
          for (const a of INTENTS) {
            for (const b of INTENTS) {
              for (const c of INTENTS) {
                const picks = [...new Set([a, b, c])];
                const hrefs = weekFor({ road, lean, level, picks }).map((s) => s.href);
                for (const p of picks) if (!hrefs.includes(WEEK_STEPS[pickStep(p, level, road, lean)].href)) lost.push(`${road} ${lean} ${level}: ${picks.join(", ")} loses ${p}`);
              }
            }
          }
        }
      }
    }
    expect(lost.length, lost.slice(0, 5).join("\n")).toBe(0);
  });

  it("on the seeker's road a pick of the councils or of the Church's history is the road's own day: no front page is added, and no day is pushed off the week", () => {
    // A reader is a seeker because one of these three was the first thing they asked for (road.ts).
    expect(week("seeker", ["fathers"])).toEqual(["fathersPath", "ignatius", "pentecost", "nicaea", "ephesus", "trisagion", "firstLiturgy"]);
    expect(week("seeker", ["councils"])).toEqual(["nicaea", "ignatius", "pentecost", "ephesus", "fathersPath", "trisagion", "firstLiturgy"]);
    expect(week("seeker", ["history"])).toEqual(["pentecost", "ignatius", "nicaea", "ephesus", "fathersPath", "trisagion", "firstLiturgy"]);
    // Whatever the order of those three answers: the same seven days, none of them a section's
    // front page, and the lesson on prayer among them.
    const days = [...ROAD_WEEKS.seeker].sort();
    for (const picks of [
      ["fathers", "councils", "history"],
      ["councils", "history", "fathers"],
      ["history", "fathers", "councils"],
      ["councils", "fathers"],
      ["history", "councils"],
    ] as Intent[][]) {
      const w = week("seeker", picks);
      expect([...w].sort(), picks.join(",")).toEqual(days);
      expect(w, picks.join(",")).toContain("trisagion");
      for (const front of ["councils", "history"]) expect(w, picks.join(",")).not.toContain(front);
    }
    // On every other road the same pick opens the same one thing (the next tests).
    expect(week("catholic", ["councils"])[0]).toBe("nicaea");
    expect(week("newcomer", ["history"])[0]).toBe("pentecost");
  });

  it("is always seven steps, no page twice, the last day the road's own, whatever was picked", () => {
    for (const road of ROADS) {
      for (const level of [...LEVELS, null] as (Level | null)[]) {
        for (const lean of LEANS) {
          for (const a of INTENTS) {
            for (const b of INTENTS) {
              const picks = a === b ? [a] : [a, b, INTENTS[(INTENTS.indexOf(b) + 3) % INTENTS.length]];
              const w = weekFor({ road, lean, level, picks: [...new Set(picks)] });
              const label = `${road} ${level} ${lean} ${picks.join(",")}`;
              expect(w, label).toHaveLength(WEEK_LENGTH);
              expect(new Set(w.map((s) => s.href)).size, label).toBe(WEEK_LENGTH);
              const base = road === "protestant" ? PROTESTANT_WEEKS[lean] : ROAD_WEEKS[road];
              expect(w[WEEK_LENGTH - 1].key, label).toBe(base[WEEK_LENGTH - 1]);
              for (const s of w) expect(s.href, label).not.toMatch(/^\/plans/);
            }
          }
        }
      }
    }
  });
});

describe("the step a pick opens inside a week", () => {
  /** Every road a week can be on, a Protestant reader's two leans apart. */
  const everyRoad = ROADS.flatMap((road): { road: Road; lean: Lean }[] => (road === "protestant" ? LEANS.map((lean) => ({ road, lean })) : [{ road, lean: "bible" }]));
  /** A section's front page: a list or a hub, with no one thing to do and no end to reach. */
  const FRONT_PAGES = ["/saints", "/councils", "/history", "/start", "/theology", "/reading/paths"];

  // The owner's "Fix all 3" of 2026-11-23, as worded on his screen: "A reader's first pick opens
  // one thing, not a whole section: saints = a saint, councils = Nicaea, history = Pentecost,
  // beliefs = the Creed, feasts = the calendar with Done".
  it("is one thing, never a section's front page, on every road and at every level", () => {
    for (const { road, lean } of everyRoad) {
      for (const level of [...LEVELS, null] as (Level | null)[]) {
        for (const intent of INTENTS) {
          const step = WEEK_STEPS[pickStep(intent, level, road, lean)];
          expect(FRONT_PAGES, `${road} ${lean} ${level} ${intent}`).not.toContain(step.href);
        }
      }
    }
  });

  it("is Nicaea for the councils, Pentecost for the Church's history, the Creed for what the Orthodox believe, and the calendar for the fasts and feasts", () => {
    for (const { road, lean } of everyRoad) {
      for (const level of [...LEVELS, null] as (Level | null)[]) {
        expect(pickStep("councils", level, road, lean)).toBe("nicaea");
        expect(pickStep("history", level, road, lean)).toBe("pentecost");
        // At every level: no reader's week opens the study library (ROAD_WEEKS says why).
        expect(pickStep("beliefs", level, road, lean)).toBe("creed");
        expect(pickStep("feasts", level, road, lean)).toBe("feasts");
      }
    }
    expect(WEEK_STEPS.feasts.href).toBe("/calendar");
  });

  it("is a saint for the lives of the saints: the road's own where its week holds one", () => {
    expect(roadSaint("catholic", "bible")).toBe("leo");
    expect(roadSaint("protestant", "liturgical")).toBe("leo");
    expect(roadSaint("protestant", "bible")).toBe("ignatius");
    expect(roadSaint("seeker", "bible")).toBe("ignatius");
    expect(roadSaint("newcomer", "bible")).toBe("maryOfEgypt");
    // A road whose week holds none is given one the app already gives another road.
    expect(roadSaint("christian", "bible")).toBe("ignatius");
    for (const road of ["practicing", "returning", "catechumen"] as const) expect(roadSaint(road, "bible"), road).toBe("maryOfEgypt");
    for (const { road, lean } of everyRoad) {
      const key = roadSaint(road, lean);
      expect(WEEK_STEPS[key].href, `${road} ${lean}`).toMatch(/^\/saints\/[a-z-]+$/);
      const base: readonly WeekStepKey[] = road === "protestant" ? PROTESTANT_WEEKS[lean] : ROAD_WEEKS[road];
      const own = base.find((k) => WEEK_STEPS[k].href.startsWith("/saints/"));
      if (own) expect(key, `${road} ${lean}`).toBe(own);
      for (const level of [...LEVELS, null] as (Level | null)[]) expect(pickStep("saints", level, road, lean)).toBe(key);
    }
  });

  it("moves the road's own saint to the head of the week and pushes no day off it", () => {
    const week = (road: Road, picks: Intent[], lean: Lean = "bible") => weekFor({ road, lean, level: "inquirer", picks }).map((s) => s.key);
    expect(week("catholic", ["saints"])).toEqual(["leo", "fathersPath", "nicaea", "jesusPrayer", "schism", "firstLiturgy", "parish"]);
    expect(week("newcomer", ["saints"])).toEqual(["maryOfEgypt", "whatIsPrayer", "gospelJohn", "creed", "signOfCross", "churchYear", "firstLiturgy"]);
    // And the Creed, on a road that holds it.
    expect(week("newcomer", ["beliefs"])).toEqual(["creed", "whatIsPrayer", "maryOfEgypt", "gospelJohn", "signOfCross", "churchYear", "firstLiturgy"]);
  });

  it("is, for every other pick, the Day 1 step it always opened, but for the locked plan", () => {
    for (const level of [...LEVELS, null] as (Level | null)[]) {
      for (const intent of INTENTS) {
        if (["saints", "councils", "history", "beliefs"].includes(intent)) continue;
        const key = pickStep(intent, level, "catholic", "bible");
        const was = dayOneFor(level, intent);
        if (intent === "gospels") expect(key).toBe("gospelJohn");
        else if (intent === "fathers") expect(key).toBe("fathersPath");
        else if (was.href === "/walkthroughs/job") expect(key).toBe("job");
        // On a road with no level kept (they skipped before it), a reader is
        // not yet going: the Liturgy is the guide to a first one.
        else if (intent === "liturgy" && level === null) expect(key).toBe("firstLiturgy");
        else expect(WEEK_STEPS[key].href, `${level} ${intent}`).toBe(was.href);
      }
    }
  });
});

describe("where a reader stands in their week", () => {
  const mon = "2026-11-09";
  const tue = "2026-11-10";

  it("shows one step a day: the next the next day they open Purify, however long that is", () => {
    expect(stepToday(NEW_WEEK, mon)).toBe(0);
    const one = stepTaken(NEW_WEEK, mon);
    expect(one).toEqual({ at: 1, day: mon, passed: 0 });
    // Taken today: nothing more today.
    expect(stepToday(one, mon)).toBeNull();
    expect(stepToday(one, tue)).toBe(1);
    // A fortnight away costs nothing: the second step is still the next one.
    expect(stepToday(one, "2026-11-24")).toBe(1);
  });

  it("ends after the seventh", () => {
    let w = NEW_WEEK;
    for (let d = 1; d <= WEEK_LENGTH; d++) w = stepTaken(w, `2026-11-${String(d).padStart(2, "0")}`);
    expect(w.at).toBe(WEEK_LENGTH);
    expect(weekOver(w)).toBe(true);
    expect(stepToday(w, "2026-12-01")).toBeNull();
  });

  it("passes a closed step over, and ends quietly when two in a row are closed", () => {
    const passed = stepPassed(NEW_WEEK, mon);
    expect(passed).toEqual({ at: 1, day: mon, passed: 1 });
    expect(stepToday(passed, tue)).toBe(1);
    // Opening the next one says the week is wanted after all.
    expect(stepTaken(passed, tue).passed).toBe(0);
    const twice = stepPassed(passed, tue);
    expect(twice.passed).toBe(PASSES_THAT_END);
    expect(weekOver(twice)).toBe(true);
    expect(stepToday(twice, "2026-11-11")).toBeNull();
  });

  it("reads back only a week it wrote", () => {
    expect(parseWeek(null)).toEqual(NEW_WEEK);
    expect(parseWeek("junk")).toEqual(NEW_WEEK);
    // One past the week at the most (2.0): the step after a closed week, met (./weekClose.test.ts).
    expect(parseWeek(JSON.stringify({ at: 99, day: "yesterday", passed: -1 }))).toEqual({ at: PAST_THE_WEEK, day: null, passed: 0 });
    expect(parseWeek(JSON.stringify({ at: 2, day: mon, passed: 1 }))).toEqual({ at: 2, day: mon, passed: 1 });
  });

  it("turns over at the reader's own midnight", () => {
    expect(localDay(new Date(2026, 10, 9, 23, 59))).toBe("2026-11-09");
    expect(localDay(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
  });
});

// The day's frame (2.0): a step goes behind the reader at their own Done.
describe("the step kept today", () => {
  const DAY = "2026-12-06";

  it("is the step just put behind the reader, on the day it was kept", () => {
    expect(keptToday(stepTaken(NEW_WEEK, DAY), DAY)).toBe(0);
    expect(keptToday(stepTaken({ at: 3, day: "2026-12-05", passed: 0 }, DAY), DAY)).toBe(3);
  });

  it("is none before anything is kept, on another day, and for a step passed over", () => {
    expect(keptToday(NEW_WEEK, DAY)).toBeNull();
    expect(keptToday(stepTaken(NEW_WEEK, "2026-12-05"), DAY)).toBeNull();
    expect(keptToday(stepPassed(NEW_WEEK, DAY), DAY)).toBeNull();
  });

  it("stands with no step waiting: a day kept is a day with nothing more asked", () => {
    const kept = stepTaken(NEW_WEEK, DAY);
    expect(stepToday(kept, DAY)).toBeNull();
    // And tomorrow the next step waits, with nothing kept yet.
    expect(stepToday(kept, "2026-12-07")).toBe(1);
    expect(keptToday(kept, "2026-12-07")).toBeNull();
  });

  it("names the seventh day kept when the week ends", () => {
    const last = stepTaken({ at: 6, day: "2026-12-05", passed: 0 }, DAY);
    expect(keptToday(last, DAY)).toBe(6);
    expect(weekOver(last)).toBe(true);
  });
});


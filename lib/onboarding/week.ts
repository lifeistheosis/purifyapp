// The first week (1.9): seven steps for each road, in place of the one Day 1
// card. What it is for is docs/1.9-build/notes/onboarding-fable.md, 3.4.
//
// Every step is a page Purify already has, and says only that page's own
// name: a card's title is the page's title, and its line, where it has one,
// is a line the app already says about that page (the Day 1 lines, Start
// here's, the reading paths'). Nothing here frames or explains: a line that
// did would be editorial, and would wait in the queue
// (docs/editorial-standards.md).
//
// The order of a week is one shape for every road, the destination in small:
// something to read, something to understand, something to pray, somewhere
// to go. The roads differ. Outside the practicing they all end at the same
// door: a parish, or a first Liturgy.
//
// No step is a locked page. The first week of every road is free end to end,
// so the Gospels are John's first chapter here and not the reading plan,
// whose Begin opens the upgrade sheet (components/plans/PlanClient.tsx).
// lib/onboarding/__tests__/week.test.ts holds that, and holds every step to a
// page that exists.
//
// Pure. What the device keeps of a week is ./state.ts (readWeek, writeWeek).

import { TEST_BUILD } from "@/lib/build/testBuild";

import type { Lean, Road } from "./road";
import type { DayOneKey, Intent, Level } from "./space";

/** A step of a week: a Day 1 step the app already offered, or one of these. */
export type WeekStepKey =
  | Exclude<DayOneKey, "gospelsPlan">
  | "fathersPath"
  | "prayFathers"
  | "nicaea"
  | "ephesus"
  | "chalcedon"
  | "carthage"
  | "leo"
  | "ignatius"
  | "maryOfEgypt"
  | "schism"
  | "afterChalcedon"
  | "pentecost"
  | "creed"
  | "parish"
  | "yourRule"
  | "readings"
  | "psalter"
  | "beforeSleep";

export type WeekStep = {
  key: WeekStepKey;
  href: string;
  /** The page's own name, as a catalogue key. */
  titleKey: string;
  /** A line the app already says about the page, where it has one. */
  bodyKey?: string;
  /**
   * Set only by the day itself (./dayStep.ts), on a step that leads into the
   * Church's own day: how that day is kept. "done" by Done at the end of the
   * page it opens; "walk" by the Done of the walk it starts, which is on no
   * page of its own. No step of a week is written with it here.
   */
  kept?: "done" | "walk";
};

const dayOne = (key: Exclude<DayOneKey, "gospelsPlan">, href: string): WeekStep => ({
  key,
  href,
  titleKey: `onboard.day1.${key}.title`,
  bodyKey: `onboard.day1.${key}.body`,
});

/** A page whose name the catalogue did not hold: its own title, written out once (onboard.week.<key>). */
const named = (key: WeekStepKey, href: string): WeekStep => ({ key, href, titleKey: `onboard.week.${key}` });

export const WEEK_STEPS: Readonly<Record<WeekStepKey, WeekStep>> = {
  // The Day 1 steps, each with the words it has always had.
  whatIsPrayer: dayOne("whatIsPrayer", "/prayers/learning/what-is-prayer"),
  jesusPrayer: dayOne("jesusPrayer", "/prayers/learning/jesus-prayer"),
  trisagion: dayOne("trisagion", "/prayers/learning/trisagion-prayers"),
  signOfCross: dayOne("signOfCross", "/prayers/learning/sign-of-the-cross"),
  firstLiturgy: dayOne("firstLiturgy", "/start/first-liturgy"),
  churchYear: dayOne("churchYear", "/calendar"),
  gospelJohn: dayOne("gospelJohn", "/bible/john/1"),
  job: dayOne("job", "/bible/job/1"),
  morningRule: dayOne("morningRule", "/prayers/learning/morning-rule"),
  morningPrayers: dayOne("morningPrayers", "/prayers/morning"),
  saintsLives: dayOne("saintsLives", "/saints"),
  readingPaths: dayOne("readingPaths", "/reading/paths"),
  councils: dayOne("councils", "/councils"),
  history: dayOne("history", "/history"),
  // Its seven questions wait for the priest (2.1, N31), so until then the line names the steps it has.
  startHere: TEST_BUILD ? { ...dayOne("startHere", "/start"), bodyKey: "newcomer.week" } : dayOne("startHere", "/start"),
  theology: dayOne("theology", "/theology"),
  feasts: dayOne("feasts", "/calendar"),
  // Pages whose own words the catalogue already holds.
  fathersPath: { key: "fathersPath", href: "/reading/paths/start", titleKey: "paths.start.name", bodyKey: "paths.start.body" },
  prayFathers: { key: "prayFathers", href: "/reading/paths/prayer", titleKey: "paths.prayer.name", bodyKey: "paths.prayer.body" },
  creed: { key: "creed", href: "/prayers/creed", titleKey: "prayers.rule.creed.title", bodyKey: "prayers.rule.creed.description" },
  parish: { key: "parish", href: "/parishes", titleKey: "start.step.parish.title", bodyKey: "start.step.parish.body" },
  yourRule: { key: "yourRule", href: "/prayers/personal", titleKey: "prayers.mine.title" },
  readings: { key: "readings", href: "/prayers/today", titleKey: "calendar.todaysReadings", bodyKey: "start.step.day.body" },
  psalter: { key: "psalter", href: "/bible/psalms/1", titleKey: "discover.tile.psalter", bodyKey: "discover.tile.psalterBlurb" },
  beforeSleep: {
    key: "beforeSleep",
    href: "/prayers/before-sleep",
    titleKey: "prayers.rule.before-sleep.title",
    bodyKey: "prayers.rule.before-sleep.description",
  },
  // A council, a saint, an event: the page's own name and nothing more.
  nicaea: named("nicaea", "/councils/first-nicaea"),
  ephesus: named("ephesus", "/councils/ephesus"),
  chalcedon: named("chalcedon", "/councils/chalcedon"),
  carthage: named("carthage", "/councils/carthage-419"),
  leo: named("leo", "/saints/leo-the-great"),
  ignatius: named("ignatius", "/saints/ignatius-of-antioch"),
  maryOfEgypt: named("maryOfEgypt", "/saints/mary-of-egypt"),
  schism: named("schism", "/history/great-schism-1054"),
  afterChalcedon: named("afterChalcedon", "/history/non-chalcedonian-estrangement"),
  pentecost: named("pentecost", "/history/pentecost"),
};

export const WEEK_LENGTH = 7;
/** One past the week: the step after it (stepAfter, below) is behind the reader. */
export const PAST_THE_WEEK = WEEK_LENGTH + 1;
type Seven = readonly [WeekStepKey, WeekStepKey, WeekStepKey, WeekStepKey, WeekStepKey, WeekStepKey, WeekStepKey];

/**
 * Each road's week, the proposal of the notes (3.4) for the owner to arrange.
 * A Protestant reader's week has two orders, by their lean (./road.ts).
 *
 * Left out on purpose: the studies on the filioque, the papacy, original sin,
 * theosis and the Theotokos. A Catholic's or a Protestant's road would lead to
 * them, and they are five of the seven that do not survive the provenance
 * audit (docs/editorial-standards.md, clergy queue item 5). The councils'
 * own pages and the history rewritten in 1.7 carry those days until they are
 * repaired.
 *
 * Three days that opened a section's front page open one thing each (the
 * owner's "do all" of 2026-11-23, to one pick for each day that opened a list
 * or a hub): a front page has no one thing to do and no end to reach, so the
 * day could not be kept on it. The newcomer's first day was Start here and is
 * that page's own first step, the lesson What is prayer?; the seeker's second
 * was the Church's history and is Pentecost, where it begins; the seeker's
 * fourth was the councils and is Ephesus, the one after the Nicaea of the day
 * before. A reader's own pick opens one thing too, on every road
 * (pickStep, by his "Fix all 3" of the same day): no day of any week is a
 * section's front page.
 *
 * Two days name the Church's own day, today's readings and the Church's
 * year. What each opens is decided on the day, on the device (./dayStep.ts):
 * the readings themselves, and the page of who leads the day.
 */
export const ROAD_WEEKS: Readonly<Record<Exclude<Road, "protestant">, Seven>> = {
  practicing: ["yourRule", "readings", "psalter", "churchYear", "prayFathers", "beforeSleep", "fathersPath"],
  returning: ["morningRule", "readings", "jesusPrayer", "churchYear", "beforeSleep", "creed", "parish"],
  catechumen: ["trisagion", "signOfCross", "firstLiturgy", "creed", "readings", "morningRule", "parish"],
  catholic: ["fathersPath", "nicaea", "leo", "jesusPrayer", "schism", "firstLiturgy", "parish"],
  christian: ["creed", "nicaea", "gospelJohn", "chalcedon", "afterChalcedon", "trisagion", "firstLiturgy"],
  seeker: ["ignatius", "pentecost", "nicaea", "ephesus", "fathersPath", "trisagion", "firstLiturgy"],
  newcomer: ["whatIsPrayer", "maryOfEgypt", "gospelJohn", "creed", "signOfCross", "churchYear", "firstLiturgy"],
};

export const PROTESTANT_WEEKS: Readonly<Record<Lean, Seven>> = {
  bible: ["gospelJohn", "ignatius", "nicaea", "whatIsPrayer", "carthage", "ephesus", "firstLiturgy"],
  liturgical: ["gospelJohn", "nicaea", "leo", "jesusPrayer", "carthage", "firstLiturgy", "parish"],
};

/**
 * The saint a week begins with when the lives of the saints were what a
 * reader asked for. The road's own saint where its week holds one, so the
 * pick "moves nothing but itself". On a road whose week holds none, a saint
 * the app already gives another road: St. Mary of Egypt on the roads of the
 * Church's own (the practicing, those coming back, the catechumens), and
 * St. Ignatius of Antioch for a reader of another Christian tradition, the
 * saint the roads of the early Church begin with. His to arrange.
 */
export function roadSaint(road: Road, lean: Lean): WeekStepKey {
  const base = road === "protestant" ? PROTESTANT_WEEKS[lean] : ROAD_WEEKS[road];
  const own = base.find((key) => WEEK_STEPS[key].href.startsWith("/saints/"));
  if (own) return own;
  return road === "christian" ? "ignatius" : "maryOfEgypt";
}

/**
 * The step an answer to "What are you looking for?" opens, inside a week.
 *
 * One thing with an end, never a section's front page (the owner's "Fix all
 * 3" of 2026-11-23, as worded on his screen: "A reader's first pick opens one
 * thing, not a whole section: saints = a saint, councils = Nicaea, history =
 * Pentecost, beliefs = the Creed, feasts = the calendar with Done"). A front
 * page has no one thing to do and no end to reach, so a day that opened one
 * could only be taken when it was opened. The saint is the road's own
 * (roadSaint). The Creed is what the pick already opened for a reader who is
 * learning, and it keeps every reader clear of the study library (see
 * ROAD_WEEKS on why). The calendar is a page of its own with "Done for
 * today" at its end (./dayFrame.ts).
 *
 * The other picks open what they always did (./space.ts, dayOneFor), but
 * for the Gospels, which are John's first chapter, since the plan is locked.
 */
export function pickStep(intent: Intent, level: Level | null, road: Road, lean: Lean): WeekStepKey {
  const beginner = level !== "practicing";
  switch (intent) {
    case "saints":
      return roadSaint(road, lean);
    case "fathers":
      return "fathersPath";
    case "gospels":
      return "gospelJohn";
    case "councils":
      return "nicaea";
    case "history":
      return "pentecost";
    case "beliefs":
      return "creed";
    case "feasts":
      return "feasts";
    case "quiet":
      return "jesusPrayer";
    case "liturgy":
      return level === "practicing" ? "churchYear" : level === "learning" ? "trisagion" : "firstLiturgy";
    case "study":
      return beginner ? "gospelJohn" : "job";
    case "prayer":
      return beginner ? "morningRule" : "morningPrayers";
  }
}

/**
 * One reader's week: the road's seven, arranged by what they asked for.
 *
 * "The order you tap is the order Purify puts them in" (the line under "What
 * are you looking for?"): the first pick leads the week, as it has always
 * chosen Day 1; the second and third take the fourth and fifth days. A pick
 * the road already holds moves nothing but itself, and no page comes twice.
 * The last day stays the road's own, the door they all end at.
 */
export function weekFor(o: { road: Road; lean: Lean; level: Level | null; picks: readonly Intent[] }): WeekStep[] {
  const base = o.road === "protestant" ? PROTESTANT_WEEKS[o.lean] : ROAD_WEEKS[o.road];
  const last = WEEK_STEPS[base[WEEK_LENGTH - 1]];
  const same = (a: WeekStep, b: WeekStep) => a.href === b.href;
  let body = base.slice(0, WEEK_LENGTH - 1).map((k) => WEEK_STEPS[k]);

  const [first, second, third] = o.picks.map((p) => WEEK_STEPS[pickStep(p, o.level, o.road, o.lean)]);
  if (first && !same(first, last)) body = [first, ...body.filter((s) => !same(s, first))];
  // Held only among the six days that stay: a step further down is cut below, and the pick with
  // it. The second is looked at again last, since the third's day can push it off the end.
  const held = (s: WeekStep) => same(s, last) || body.slice(0, WEEK_LENGTH - 1).some((b) => same(b, s));
  for (const [pick, at] of [[second, 3], [third, 4], [second, 3]] as const) if (pick && !held(pick)) body.splice(at, 0, pick);

  return [...body.slice(0, WEEK_LENGTH - 1), last];
}

// --- What the device keeps of a week -----------------------------------

/**
 * `at` is how many steps are behind the reader, taken or passed over; `day`
 * the day (the device's own, YYYY-MM-DD) the last of them was; `passed` how
 * many in a row were passed over without being opened. `closed`, only once
 * the seventh day is kept by the reader's own act with the day's frame on
 * (./keepDay.ts): the week's close was earned, and the step after the week
 * comes the next day (stepAfter, below). One past the week (`at` 8) that step
 * is behind the reader too.
 */
/**
 * `plan`, only for a reader of the first steps of 2.1 (./firstSteps.ts): the seven days as they were shown, by name
 * (planFirstWeek, below), so the week they were promised is the week they get. A reader without one has the week
 * weekFor makes of their answers, as it always was.
 */
export type WeekState = { at: number; day: string | null; passed: number; closed?: true; plan?: readonly WeekStepKey[] };
export const NEW_WEEK: WeekState = { at: 0, day: null, passed: 0 };

/** Two steps passed over in a row end the week quietly: the reader has said no twice. */
export const PASSES_THAT_END = 2;

export function parseWeek(raw: string | null): WeekState {
  if (!raw) return NEW_WEEK;
  try {
    const w = JSON.parse(raw) as Partial<WeekState>;
    const at = typeof w.at === "number" && Number.isInteger(w.at) && w.at >= 0 ? Math.min(w.at, PAST_THE_WEEK) : 0;
    const day = typeof w.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(w.day) ? w.day : null;
    const passed = typeof w.passed === "number" && Number.isInteger(w.passed) && w.passed >= 0 ? w.passed : 0;
    const plan = isPlan(w.plan) ? { plan: w.plan } : {};
    return w.closed === true && at === WEEK_LENGTH ? { at, day, passed, closed: true, ...plan } : { at, day, passed, ...plan };
  } catch {
    return NEW_WEEK;
  }
}

/** Seven days by name, none twice, each one the app has. */
function isPlan(v: unknown): v is readonly WeekStepKey[] {
  return Array.isArray(v) && v.length === WEEK_LENGTH && new Set(v).size === WEEK_LENGTH && v.every((k) => typeof k === "string" && k in WEEK_STEPS);
}

export function weekOver(w: WeekState): boolean {
  return w.at >= WEEK_LENGTH || w.passed >= PASSES_THAT_END;
}

/**
 * The step waiting today, from 0, or null. One a day: the next appears the
 * next day the reader opens Purify. It is not tied to the calendar, so a day
 * away costs nothing; nothing counts up and nothing is lost.
 */
export function stepToday(w: WeekState, today: string): number | null {
  if (weekOver(w) || w.day === today) return null;
  return w.at;
}

/** The reader opened today's step. */
export function stepTaken(w: WeekState, today: string): WeekState {
  return { at: Math.min(w.at + 1, WEEK_LENGTH), day: today, passed: 0, ...planKept(w, today) };
}

/**
 * The step kept today, from 0, or null: the last step behind the reader,
 * when this is the day it was put behind them and it was not passed over.
 * Read with the day's frame on (./flags.ts), where a step goes behind the
 * reader at their own Done; without it the same state means only "opened".
 */
export function keptToday(w: WeekState, today: string): number | null {
  // Past the week the step behind the reader is the one after it, which is taken when it is opened.
  return w.at > 0 && w.at <= WEEK_LENGTH && w.day === today && w.passed === 0 ? w.at - 1 : null;
}

/** The reader closed today's step unopened. */
export function stepPassed(w: WeekState, today: string): WeekState {
  return { at: Math.min(w.at + 1, WEEK_LENGTH), day: today, passed: w.passed + 1, ...planKept(w, today) };
}

// --- After the week (2.0, the week's close) ------------------------------

/**
 * The one step after a kept week, by the week's own last day
 * (docs/plans/onboarding-2.0.md, 5.2, and mock-up 14): after Find a parish,
 * the first Liturgy's guide; after the first Liturgy, Find a parish. Pages
 * Purify already has, by their own names. The practicing road's week ends on
 * the Path of the Fathers and has none until the Church's own days (5.4) are
 * drawn. The Sunday a reader chose in the guide is not said here a second
 * time: it stands on Today's Liturgy reminder, its one place.
 */
export const AFTER_THE_WEEK: Readonly<Partial<Record<WeekStepKey, WeekStepKey>>> = {
  parish: "firstLiturgy",
  firstLiturgy: "parish",
};

/** The step after this week, or null. */
export function stepAfter(week: readonly WeekStep[]): WeekStep | null {
  const last = week[WEEK_LENGTH - 1];
  const key = last ? AFTER_THE_WEEK[last.key] : undefined;
  return key ? WEEK_STEPS[key] : null;
}

/** The seventh day kept by the reader's own act, on `today`: the week is closed. */
export function weekClosed(w: WeekState, today: string): WeekState {
  return { ...stepTaken(w, today), closed: true };
}

/**
 * Whether the step after the week waits today: the week closed on an earlier
 * day, and that step not yet met. A week whose seventh day was opened without
 * the day's frame, or passed over, has no close and nothing after it.
 */
export function afterToday(w: WeekState, today: string): boolean {
  return w.at === WEEK_LENGTH && w.closed === true && w.day !== null && w.day !== today;
}

/** The reader opened the step after the week, or closed it unopened: behind them either way. */
export function afterMet(w: WeekState, today: string, passed: boolean): WeekState {
  return { at: PAST_THE_WEEK, day: today, passed: passed ? w.passed + 1 : 0, ...planKept(w, today) };
}

// --- The week with its Sunday (2.1, the first steps) -----------------------
//
// His note 26: "their first week, with the Liturgy on the real Sunday". Until now the first Liturgy stood on whichever
// day the road gave it, a Friday as well as a Sunday. A reader of the first steps is shown seven days by name, and that
// is the week they get: the road's own (weekFor), with its first Liturgy on the coming Sunday.

const DAY_MS = 86_400_000;
/** 0 for Sunday, of a day written YYYY-MM-DD. */
const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();
export const dayAfter = (day: string, n = 1) => new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** What fills the week of a reader who has a parish, where their road would have them find one. Never a page they have. */
const IN_A_PARISH: readonly WeekStepKey[] = ["readings", "churchYear", "beforeSleep", "creed", "morningRule"];

/**
 * The seven days of a reader of the first steps, by name, on the day they are shown them.
 *
 * The road's own week, the first pick leading it, with these changes on every road outside the Church's own:
 *   - the Liturgy stands on the Sunday (planOn). Someone who begins on a Sunday meets its guide on the Saturday, its eve;
 *   - someone who named a Church is not asked to find a parish: their road's next step stands there;
 *   - someone who has not been yet finds a parish the day before the Liturgy, not after it, so a week begun on a Saturday
 *     has both at its end;
 *   - "The Liturgy", picked first by someone new, begins with the Trisagion Prayers, as it does for a reader who is
 *     learning, since the Liturgy itself has its own day.
 * The practicing, and those coming back, have been to the Liturgy: their week is the road's as it is.
 */
export function planFirstWeek(o: { road: Road; lean: Lean; level: Level | null; picks: readonly Intent[]; inParish: boolean }, today: string): WeekStepKey[] {
  const level = o.level === "inquirer" ? "learning" : o.level;
  const own = weekFor({ ...o, level }).map((s) => s.key);
  if (o.road === "practicing" || o.road === "returning") return own;
  const picked = new Set<WeekStepKey>(o.picks.slice(0, 3).map((p) => pickStep(p, level, o.road, o.lean)));
  const rest: WeekStepKey[] = own.filter((k) => k !== "firstLiturgy" && k !== "parish");
  const room = WEEK_LENGTH - (o.inParish ? 1 : 2);
  // One too many: the last the road gave and the reader did not ask for.
  while (rest.length > room) rest.splice(rest.findLastIndex((k, i) => i > 0 && !picked.has(k)), 1);
  for (const key of IN_A_PARISH) {
    if (rest.length < room && !rest.some((k) => WEEK_STEPS[k].href === WEEK_STEPS[key].href)) rest.push(key);
  }
  return [...planOn({ ...NEW_WEEK, plan: [...rest, ...(o.inParish ? [] : (["parish"] as const)), "firstLiturgy"] }, today)!];
}

/**
 * The plan as it stands today, or null for a reader without one. A week waits for its reader, one step for each day they
 * open Purify, so a day away would carry the Liturgy past its Sunday: until it is behind them it is put on the next
 * Sunday again, among the days still to come, and the search for a parish just before it. What is behind them stays.
 */
export function planOn(w: WeekState, today: string): readonly WeekStepKey[] | null {
  if (!w.plan) return null;
  const behind = w.plan.slice(0, w.at);
  const ahead = w.plan.slice(w.at);
  if (!ahead.includes("firstLiturgy")) return w.plan;
  const rest = ahead.filter((k) => k !== "firstLiturgy" && k !== "parish");
  const parish = ahead.includes("parish");
  // The next step is today's, or tomorrow's once today's is behind them.
  const next = w.day === today ? dayAfter(today) : today;
  let sunday = (7 - weekday(next)) % 7;
  // The very first day is the reader's own first pick, on a Sunday too. And nobody is sent to the Liturgy before they have
  // a parish to go to: with no day left before this Sunday to look for one, both stand at the week's end, before the next.
  const first = w.at === 0 ? 1 : 0;
  if (sunday < first + (parish ? 1 : 0)) sunday += 7;
  const at = Math.min(sunday, ahead.length - 1);
  const eve = parish ? at - 1 : -1;
  const days: WeekStepKey[] = [];
  for (let i = 0; i < ahead.length; i++) days.push(i === at ? "firstLiturgy" : i === eve ? "parish" : rest.shift()!);
  return [...behind, ...days];
}

/** The plan carried on as it stands, when a step goes behind the reader. */
function planKept(w: WeekState, today: string): Pick<WeekState, "plan"> {
  const plan = planOn(w, today);
  return plan ? { plan } : {};
}

/** The reader's seven steps today: the days they were shown where they have a plan, else the week of their answers. */
export function weekNow(w: WeekState, today: string, o: Parameters<typeof weekFor>[0]): WeekStep[] {
  return planOn(w, today)?.map((k) => WEEK_STEPS[k]) ?? weekFor(o);
}

/** The step after this reader's week: none for one whose week held the Liturgy and had a parish before it. */
export function afterWeek(w: WeekState, week: readonly WeekStep[]): WeekStep | null {
  return w.plan?.includes("firstLiturgy") ? null : stepAfter(week);
}

/** The device's own day, YYYY-MM-DD: a week turns over at the reader's midnight, not Greenwich's. */
export function localDay(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

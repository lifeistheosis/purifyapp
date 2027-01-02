import profiledSaints from "@/data/calendar/profiled-saints.json";
import nextUpdate from "@/data/changelog/next-update.json";
import { nextNameDay } from "@/lib/desktop/presenceModes";
import { prayerFor } from "@/lib/prayers/hourPrayer";
import type { MyRule } from "@/lib/prayers/myRule";
import { HOUR_RULES, type HourRuleId } from "@/lib/prayers/ruleForHour";
import { keyOf, type DayKey } from "@/lib/rhythm/dayKey";
import type { SaintBrief } from "@/lib/saints/brief";
import roles from "@/lib/looks/roles.json";
import type { StripDay } from "@/lib/streak/compute";
import { FLAMES } from "@/lib/streak/flames";
import { tierLevel } from "@/lib/streak/tiers";
import type { StreakView } from "@/lib/streak/useStreak";

import type { WidgetEntries } from "./bridge";
import type { WidgetLabels } from "./labels";
import { saintIcon } from "./pictures";
import { rememberEntry, type RememberEntry } from "./remember";

// Remember the verse's faces, worked out where the rest of the widget state
// is, so the sync loads one chunk at its first push.
export { rememberFaces } from "./remember";

/**
 * What the app hands the home screen widgets, worked out from what the app
 * holds (docs/WIDGETS.md, section 2): one entry per key, each a string the
 * plugin keeps as it is, JSON already stringified.
 *
 * Plain functions over what the caller reads (the streak store, the prayer
 * ledger, the calendar setting, the patron the server named), so each is
 * tested without a phone. components/native/WidgetBridgeSync.tsx reads those
 * things and loads this file only when the apps push, because the icons'
 * rights record it needs is large and the website never pushes at all.
 *
 * An entry is a string to keep, null to forget, or undefined to leave as the
 * phone has it. Undefined is for what the app does not know at that moment,
 * such as the patron when the server could not be asked: the widget keeps
 * showing what it showed rather than the reader seeming to have no saint.
 */

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DAY_MS = 86_400_000;

/** A day key at noon UTC, the frame lib/rhythm/dayKey.ts keeps days in. */
function noonOf(day: DayKey): Date {
  return new Date(`${day}T12:00:00Z`);
}

/** Whether a key names a day the calendar has: 2026-02-30 does not. */
function realDay(day: unknown): day is DayKey {
  return typeof day === "string" && DAY.test(day) && keyOf(noonOf(day)) === day;
}

// ── The calendar ────────────────────────────────────────────────────────────

/** The reader's reckoning, which side of the day table a widget reads. */
export function calendarStyleEntry(style: unknown): "new" | "old" {
  return style === "old" ? "old" : "new";
}

/**
 * The side of the day table a widget reads: the reader's calendar, and on the New calendar with the Western Pascha
 * (the Orthodox Church of Finland's; lib/calendar/pascha.ts, paschaReckoningFor) the table's "west", which a widget
 * reads as "new" where a day has none. A build from before 2.1 reads anything but "old" as "new".
 */
export function widgetSideEntry(style: unknown, pascha: unknown): "new" | "old" | "west" {
  const calendar = calendarStyleEntry(style);
  return calendar === "new" && pascha === "western" ? "west" : calendar;
}

// ── The streak ──────────────────────────────────────────────────────────────

export type StreakFacts = Pick<StreakView, "ready" | "current" | "keptToday" | "strip">;

/**
 * The streak as the app shows it (lib/streak/useStreak.ts): the count, whether
 * today is kept, the last seven days oldest first, each kept or not (a day a
 * save held counts as kept, as the strip draws it), and the day it was true
 * on, so a widget drawn on a later day knows it is looking at an old answer.
 * Undefined until the store has an answer.
 */
export function streakEntry(view: StreakFacts | null | undefined, today: DayKey): string | undefined {
  if (!view?.ready || !realDay(today)) return undefined;
  const kept = (day: StripDay) => day.state === "kept" || day.state === "saved";
  const week = view.strip.slice(-7).map(kept);
  while (week.length < 7) week.unshift(false);
  const count = Number.isFinite(view.current) && view.current > 0 ? Math.floor(view.current) : 0;
  // The flame as the app draws it at this count (components/streak/StreakFlame.tsx), so the widget's is the reader's own.
  return JSON.stringify({ count, keptToday: view.keptToday === true, week, on: today, flame: FLAMES[tierLevel(count)] });
}

// ── The look ────────────────────────────────────────────────────────────────

type Roles = (typeof roles)["default"];

/** The looks whose sheets stand on the page and not on the card (docs/plans/update-notes/system/system.md, "Sheet"). */
const PAGE_GROUND: ReadonlySet<string> = new Set(["default", "black", "candlelight"]);

/**
 * The look the reader wears, as the colors a widget draws with: each of
 * lib/looks/roles.json by its one job, and what a widget stands on, which is
 * what a sheet stands on. `worn` is the root's data-reading-mode; a name this
 * build has no colors for is Dark, as on the screen.
 */
export function lookEntry(worn: string | null | undefined): string {
  const all = roles as Record<string, Roles>;
  const id = worn && Object.hasOwn(all, worn) ? worn : "default";
  const { family, page, card, fill, line, ink, quiet, accent, on, red, green } = all[id];
  return JSON.stringify({ family, ground: PAGE_GROUND.has(id) ? "page" : "card", page, card, fill, line, ink, quiet, accent, on, red, green });
}

// ── The prayers ─────────────────────────────────────────────────────────────

/** The days each of the three was said, by the hour it stands at. */
export type PrayedDates = Readonly<Record<HourRuleId, readonly unknown[]>>;

/**
 * Those days for what Pray now offers this reader: the day's prayer, or the
 * half of their own rule that stands in its place (lib/prayers/hourPrayer.ts),
 * each by the id its marks are kept under (lib/prayers/storage.ts). So the
 * widget says "Prayed today" when Today does.
 */
export function prayedDates(rule: MyRule, read: (id: string) => readonly unknown[]): PrayedDates {
  const days = (id: HourRuleId) => read(prayerFor(id, rule).id);
  return { morning: days("morning"), midday: days("midday"), evening: days("evening") };
}

/** The latest day a rule was finished, up to today. A day ahead (a clock elsewhere) is not today's. */
function lastPrayed(dates: readonly unknown[], today: DayKey): DayKey | null {
  let last: DayKey | null = null;
  for (const day of dates) {
    if (realDay(day) && day <= today && (last === null || day > last)) last = day;
  }
  return last;
}

/** When each was last finished, for "Prayed today" on the Pray now widget. */
export function prayedEntry(prayed: PrayedDates, today: DayKey): string {
  return JSON.stringify(Object.fromEntries(HOUR_RULES.map((id) => [id, lastPrayed(prayed[id], today)])));
}

// ── The patron saint ────────────────────────────────────────────────────────

/** What the server said of the reader's patron saint (/api/profile/patron-saint). */
export type PatronAnswer = { kind: "saint"; slug: string } | { kind: "none" } | { kind: "unknown" };

/**
 * Read the server's answer. No saint chosen is "none": the widget asks the
 * reader to choose one. So is signed out (401), but only when the app agrees
 * that the reader is signed out (`signedIn` false). A 401 while the app holds
 * a session is a token the server did not take this once, one that ran out
 * and was not yet renewed on a phone just back from sleep, and reading it as
 * "none" could wipe a chosen saint off the widget until the app next asked
 * (note 85). It is "unknown" instead; when the app itself sees the sign-out,
 * its sync asks again with `signedIn` false. Anything else that is not a plain
 * answer, an error page or no answer at all, is "unknown", and the widget
 * keeps what it had.
 */
export function readPatronAnswer(status: number | null | undefined, body: unknown, signedIn = false): PatronAnswer {
  if (status === 401) return signedIn ? { kind: "unknown" } : { kind: "none" };
  if (status !== 200 || !body || typeof body !== "object") return { kind: "unknown" };
  const slug = (body as { slug?: unknown }).slug;
  if (slug === null) return { kind: "none" };
  return typeof slug === "string" && SLUG.test(slug) ? { kind: "saint", slug } : { kind: "unknown" };
}

export type PatronFacts = {
  slug: string;
  /** English, as every saint's name is in every language of the app. */
  name: string;
  /** The next name day on the reader's own calendar, YYYY-MM-DD: today, on the day itself. */
  nameDay: DayKey | null;
  /**
   * The name day after that one. A widget draws itself again at midnight
   * whether or not the app has been opened, so on the days after a name day,
   * until the app hands over the next one, it counts to this one instead of
   * reading "Open Purify to refresh" (note 85).
   */
  nameDayAfter: DayKey | null;
  /** Days from today to it, 0 on the day. For the label, never sent. */
  daysToNameDay: number | null;
  /** The icon's place in the app's bundle, only when its rights are cleared. */
  icon: string | null;
};

const SAINTS = profiledSaints as SaintBrief[];

/**
 * The patron as a widget shows it: the saint in brief
 * (data/calendar/profiled-saints.json) and the next name day, on the
 * reader's calendar, worked out the way the Discord status works it out
 * (lib/desktop/presenceModes.ts, nextNameDay): the principal feast, thirteen
 * days later by the civil date on the Old Calendar.
 *
 * Undefined while the answer is unknown, null when there is no saint to show:
 * none chosen, or one this build of the app does not have.
 */
export function patronFacts(answer: PatronAnswer, today: DayKey, style: unknown): PatronFacts | null | undefined {
  if (answer.kind === "unknown") return undefined;
  if (answer.kind === "none" || !realDay(today)) return null;
  const saint = SAINTS.find((s) => s.slug === answer.slug);
  if (!saint) return null;
  const reckoning = calendarStyleEntry(style);
  // The first name day on or after a day, on the reader's calendar.
  const from = (day: DayKey): DayKey | null => {
    const next = nextNameDay(saint.feastDays, noonOf(day), reckoning, keyOf);
    return next && realDay(next.date) ? next.date : null;
  };
  const nameDay = from(today);
  return {
    slug: saint.slug,
    name: saint.name,
    nameDay,
    nameDayAfter: nameDay ? from(keyOf(new Date(noonOf(nameDay).getTime() + DAY_MS))) : null,
    daysToNameDay: nameDay ? Math.round((noonOf(nameDay).getTime() - noonOf(today).getTime()) / DAY_MS) : null,
    icon: saintIcon(saint.iconUrl),
  };
}

/** The patron entry: the saint, null to forget one, or undefined to leave it be. */
export function patronEntry(facts: PatronFacts | null | undefined): string | null | undefined {
  if (facts === undefined) return undefined;
  if (facts === null) return null;
  const { slug, name, nameDay, nameDayAfter, icon } = facts;
  return JSON.stringify({ slug, name, nameDay, nameDayAfter, icon });
}

// ── The next update ─────────────────────────────────────────────────────────

/** A line of text that fits on a widget, or null. */
function line(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= max ? text : null;
}

/**
 * The next Purify update for the countdown: data/changelog/next-update.json,
 * each field null until the owner sets the next update. `raw` is for the
 * content packs, once they carry the date, so a moved date reaches the
 * widgets without a store build; until then the committed file is the word.
 */
export function updateEntry(raw: unknown = nextUpdate): string {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return JSON.stringify({
    name: line(o.name, 60),
    version: line(o.version, 20),
    date: realDay(o.date) ? o.date : null,
  });
}

// ── Everything at once ──────────────────────────────────────────────────────

export type WidgetState = {
  /** The reader's civil day, from todayKey(). */
  today: DayKey;
  calendarStyle: unknown;
  /** The Pascha the reader keeps (lib/calendar/churchChoice.ts, readPaschaReckoning); the Orthodox when absent. */
  pascha?: unknown;
  labels: WidgetLabels | null;
  /** The root's data-reading-mode: the look on the screen. Undefined leaves the phone's as it is. */
  look?: string | null;
  streak: StreakFacts | null;
  prayed: PrayedDates;
  /** From patronFacts: undefined while unknown. */
  patron: PatronFacts | null | undefined;
  /** The packs' word on the next update, once they carry one. */
  update?: unknown;
  /** Remember the verse's faces (lib/widget/remember.ts, rememberFaces): undefined leaves the phone's as it is. */
  remember?: RememberEntry;
};

/** Every entry the plugin takes, from the app's state. */
export function widgetEntries(state: WidgetState): WidgetEntries {
  return {
    calendarStyle: widgetSideEntry(state.calendarStyle, state.pascha),
    labels: state.labels ? JSON.stringify(state.labels) : undefined,
    look: state.look === undefined ? undefined : lookEntry(state.look),
    streak: streakEntry(state.streak, state.today),
    prayed: realDay(state.today) ? prayedEntry(state.prayed, state.today) : undefined,
    patron: patronEntry(state.patron),
    update: updateEntry(state.update ?? nextUpdate),
    remember: rememberEntry(state.remember),
  };
}

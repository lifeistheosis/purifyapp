// The script that fills Today's first screen before the first paint (../firstPaint.ts), run against the words the screen
// itself writes (components/today/FirstScreen.tsx). Where the two differ, a reader sees the page change as it wakes.

import { describe, expect, it } from "vitest";

import { churchDayOf } from "@/lib/calendar/churchDay";
import { CHURCH_KEY } from "@/lib/calendar/churchChoice";
import { CHURCHES } from "@/lib/calendar/churches";
import type { CourseOrder } from "@/lib/calendar/course";
import { paschaReckoningFor } from "@/lib/calendar/pascha";
import { CALENDAR_STYLE_KEY } from "@/lib/calendar/styleDefault";
import { getMessages, t, tn } from "@/lib/i18n";
import type { LocaleCode } from "@/lib/i18n/locales";
import { parseSpaceSnapshot } from "@/lib/onboarding/state";
import { hourPrayer } from "@/lib/prayers/hourPrayer";
import { MY_RULE_KEY, parseMyRule, todayRuleCard } from "@/lib/prayers/myRule";
import { greetingPartAt, ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { beginHref } from "@/lib/prayers/screenDoors";
import { TODAY_PATRON_KEY } from "@/lib/profile/patronEvent";
import { paschaCount } from "@/lib/today/greeting";
import { firstNameOf } from "../firstName";
import { FIRST_AT, FIRST_ID, firstAt, firstPaint, firstTable, type FirstTable } from "../firstPaint";
import { HOUR_PICTURES, daysAround, daysFrom, firstFastKey, firstFeast, firstReadings, firstRows, firstSaint, ymdOf } from "../firstScreen";

/* ── A page small enough to hold in the hand ── */

const PLACES = ["date", "old", "julian", "fast", "fast-is", "pascha", "pascha-is", "nameday", "feast", "feast-door", "title", "greet", "who", "begin", "prayer", "minutes", "prayed", "picture", "wide", "day"] as const;
const UNSEEN = new Set(["julian", "fast-is", "pascha-is", "nameday", "feast-door", "prayed"]);

type Place = {
  textContent: string;
  hidden: boolean;
  complete: boolean;
  style: Record<string, string>;
  attrs: Record<string, string>;
  setAttribute(k: string, v: string): void;
  removeAttribute(k: string): void;
  querySelector(s: string): Place;
  /** What was asked for within it. */
  inside: Record<string, Place>;
};

function place(hidden = false): Place {
  const attrs: Record<string, string> = {};
  const inside: Record<string, Place> = {};
  return {
    textContent: "",
    hidden,
    complete: false,
    style: {},
    attrs,
    setAttribute: (k, v) => void (attrs[k] = v),
    removeAttribute: (k) => void delete attrs[k],
    querySelector: (s) => (inside[s] ??= place(true)),
    inside,
  };
}

type Reader = { at: string; kept?: Record<string, string>; cookie?: string; dir?: "rtl" | "ltr" };

/** Read once for each table: some are asked four hundred times. */
const scripts = new WeakMap<FirstTable, (...given: unknown[]) => void>();
function scriptOf(table: FirstTable) {
  const was = scripts.get(table);
  if (was) return was;
  const made = new Function("document", "localStorage", "Date", firstPaint(table)) as (...given: unknown[]) => void;
  scripts.set(table, made);
  return made;
}

/** What the first screen says once the script has run, at a wall-clock time on the reader's own device. */
function painted(table: FirstTable, { at, kept = {}, cookie = "", dir = "ltr" }: Reader) {
  const places = Object.fromEntries(PLACES.map((k) => [k, place(UNSEEN.has(k))])) as Record<(typeof PLACES)[number], Place>;
  places.day.attrs["data-held"] = "";
  const root = { attrs: {} as Record<string, string>, setAttribute: (k: string, v: string) => void (root.attrs[k] = v), querySelector: (s: string) => places[/data-f="([^"]+)"/.exec(s)![1] as (typeof PLACES)[number]] };
  const [y, m, d, h] = at.split(/[-T:]/).map(Number);
  class Clock {
    static UTC = Date.UTC;
    static parse = Date.parse;
    getHours = () => h;
    getFullYear = () => y;
    getMonth = () => m - 1;
    getDate = () => d;
  }
  const doc = { getElementById: (id: string) => (id === FIRST_ID ? root : null), documentElement: { dir }, cookie };
  scriptOf(table)(doc, { getItem: (k: string) => kept[k] ?? null }, Clock);
  const seen = (k: (typeof PLACES)[number], door?: (typeof PLACES)[number]) => (door && places[door].hidden ? null : places[k].textContent || null);
  const shown = (kind: string) =>
    Object.entries(places.day.inside).filter(([s, p]) => s.startsWith(`[data-${kind}=`) && !p.hidden).map(([s]) => Number(/"(\d+)"/.exec(s)![1]));
  return {
    date: seen("date"),
    old: seen("old", "julian"),
    fast: seen("fast", "fast-is"),
    pascha: seen("pascha", "pascha-is"),
    nameday: !places.nameday.hidden,
    title: seen("feast", "feast-door") ?? places.greet.textContent + places.who.textContent,
    long: "data-long" in places.title.attrs,
    door: places["feast-door"].hidden ? null : places["feast-door"].attrs.href,
    begin: places.begin.attrs.href,
    prayer: places.prayer.textContent,
    minutes: places.minutes.textContent,
    prayed: !places.prayed.hidden,
    picture: places.picture.attrs.src,
    wide: places.wide.attrs.srcset ?? null,
    focus: places.picture.style.objectPosition ?? "",
    at: root.attrs[FIRST_AT],
    part: root.attrs["data-part"],
    saints: shown("saint"),
    readings: shown("readings"),
    held: "data-held" in places.day.attrs,
  };
}

/** The same, as the screen writes it: its own lines, from the same places it takes them. */
function written(locale: LocaleCode, { at, kept = {}, dir = "ltr" }: Reader, name = "") {
  const messages = getMessages(locale);
  const ymd = at.slice(0, 10);
  const hour = Number(at.slice(11, 13));
  const style = kept[CALENDAR_STYLE_KEY] === "old" ? "old" : "new";
  const order: CourseOrder = CHURCHES.find((c) => c.id === kept[CHURCH_KEY])?.order ?? "slavic";
  const reckoning = paschaReckoningFor(order, style);
  const day = churchDayOf(new Date(`${ymd}T12:00:00Z`), style, order);
  const { fasting } = parseSpaceSnapshot(`${kept["purify:level"] ?? ""}||${kept["purify:fasting-rule"] ?? "strict"}|${kept["purify:background"] ?? ""}|${kept["purify:returning"] ?? ""}|`);
  const part = ruleIdForHour(hour);
  const own = todayRuleCard(parseMyRule(kept[MY_RULE_KEY] ?? null), part);
  const prayer = hourPrayer(part, own);
  const feast = firstFeast(day, style, reckoning);
  const fast = firstFastKey(day, fasting);
  const count = paschaCount(day.pascha.daysAway);
  const saint = firstSaint(day, style, reckoning);
  const says = (d: Date, weekday: boolean) => new Intl.DateTimeFormat(locale, { ...(weekday ? { weekday: "long" as const } : {}), month: "long", day: "numeric", timeZone: "UTC" }).format(d);
  const greeting = { morning: "today.greetingMorning", afternoon: "today.greetingAfternoon", evening: "today.greetingEvening" }[greetingPartAt(hour)];
  const picture = feast?.picture ?? HOUR_PICTURES[part];
  return {
    style,
    order,
    saint,
    day,
    says: {
      date: says(day.today, true),
      old: style === "old" ? says(new Date(day.today.getTime() - 13 * 86_400_000), false) : null,
      fast: fast ? t(messages, fast) : null,
      pascha: count ? ("count" in count ? tn(messages, locale, count.key, count.count) : t(messages, count.key)) : null,
      title: feast ? feast.name : `${t(messages, greeting)}${name ? `, ${name}` : ""}.`,
      long: !!feast,
      door: feast?.href ?? null,
      begin: beginHref(prayer.href),
      prayer: t(messages, prayer.titleKey),
      minutes: prayer.minutes ? t(messages, "today.minRead", { count: prayer.minutes }) : "",
      picture: picture.src,
      wide: (dir === "rtl" ? picture.wideRtl : picture.wide) ?? picture.wide ?? null,
      focus: picture.focus ?? "",
      at: firstAt(day.today, hour),
      part: feast?.picture ? "feast" : part,
    },
  };
}

const tableFor = (days: string[], locale: LocaleCode = "en") => {
  const messages = getMessages(locale);
  return firstTable({ days, locale, t: (k, r) => t(messages, k, r), tn: (k, n) => tn(messages, locale, k, n), rows: firstRows(days) });
};

const NEW = {};
/** A name, and what Today calls its reader. */
const CALLED = [
  ["Nina", "Nina"], ["Catherine of Sinai", "Catherine"], ["J.R. Smith", "J.R. Smith"], ["Fr. John", "Fr. John"], ["Fr. John Smith", "Fr. John"],
  ["Rt. Rev. John Smith", "Rt. Rev. John"], ["Fr. J.", "Fr. J"], ["о. Иоанн", "о. Иоанн"], ["π. Ιωάννης", "π. Ιωάννης"], ["Fr.", "Fr"], ["Fr. .", "Fr"], [".", ""],
] as const;
const OLD = { [CALENDAR_STYLE_KEY]: "old", [CHURCH_KEY]: "serbia" };

describe("the first screen before the page wakes", () => {
  it("says at every hour what the screen says", () => {
    const table = tableFor(daysAround(new Date("2027-01-27T15:00:00Z")));
    for (let h = 0; h < 24; h++) {
      const reader = { at: `2027-01-27T${String(h).padStart(2, "0")}:20` };
      expect(painted(table, reader), reader.at).toMatchObject(written("en", reader).says);
    }
  });

  it.each(["ar", "ur", "de", "ru", "el"] as const)("says it in the reader's language: %s", (locale) => {
    const dir = locale === "ar" || locale === "ur" ? "rtl" : "ltr";
    for (const day of ["2026-12-25", "2027-01-27", "2027-03-31", "2027-05-02"]) {
      const table = tableFor(daysAround(new Date(`${day}T12:00:00Z`)), locale);
      for (const at of [`${day}T08:00`, `${day}T14:00`, `${day}T21:00`]) for (const kept of [NEW, OLD]) expect(painted(table, { at, kept, dir }), `${locale} ${at}`).toMatchObject(written(locale, { at, kept, dir }).says);
    }
  });

  // Every order there is on each calendar, by one Church that reads it.
  const kinds = CHURCHES.filter((c, n) => CHURCHES.findIndex((d) => d.order === c.order && d.calendar === c.calendar) === n);
  const year = daysFrom("2026-12-27", 380);
  const rows = firstRows(year);
  const table = tableFor(year);
  it.each(kinds.map((c) => [c.name, c] as const))("says it, and shows the day's own saint and readings, on every day of a year: %s", (_, c) => {
    const kept = { [CHURCH_KEY]: c.id, [CALENDAR_STYLE_KEY]: c.calendar };
    for (const [i, day] of year.entries()) {
      const reader = { at: `${day}T${["09", "13", "20"][i % 3]}:00`, kept };
      const own = written("en", reader);
      const seen = painted(table, reader);
      expect(seen, day).toMatchObject(own.says);
      expect(seen.held, day).toBe(false);
      expect(seen.saints.map((n) => rows.saints[n].row.name), day).toEqual(own.saint ? [own.saint.name] : []);
      expect(seen.readings.map((n) => rows.readings[n].row.map((r) => r.label)), day).toEqual([firstReadings(own.day).map((r) => r.label)]);
    }
  });

  it("leaves the row held where the page has no row for the reader", () => {
    const days = daysAround(new Date("2027-01-27T12:00:00Z"));
    // Finland's order with the old calendar set by hand: no Church has the two.
    const seen = painted(tableFor(days), { at: "2027-01-27T09:00", kept: { [CHURCH_KEY]: "finland", [CALENDAR_STYLE_KEY]: "old" } });
    expect(seen).toMatchObject({ held: true, saints: [], readings: [] });
  });

  it("keeps the reader's own fast, on every road", () => {
    const table = tableFor(daysAround(new Date("2027-03-31T12:00:00Z")));
    for (const rule of ["", "strict", "modified", "hidden"])
      for (const level of ["", "inquirer", "learning", "practicing"])
        for (const background of ["", "orthodox", "catholic", "protestant", "other", "none"])
          for (const returning of ["", "1"]) {
            const kept = Object.fromEntries(Object.entries({ "purify:fasting-rule": rule, "purify:level": level, "purify:background": background, "purify:returning": returning }).filter(([, v]) => v));
            const reader = { at: "2027-03-31T09:00", kept };
            expect(painted(table, reader).fast, JSON.stringify(kept)).toBe(written("en", reader).says.fast);
          }
  });

  it("begins the reader's own rule, with its minutes, in the part that has one, and its morning until the evening", () => {
    const table = tableFor(daysAround(new Date("2027-01-27T12:00:00Z")));
    const names = { kind: "names" };
    for (const mine of [{ morning: [names], evening: [], minutes: { morning: 6 } }, { morning: [], evening: [names], minutes: { evening: 11.6 } }, { morning: [names], evening: [names] }, { morning: [], evening: [] }])
      for (const h of ["03", "04", "09", "11", "16", "17", "20"]) {
        const reader = { at: `2027-01-27T${h}:00`, kept: { [MY_RULE_KEY]: JSON.stringify(mine) } };
        expect(painted(table, reader), JSON.stringify(mine)).toMatchObject(written("en", reader).says);
      }
  });

  it("says that it is prayed, and only of the prayer behind Begin and of this day", () => {
    const table = tableFor(daysAround(new Date("2027-01-27T12:00:00Z")));
    const prayed = (kept: Record<string, string>, h = "09") => painted(table, { at: `2027-01-27T${h}:00`, kept }).prayed;
    const morning = "purify.prayers.morning.dates";
    expect(prayed({ [morning]: '["2027-01-27"]' })).toBe(true);
    expect(prayed({ [morning]: '["2027-01-26"]' })).toBe(false);
    expect(prayed({ [morning]: '["2027-01-27"]' }, "20")).toBe(false);
    expect(prayed({ [morning]: "not json" })).toBe(false);
    const mine = { [MY_RULE_KEY]: JSON.stringify({ morning: [{ kind: "names" }], evening: [] }) };
    expect(prayed({ ...mine, [morning]: '["2027-01-27"]' })).toBe(false);
    expect(prayed({ ...mine, "purify.prayers.mine-morning.dates": '["2027-01-27"]' })).toBe(true);
  });

  it("speaks for no day its table does not hold, so the page draws itself anew", () => {
    const table = tableFor(daysAround(new Date("2027-01-04T12:00:00Z")));
    expect(painted(table, { at: "2027-01-05T09:00" }).at).toBe("2027-01-05 9");
    for (const at of ["2027-01-06T09:00", "2027-01-01T09:00"]) expect(painted(table, { at }).at, at).toBe("none");
  });

  it("says a name day on the day itself alone", () => {
    const table = tableFor(daysAround(new Date("2027-01-27T12:00:00Z")));
    const cookie = `sb-x-auth-token=base64-${Buffer.from(JSON.stringify({ user: { id: "one" } })).toString("base64url")}`;
    const says = (patron: object, as = cookie) => painted(table, { at: "2027-01-27T09:00", cookie: as, kept: { [TODAY_PATRON_KEY]: JSON.stringify(patron) } }).nameday;
    expect(says({ day: "2027-01-27", who: "one", on: true })).toBe(true);
    expect(says({ day: "2027-01-26", who: "one", on: true })).toBe(false);
    expect(says({ day: "2027-01-27", who: "one", on: false })).toBe(false);
    // Not to a guest after they sign out, nor to the next reader of the device.
    expect(says({ day: "2027-01-27", who: "one", on: true }, "")).toBe(false);
    expect(says({ day: "2027-01-27", who: "two", on: true })).toBe(false);
    expect(says({ day: "2027-01-27", on: true }, "")).toBe(false);
  });

  it("greets by the first name this browser's session holds, in one piece or in parts", () => {
    const table = tableFor(daysAround(new Date("2027-01-27T12:00:00Z")));
    const session = (display_name: unknown) => `base64-${Buffer.from(JSON.stringify({ user: { id: "1", user_metadata: { display_name } } })).toString("base64url")}`;
    const greets = (cookie: string) => painted(table, { at: "2027-01-27T09:00", cookie }).title;
    const one = session("Αικατερίνη of Sinai");
    expect(greets(`a=b; sb-x-auth-token=${one}`)).toBe("Good morning, Αικατερίνη.");
    expect(greets(`sb-x-auth-token.1=${one.slice(40)}; sb-x-auth-token.0=${one.slice(0, 40)}`)).toBe("Good morning, Αικατερίνη.");
    for (const [name, called] of CALLED) {
      expect(greets(`sb-x-auth-token=${session(name)}`), name).toBe(called ? `Good morning, ${called}.` : "Good morning.");
      expect(firstNameOf(name), name).toBe(called);
    }
    for (const none of ["", "sb-x-auth-token=broken", `sb-x-auth-token=${session(undefined)}`, `sb-x-auth-token=${session("  ")}`]) expect(greets(none), none).toBe("Good morning.");
  });

  it("holds every day it can be on earth while a page made now is opened", () => {
    for (let h = 0; h < 24; h++) {
      const now = new Date(Date.UTC(2027, 0, 27, h, 30));
      const days = daysAround(now);
      for (const zone of [-12, 0, 14]) expect(days).toContain(ymdOf(new Date(now.getTime() + zone * 3_600_000)));
    }
  });

  it("cannot end its own script, and is written for the oldest phone", () => {
    const days = ["2027-01-27"];
    const table = firstTable({ days, locale: "en", t: () => "</script><b>", tn: () => "x", rows: firstRows(days) });
    expect(firstPaint(table)).not.toContain("</");
    expect(firstPaint(tableFor(days))).not.toMatch(/=>|\b(?:let|const)\b|\?\.|\?\?|`/);
  });
});

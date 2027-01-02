// What the app hands the widgets, worked out without a phone. Each entry is a
// string the plugin keeps as it is, so what is held here is exactly what a
// widget reads. The why is in ../state.ts.

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import nextUpdate from "@/data/changelog/next-update.json";
import roles from "@/lib/looks/roles.json";
import { addItem, emptyMyRule } from "@/lib/prayers/myRule";
import { isUnverified } from "@/lib/saints/iconRights";
import { SAINTS } from "@/lib/saints/saints";
import type { StripDay } from "@/lib/streak/compute";
import { FLAMES } from "@/lib/streak/flames";
import { tierLevel } from "@/lib/streak/tiers";

import { WIDGET_KEYS } from "../bridge";
import {
  calendarStyleEntry,
  lookEntry,
  patronEntry,
  patronFacts,
  prayedDates,
  prayedEntry,
  readPatronAnswer,
  streakEntry,
  updateEntry,
  widgetEntries,
  type StreakFacts,
} from "../state";

const TODAY = "2026-10-14";

/** Seven strip days ending on TODAY, in the states given, oldest first. */
function strip(...states: StripDay["state"][]): StripDay[] {
  return states.map((state, i) => ({ date: `2026-10-${String(8 + i).padStart(2, "0")}`, state }));
}

const VIEW: StreakFacts = {
  ready: true,
  current: 12,
  keptToday: false,
  strip: strip("kept", "kept", "saved", "kept", "kept", "kept", "today"),
};

describe("the calendar", () => {
  it("is the reader's reckoning, New unless it is Old", () => {
    expect(calendarStyleEntry("old")).toBe("old");
    expect(calendarStyleEntry("new")).toBe("new");
    expect(calendarStyleEntry(undefined)).toBe("new");
    expect(calendarStyleEntry("julian")).toBe("new");
  });
});

describe("the streak", () => {
  it("carries the count, today, the week oldest first, and the day it is true on", () => {
    expect(JSON.parse(streakEntry(VIEW, TODAY)!)).toEqual({
      count: 12,
      keptToday: false,
      // A day a save held is drawn as kept, and today is not kept yet.
      week: [true, true, true, true, true, true, false],
      on: TODAY,
      // The reader's own flame, as the app draws it at twelve days.
      flame: JSON.parse(JSON.stringify(FLAMES[tierLevel(12)])),
    });
  });

  it("says nothing until the store has an answer", () => {
    expect(streakEntry({ ...VIEW, ready: false }, TODAY)).toBeUndefined();
    expect(streakEntry(null, TODAY)).toBeUndefined();
    expect(streakEntry(VIEW, "today")).toBeUndefined();
  });

  it("always hands over seven days, the last of them today", () => {
    const short = JSON.parse(streakEntry({ ...VIEW, strip: strip("kept", "today") }, TODAY)!);
    expect(short.week).toEqual([false, false, false, false, false, true, false]);
    const long = JSON.parse(
      streakEntry({ ...VIEW, strip: [...strip("missed", "missed"), ...strip("kept", "kept", "kept", "kept", "kept", "kept", "kept")] }, TODAY)!,
    );
    expect(long.week).toEqual([true, true, true, true, true, true, true]);
  });

  it("never hands over a count a widget cannot draw", () => {
    expect(JSON.parse(streakEntry({ ...VIEW, current: -3 }, TODAY)!).count).toBe(0);
    expect(JSON.parse(streakEntry({ ...VIEW, current: Number.NaN }, TODAY)!).count).toBe(0);
    expect(JSON.parse(streakEntry({ ...VIEW, current: 4.7, keptToday: true }, TODAY)!)).toMatchObject({ count: 4, keptToday: true });
  });
});

describe("the prayers", () => {
  it("are the three of the day, by the ids their marks are kept under, and the reader's own rule where it stands", () => {
    const asked = (id: string) => [id];
    expect(prayedDates(emptyMyRule(), asked)).toEqual({ morning: ["morning"], midday: ["midday"], evening: ["evening"] });
    expect(prayedDates(addItem(emptyMyRule(), "morning", { kind: "names" }), asked)).toEqual({ morning: ["mine-morning"], midday: ["mine-morning"], evening: ["evening"] });
    expect(prayedDates(addItem(emptyMyRule(), "evening", { kind: "names" }), asked)).toEqual({ morning: ["morning"], midday: ["midday"], evening: ["mine-evening"] });
  });

  it("hand over the last day each was finished", () => {
    const morning = ["2026-10-12", "2026-10-14", "2026-10-13"];
    const evening = ["2026-10-10"];
    expect(JSON.parse(prayedEntry({ morning, midday: [], evening }, TODAY))).toEqual({ morning: TODAY, midday: null, evening: "2026-10-10" });
  });

  it("say null for one never finished, and pass over what is not a day", () => {
    expect(JSON.parse(prayedEntry({ morning: [], midday: [undefined], evening: ["nonsense", 5, null, "2026-02-30"] }, TODAY))).toEqual({
      morning: null,
      midday: null,
      evening: null,
    });
  });

  it("do not count a day that has not come here yet", () => {
    // A mark from a phone in a zone ahead is tomorrow's, not today's.
    expect(JSON.parse(prayedEntry({ morning: ["2026-10-13", "2026-10-15"], midday: [], evening: [] }, TODAY)).morning).toBe("2026-10-13");
  });
});

describe("the server's word on the patron", () => {
  it("is a saint, none, or unknown", () => {
    expect(readPatronAnswer(200, { slug: "nicholas-the-wonderworker" })).toEqual({ kind: "saint", slug: "nicholas-the-wonderworker" });
    expect(readPatronAnswer(200, { slug: null })).toEqual({ kind: "none" });
    // Signed out: the widget asks the reader to choose one.
    expect(readPatronAnswer(401, null)).toEqual({ kind: "none" });
    expect(readPatronAnswer(401, null, false)).toEqual({ kind: "none" });
  });

  it("is unknown on a 401 while the app holds a session, so a token not yet renewed keeps the saint (note 85)", () => {
    expect(readPatronAnswer(401, { error: "Sign in first." }, true)).toEqual({ kind: "unknown" });
    // Every other answer reads the same signed in.
    expect(readPatronAnswer(200, { slug: "apostle-paul" }, true)).toEqual({ kind: "saint", slug: "apostle-paul" });
    expect(readPatronAnswer(200, { slug: null }, true)).toEqual({ kind: "none" });
    expect(readPatronAnswer(503, null, true)).toEqual({ kind: "unknown" });
  });

  it("reads a patron saved on this device the way it reads the server (lib/profile/patronEvent.ts)", () => {
    // The event's detail is what the server saved, { slug } or { slug: null }.
    expect(readPatronAnswer(200, { slug: "apostle-paul" })).toEqual({ kind: "saint", slug: "apostle-paul" });
    expect(readPatronAnswer(200, { slug: null })).toEqual({ kind: "none" });
    expect(readPatronAnswer(200, undefined)).toEqual({ kind: "unknown" });
  });

  it("is unknown when the server could not say, so the widget keeps its saint", () => {
    for (const [status, body] of [
      [null, null],
      [503, { error: "Not available yet." }],
      [500, null],
      [200, null],
      [200, {}],
      [200, { slug: "../account" }],
      [200, { slug: 7 }],
    ] as const) {
      expect(readPatronAnswer(status, body), `${status} ${JSON.stringify(body)}`).toEqual({ kind: "unknown" });
    }
  });
});

describe("the patron saint", () => {
  const nicholas = { kind: "saint", slug: "nicholas-the-wonderworker" } as const;

  it("is the saint in brief, with the next name day on the reader's calendar", () => {
    expect(patronFacts(nicholas, TODAY, "new")).toEqual({
      slug: "nicholas-the-wonderworker",
      name: "St. Nicholas the Wonderworker",
      nameDay: "2026-12-06",
      nameDayAfter: "2027-12-06",
      daysToNameDay: 53,
      // His icon's rights are settled: a cut of his page's large picture, the
      // Kirillo-Belozersky board of 1497 (December push 2b, 2026-11-11).
      icon: "public/saints/icons/nicholas-the-wonderworker.v2.jpg",
    });
  });

  it("keeps the name day thirteen days later on the Old Calendar", () => {
    expect(patronFacts(nicholas, TODAY, "old")).toMatchObject({ nameDay: "2026-12-19", nameDayAfter: "2027-12-19", daysToNameDay: 66 });
  });

  it("says 0 on the day, and next year's the day after", () => {
    expect(patronFacts(nicholas, "2026-12-06", "new")).toMatchObject({ nameDay: "2026-12-06", daysToNameDay: 0 });
    expect(patronFacts(nicholas, "2026-12-07", "new")).toMatchObject({ nameDay: "2027-12-06", daysToNameDay: 364 });
  });

  it("hands over next year's too, so the morning after the name day a widget the app has not reached counts to it (note 85)", () => {
    // Handed over on the day itself, the last time the app was opened.
    const onTheDay = patronFacts(nicholas, "2026-12-06", "new");
    expect(onTheDay).toMatchObject({ nameDay: "2026-12-06", nameDayAfter: "2027-12-06" });
    // What the app hands over the next morning is exactly what the widget
    // steps to by itself (MySaintWidgetProvider).
    expect(patronFacts(nicholas, "2026-12-07", "new")?.nameDay).toBe(onTheDay?.nameDayAfter);
    // The Apostle Paul, June 29, on both calendars.
    const paul = { kind: "saint", slug: "apostle-paul" } as const;
    expect(patronFacts(paul, "2027-06-29", "new")).toMatchObject({ nameDay: "2027-06-29", nameDayAfter: "2028-06-29" });
    expect(patronFacts(paul, "2027-06-29", "old")).toMatchObject({ nameDay: "2027-07-12", nameDayAfter: "2028-07-12" });
  });

  it("finds a late December feast in the new year on the Old Calendar", () => {
    const stephen = { kind: "saint", slug: "stephen-the-protomartyr" } as const;
    expect(patronFacts(stephen, "2027-01-05", "old")).toMatchObject({ nameDay: "2027-01-09", nameDayAfter: "2028-01-09", daysToNameDay: 4 });
    // And the one after a feast that fell in this January is next January's.
    expect(patronFacts(stephen, "2027-01-09", "old")).toMatchObject({ nameDay: "2027-01-09", nameDayAfter: "2028-01-09", daysToNameDay: 0 });
  });

  it("carries the icon only when its rights are settled, at its place in the bundle", () => {
    const arsenius = patronFacts({ kind: "saint", slug: "arsenius-the-great" }, TODAY, "new");
    expect(arsenius?.icon).toBe("public/saints/icons/arsenius-the-great.v2.jpg");
    // The path is the file's place in the repository too, which is what the
    // bundle copies.
    expect(readFileSync(arsenius!.icon!).length).toBeGreaterThan(1000);
    // A carried file whose rights are not settled is not handed over: the
    // first saint whose icon is still in the debt, while there is one.
    const unsettled = SAINTS.find((s) => s.iconUrl && isUnverified(s.iconUrl));
    if (unsettled) expect(patronFacts({ kind: "saint", slug: unsettled.slug }, TODAY, "new")?.icon, unsettled.slug).toBeNull();
  });

  it("is undefined while unknown, and null with no saint to show", () => {
    expect(patronFacts({ kind: "unknown" }, TODAY, "new")).toBeUndefined();
    expect(patronFacts({ kind: "none" }, TODAY, "new")).toBeNull();
    expect(patronFacts({ kind: "saint", slug: "no-such-saint" }, TODAY, "new")).toBeNull();
  });

  it("hands over the five fields of the contract and nothing else", () => {
    const entry = patronEntry(patronFacts(nicholas, TODAY, "new"));
    expect(JSON.parse(entry!)).toEqual({
      slug: "nicholas-the-wonderworker",
      name: "St. Nicholas the Wonderworker",
      nameDay: "2026-12-06",
      nameDayAfter: "2027-12-06",
      icon: "public/saints/icons/nicholas-the-wonderworker.v2.jpg",
    });
    expect(patronEntry(null)).toBeNull();
    expect(patronEntry(undefined)).toBeUndefined();
  });
});

describe("the next update", () => {
  it("is the committed file, each field null until the owner sets it", () => {
    expect(nextUpdate).toMatchObject({ name: null, version: null, date: null });
    expect(typeof (nextUpdate as { comment?: unknown }).comment).toBe("string");
    expect(JSON.parse(updateEntry())).toEqual({ name: null, version: null, date: null });
  });

  it("hands over a set update as it is", () => {
    expect(JSON.parse(updateEntry({ name: "The October Update", version: "1.6", date: "2026-11-04" }))).toEqual({
      name: "The October Update",
      version: "1.6",
      date: "2026-11-04",
    });
  });

  it("leaves out what is not a date or will not fit", () => {
    expect(JSON.parse(updateEntry({ name: " ", version: 1.6, date: "2026-02-30" }))).toEqual({
      name: null,
      version: null,
      date: null,
    });
    expect(JSON.parse(updateEntry({ name: "x".repeat(61), date: "Nov 4" }))).toEqual({ name: null, version: null, date: null });
    expect(JSON.parse(updateEntry(null))).toEqual({ name: null, version: null, date: null });
  });
});

describe("the look", () => {
  const worn = (look: string | null) => JSON.parse(lookEntry(look));

  it("is the worn look's own colors, each by its one job", () => {
    expect(worn("forest")).toMatchObject({ family: "dark", card: roles.forest.card, ink: roles.forest.ink, red: roles.forest.red });
    expect(worn("parchment")).toMatchObject({ family: "light", accent: roles.parchment.accent });
    // The shade is the screen's alone.
    expect(worn("forest").shade).toBeUndefined();
  });

  it("is Dark for a look this build does not know, and for none", () => {
    expect(worn("tomorrow")).toEqual(worn("default"));
    expect(worn(null)).toEqual(worn("default"));
    expect(worn("constructor")).toEqual(worn("default"));
  });

  it("stands on what a sheet stands on in that look", () => {
    // app/looks.css, --sheet-on: a widget lies over the wallpaper as a sheet lies over the app.
    const css = readFileSync("app/looks.css", "utf8");
    for (const id of Object.keys(roles)) {
      const block = css.slice(css.indexOf(`[data-tile="${id}"] {`));
      expect(worn(id).ground, id).toBe(block.match(/--sheet-on: var\(--(page|card)\)/)![1]);
    }
  });
});

describe("every entry at once", () => {
  const facts = patronFacts({ kind: "saint", slug: "nicholas-the-wonderworker" }, TODAY, "old");

  it("is the eight keys of the contract, each a string the plugin keeps", () => {
    const entries = widgetEntries({
      today: TODAY,
      calendarStyle: "old",
      labels: { today: "Today" },
      look: "parchment",
      streak: VIEW,
      prayed: { morning: [TODAY], midday: [], evening: [] },
      patron: facts,
      remember: { none: true },
    });
    expect(Object.keys(entries).sort()).toEqual([...WIDGET_KEYS].sort());
    for (const value of Object.values(entries)) expect(typeof value).toBe("string");
    expect(entries.calendarStyle).toBe("old");
    expect(JSON.parse(entries.labels!)).toEqual({ today: "Today" });
    expect(JSON.parse(entries.prayed!)).toEqual({ morning: TODAY, midday: null, evening: null });
    expect(JSON.parse(entries.patron!).nameDay).toBe("2026-12-19");
    expect(JSON.parse(entries.update!)).toEqual({ name: null, version: null, date: null });
    expect(JSON.parse(entries.remember!)).toEqual({ none: true });
  });

  it("leaves what it does not know as the phone has it, and forgets a patron no longer there", () => {
    const entries = widgetEntries({
      today: TODAY,
      calendarStyle: "new",
      labels: null,
      streak: { ...VIEW, ready: false },
      prayed: { morning: [], midday: [], evening: [] },
      patron: undefined,
    });
    expect(entries.labels).toBeUndefined();
    expect(entries.streak).toBeUndefined();
    expect(entries.patron).toBeUndefined();
    expect(entries.remember).toBeUndefined();
    expect(widgetEntries({ today: TODAY, calendarStyle: "new", labels: null, streak: null, prayed: { morning: [], midday: [], evening: [] }, patron: null }).patron).toBeNull();
  });
});

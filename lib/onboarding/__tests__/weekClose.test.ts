// The week's close (2.0, docs/plans/onboarding-2.0.md, 5.1 and 5.2, mock-up
// 14; built at his yes of 2026-12-02, "do all recc on 2.0 priorities also").
// When the seventh day is kept by the reader's own act, the week's card says
// the week is kept, in one sentence, with tomorrow's step by name, and the end
// is shown in the house's motion. From the next day that step is the card's,
// called the reader's next step, and it is taken when it is opened.
//
// What a reader would notice if this broke: a week kept to its end that ends
// in silence, "Day 7 of 7, kept" and nothing more; or a next step promised on
// the seventh day that never comes; or one that comes to a reader whose week
// was never closed.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LOCALES } from "@/lib/i18n/locales";

import { ROADS, type Lean } from "../road";
import { INTENTS } from "../space";
import {
  AFTER_THE_WEEK,
  NEW_WEEK,
  PAST_THE_WEEK,
  WEEK_LENGTH,
  afterMet,
  afterToday,
  keptToday,
  parseWeek,
  stepAfter,
  stepTaken,
  stepToday,
  weekClosed,
  weekFor,
  weekOver,
  type WeekState,
} from "../week";

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

const SEVENTH = "2026-12-07";
const EIGHTH = "2026-12-08";
/** Six days behind the reader, the seventh waiting. */
const sixDone: WeekState = { at: WEEK_LENGTH - 1, day: "2026-12-06", passed: 0 };

describe("the step after the week (5.2)", () => {
  const expected: Record<string, "firstLiturgy" | "parish" | null> = {
    catechumen: "firstLiturgy",
    catholic: "firstLiturgy",
    returning: "firstLiturgy",
    "protestant:liturgical": "firstLiturgy",
    christian: "parish",
    seeker: "parish",
    newcomer: "parish",
    "protestant:bible": "parish",
    practicing: null,
  };

  it("is the first Liturgy after Find a parish, Find a parish after the first Liturgy, and none on the practicing road", () => {
    for (const road of ROADS) {
      const leans: Lean[] = road === "protestant" ? ["bible", "liturgical"] : ["bible"];
      for (const lean of leans) {
        const name = road === "protestant" ? `${road}:${lean}` : road;
        // Whatever the reader picked: the last day stays the road's own, so the step after it does too.
        for (const picks of [[], ...INTENTS.map((i) => [i])]) {
          const after = stepAfter(weekFor({ road, lean, level: null, picks }));
          expect(after?.key ?? null, `${name} ${picks.join(",")}`).toBe(expected[name]);
        }
      }
    }
  });

  it("names only pages Purify already has, by their own names", () => {
    for (const key of Object.values(AFTER_THE_WEEK)) {
      const step = stepAfter(weekFor({ road: key === "parish" ? "christian" : "catholic", lean: "bible", level: null, picks: [] }))!;
      expect(step.key).toBe(key);
      expect(step.href.startsWith("/")).toBe(true);
      expect(step.titleKey).toMatch(/^(onboard|start)\./);
    }
  });
});

describe("closing the week", () => {
  it("is the seventh kept: all seven behind the reader, and the close earned", () => {
    const closed = weekClosed(sixDone, SEVENTH);
    expect(closed).toEqual({ at: WEEK_LENGTH, day: SEVENTH, passed: 0, closed: true });
    expect(weekOver(closed)).toBe(true);
    expect(keptToday(closed, SEVENTH)).toBe(WEEK_LENGTH - 1);
    // The phone keeps it as written.
    expect(parseWeek(JSON.stringify(closed))).toEqual(closed);
  });

  it("brings the step after the week the next day the reader opens Purify, not on the day itself", () => {
    const closed = weekClosed(sixDone, SEVENTH);
    expect(afterToday(closed, SEVENTH)).toBe(false);
    expect(afterToday(closed, EIGHTH)).toBe(true);
    // A day away costs nothing: it waits.
    expect(afterToday(closed, "2026-12-20")).toBe(true);
  });

  it("brings nothing after a week that was not closed: its seventh opened without the frame, or passed over", () => {
    const opened = stepTaken(sixDone, SEVENTH);
    expect(afterToday(opened, EIGHTH)).toBe(false);
    const passedOver: WeekState = { at: WEEK_LENGTH, day: SEVENTH, passed: 1 };
    expect(afterToday(passedOver, EIGHTH)).toBe(false);
    // Nor to a reader whose week ended long before the close was built.
    expect(afterToday(parseWeek(JSON.stringify({ at: WEEK_LENGTH, day: "2026-11-01", passed: 0 })), EIGHTH)).toBe(false);
    // The mark belongs to the seventh alone.
    expect(parseWeek(JSON.stringify({ at: 3, day: SEVENTH, passed: 0, closed: true }))).toEqual({ at: 3, day: SEVENTH, passed: 0 });
  });

  it("puts the step after the week behind the reader once it is opened or closed, with nothing kept to say", () => {
    const closed = weekClosed(sixDone, SEVENTH);
    for (const passed of [false, true]) {
      const met = afterMet(closed, EIGHTH, passed);
      expect(met.at).toBe(PAST_THE_WEEK);
      expect(met.closed).toBeUndefined();
      expect(met.passed).toBe(passed ? 1 : 0);
      expect(afterToday(met, EIGHTH)).toBe(false);
      expect(afterToday(met, "2026-12-09")).toBe(false);
      expect(stepToday(met, "2026-12-09")).toBeNull();
      expect(keptToday(met, EIGHTH)).toBeNull();
      expect(parseWeek(JSON.stringify(met))).toEqual(met);
    }
    expect(parseWeek(JSON.stringify(NEW_WEEK))).toEqual(NEW_WEEK);
  });
});

// keepDay writes through the device's storage.
const WEEK = "purify:week";
let store: Map<string, string>;
beforeEach(() => {
  store = new Map();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
    dispatchEvent: () => true,
  });
  vi.stubGlobal("CustomEvent", class {});
});
afterEach(() => vi.unstubAllGlobals());
vi.mock("@/lib/analytics/moreCount", () => ({ countWeekStep: () => {} }));

describe("the seventh kept on its page", () => {
  it("closes the week; any other day is only kept", async () => {
    const { keepDay } = await import("../keepDay");
    store.set(WEEK, JSON.stringify(sixDone));
    expect(keepDay(WEEK_LENGTH - 1, new Date(`${SEVENTH}T10:00:00`))).toBe(true);
    expect(JSON.parse(store.get(WEEK)!)).toEqual({ at: WEEK_LENGTH, day: SEVENTH, passed: 0, closed: true });
    store.set(WEEK, JSON.stringify({ at: 2, day: "2026-12-02", passed: 0 }));
    expect(keepDay(2, new Date("2026-12-03T10:00:00"))).toBe(true);
    expect(JSON.parse(store.get(WEEK)!)).toEqual({ at: 3, day: "2026-12-03", passed: 0 });
  });
});

/** A file's code without its notes. */
const code = (p: string) =>
  read(p)
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

describe("the close on Today", () => {
  const card = code("components/onboarding/FirstStepsNudge.tsx");

  it("stands in the seventh's kept card, with the one sentence and tomorrow's step, and leads nowhere", () => {
    expect(card).toMatch(/if \(day\.kept === WEEK_LENGTH - 1 && day\.closed\) \{/);
    const close = card.slice(card.indexOf("day.kept === WEEK_LENGTH - 1 && day.closed"), card.indexOf("const next = day.steps[day.kept + 1];"));
    expect(close).toContain('data-week-close=""');
    expect(close).toContain('state="close"');
    expect(close).toContain('title={t("onboard.week.close")}');
    expect(close).toContain('line={after ? t("onboard.week.tomorrow", { title: t(after.titleKey) }) : null}');
    expect(close).toContain("marks={WEEK_LENGTH}");
    expect(close).not.toContain("href=");
  });

  it("is put away for the day by its close, and nothing of the week is changed by it", () => {
    expect(card).toContain("const putAway = () => putKeptCardAway(localDay(new Date()));");
    expect(card.match(/onClose=\{putAway\}/g)).toHaveLength(2);
    const state = code("lib/onboarding/state.ts");
    const put = state.slice(state.indexOf("export function putKeptCardAway("), state.indexOf("}", state.indexOf("export function putKeptCardAway(")));
    expect(put).not.toMatch(/WEEK_KEY/);
  });

  it("fills its seven marks one after another, and stands still with the app's motion reduced", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/\.week-card-marks > i\[data-fills\]::before \{ animation: week-mark-fills 560ms var\(--ease-house\)/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.week-card-marks > i\[data-fills\]::before,/);
    // No light sweeps over it, and no pool of light stands behind its words (his look of January 1, 2027).
    const dress = code("components/onboarding/WeekCard.tsx");
    expect(dress).not.toMatch(/week-close-pool|sheen|glow/);
    expect(css).not.toMatch(/ob-sheen/);
  });

  it("offers the step after the week the next day, called the reader's next step, taken when opened", () => {
    expect(card).toMatch(/if \(day\?\.after\) \{/);
    const after = card.slice(card.indexOf("if (day?.after) {"), card.indexOf("const step = dayOneFor(level, intent);"));
    expect(after).toContain('eyebrow={t("onboard.returning.nextEyebrow")}');
    expect(after).toContain("keep: () => writeWeek(afterMet(readWeek(), today(), false)),");
    expect(after).toContain("onClose={() => writeWeek(afterMet(readWeek(), today(), true))}");
  });

  it("is dark behind the day's frame: the week's hook says nothing of it with the frame off", () => {
    const hook = code("lib/onboarding/useWeek.ts");
    expect(hook).toContain("const beyond = afterWeek(state, steps);");
    expect(hook).toContain("after: afterToday(state, today) ? beyond : null");
    expect(hook).toMatch(/if \(!dayFrameEnabled\(\) \|\| !afterToday\(state, today\)\) return false;/);
  });

  it("moves once, as mock-up 14 drew it, and stands still with the app's motion reduced", () => {
    const css = read("app/globals.css");
    expect(css).toContain("@keyframes week-close-pool");
    expect(css).toMatch(/\[data-week-close="moving"\] \.week-close-pool \{ animation: week-close-pool 1400ms var\(--ease-house\) both; \}/);
    expect(css).toMatch(/\[data-week-close="moving"\] \.week-close-a \{ animation: week-close-line 770ms var\(--ease-house\) 280ms both; \}/);
    expect(css).toMatch(/\[data-week-close="moving"\] \.week-close-b \{ animation: week-close-line 770ms var\(--ease-house\) 490ms both; \}/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \[data-week-close\] \.week-close-pool,/);
    // A pool of light, never rays.
    const pool = css.slice(css.indexOf(".week-close-pool {"), css.indexOf("}", css.indexOf(".week-close-pool {")));
    expect(pool).toContain("radial-gradient(");
    expect(pool).not.toMatch(/conic-gradient/);
  });

  it("is said in every language the app speaks", () => {
    expect(LOCALES).toHaveLength(21);
    for (const { code: locale } of LOCALES) {
      const messages = JSON.parse(read(`lib/i18n/messages/${locale}.json`)) as Record<string, string>;
      const line = messages["onboard.week.close"];
      expect(line, locale).toBeTruthy();
      expect(line, locale).not.toMatch(/[–—]/);
    }
  });
});

import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PrayersMobile } from "@/components/mobile/PrayersMobile";
import { DayTimeline } from "@/components/prayers/DayTimeline";
import { PrayersDesktop } from "@/components/prayers/PrayersDesktop";
import { keepDayLinks } from "@/components/streak/StreakSheet";
import { FirstScreen } from "@/components/today/FirstScreen";
import { PrayRail } from "@/components/today/PrayNowCard";
import { getMessages, t as say, tn as sayMany } from "@/lib/i18n";
import { reminderItems } from "@/lib/notifications/sources";
import { hourPrayer, prayerFor } from "@/lib/prayers/hourPrayer";
import { MY_RULE_KEY, addItem, emptyMyRule, type MyRule } from "@/lib/prayers/myRule";
import { prayerDoor, reminderDoor } from "@/lib/prayers/prayerDoor";
import { EVENING_FROM_HOUR, HOUR_RULES, MIDDAY_FROM_HOUR, MORNING_FROM_HOUR, halfOf, ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { beginHref } from "@/lib/prayers/screenDoors";
import { NOTIFICATION_COPY } from "@/lib/push/copy";
import { EVENING_DEFAULT, MORNING_DEFAULT } from "@/lib/push/times";
import { widgetLabels } from "@/lib/widget/labels";
import { widgetTarget, widgetUrl } from "@/lib/widget/open";
import { prayedDates } from "@/lib/widget/state";

/**
 * One clock for the day's prayers (his yes of 2027-01-01): the Morning prayers from 4:00, the Midday prayers from 11:00,
 * the Evening prayers from 17:00 until 4:00, one answer for every screen, and before it whatever the reader set in a rule
 * of their own.
 *
 * Every place that says what to pray now is asked here at every hour of the day, by a reader with no rule of their own and
 * by readers with one: the pages as a device draws them, the widgets as the phone draws them, a reminder where it opens.
 * Each has to name the prayer lib/prayers/ruleForHour.ts names. Until this, at noon Today said Morning and Prayers said
 * Midday, at six in the morning Prayers said Upon waking, at ten in the evening Small Compline.
 *
 * The pages are drawn by react-dom/server with each store answering as it does on a device (the first mock), so the
 * hour and the reader's rule come from where the pages read them, the clock and the browser's storage. What a page sets in
 * an effect no such drawing runs, and is held by its source at the end. The script before Today's first paint is held to
 * the screen hour by hour in lib/today/__tests__/firstPaint.test.ts.
 */
vi.mock("react", async (real) => ({ ...(await real<object>()), useSyncExternalStore: (_: unknown, read: () => unknown) => read() }));
vi.mock("react-dom", async (real) => ({ ...(await real<object>()), createPortal: () => null }));
vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const en = getMessages("en");
const t = (key: string, vars?: Record<string, string | number>) => say(en, key, vars);
const tn = (key: string, count: number, vars?: Record<string, string | number>) => sayMany(en, "en", key, count, vars);

const names = { kind: "names" } as const;
const ownRule = (...halves: ("morning" | "evening")[]): MyRule => ({ ...halves.reduce((r, half) => addItem(r, half, names), emptyMyRule()), minutes: { morning: 6, evening: 12 } });
const READERS: [string, MyRule][] = [
  ["with no rule of their own", emptyMyRule()],
  ["with a morning rule of their own", ownRule("morning")],
  ["with an evening rule of their own", ownRule("evening")],
  ["with both", ownRule("morning", "evening")],
];

const kept = new Map<string, string>();
const at = (h: number, rule: MyRule) => {
  vi.setSystemTime(new Date(2027, 0, 1, h, 30));
  kept.set(MY_RULE_KEY, JSON.stringify(rule));
};

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const nothing = () => {};
  vi.stubGlobal("document", { body: { dataset: {} }, documentElement: {}, cookie: "", addEventListener: nothing, removeEventListener: nothing });
  vi.stubGlobal("window", {
    localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: nothing },
    location: { hash: "", origin: "https://purifyapp.net", pathname: "/" },
    matchMedia: () => ({ matches: false, addEventListener: nothing, removeEventListener: nothing }),
    addEventListener: nothing,
    removeEventListener: nothing,
  });
});
afterEach(() => kept.clear());
afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const drawn = (el: ReactElement) => renderToString(createElement(MessagesProvider, { locale: "en", messages: en } as ProviderProps, el));
/** The prayers a piece of a page links to, in its order. */
const doors = (html: string) => [...html.matchAll(/href="(\/prayers\/[^"]+)"/g)].map((m) => m[1]);
/** The words in the place the first screen keeps for one thing. */
const place = (html: string, name: string) => new RegExp(`data-f="${name}"[^>]*>([^<]*)<`).exec(html)?.[1];

const ROOT = path.resolve(__dirname, "../../..");
const source = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");

describe("the clock", () => {
  it("has the Morning prayers from four, the Midday prayers from eleven, the Evening prayers from five in the afternoon until four", () => {
    expect([MORNING_FROM_HOUR, MIDDAY_FROM_HOUR, EVENING_FROM_HOUR]).toEqual([4, 11, 17]);
    const hours = (id: string) => HOURS.filter((h) => ruleIdForHour(h) === id);
    expect(hours("morning")).toEqual([4, 5, 6, 7, 8, 9, 10]);
    expect(hours("midday")).toEqual([11, 12, 13, 14, 15, 16]);
    expect(hours("evening")).toEqual([0, 1, 2, 3, 17, 18, 19, 20, 21, 22, 23]);
  });

  it("keeps a reader's own morning until the evening, since a rule of one's own has no midday", () => {
    expect(HOUR_RULES.map(halfOf)).toEqual(["morning", "morning", "evening"]);
  });
});

describe("the prayer of an hour", () => {
  it("is the day's own, by its name, its minutes and its page", () => {
    expect(hourPrayer("morning", null)).toEqual({ id: "morning", part: "morning", href: "/prayers/morning", titleKey: "today.prayNow.morningFallback", minutes: 8 });
    expect(hourPrayer("midday", null)).toEqual({ id: "midday", part: "midday", href: "/prayers/midday", titleKey: "prayers.rule.midday.title", minutes: 5 });
    expect(hourPrayer("evening", null)).toEqual({ id: "evening", part: "evening", href: "/prayers/evening", titleKey: "today.prayNow.eveningFallback", minutes: 8 });
  });

  it("is the reader's own rule before it, where they have that half", () => {
    const mine = { id: "mine-morning", part: "morning", href: "/prayers/personal/morning", titleKey: "prayers.mine.morningTitle", minutes: 6 };
    expect(prayerFor("morning", ownRule("morning"))).toEqual(mine);
    expect(prayerFor("midday", ownRule("morning"))).toEqual(mine);
    expect(prayerFor("evening", ownRule("morning"))).toEqual(hourPrayer("evening", null));
    expect(prayerFor("evening", ownRule("evening"))).toMatchObject({ id: "mine-evening", href: "/prayers/personal/evening", minutes: 12 });
    expect(prayerFor("midday", ownRule("evening"))).toEqual(hourPrayer("midday", null));
  });
});

describe.each(READERS)("what a reader %s is told to pray, at every hour", (_, rule) => {
  const hours = (ask: (h: number, now: ReturnType<typeof prayerFor>) => void) => {
    for (const h of HOURS) {
      at(h, rule);
      ask(h, prayerFor(ruleIdForHour(h), rule));
    }
  };

  it("Today's first screen: its name, its minutes and where Begin opens", () => {
    hours((h, now) => {
      const screen = drawn(createElement(FirstScreen, { app: true }));
      expect(doors(screen), `${h}:00`).toEqual([beginHref(now.href)]);
      expect([place(screen, "prayer"), place(screen, "minutes")], `${h}:00`).toEqual([t(now.titleKey), t("today.minRead", { count: now.minutes! })]);
    });
  });

  it("the apps' rows under it: the day's others, and never the same prayer twice", () => {
    hours((h, now) => {
      const rows = doors(drawn(createElement(PrayRail)));
      expect(rows, `${h}:00`).not.toContain(now.href);
      // Whoever prays the morning late finds it one row under the midday's.
      if (ruleIdForHour(h) === "midday") expect(rows.slice(0, 2), `${h}:00`).toContain(now.id === "midday" ? "/prayers/morning" : "/prayers/midday");
    });
  });

  it("Prayers, on the phone and on the computer: Pray now, under the reader's own rule", () => {
    const own = t("prayers.mine.title");
    const praying = t("today.prayNow.eyebrow");
    hours((h) => {
      for (const page of [PrayersMobile, PrayersDesktop]) {
        const html = drawn(createElement(page, { chantCovers: [] }));
        const from = html.indexOf(`>${praying}<`);
        expect(from, `${h}:00`).toBeGreaterThan(0);
        expect(doors(html.slice(from))[0], `${h}:00 ${page.name}`).toBe(`/prayers/${ruleIdForHour(h)}`);
        // With no rule yet the head offers one; with one, it is read first and its names come with the prayer book.
        expect(html.slice(0, from).includes(own), `${h}:00 ${page.name}`).toBe(rule.morning.length + rule.evening.length === 0);
      }
    });
  });

  it("the day's prayers as a list: the part that is lit, and the Begin in it", () => {
    hours((h) => {
      const list = drawn(createElement(DayTimeline, { variant: "day" }));
      const lit = [...list.matchAll(/<a[^>]*aria-current="time"[^>]*>/g)].map((m) => doors(m[0])[0]);
      expect(lit, `${h}:00`).toEqual([`/prayers/${ruleIdForHour(h)}`]);
    });
  });

  it("the streak's Pray", () => {
    hours((h, now) => expect(keepDayLinks().pray, `${h}:00`).toBe(now.href));
  });
});

/* ── The widgets ──
   A launcher and WidgetKit draw them, with no web page to ask, so the clock is said again in Java and in Swift. Both are
   read from their files and run here. */

const JAVA = "android/app/src/main/java/net/purifyapp/purify/widget/";
const SWIFT = "ios/App/PurifyWidgets/";
const numbers = (src: string, names: string[]) => names.map((n) => Number(new RegExp(`\\b${n} = (\\d+)`).exec(src)?.[1]));

/** Android's prayerAt, whose body reads the same in both languages. */
function androidClock(): (hour: number) => string {
  const src = source(`${JAVA}WidgetClock.java`);
  const of = ["MORNING_HOUR", "MIDDAY_HOUR", "EVENING_HOUR"];
  const body = /static String prayerAt\(int hour\) \{([\s\S]*?)\n {4}\}/.exec(src)![1];
  const ask = new Function("hour", ...of, body) as (...given: number[]) => string;
  return (hour) => ask(hour, ...numbers(src, of));
}

/** The iPhone's prayer(at:), its words turned into the other language's. */
function iphoneClock(): (hour: number) => string {
  const src = source(`${SWIFT}WidgetStore.swift`);
  const of = ["morningHour", "middayHour", "eveningHour"];
  const body = /static func prayer\(at date: Date\) -> DayPrayer \{\n.*component\(\.hour, from: date\)\n([\s\S]*?)\n {4}\}/.exec(src)![1];
  const ask = new Function("hour", ...of, body.replace(/if ([^{]+) \{/g, "if ($1) {").replace(/\.(morning|midday|evening)\b/g, '"$1"')) as (...given: number[]) => string;
  return (hour) => ask(hour, ...numbers(src, of));
}

describe("the widgets' own clocks", () => {
  it.each([["Android", androidClock], ["the iPhone", iphoneClock]] as const)("%s names the same prayer at every hour", (_, clock) => {
    expect(HOURS.map(clock())).toEqual(HOURS.map(ruleIdForHour));
  });

  it("turn at those hours, and not only at midnight", () => {
    expect(source(`${JAVA}PrayNowWidgetProvider.java`)).toMatch(/turnsAt\(\) \{\s*return new int\[\] \{WidgetClock\.MORNING_HOUR, WidgetClock\.MIDDAY_HOUR, WidgetClock\.EVENING_HOUR\};/);
    expect(source(`${SWIFT}WidgetStore.swift`)).toMatch(/static func turns\(of date: Date\) -> \[Date\] \{\s*\[morningHour, middayHour, eveningHour\]/);
    // The iPhone is handed the next day's turns too, so a late phone never leaves the evening standing in the morning.
    const timeline = source(`${SWIFT}WidgetTimeline.swift`);
    expect(timeline).toContain("dates += CivilDay.turns(of: now).filter { $0 > now }");
    expect(timeline).toContain("dates += CivilDay.turns(of: midnight)");
  });

  it("ask for the words, the marks and the door of the prayer they name, and for no other", () => {
    const java = source(`${JAVA}PrayNowWidgetProvider.java`);
    const swift = source(`${SWIFT}HomeFaces.swift`);
    for (const id of HOUR_RULES) {
      const after = `after${id[0].toUpperCase()}${id.slice(1)}`;
      for (const key of [`${id}Prayers`, `${id}Minutes`, after]) {
        expect(java, key).toContain(`WidgetData.label(context, "${key}", `);
        expect(swift, key).toContain(`words.text("${key}", `);
      }
    }
    expect(java).toContain('WidgetData.text(WidgetData.handed(context, "prayed"), prayer)');
    expect(java).toContain('super("pray/" + prayer, ');
    expect(swift).toMatch(/let prayer = moment\.prayer\n[\s\S]*target = "pray\/" \+ prayer\.rawValue/);
    expect(source(`${SWIFT}WidgetStore.swift`)).toMatch(/enum DayPrayer: String \{\s*case morning\s*case midday\s*case evening\s*\}/);
  });
});

describe.each(READERS)("what Pray now on the home screen says to a reader %s, at every hour", (_, rule) => {
  const clock = androidClock();

  it("is what Today says: its name, its minutes, whether it is prayed, and where a tap opens", () => {
    const labels = widgetLabels({ locale: "en", t, tn, rule });
    const marks = prayedDates(rule, (id) => [id]);
    for (const h of HOURS) {
      at(h, rule);
      const now = prayerFor(ruleIdForHour(h), rule);
      const its = clock(h) as (typeof HOUR_RULES)[number];
      expect([labels[`${its}Prayers`], labels[`${its}Minutes`]], `${h}:00`).toEqual([t(now.titleKey), t("today.minRead", { count: now.minutes! })]);
      expect(marks[its], `${h}:00`).toEqual([now.id]);
      expect(widgetTarget(widgetUrl(`pray/${its}`)), `${h}:00`).toBe(now.href);
    }
  });

  it("names next what the clock brings next, and its hour", () => {
    const labels = widgetLabels({ locale: "en", t, tn, rule });
    for (const id of HOUR_RULES) {
      // From this prayer on, the first hour at which another one stands.
      const from = HOURS.find((h) => h > 3 && ruleIdForHour(h) === id)!;
      const turn = HOURS.map((h) => (from + h) % 24).find((h) => prayerFor(ruleIdForHour(h), rule).id !== prayerFor(id, rule).id)!;
      const says = labels[`after${id[0].toUpperCase()}${id.slice(1)}`];
      const named = ruleIdForHour(turn);
      expect(says, id).toBe(named === "morning" ? "Morning prayers tomorrow" : `${t(`prayers.rule.${named}.title`)} at ${turn > 12 ? `${turn - 12} PM` : `${turn} AM`}`);
    }
  });
});

describe("a reminder", () => {
  const reminders = { kind: "subscribed", times: { morning: MORNING_DEFAULT, evening: EVENING_DEFAULT } };

  it("comes, unless the reader moves it, in the hours of the prayer it names", () => {
    expect(ruleIdForHour(Number(MORNING_DEFAULT.slice(0, 2)))).toBe("morning");
    expect(ruleIdForHour(Number(EVENING_DEFAULT.slice(0, 2)))).toBe("evening");
  });

  it.each(READERS)("opens the prayer it names, as Begin would, for a reader %s, whatever the clock says", (_, rule) => {
    for (const h of HOURS) {
      at(h, rule);
      for (const which of ["morning", "evening"] as const) {
        const begin = prayerFor(which, rule).href;
        // The tap on the phone, then the same reminder in the bell's list.
        expect(reminderDoor(NOTIFICATION_COPY[which].url as string), `${which} ${h}:00`).toBe(begin);
        const list = reminderItems({ reminders } as Parameters<typeof reminderItems>[0], new Date());
        expect(list.find((item) => item.title === which)?.href, `${which} ${h}:00`).toBe(begin);
      }
    }
  });

  it("leaves every other notification's address as it is", () => {
    at(12, ownRule("morning", "evening"));
    for (const address of ["/", "/calendar", "/community#post-1", "/campaigns/detail?id=1", "/prayers", "/prayers/before-sleep", "/prayers/morning/x"]) expect(reminderDoor(address)).toBe(address);
    expect(prayerDoor("midday")).toBe("/prayers/personal/morning");
  });

  it("is opened by that door in the apps", () => {
    expect(source("components/native/NativeBridge.tsx")).toMatch(/setPushOpener\(\(address\) => \{[\s\S]{0,160}const url = reminderDoor\(address\);/);
  });
});

describe("what no drawing here can ask, by its source", () => {
  it("is the apps' page Today's prayer, which reads the clock as it wakes", () => {
    const src = source("components/prayers/TodayHourRule.tsx");
    expect(src).toContain("return RULE[ruleIdForHour(h)];");
    expect(src).toContain("todayRuleCard(mine, ruleIdForHour(hour))");
    for (const id of HOUR_RULES) expect(src).toContain(`href: "/prayers/${id}",\n    titleKey: "prayers.rule.${id}.title",\n    labelKey: "prayers.today.${id}RuleLabel",`);
  });

  it("is the half of the reader's own rule at the head of Prayers, whose names come after the page", () => {
    for (const file of ["components/mobile/PrayersMobile.tsx", "components/prayers/PrayersDesktop.tsx"]) expect(source(file), file).toContain('const hourPart = hour === null ? "morning" : halfOf(ruleIdForHour(hour));');
  });

  it("is the day's mark, which any of the three keeps", () => {
    expect(source("lib/rhythm/useDailyRhythm.ts")).toContain("const dayRules = [...HOUR_RULES, MY_RULE_IDS.morning, MY_RULE_IDS.evening];");
  });
});

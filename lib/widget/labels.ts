import { JULIAN_OFFSET_DAYS, type CalStyle, type FastRuleId } from "@/lib/calendar/orthodox";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { prayerFor } from "@/lib/prayers/hourPrayer";
import { emptyMyRule, type MyRule } from "@/lib/prayers/myRule";
import { EVENING_FROM_HOUR, MIDDAY_FROM_HOUR, type HourRuleId } from "@/lib/prayers/ruleForHour";

/**
 * Every word a home screen widget shows, in the reader's language: the
 * `labels` the app hands the widgets (docs/WIDGETS.md, section 2).
 *
 * A widget is drawn by the phone, which cannot look a word up in the app's
 * catalogs, so each word arrives finished: in the app's language, with its
 * number already in it, a plain string the widget sets as it is. The one
 * exception is `nameDayIn`, whose {n} the widget fills, because the days to a
 * name day go down while the app is closed.
 *
 * Most of the words are the app's own, from the keys its screens use, so a
 * widget says what the app says: "Verse of the Day" is today.verseOfDay, the
 * prayer of the hour and its minutes are the ones over Begin on Today
 * (lib/prayers/hourPrayer.ts), the streak's line under its number is the
 * streak sheet's. Only what no screen says has a key of its own, under
 * `widget.` in lib/i18n/messages.
 *
 * Two of them agree with a number, and so follow it: `dayStreak` ("day in a
 * row", "days in a row") with the count the streak entry carries, which the
 * widget draws as it was handed, and `nameDayIn` with the days to the
 * patron's name day on the day the labels are handed over.
 *
 * Those days go down while the app is closed, as do the days under every
 * countdown, and a word that follows its number changes with them ("3 дня",
 * "5 дней"). A widget has no such rules of its own, so it is handed every
 * form (`daysForms`, `nameDayForms`) and which one each number takes
 * (`forms`). `days` and `nameDayIn` are what it says past the last of them.
 *
 * The dates and the hour come from the device's own calendar in the app's
 * language (lib/i18n/deviceDates.ts says why through dateLocale), so a phone
 * whose engine cannot write Georgian gets English names, as the app's own
 * screens do.
 */

type Vars = Record<string, string | number>;

/** The app's translator: `t` from useTranslate (components/i18n/MessagesProvider.tsx). */
export type Translate = (key: string, vars?: Vars) => string;
/** Its plural form, `tn`. */
export type TranslateCount = (key: string, count: number, vars?: Vars) => string;

export type WidgetLabels = Record<string, string>;

export type LabelsInput = {
  t: Translate;
  tn: TranslateCount;
  /** The app's language, for the names of the days and months. */
  locale: string;
  /** The count the streak entry carries, which `dayStreak` agrees with. */
  streak?: number | null;
  /** Days from today to the patron's name day, which `nameDayIn` agrees with. */
  nameDayIn?: number | null;
  /** The calendar the reader keeps, which the date of a fixed feast is told on. */
  calendarStyle?: CalStyle;
  /** The reader's own rule, which stands before the day's prayers where it has that half (lib/prayers/ruleForHour.ts). */
  rule?: MyRule | null;
};

/** The small word over each prayer: the part of the day it belongs to. */
const PART: Readonly<Record<HourRuleId, string>> = {
  morning: "prayers.tabs.morning",
  midday: "prayers.timeline.part.midday",
  evening: "prayers.tabs.evening",
};

/**
 * Every rule the fast's chip can name, from the day table's `fastRule`. A
 * record and not a list so that a rule added to lib/calendar/orthodox.ts and
 * not here is a type error, rather than a chip that stays in English.
 */
const FAST_RULES: Record<FastRuleId, true> = {
  twelveDays: true,
  brightWeek: true,
  trinityWeek: true,
  publicanWeek: true,
  cheesefareWeek: true,
  lentPalmSunday: true,
  lentAnnunciation: true,
  lentWineOil: true,
  lentStrict: true,
  dormitionTransfiguration: true,
  dormitionWineOil: true,
  dormitionStrict: true,
  nativityWeekend: true,
  nativityWedFri: true,
  nativityFinal: true,
  nativityWeekday: true,
  apostlesWeekend: true,
  apostlesWedFri: true,
  apostlesWeekday: true,
  wednesdayFast: true,
  fridayFast: true,
  noFast: true,
};

export const FAST_RULE_IDS = Object.keys(FAST_RULES) as FastRuleId[];

// The first seven days of 2023 run Sunday to Saturday, and a widget counts
// its days and months from Sunday and January, as Java and Swift do.
const WEEK = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2023, 0, 1 + i, 12)));
const YEAR = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2023, i, 15, 12)));

/** The device's names for those days, joined with "|", or nothing if it cannot write them. */
function names(locale: string, options: Intl.DateTimeFormatOptions, days: Date[]): string | undefined {
  try {
    const format = new Intl.DateTimeFormat(dateLocale(locale), { ...options, timeZone: "UTC" });
    return days.map((day) => format.format(day)).join("|");
  } catch {
    return undefined;
  }
}

/**
 * The months' short names. Asked for a short month alone, the engine writes
 * Bulgarian as a number, "10" for October, which is no name at all, so a
 * month whose short name has no letter in it is given its long name.
 */
function shortMonths(locale: string): string | undefined {
  const short = names(locale, { month: "short" }, YEAR)?.split("|");
  const long = names(locale, { month: "long" }, YEAR)?.split("|");
  if (!short || !long) return undefined;
  return short.map((name, i) => (/\p{L}/u.test(name) ? name : long[i])).join("|");
}

/**
 * "January 6", as the device writes a date in this language: the day a feast
 * is kept on by the phone's own calendar, so Theophany is January 19 for a
 * reader on the old one, as on every other widget beside it.
 */
function feastDate(locale: string, month: number, day: number, style: CalStyle): string | undefined {
  try {
    return new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(2023, month, day + (style === "old" ? JULIAN_OFFSET_DAYS : 0), 12)),
    );
  } catch {
    return undefined;
  }
}

/**
 * How this language writes a day of each month, "{d}" standing for the day:
 * "January {d}", "{d} января", "{d} de enero". The order, and the form the
 * month's name takes beside a number, are the language's own, and a widget
 * knows neither.
 */
function monthDays(locale: string): string | undefined {
  try {
    const format = new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric", timeZone: "UTC" });
    return YEAR.map((day) => format.formatToParts(day).map((part) => (part.type === "day" ? "{d}" : part.value)).join("")).join("|");
  } catch {
    return undefined;
  }
}

/**
 * The hour a prayer begins (lib/prayers/ruleForHour.ts), as this language
 * tells the time: "5 PM" where the clock has twelve hours, "17:00" where it
 * has twenty-four, since "17" alone reads as a number and not an hour.
 */
function hourOf(locale: string, hour: number): string | undefined {
  try {
    const lang = dateLocale(locale);
    const at = new Date(Date.UTC(2023, 0, 1, hour));
    const resolved = new Intl.DateTimeFormat(lang, { hour: "numeric", timeZone: "UTC" }).resolvedOptions();
    const twelve = resolved.hourCycle ? resolved.hourCycle === "h11" || resolved.hourCycle === "h12" : resolved.hour12 === true;
    const options: Intl.DateTimeFormatOptions = twelve ? { hour: "numeric" } : { hour: "numeric", minute: "2-digit" };
    return new Intl.DateTimeFormat(lang, { ...options, timeZone: "UTC" }).format(at);
  } catch {
    return undefined;
  }
}

/**
 * A count whose plural form is the one most numbers take in this language: 2
 * in English, 5 in Russian, 11 in Arabic. For a word whose number is not
 * known when it is written.
 */
export function usualCount(locale: string): number {
  try {
    const rules = new Intl.PluralRules(locale);
    const counts = new Map<string, number[]>();
    for (let n = 2; n < 100; n++) {
      const category = rules.select(n);
      counts.set(category, [...(counts.get(category) ?? []), n]);
    }
    let usual = [2];
    for (const those of counts.values()) if (those.length > usual.length) usual = those;
    return usual[0];
  } catch {
    return 2;
  }
}

/** The longest count a widget shows: a name day a leap year away. */
const MOST_DAYS = 366;

/**
 * Which of this language's forms each number of days takes, 0 to MOST_DAYS,
 * as one digit each, and a number that takes each form. "0120..." and
 * [0, 1, 2] say that 0 takes the first form, 1 the second, 2 the third.
 */
function formsByCount(locale: string): { at: string; each: number[] } | null {
  try {
    const rules = new Intl.PluralRules(locale);
    const kinds: string[] = [];
    const each: number[] = [];
    let at = "";
    for (let n = 0; n <= MOST_DAYS; n++) {
      const kind = rules.select(n);
      if (!kinds.includes(kind)) {
        kinds.push(kind);
        each.push(n);
      }
      at += kinds.indexOf(kind);
    }
    return { at, each };
  } catch {
    return null;
  }
}

/** Every form joined with "|", or nothing where the catalog lacks one. */
function joined(forms: (string | undefined)[] | undefined): string | undefined {
  return forms?.length && forms.every((form) => form && !form.includes("|")) ? forms.join("|") : undefined;
}

/** A whole number of at least 0, or null. */
function count(n: number | null | undefined): number | null {
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

/** The labels for the widgets, in the language `t` speaks. */
export function widgetLabels(input: LabelsInput): WidgetLabels {
  // A key the catalog does not have comes back as the key itself
  // (MessagesProvider). Such a word is left out, so the widget shows its own
  // English and not "widget.coming".
  const t = (key: string, vars?: Vars): string | undefined => {
    const word = input.t(key, vars);
    return word && word !== key ? word : undefined;
  };
  const tn = (key: string, n: number): string | undefined => {
    const word = input.tn(key, n);
    return word && word !== key ? word : undefined;
  };
  const { locale } = input;
  const style = input.calendarStyle ?? "new";
  const forms = formsByCount(locale);
  // The word alone, as it stands beside its number. A form that says its
  // number itself (the Arabic for "one day" and "two days") is no word to
  // stand beside one: there the plain word does, as in the name day's line.
  const dayWord = (n: number) => {
    const word = tn("streak.days", n);
    return word?.includes(String(n)) ? word.replace(String(n), "").trim() : t("widget.day");
  };
  const streak = count(input.streak);
  const nameDayIn = count(input.nameDayIn);
  const rule = input.rule ?? emptyMyRule();
  const morning = prayerFor("morning", rule);
  const midday = prayerFor("midday", rule);
  const evening = prayerFor("evening", rule);
  const minutes = (m: number | null) => (m !== null && m > 0 ? t("today.minRead", { count: m }) : undefined);
  const at = (key: string, hour: number) => {
    const time = hourOf(locale, hour);
    return time ? t(key, { time }) : undefined;
  };
  const eveningNext = at("widget.afterMidday", EVENING_FROM_HOUR);

  const words: Record<string, string | undefined> = {
    // The faces.
    verseOfTheDay: t("today.verseOfDay"),
    todayInTheChurch: t("community.feastToday"),
    thisWeek: t("widget.thisWeek"),
    today: t("calendar.today"),
    noFast: t("calendar.fast.none"),
    // What stands at the morning's, the midday's and the evening's hours. A
    // reader's own morning stands until the evening, so at midday it is the
    // morning's word, name and minutes that the widget is handed.
    morning: t(PART[morning.part]),
    midday: t(PART[midday.part]),
    evening: t(PART[evening.part]),
    morningPrayers: t(morning.titleKey),
    middayPrayers: t(midday.titleKey),
    eveningPrayers: t(evening.titleKey),
    morningMinutes: minutes(morning.minutes),
    middayMinutes: minutes(midday.minutes),
    eveningMinutes: minutes(evening.minutes),
    prayedToday: t("shop.prayedToday"),
    begin: t("today.prayNow.begin"),
    // What comes after each: after one's own morning, the evening.
    afterMorning: midday.part === "midday" ? at("widget.afterMorning", MIDDAY_FROM_HOUR) : eveningNext,
    afterMidday: eveningNext,
    afterEvening: t("widget.afterEvening"),
    dayStreak: tn("streak.daysInARow", streak ?? usualCount(locale)),
    // The streak sheet's own line: a streak to keep, or one to begin.
    keepIt: streak === 0 ? t("streak.start") : t("streak.notYet"),
    keptToday: t("streak.keptShort"),
    coming: t("widget.coming"),
    days: t("widget.days"),
    // After the number one: "1 day" on the eve of a fast, not "1 days".
    day: t("widget.day"),
    // The same word as each number takes it, and which form that is.
    daysForms: joined(forms?.each.map(dayWord)),
    nameDayForms: joined(forms?.each.map((n) => tn("widget.nameDayIn", n))),
    forms: forms?.at,
    today0: t("calendar.today"),
    nextUpdate: t("widget.nextUpdate"),
    soon: t("bible.translationBadgeSoon"),
    // The mock's own word over the saint, "My saint" (note 85). It was the
    // Discord status's "My patron saint", twice as long and up to three times
    // in some languages, and cut short in small capitals at two cells.
    mySaint: t("widget.mySaint"),
    nameDayToday: t("profile.nameDayToday"),
    nameDayIn: tn("widget.nameDayIn", nameDayIn ?? usualCount(locale)),
    chooseSaint: t("widget.chooseSaint"),
    openToRefresh: t("widget.openToRefresh"),
    openForStreak: t("widget.openForStreak"),
    // Remember the verse (1.9): the card's own name over the verse. The line
    // under each verse arrives with it, in the `remember` entry.
    rememberTitle: t("remember.title"),
    rememberNone: t("widget.rememberNone"),

    // The app's language, the one entry that is not a word to show: a widget
    // reads it to pick the day's verse in that language from the day table,
    // where it has one (verse.machine, docs/WIDGETS.md). Every other reader's
    // widget finds none and shows the English, as before.
    language: locale,

    // The dates.
    weekdaysShort: names(locale, { weekday: "short" }, WEEK),
    weekdaysNarrow: names(locale, { weekday: "narrow" }, WEEK),
    weekdaysLong: names(locale, { weekday: "long" }, WEEK),
    monthDays: monthDays(locale),
    monthsLong: names(locale, { month: "long" }, YEAR),
    monthsShort: shortMonths(locale),

    // The configure screen.
    "variant.verse.minimal": t("widget.variant.verse.minimal"),
    "variant.verse.mosaic": t("widgetsNew.verse.picture"),
    "variant.today.day": t("widget.variant.today.day"),
    "variant.today.week": t("widget.variant.today.week"),
    "variant.today.rotating": t("widget.variant.today.rotating"),
    "variant.streak.number": t("widget.variant.streak.number"),
    "variant.streak.ring": t("widget.variant.streak.ring"),
    "variant.countdown.fast": t("widget.variant.countdown.fast"),
    "variant.countdown.feast": t("widget.variant.countdown.feast"),
    "variant.countdown.update": t("widget.variant.countdown.update"),
    "variant.mosaic.season": t("widget.variant.mosaic.season"),
    "variant.mosaic.cross": t("widget.variant.mosaic.cross"),
    "variant.mosaic.lampada": t("widget.variant.mosaic.lampada"),
    chooseLook: t("widget.chooseLook"),
    done: t("common.done"),

    // The season words, for the themes whose words are the same every day
    // of the season. Great Lent is not among them: its line counts the days
    // ("Day 12 of 40"), and the same theme carries Palm Sunday and Holy Week
    // under titles of their own, so one word for the theme would be wrong on
    // some of its days. It keeps the table's English.
    "season.pascha.title": t("widget.season.pascha.title"),
    "season.pascha.line": t("widget.season.pascha.line"),
    "season.nativity.title": t("widget.season.nativity.title"),
    "season.nativity.line": t("widget.season.nativity.line"),
    "season.theophany.title": t("profile.theme.theophany"),
    "season.theophany.line": feastDate(locale, 0, 6, style),
    "season.dormition.title": t("widget.season.dormition.title"),
    "season.dormition.line": feastDate(locale, 7, 15, style),
  };

  // The fast's chip, by the rule the day table names: labels["fast." + rule].
  for (const rule of FAST_RULE_IDS) words[`fast.${rule}`] = t(`calendar.fast.${rule}.label`);

  const labels: WidgetLabels = {};
  for (const [name, word] of Object.entries(words)) if (word) labels[name] = word;
  return labels;
}

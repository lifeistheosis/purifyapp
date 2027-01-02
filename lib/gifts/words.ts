/**
 * What a gift's card says of its length and its last day, in the reader's own language, and how its lines part
 * (components/gifts/GiftBox.tsx).
 *
 * "3 months" and "March 26, 2027" come from the device, with each language's own plurals and order. Many phones carry
 * no Georgian, no Nepali and no Kurmanji (lib/i18n/deviceDates.ts), and a card is one thing: English may not stand in
 * the middle of it. So those are written here as the platform would write them. None bends a noun after a number.
 *
 * Pure: lib/gifts/__tests__/words.test.ts.
 */

import { dateLocale, writesDatesIn } from "@/lib/i18n/deviceDates";

type Unit = "day" | "week" | "month" | "year";

const UNITS: Record<string, Record<Unit, string>> = {
  ka: { day: "დღე", week: "კვირა", month: "თვე", year: "წელი" },
  ne: { day: "दिन", week: "हप्ता", month: "महिना", year: "वर्ष" },
  kmr: { day: "roj", week: "hefte", month: "meh", year: "sal" },
};
const NEPALI_MONTHS = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
/** Kurmanji's months as they stand before their year: "26ê Adara 2027an". No phone's engine writes them. */
const KURMANJI_MONTHS = ["Çileya", "Sibata", "Adara", "Nîsana", "Gulana", "Hezîrana", "Tîrmeha", "Tebaxa", "Îlona", "Cotmeha", "Mijdara", "Berfanbara"];
const nepali = (words: string) => words.replace(/\d/g, (c) => "०१२३४५६७८९"[Number(c)]);
/** "Until" bends the month in these two, and no device does that: "до 26. децембра 2027.", "2027 წლის 26 დეკემბრამდე". */
const UNTIL_SERBIAN = ["јануара", "фебруара", "марта", "априла", "маја", "јуна", "јула", "августа", "септембра", "октобра", "новембра", "децембра"];
const UNTIL_GEORGIAN = ["იანვრამდე", "თებერვლამდე", "მარტამდე", "აპრილამდე", "მაისამდე", "ივნისამდე", "ივლისამდე", "აგვისტომდე", "სექტემბრამდე", "ოქტომბრამდე", "ნოემბრამდე", "დეკემბრამდე"];

/** Never parted across two lines: "3 months", "Purify Plus". */
export const whole = (words: string) => words.replace(/ /g, "\u00a0");

/** A word's ending after a hyphen stays with the word: Georgian's "Purify-სგან". */
export const endings = (line: string) => line.replace(/-(?=\p{L})/gu, "-\u2060");

/** As long as a sentence may be to have a line of the card to itself. */
const SHORT = 32;

/**
 * A giver's short line, a sentence to a line: "Thank you for your help. / God bless you.", and never "for your / help.
 * God bless you." Only for two or three short sentences, each ended for certain: "St." ends none.
 */
export function sentences(line: string): string[] {
  if (line.includes("\n")) return [line];
  const parts = line.replace(/([\p{L}\p{M}]{4}\.|\byou\.|[!?…।؟۔])\s+(?=\P{Ll}|\p{Script=Georgian})/gu, "$1\n").split("\n");
  return parts.length > 1 && parts.length < 4 && parts.every((p) => p.length <= SHORT) ? parts : [line];
}

/** A gift's days as a person counts them: a year is 365 of them, a month 30. */
export function giftSpan(days: number): [number, Unit] {
  if (days % 365 === 0) return [days / 365, "year"];
  if (days % 30 === 0) return [days / 30, "month"];
  if (days % 7 === 0 && days < 30) return [days / 7, "week"];
  return [days, "day"];
}

/** "3 months", "1 year", "10 days". */
export function giftLength(days: number, locale: string): string {
  const [n, unit] = giftSpan(days);
  if (UNITS[locale] && !writesDatesIn(locale)) return `${locale === "ne" ? nepali(String(n)) : n} ${UNITS[locale][unit]}`;
  return new Intl.NumberFormat(dateLocale(locale), { style: "unit", unit, unitDisplay: "long" }).format(n);
}

/** "Until March 26, 2027", by the reader's own clock. `line` is the app's own string for it, given the day (as components/premium/PlanScreen.tsx says it). */
export function giftUntil(when: Date, locale: string, line: (day: string) => string, keep: (words: string) => string = whole): string {
  const [d, m, y] = [when.getDate(), when.getMonth(), when.getFullYear()];
  if (locale === "sr") return `До ${keep(`${d}. ${UNTIL_SERBIAN[m]} ${y}.`)}`;
  if (locale === "ka") return keep(`${y} წლის ${d} ${UNTIL_GEORGIAN[m]}`);
  if (locale === "kmr") return line(keep(`${d}ê ${KURMANJI_MONTHS[m]} ${y}an`));
  const day = locale === "ne" && !writesDatesIn("ne") ? nepali(`${y} ${NEPALI_MONTHS[m]} ${d}`) : new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric", year: "numeric" }).format(when);
  return endings(line(keep(day)));
}

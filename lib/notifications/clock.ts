// How Notifications writes a time of day: the figures large, and what the language puts beside them ("AM") small.

import { dateLocale } from "@/lib/i18n/deviceDates";

export type ClockParts = {
  /** "7:00", or "07:00" as the language has it, in its own figures. */
  clock: string;
  /** "AM", "π.μ.", "ص". Null where the language counts to twenty-four. */
  half: string | null;
};

const at = (hhmm: string): Date => {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(2000, 0, 1, h, m);
};

/** Making one takes long, and the page is drawn anew with each answer that comes in: one is kept for each language. */
const shapes = new Map<string, Intl.DateTimeFormat>();
function shape(locale: string): Intl.DateTimeFormat {
  const has = shapes.get(locale);
  if (has) return has;
  const made = new Intl.DateTimeFormat(dateLocale(locale), { hour: "numeric", minute: "2-digit" });
  shapes.set(locale, made);
  return made;
}

/** "07:00" as the reader's language writes it, in its two parts. */
export function clockParts(hhmm: string, locale: string): ClockParts {
  const parts = shape(locale).formatToParts(at(hhmm));
  const half = parts.find((p) => p.type === "dayPeriod")?.value ?? null;
  return { clock: parts.filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim(), half };
}

/** The same in one line, for a sentence: "7:00 AM". Its parts stay together where the line turns. */
export function clockLine(hhmm: string, locale: string): string {
  return shape(locale).format(at(hhmm)).replace(/\s/g, "\u00a0");
}

/** A sentence that ends with a time: "π.μ." brings its own point, and the sentence's would stand beside it. */
export const endsOnce = (sentence: string): string => sentence.replace(/\.\.$/, ".");

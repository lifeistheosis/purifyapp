// The words of Purify Wrapped in the reader's language, with its days and months (N85).

import { dateLocale, dayInSentence } from "@/lib/i18n/deviceDates";
import { textDir } from "@/lib/i18n/textDir";
import type { Say } from "./story";

/** A day of theirs, as a date on this phone: at noon, so that no time zone moves it. */
const at = (day: string): Date => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

export const sayIn = (words: { t: Say["t"]; tn: Say["tn"]; locale: string }): Say => ({
  ...words,
  rtl: textDir(words.locale) === "rtl",
  // The saints keep their English names in every language; only an English sentence says "the Holy Apostle Thomas".
  saint: (name) => (words.locale.startsWith("en") ? name.replace(/^The |^(?=Holy )/, "the ") : name),
  day: (day) => dayInSentence(at(day), words.locale),
  month: (month, short) => {
    const name = new Intl.DateTimeFormat(dateLocale(words.locale), { month: short ? "narrow" : "long" }).format(new Date(2026, month - 1, 15, 12));
    // Some languages write a month small inside a sentence. Here it always begins one.
    return name.charAt(0).toLocaleUpperCase(dateLocale(words.locale)) + name.slice(1);
  },
});

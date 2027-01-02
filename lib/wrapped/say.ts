// The words of Purify Wrapped in the reader's language, with its days and months (N85).

import { withCapital } from "@/lib/i18n/capital";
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
    const day = new Date(2026, month - 1, 15, 12);
    // Beside its year a month keeps its plain name in every language. Asked for alone, Greek writes it as in a date: "of May".
    const name = short
      ? new Intl.DateTimeFormat(dateLocale(words.locale), { month: "narrow" }).format(day)
      : new Intl.DateTimeFormat(dateLocale(words.locale), { month: "long", year: "numeric" }).formatToParts(day).find((part) => part.type === "month")!.value;
    // Some languages write a month small inside a sentence. Here it always begins one.
    return withCapital(name, dateLocale(words.locale));
  },
});

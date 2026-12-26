import { dateLocale } from "@/lib/i18n/deviceDates";

/**
 * "2027-05-02" as "May 2", in the reader's language. Held together: a date is never parted at a line's end. A season's
 * tile on the profile form said "Returns May" and, on the next line, "2" (his note 54, 2026-12-25).
 */
export function dayWords(iso: string, lang: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  try {
    return new Intl.DateTimeFormat(lang ? dateLocale(lang) : undefined, { month: "long", day: "numeric", timeZone: "UTC" })
      .format(new Date(`${iso}T12:00:00Z`))
      .replace(/ /g, "\u00a0");
  } catch {
    return iso;
  }
}

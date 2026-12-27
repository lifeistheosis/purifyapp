// What Today's first screen is made of (components/today/FirstScreen.tsx, by way of ./firstScreen.ts): who leads the day, a
// great feast or its saint, Pascha's count in the weeks before it, and the prayer behind Begin. Pure.
//
// No tone of the week anywhere: the owner parked it on 2026-10-15. Until 2.1 there was one greeting for each type of
// reader here; since his pick of 2026-12-27 every reader has the one first screen.

import type { Commemoration, PaschaReckoning } from "@/lib/calendar/orthodox";
import type { HourRuleId } from "@/lib/prayers/ruleForHour";
import { getRuleMeta } from "@/lib/prayers/rules";
// The great feasts are the shop's list (it drops a piece before each one):
// the calendar's own names, which lib/shop/__tests__/feasts.test.ts holds to
// the calendar's files, and nothing else of the shop.
import { GREAT_FEASTS, feastDate, type GreatFeast } from "@/lib/shop/feasts";

/** What leads the day: a great feast, a feast, or the day's saint. */
export type DayLead = {
  /** As the calendar names it. */
  name: string;
  kind: "great-feast" | "feast" | "saint";
};

const DAY_MS = 86_400_000;
const dayOf = (d: Date) => Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / DAY_MS);

/**
 * The great feast kept on this day, or null. `civil` is the reader's day and
 * `lookup` the same day on their calendar (lib/calendar/useChurchDay.ts): the
 * fixed feasts hang off the menaion's date, so the old calendar keeps them
 * thirteen days later; the feasts reckoned from Pascha fall on the same civil
 * day for both, as Pascha does.
 */
export function greatFeastOn(civil: Date, lookup: Date, reckoning: PaschaReckoning = "orthodox"): GreatFeast | null {
  for (const feast of GREAT_FEASTS) {
    if ("fromPascha" in feast.on) {
      if (dayOf(feastDate(feast, civil.getUTCFullYear(), reckoning)) === dayOf(civil)) return feast;
    } else if (lookup.getUTCMonth() + 1 === feast.on.month && lookup.getUTCDate() === feast.on.day) {
      return feast;
    }
  }
  return null;
}

/**
 * Who leads the day: a great feast by its name, else the calendar's headline,
 * which is the day's feast when it has one and its first saint otherwise. The
 * feasts reckoned from Pascha are not in the menaion's days, so on those the
 * feast's name comes from the great feasts' list.
 */
export function dayLead(day: { today: Date; headline: Commemoration | undefined }, lookup: Date, reckoning: PaschaReckoning = "orthodox"): DayLead | null {
  const great = greatFeastOn(day.today, lookup, reckoning);
  if (great) return { name: great.name, kind: "great-feast" };
  const headline = day.headline;
  return headline ? { name: headline.name, kind: headline.kind === "feast" ? "feast" : "saint" } : null;
}

/**
 * Pascha's count on the date line (1.8, round 3 r3-21, the owner's pick A):
 * it left The Church today's rows, where it was a seventh thing to read, for
 * the line every reader has at the top of Today, written as the Prayers day
 * card writes it: "50 days until Pascha", and on the day itself "Pascha is
 * today". The count is always to the next Pascha (lib/calendar/orthodox.ts,
 * paschaInfo), so it is never behind.
 *
 * From the Triodion alone (2.1, the fifty, 12, his yes of 2026-12-14: "keep it
 * simplified, better on the eyes"): from the Sunday of the Publican and the
 * Pharisee, seventy days out, when the Church itself begins to count toward
 * Pascha. "139 days until Pascha" in December was noise in the lead.
 */
export const TRIODION_DAYS = 70;

export function paschaCount(daysAway: number): { key: "calendar.daysUntilPascha"; count: number } | { key: "prayers.paschaToday" } | null {
  if (daysAway > TRIODION_DAYS) return null;
  return daysAway > 0 ? { key: "calendar.daysUntilPascha", count: daysAway } : { key: "prayers.paschaToday" };
}

/** The hour's prayer: what the Pray rail on Today leads with. */
export type HourPrayer = { href: string; titleKey: string; minutes: number | null };

/**
 * The same choice components/today/PrayNowCard.tsx makes for its first card:
 * the reader's own rule when it has the part the hour calls for
 * (lib/prayers/myRule.ts, todayRuleCard), else the Morning or Evening Rule by
 * the hour (lib/prayers/ruleForHour.ts).
 */
export function hourPrayer(
  ruleId: HourRuleId,
  mine: { part: "morning" | "evening"; href: string; minutes: number } | null,
): HourPrayer {
  if (mine) {
    return {
      href: mine.href,
      titleKey: mine.part === "evening" ? "prayers.mine.eveningTitle" : "prayers.mine.morningTitle",
      minutes: mine.minutes || null,
    };
  }
  const meta = getRuleMeta(ruleId);
  return {
    href: meta?.href ?? `/prayers/${ruleId}`,
    titleKey: ruleId === "evening" ? "today.prayNow.eveningFallback" : "today.prayNow.morningFallback",
    minutes: meta?.estimatedMinutes ?? null,
  };
}

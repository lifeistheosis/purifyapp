import { commemorationsOn, startOfDayLocal, type CalStyle } from "@/lib/calendar/orthodox";
import type { Saint } from "@/lib/saints/saints";

/** One day of the coming week and its saints. */
export type WeekDay = { day: Date; saints: Saint[] };

/** How far the Saints page's week looks ahead: a seventh day would be today's weekday again, and read as today. */
export const WEEK_AHEAD = 6;

/**
 * The coming week's saints, day by day: the Saints page's second layer (his word, 2026-12-18: "sections where you
 * could scroll left to right ... There's going to be one big one. There's going to be rows. And then there's going to
 * be like the vertical that just keeps going down"). The six days after `today` on the reader's own calendar, each
 * saint with a page and an icon here once, in the calendar's order; today's saint (the big card above the row) and the
 * featured left out, and a day with none of its own left out. A saint still waiting on an icon's permission keeps their
 * place in the list below and on their day in the Calendar: the row is faces.
 *
 * `today` is the reader's day at noon UTC (lib/calendar/useToday.ts), so it is read by its UTC parts. Each day out is
 * that date at the reader's own midnight, as the row names its weekday, and is asked of the calendar at noon UTC again:
 * handed on as it was, midnight in Athens was still the day before, and every saint stood a day late there (2026-12-25).
 */
export function weekSaints(saints: readonly Saint[], today: Date, style: CalStyle, todaySlug: string | null): WeekDay[] {
  const bySlug = new Map(saints.map((s) => [s.slug, s]));
  const seen = new Set<string>(todaySlug ? [todaySlug] : []);
  const out: WeekDay[] = [];
  for (let i = 1; i <= WEEK_AHEAD; i++) {
    const day = new Date(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i);
    const these: Saint[] = [];
    for (const c of commemorationsOn(startOfDayLocal(day), style)) {
      const saint = c.slug ? bySlug.get(c.slug) : undefined;
      if (saint?.iconUrl && !saint.featured && !seen.has(saint.slug)) {
        seen.add(saint.slug);
        these.push(saint);
      }
    }
    if (these.length) out.push({ day, saints: these });
  }
  return out;
}

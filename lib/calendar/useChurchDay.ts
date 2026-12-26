"use client";

// The day of the Church, derived once, for every surface that shows it.
//
// This existed twice, in components/today/ChurchTodayRail.tsx and in
// components/prayers/PrayersTodayClient.tsx, and the two copies had drifted:
// the Today rail shifted the lookup date for the Old (Julian) Calendar and
// /prayers/today did not, so an Old Calendar reader was shown one saint and
// one fasting rule on the home tab and a different saint and rule on the
// daily prayer page. Deriving it in one place is what stops that recurring.
//
// The shift is deliberately partial, and that asymmetry is the whole reason
// this is a named module rather than a one-liner:
//
//   - commemorations and the fast's fixed dates hang off the fixed MM-DD
//     menologion, which is what the two reckonings disagree about. Both take
//     the CIVIL date and the style, and move those dates themselves: a Sunday
//     or a Wednesday is the same day in both.
//   - readings and the count to Pascha stay on the CIVIL date, because both
//     styles compute Pascha from the same Julian algorithm, so shifting them
//     would move the paschal cycle twice.
//
// Client-only, like everything else derived from "what day is it": under
// `output: "export"` a server component answers that question once, at build
// time, and the APK then shows the build day for its whole life. See
// lib/calendar/useToday.ts.

import { useMemo } from "react";

import { churchDayOf, type ChurchDay } from "@/lib/calendar/churchDay";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useCourseOrder } from "@/lib/calendar/useChurch";
import { useToday, useTodayAtOnce } from "@/lib/calendar/useToday";

export { churchDayOf, type ChurchDay };

/**
 * Null for the one frame before hydration, because `useToday()` is null
 * until mounted. Callers must render a placeholder for that frame rather
 * than a date, or the export bakes one in.
 */
export function useChurchDay(): ChurchDay | null {
  const today = useToday();
  const [style] = useCalendarStyleDefault();
  const order = useCourseOrder();
  return useMemo(() => (today ? churchDayOf(today, style, order) : null), [today, style, order]);
}

/**
 * The same day, known in the first frame wherever a page is drawn on the
 * device (lib/calendar/useToday.ts, useTodayAtOnce): for a part that is only
 * ever drawn there, so nothing stands in for it and nothing under it moves
 * when it arrives. The journal's page for the day is the first to use it
 * (build 95 note 4): with useChurchDay it stood as an empty 200px for a
 * frame and then as itself, 268px with two readings, and the whole list
 * under it dropped 68px as a reader arrived. Null on the server, as
 * useChurchDay is, so no date is baked into the export.
 */
export function useChurchDayAtOnce(): ChurchDay | null {
  const today = useTodayAtOnce();
  const [style] = useCalendarStyleDefault();
  const order = useCourseOrder();
  return useMemo(() => (today ? churchDayOf(today, style, order) : null), [today, style, order]);
}

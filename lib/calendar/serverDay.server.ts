import "server-only";

import { cookies } from "next/headers";

import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

import { CALENDAR_STYLE_COOKIE, type CalendarStyleDefault } from "./styleDefault";

/** The day a page of the website is drawn for, before the reader's own is known, and the calendar they keep. */
export type DrawnDay = { day: string; style: CalendarStyleDefault };

/**
 * The website draws each page anew for each visit, so the calendar can carry the day in it (2026-12-24): its saints, its
 * fast, its readings and its month, where a search engine had found one word. The day is New York's, where most readers
 * are; a reader whose own day is another is not shown it (components/calendar/CalendarClient.tsx).
 *
 * None in the apps' export: that is drawn once, when the build is made, and a day in it would stand still for the life of
 * the install (lib/calendar/useToday.ts).
 */
export async function drawnDay(now: Date = new Date()): Promise<DrawnDay | null> {
  if (IS_STATIC_EXPORT) return null;
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const style = (await cookies()).get(CALENDAR_STYLE_COOKIE)?.value === "old" ? "old" : "new";
  return { day, style };
}

/** Before the page is painted: marks it when the reader's day is not the one it was drawn for (app/globals.css hides that one). */
export const otherDayPrepaint = (day: string): string =>
  `(function(d){var n=new Date(),p=function(x){return(x<10?"0":"")+x};if(n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate())!==d)document.documentElement.setAttribute("data-other-day","")})(${JSON.stringify(day)})`;

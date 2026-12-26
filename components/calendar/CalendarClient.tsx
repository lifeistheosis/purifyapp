"use client";

// The calendar, resolved on the device.
//
// WHY THIS IS A CLIENT COMPONENT, and why it must stay one.
//
// Under `output: "export"` there is no server. A server component answers
// "what day is it" once, at build time, and the APK then shows the build day
// for the life of the install. This page also read `searchParams`, which the
// export forces empty, so on Android and iOS neither `?today=` nor month
// navigation ever reached it: /calendar was frozen on the build day AND the
// build month, and the only way to move it was to ship a new build.
//
// Today, the Bible tab and /prayers/today were all moved to the client date
// path in Beta 2.7. The calendar was the one that was not, and
// lib/calendar/__tests__/noFrozenDay.test.ts carried a named exemption saying
// so. That exemption is deleted with this file's arrival.
//
// The blocker recorded at the time was the verse teaser: it printed the
// appointed passage, which is read by `server-only` code with no filesystem on
// device, and unlike the Verse of the Day there is no bounded window to
// precompute because the reader can select ANY day. The teaser is gone. The
// readings band now shows citations and a link, which is what the sticky day
// panel and the Bible tab's appointed-readings block already do deliberately.
//
// Everything else here is pure computation over bundled JSON, and
// lib/calendar/useChurchDay.ts already imports exactly these functions into
// the client for ChurchTodayRail, so the corpus chunk is already loaded by the
// time a reader reaches this screen. Nothing here touches the network.

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import {
  commemorationsOn,
  fastingStatus,
  monthGrid,
  paschaInfo,
  paschaReckoningFor,
  dayReadings,
  readingsOptionsFor,
} from "@/lib/calendar/orthodox";
import { useToday } from "@/lib/calendar/useToday";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useCourseOrder } from "@/lib/calendar/useChurch";
import { CalendarSkeleton } from "@/components/calendar/CalendarSkeleton";
import { PhoneCalendar } from "@/components/calendar/PhoneCalendar";
import { DayEnd } from "@/components/onboarding/DayFrame";
import type { DrawnDay } from "@/lib/calendar/serverDay.server";

type CalStyle = "new" | "old";

function parseMonthParam(m: string | null, fallback: Date) {
  if (m) {
    const match = m.match(/^(\d{4})-(\d{1,2})$/);
    if (match) {
      const y = parseInt(match[1], 10);
      const mo = parseInt(match[2], 10) - 1;
      if (Number.isInteger(y) && y >= 1900 && y <= 2200 && mo >= 0 && mo <= 11) {
        return { year: y, month: mo };
      }
    }
  }
  return { year: fallback.getUTCFullYear(), month: fallback.getUTCMonth() };
}

function parseDayParam(d: string | null): Date | null {
  if (!d) return null;
  const m = d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return null;
  const dt = new Date(
    Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10), 12),
  );
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/**
 * `drawn` is the day the website's own page was drawn for, on this visit
 * (lib/calendar/serverDay.server.ts); none in the apps.
 */
export function CalendarClient({ drawn = null }: { drawn?: DrawnDay | null }) {
  const params = useSearchParams();
  // The reader's own local day. Null where the page is drawn on the server
  // and while it is taken over, which is the whole point: a value baked at
  // build time is the bug this component exists to fix. Until it is known the
  // website shows the day it drew the page for, and only to a reader whose
  // day that is (otherDayPrepaint, and `data-calendar-drawn` in globals.css).
  const own = useToday();
  const today = useMemo(() => own ?? parseDayParam(drawn?.day ?? null), [own, drawn?.day]);
  const [ownStyle] = useCalendarStyleDefault();
  const persistedStyle = own ? ownStyle : (drawn?.style ?? ownStyle);
  const order = useCourseOrder();

  // The URL wins when it names a reckoning; a link someone shared (or
  // StyleToggleLink.tsx's own links, which always name one) is never turned
  // over by the reader's remembered default.
  const styleParam = params?.get("style") ?? null;
  const style: CalStyle =
    styleParam === "old"
      ? "old"
      : styleParam === "new"
        ? "new"
        : persistedStyle === "old"
          ? "old"
          : "new";

  const mParam = params?.get("m") ?? null;
  const dParam = params?.get("d") ?? null;

  const view = useMemo(() => {
    if (!today) return null;
    // useToday already hands back the reader's local day mapped to UTC noon
    // (startOfDayLocal), which is the frame every lookup here expects. Do not
    // re-normalise it: useChurchDay consumes it raw for the same reason.
    const day = today;
    const { year, month } = parseMonthParam(mParam, day);
    const selectedDay =
      parseDayParam(dParam) ??
      (day.getUTCFullYear() === year && day.getUTCMonth() === month
        ? day
        : new Date(Date.UTC(year, month, 1, 12)));
    // All three take the civil day, as useChurchDay hands it to them: the
    // readings follow the Paschal cycle, which both calendars keep on the
    // same day, and the commemorations and the fast each move only their
    // fixed dates themselves. The official calendar's list
    // answers a New Calendar reader (1.6); an Old Calendar reader is not
    // handed it (readingsOptionsFor), and which readings they should be shown
    // is still an editorial question.
    const selectedAppointed = dayReadings(selectedDay, readingsOptionsFor(style, order));
    // The Pascha the reader keeps on this calendar: the Western for the Orthodox Church of Finland on the New.
    const reckoning = paschaReckoningFor(order, style);
    return {
      day,
      year,
      month,
      selectedDay,
      selectedCommemorations: commemorationsOn(selectedDay, style),
      selectedFast: fastingStatus(selectedDay, style, reckoning),
      pascha: paschaInfo(day, reckoning),
      grid: monthGrid(year, month, day, style, reckoning),
      selectedRefs: selectedAppointed.readings,
      selectedOrdinary: selectedAppointed.ordinary,
      selectedCommemoration: selectedAppointed.commemoration,
      selectedSource: selectedAppointed.source,
    };
  }, [today, mParam, dParam, style, order]);

  if (!view) return <CalendarSkeleton />;

  // When the calendar is today's step of a reader's first week (the Church's year on a day whose
  // lead has no page of its own, or "Fasts and feasts"), the day's end: Done for today, and then
  // the day kept, at the end of the calendar's own column. It draws nothing for any other reader.
  const dayEnd = <DayEnd className="mt-12" />;

  // One calendar at every width since 2.1 (PhoneCalendar.tsx, widened on a
  // computer): the computer's own page told the day twice, a feast card and
  // the readings over the month and the same day again beside it.
  const calendar = (
    <PhoneCalendar
      style={style}
      mParam={mParam}
      dParam={dParam}
      today={view.day}
      year={view.year}
      month={view.month}
      selectedDay={view.selectedDay}
      grid={view.grid}
      commemorations={view.selectedCommemorations}
      fast={view.selectedFast}
      readings={view.selectedRefs}
      ordinary={view.selectedOrdinary}
      commemorationReadings={view.selectedCommemoration}
      source={view.selectedSource}
      pascha={view.pascha}
      end={dayEnd}
    />
  );
  return (
    <div className="relative">
      {/* A reader whose day is not the drawn one is not shown it, and sees the outline in its place until their own
          day is known: with nothing there the page stood empty for a second on a slow phone (2026-12-26). */}
      {own ? null : (
        <div aria-hidden className="calendar-waits absolute inset-x-0 top-0">
          <CalendarSkeleton />
        </div>
      )}
      <div data-calendar-drawn={own ? undefined : ""}>{calendar}</div>
    </div>
  );
}

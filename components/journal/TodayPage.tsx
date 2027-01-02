"use client";

import { useMemo, type ReactNode } from "react";

import { T } from "@/components/i18n/T";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DayPlate } from "@/components/journal/DayPlate";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useChurchDayAtOnce } from "@/lib/calendar/useChurchDay";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { dayFace } from "@/lib/journal/dayFace";
import { useSpace } from "@/lib/onboarding/useSpace";
import { useIsNative } from "@/lib/platform/native";

/** Whom a day is of, then its fast, on one line parted by middle dots. The names are the calendar's own, in English in every language. */
export function DayNames({ before, names, fast }: { /** What the line begins with: the date. */ before?: string | null; names: readonly string[]; fast: string | null }) {
  return (
    <>
      {before}
      {names.map((name, i) => (
        <span key={name}>
          {before || i ? " · " : null}
          {/* "St." never stands at a line's end without its name. */}
          <span lang="en" dir="ltr">
            {name.replace(/\b(Sts?\.) /g, "$1\u00a0")}
          </span>
        </span>
      ))}
      {fast ? `${before || names.length ? " · " : ""}${fast}` : null}
    </>
  );
}

/**
 * Today's page (1.9, docs/1.9-build/JOURNAL.md; drawn new for N13 of the update notes): the head of the journal is the day
 * itself. The journal's name and what is in it, the date, its feast or saints and its fast, and beside them whom the day is
 * of (lib/journal/dayFace.ts), as Today shows them; then the one way to write (`children`).
 *
 * What there is to write about, today's readings first, stood here in a card that filled the first screen and put what had
 * been written before under the fold. It is where it is asked for now: on the page with nothing on it yet
 * (components/journal/BeginFrom.tsx).
 *
 * The day is known in the first frame (useChurchDayAtOnce), so nothing under it moves as a reader arrives; on the server, and
 * in the frame before a page opened by its address wakes, its room is kept and no date is baked in.
 */
export function TodayPage({ line, children }: { /** What is in the journal, in one quiet line. */ line: string | null; children?: ReactNode }) {
  const { t, locale } = useTranslate();
  // No fast set on a Catholic's or a Protestant's day (lib/onboarding/road.ts, fastApplies).
  const { fastApplies } = useSpace();
  const day = useChurchDayAtOnce();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const native = useIsNative();
  const face = useMemo(() => (day ? dayFace(day, style, reckoning, native, true) : null), [day, style, reckoning, native]);

  const date = (() => {
    if (!day) return "";
    try {
      // The reader's own day, held at noon in UTC (lib/calendar/useToday.ts): said in UTC, or it is tomorrow in New Zealand.
      return new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(day.today);
    } catch {
      return "";
    }
  })();
  const fasting = fastApplies && !!day && (day.fast.kind === "strict" || day.fast.kind === "wine-oil" || day.fast.kind === "fish" || day.fast.kind === "fast" || day.fast.kind === "meat-free");
  const fast = fasting && day ? t(`calendar.fast.${day.fast.ruleId}.label`) : null;

  return (
    <header data-journal-today="" data-tour="journal-today">
      {/* On a phone the day stands beside the journal's name and the date. In the column a tablet and a computer give it,
          under the name, beside the date. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4">
        <div className="md:col-span-2">
          <h1 id="journal-title" className="text-title leading-[1.12] text-ink">
            <T k="journal.title" />
          </h1>
          <p data-journal-count="" className="ui-line mt-1 min-h-[21px]">
            {/* A count, a word and a date: one run, so none of them trades places with another in Arabic or Urdu. */}
            <bdi>{line}</bdi>
          </p>
        </div>
        <div className="row-start-2 self-end pt-4">
          <p id="journal-today" className="font-sans text-body font-semibold leading-[1.25] text-ink">
            {date}
          </p>
          {face?.names.length || fast ? (
            <p data-journal-today-line="" className="ui-line mt-0.5">
              <DayNames names={face?.names ?? []} fast={fast} />
            </p>
          ) : null}
        </div>
        <DayPlate number={day?.today.getUTCDate() ?? null} picture={face?.picture ?? null} large className="col-start-2 row-span-2 row-start-1 md:row-span-1 md:row-start-2 md:mt-4" />
      </div>
      {children}
    </header>
  );
}

"use client";

import Link from "next/link";
import { useMemo } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useToday } from "@/lib/calendar/useToday";
import { dateLocale } from "@/lib/i18n/deviceDates";
import type { Saint } from "@/lib/saints/saints";
import { weekSaints, type WeekDay } from "@/lib/saints/week";

import { SaintIcon } from "./SaintIcon";

/** The coming week's saints on the reader's own calendar (lib/saints/week.ts); none until the reader's day is known. */
export function useWeekSaints(saints: readonly Saint[], todaySlug: string | null): WeekDay[] {
  const today = useToday();
  const [style] = useCalendarStyleDefault();
  return useMemo(() => (today ? weekSaints(saints, today, style, todaySlug) : []), [today, style, saints, todaySlug]);
}

/**
 * The Saints page's second layer: the coming week on the house's rail (components/ui/ScrollRail.tsx: it opens at the
 * page's edge, fades where it goes on, has arrows for a mouse, and Back finds it where the reader left it). Each day is
 * named once, over its saints, in the reader's language. The icon carries into the saint's page (SaintIcon's
 * data-carry).
 */
export function WeekShelf({ week }: { week: readonly WeekDay[] }) {
  const { t, locale } = useTranslate();
  if (week.length === 0) return null;
  const weekday = new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long" });
  return (
    <div className="mt-10" data-saints-week="">
      <p className="mb-3 font-sans text-caption font-semibold text-paper/55">{t("widget.thisWeek")}</p>
      <ScrollRail as="ul" label={t("widget.thisWeek")} snap className="-mx-5" trackClassName="gap-6 px-5 scroll-px-5 pb-1">
        {week.map(({ day, saints }) => (
          <li key={day.toISOString()} className="flex flex-col" data-week-day="">
            <p className="mb-2 font-sans text-caption font-medium text-paper/70">{weekday.format(day)}</p>
            <ul className="flex gap-3">
              {saints.map((saint) => (
                <li key={saint.slug} className="w-[96px]">
                  <Link href={`/saints/${saint.slug}`} prefetch={false} className="press-card block rounded-lg text-start">
                    <SaintIcon saint={saint} size="md" />
                    <span lang="en" dir="ltr" className="mt-2 block font-sans text-caption font-semibold leading-snug text-paper rtl:text-right">
                      {saint.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ScrollRail>
    </div>
  );
}

"use client";

import Link from "next/link";

import type { HistoryEventMeta } from "@/lib/history/events";
import { eventPicture } from "@/lib/history/media";
import { isNativeClient } from "@/lib/platform/native";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivingImage } from "@/components/ui/ArrivingImage";

/** Remembered, and not kept: these three stand with their date alone until Theology has its words for them. */
const DATE_ALONE: readonly string[] = ["great-schism-1054", "sack-of-constantinople-1204", "fall-of-constantinople"];

/**
 * This day in Church history (1.9, U9; his yes of 2026-11-09 to "one card
 * under the day's saints, with the event's picture, on the days an event
 * falls on exactly"): a band in the Church's day, the saint's band's own
 * shape, with the event's picture where the saint's face stands. The day is
 * found by lib/history/onThisDay.ts; on most days there is none, and nothing
 * is drawn.
 *
 * The date line says "commemorated today" for a day the Church keeps (the
 * Prayers page's card has always said so), and the picture carries its
 * credit, as the Seven Councils' pictures do on Theology; the event's page
 * prints it whole under its plate.
 */
export function HistoryDayBand({ event }: { event: HistoryEventMeta }) {
  const { t } = useTranslate();
  const picture = eventPicture(event, isNativeClient());
  const kept = event.calendar && event.calendar.basis !== "gregorian" && !DATE_ALONE.includes(event.slug);
  return (
    <Link
      href={`/history/${event.slug}`}
      data-today-band="history"
      className="ui-card press-card relative block w-full overflow-hidden p-0 text-start sm:min-h-[168px]"
    >
      {picture ? (
        <>
          {/* On a phone the picture stands over its words, wide: beside them a long word ran onto it ("Excommunications", up to Christ's hand). */}
          <span aria-hidden className="pointer-events-none relative block aspect-[3/2] overflow-hidden sm:absolute sm:inset-y-0 sm:end-0 sm:aspect-auto sm:w-[54%]">
            {picture.preview ? (
              <span className="absolute inset-0 scale-110 bg-cover bg-center blur-md" style={{ backgroundImage: `url(${picture.preview})` }} />
            ) : null}
            <ArrivingImage
              src={picture.src}
              title={picture.credit}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: picture.focus ?? "50% 35%" }}
            />
          </span>
          <span aria-hidden className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-night-deep from-[54%] to-transparent to-[78%] sm:block rtl:bg-gradient-to-l" />
        </>
      ) : null}
      <span className={picture ? "relative block break-words p-5 sm:max-w-[58%]" : "relative block break-words p-5"}>
        <span className="ui-line block">{t("study.history.onThisDay")}</span>
        <span className="ui-heading mt-1 block">{event.title}</span>
        <span className="ui-line mt-1 block">
          {event.displayDate}
          {kept ? ` ${t("study.commemoratedToday")}` : null}
        </span>
      </span>
    </Link>
  );
}

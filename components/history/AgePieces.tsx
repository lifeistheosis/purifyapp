// What the pages of Orthodox History share (2.2, N16): a picture in its frame, the years of an age, and an event as a row.
// Server-safe: nothing here asks the device, so the pages are written whole for the website and the apps alike.

import Link from "next/link";
import type { CSSProperties } from "react";

import { T } from "@/components/i18n/T";
import { NewFirst, NewGlow } from "@/components/library/NewMarks";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Church } from "@/components/ui/icons/Church";
import { ageYears, eventCarry, smallCut } from "@/lib/history/ages";
import type { Era, HistoryEventMeta } from "@/lib/history/events";
import { historyMediaSrc } from "@/lib/history/media";
import { TILE_PREVIEW } from "@/lib/history/tilePreviews";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

import "./ages.css";

/**
 * A picture in its frame. Until it comes, and with no signal, the frame holds the same picture a few pixels wide (its
 * preview), so it is never an empty box and nothing round it moves. One on the first screen comes with its page and is
 * never lazy, which is what lets the page wait for it; one further down arrives whole as the reader nears it.
 *
 * It says nothing of itself: the words of its door stand beside it, and the event's own page describes the whole picture.
 */
export function Plate({
  avif,
  fallback,
  preview,
  focus,
  carry,
  lands = false,
  first = false,
  lead = false,
  className,
}: {
  avif: string;
  /** The same picture for what cannot read AVIF (iOS 15). */
  fallback: string;
  preview?: string;
  focus?: string;
  /** What it is called as it goes to the page it opens (lib/ui/routeMotion.ts). */
  carry?: string;
  /** The same picture, tapped on the page before, comes to rest here. */
  lands?: boolean;
  /** On the first screen of a phone: it comes with the page. */
  first?: boolean;
  /** The page's largest picture, asked for before the others. */
  lead?: boolean;
  className: string;
}) {
  const style: CSSProperties | undefined =
    preview || focus
      ? { ...(preview ? { backgroundImage: `url("${preview}")` } : {}), ...(focus ? ({ "--focus": focus } as CSSProperties) : {}) }
      : undefined;
  const src = historyMediaSrc(fallback, IS_STATIC_EXPORT);
  return (
    <span data-carry={carry} data-carry-into={lands ? carry : undefined} className={`history-plate ${className}`} style={style}>
      <picture>
        <source type="image/avif" srcSet={historyMediaSrc(avif, IS_STATIC_EXPORT)} />
        {first ? (
          // eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are.
          <img src={src} alt="" decoding="async" fetchPriority={lead ? "high" : undefined} />
        ) : (
          <ArrivingImage src={src} loading="lazy" decoding="async" />
        )}
      </picture>
    </span>
  );
}

/** "313–431"; and of the last age, which has no end yet, "Since 1917". */
export function AgeYears({ era }: { era: Era }) {
  const { from, to } = ageYears(era);
  return to ? (
    <span dir="ltr">
      {from}–{to}
    </span>
  ) : (
    <T k="study.history.succession.since" replacements={{ year: from }} />
  );
}

/** An event's date. Its account is in English for now, so its title and its date say so and run left to right. */
export function EventDate({ event }: { event: HistoryEventMeta }) {
  return (
    <NewFirst href={`/history/${event.slug}`}>
      <span lang="en" dir="ltr">
        {event.displayDate}
      </span>
    </NewFirst>
  );
}

/** An event as a row: its picture, its title whole, its date. A tap opens its account, and the picture goes with it. */
export function EventRow({ event, first = false }: { event: HistoryEventMeta; first?: boolean }) {
  return (
    <Link href={`/history/${event.slug}`} className="ui-row history-event">
      <NewGlow href={`/history/${event.slug}`} />
      {event.media ? (
        <Plate
          avif={`${smallCut(event.slug)}.avif`}
          fallback={`${smallCut(event.slug)}.webp`}
          preview={TILE_PREVIEW[`small/${event.slug}`]}
          carry={eventCarry(event.slug)}
          first={first}
          className="history-event-picture"
        />
      ) : (
        // No free picture of it is known: a church, drawn, so its words begin where the others' do.
        <span aria-hidden className="history-event-picture history-event-mark">
          <Church size={28} />
        </span>
      )}
      <span className="ui-words">
        <span lang="en" dir="ltr" className="history-event-name">
          {event.title}
        </span>
        <small>
          <EventDate event={event} />
        </small>
      </span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </Link>
  );
}

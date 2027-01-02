// What the pages of Orthodox History share (2.2, N16): a picture in its frame, the years of an age, and an event as a row.
// Server-safe: nothing here asks the device, so the pages are written whole for the website and the apps alike.

import Link from "next/link";
import type { ComponentProps } from "react";

import { T } from "@/components/i18n/T";
import { NewFirst, NewGlow } from "@/components/library/NewMarks";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Church } from "@/components/ui/icons/Church";
import { ageYears, eventCarry, smallCut } from "@/lib/history/ages";
import type { Era, HistoryEventMeta } from "@/lib/history/events";
import { historyMediaSrc } from "@/lib/history/media";
import { TILE_PREVIEW } from "@/lib/history/tilePreviews";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

import { Framed } from "./Framed";

import "./ages.css";

/** A picture of the history in its frame (Framed.tsx), by its address in public/: the apps ask the website for it. */
export function Plate({ avif, fallback, ...more }: Omit<ComponentProps<typeof Framed>, "avif" | "src"> & { avif: string; fallback: string }) {
  return <Framed {...more} avif={historyMediaSrc(avif, IS_STATIC_EXPORT)} src={historyMediaSrc(fallback, IS_STATIC_EXPORT)} />;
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

"use client";

// One event on the timeline's line (1.7, the owner's note 20 of 2026-10-16).
//
// A row, not a card: no box, no category chips, no certainty label. Its date
// and place, its title in Lora, a two-line preview in DM Sans, and its drawn
// mark on the one line (components/ui/icons/TimelineNode.tsx). The whole row
// is the tap target.
//
// It is a real link to the event's page, so the website's timeline links
// every account for a search engine and a reader without script. A plain tap
// is caught and handed to the timeline instead: on a phone it opens the
// event's peek sheet (its picture, its summary and the way to the full
// account), on a computer it chooses the event for the rail beside the line.
// A modified click (a new tab) is left to the browser.
//
// With its picture (1.9, the owner's pick for the timeline, "a mix of A and
// B": "the prominent historical events, we're gonna make it big like A, but
// for smaller ones, do B", and pictures for everyone). An era-defining event
// (importance 1, as the registry ranks them) carries its picture large over
// its words; a major or notable one, small beside them (EventThumb). Still a
// row on the line, the whole of it the tap target; no picture, no frame.

import Link from "next/link";
import type { MouseEvent } from "react";

import { EventThumb } from "@/components/history/EventThumb";
import { NewFirst, NewGlow } from "@/components/library/NewMarks";
import { TimelineNode } from "@/components/ui/icons/TimelineNode";
import { cn } from "@/lib/cn";
import type { HistoryEventMeta } from "@/lib/history/events";

export function EventRow({
  event,
  selected = false,
  onOpen,
  tour,
}: {
  event: HistoryEventMeta;
  /** Chosen beside the rail on a computer: its mark is filled (aria-current). */
  selected?: boolean;
  onOpen?: (slug: string) => void;
  /** The tour's mark (data-tour), on the one row a release's tour lights. */
  tour?: string;
}) {
  const major = event.importance === 1;

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!onOpen || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpen(event.slug);
  }

  return (
    <li
      id={`event-${event.slug}`}
      data-event-slug={event.slug}
      data-tour={tour}
      aria-current={selected ? "true" : undefined}
      className="history-cv relative ps-7"
    >
      {/* Level with the date line: the link's 14px of padding and half the
          caption's 18px line, less half the 13px mark. */}
      <span className="history-node absolute start-0 top-4" data-major={major ? "" : undefined}>
        <TimelineNode kind={major ? "major" : "event"} />
      </span>
      <Link
        href={`/history/${event.slug}`}
        onClick={onClick}
        className={cn(
          "tap-press relative -mx-2 block min-h-16 rounded-[12px] px-2 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper",
          "hover:bg-paper/[0.03] motion-safe:transition-colors",
        )}
      >
        <NewGlow href={`/history/${event.slug}`} />
        {major ? (
          <EventThumb event={event} frame="wide" frameClassName="mb-3 aspect-[16/10] w-full rounded-[14px]" sizes="(min-width: 768px) 560px, 92vw" />
        ) : null}
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-sans text-caption font-semibold text-paper/60 tabular-nums">
              <NewFirst
                href={`/history/${event.slug}`}
                facts={[
                  <span key="when" lang="en" dir="ltr">{event.displayDate}</span>,
                  event.region ? <span key="where" lang="en" dir="ltr" className="font-normal text-paper/50">{event.region}</span> : null,
                ]}
              >
                <span lang="en" dir="ltr">
                  {event.displayDate}
                  {event.region ? <span className="font-normal text-paper/50"> · {event.region}</span> : null}
                </span>
              </NewFirst>
            </p>
            <h3 lang="en" dir="ltr" className="mt-1 text-lede leading-snug text-paper md:text-title-sm rtl:text-right">{event.title}</h3>
            <p lang="en" dir="ltr" className="mt-1 line-clamp-2 font-sans text-detail leading-[1.55] text-paper/65 rtl:text-right">{event.preview}</p>
          </div>
          {major ? null : <EventThumb event={event} frame="square" frameClassName="mt-1 size-16 shrink-0 rounded-[12px]" sizes="64px" />}
        </div>
      </Link>
    </li>
  );
}

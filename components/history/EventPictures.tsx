"use client";

// The head picture of an event's page, and its more pictures (1.7).
//
// Every reader's, all of it (1.9, the owner's words of 2026-11-06: "I want
// images on for everyone", always in full dress): the picture moving,
// slowly, inside its frame (only with the app's motion on). Until 1.9 the
// motion and the more pictures were Immersive History, Plus's; Plus's history
// is now the Thread (components/history/EventThread.tsx).
//
// An event with more than one picture shows them in one sideways row (his
// word, 2026-12-02, on the Fall of Constantinople's "11 more pictures": "make
// the images scrollable from left to right and make it have a haptic feedback
// on mobile and make it the users dedicated platform"). Until then the head
// picture stood alone and the rest waited in a sheet behind a row. Now:
//  - the head picture first, then the rest, each whole and the same height,
//    the next one showing at the edge, so the row says it goes on;
//  - on a phone, a swipe, settling on one picture at a time, and the house's
//    click in the hand as each one comes to the middle, in the apps
//    (ScrollRail's ticks, lib/ui/scrollTicks.ts; a browser has none, as
//    everywhere on the website);
//  - on a computer, the trackpad's sideways swipe, the arrows at the row's
//    ends on a pointer, and Tab from picture to picture, each brought into
//    view as it is reached;
//  - Back finds the row where the reader left it (ScrollRail's kept sweep).
//
// The addresses are decided on the server (lib/history/media.ts), so the
// first paint and the hydrated page agree.

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ScrollRail } from "@/components/ui/ScrollRail";
import type { EventPicture } from "@/lib/history/media";

import { EventPlate } from "./EventPlate";

/** The row's height: a phone's width in pictures of about 4:3, a computer's held to 460px. */
const STRIP_HEIGHT = "clamp(200px, 62vw, 460px)";

export function EventPictures({
  picture,
  gallery,
  carry,
  className,
}: {
  picture: EventPicture | null;
  gallery: EventPicture[];
  /** What the head picture is called on the page it was tapped on (lib/history/ages.ts, eventCarry). */
  carry?: string;
  className?: string;
}) {
  const { t } = useTranslate();
  const all = [...(picture ? [picture] : []), ...gallery];

  if (!all.length) return null;
  if (all.length === 1 && picture) {
    return (
      <div className={className}>
        <EventPlate picture={picture} carry={carry} pan priority />
      </div>
    );
  }

  return (
    <div data-event-pictures="" className={className}>
      <ScrollRail
        label={t("study.history.pictures")}
        ticks
        // The arrows move one picture at a time, and no fade lies over the picture the row has settled on.
        byItem
        fade="from-transparent"
        // Out to the phone's edges, so a picture slides in from the screen's side; within the column from md.
        className="-mx-5 md:mx-0"
        trackClassName="snap-x snap-mandatory gap-3 px-5 scroll-px-5 [&>*]:snap-start md:px-0 md:scroll-px-0"
      >
        {all.map((p, i) => (
          <EventPlate
            key={p.src}
            picture={p}
            strip={STRIP_HEIGHT}
            carry={i === 0 ? carry : undefined}
            pan={i === 0}
            priority={i === 0}
            // Reached by Tab, one picture at a time, and brought into view as it is.
            className="rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            tabIndex={0}
            label={t("study.history.pictureOf", { index: i + 1, total: all.length })}
          />
        ))}
      </ScrollRail>
    </div>
  );
}

"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";

import { WorkCover } from "@/components/covers/WorkCover";
import { NewGlow, NewUntilOpened } from "@/components/library/NewMarks";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { cn } from "@/lib/cn";
import { arrive, awaitArrival, movePageUntil } from "@/lib/ui/inPageMove";
import type { Progress } from "@/lib/reading/progress";
import { cardHref, type Card, type TileCard } from "@/lib/reading/select";

type T = (key: string, replacements?: Record<string, string | number>) => string;

/** "12 min", "2 h 15 min": the house's 180 words a minute. */
export function readingTime(minutes: number, t: T): string {
  if (minutes < 60) return t("today.minRead", { count: minutes });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? t("reading.work.hours", { h }) : t("reading.work.hoursMinutes", { h, m });
}

/** A card's quiet line: how long, and "Selections" for an excerpt. */
export function cardMeta(card: Pick<Card, "minutes" | "selections">, t: T): string {
  return [card.selections ? t("reading.work.selections") : null, readingTime(card.minutes, t)].filter(Boolean).join(" · ");
}

/**
 * Where a book begun picks up, as its card in Continue reading says it and its row in Your books (2.0):
 * the chapter by the work's own name (r3-29 A); a reading kept before it by its place; a one-section
 * work, whose one chapter is its title and on its cover already, by the time left (the review of
 * 2026-12-03); else how long it is.
 */
export function continueLine(
  card: Pick<Card, "minutes" | "selections">,
  place: { i?: number; of?: number; pill?: Progress["pill"]; share?: number },
  t: T,
  sayPill: (pill: NonNullable<Progress["pill"]>) => string,
): string {
  const { i, of, pill, share } = place;
  if (of === 1) {
    return share !== undefined && share < 1 && card.minutes > 0
      ? t("bible.minLeft", { min: Math.max(1, Math.round(card.minutes * (1 - share))) })
      : cardMeta(card, t);
  }
  if (pill) return sayPill(pill);
  if (i !== undefined && of) return t("saints.sectionOf", { n: i + 1, total: of });
  return cardMeta(card, t);
}

/** What a row says as the room's list takes its place (lib/ui/inPageMove.ts, arrive). */
export const SEE_ALL_ARRIVED = "reading-see-all";

/**
 * A See all that is the room's own list ("?length=under20") opens in place,
 * moved as a page switch is (1.9, the owner's ruling of 2026-11-13: an
 * in-page change that moves content moves as a page switch does). It was the
 * router's: a soft visit to the same page, and a fifth of a second later the
 * room turned into its list in one frame (Gate 4: 51% of the change in one
 * frame at 195ms, online and offline). Now the address changes inside the
 * move, and the screen as it stood is
 * held until the list is in the page: the rows leave as it comes (their
 * layout effect's clean-up says so), and the two cross-fade. With motion
 * reduced the list is there at once and still (movePageUntil).
 */
export function openListInPlace(e: MouseEvent<HTMLAnchorElement>, href: string): void {
  if (!href.startsWith("?") || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  // A state of null, not the router's own: with it the router hears the address and the room reads it (its own writes pass the router's state so it is not told).
  movePageUntil(() => window.history.pushState(null, "", href), awaitArrival(SEE_ALL_ARRIVED));
}

/** Whether a row is about to be seen, so its covers load before they are swiped to. */
const RowNear = createContext(false);

/** For a picture on a row that is not a cover (a feeling's door): whether its row is near. */
export function useRowNear(): boolean {
  return useContext(RowNear);
}

/**
 * One row of the reading room (1.7, the owner's note 18: "browsing by
 * swiping through rows"): its name, a See all where the row is a cut of a
 * longer list, and the covers sideways (components/ui/ScrollRail.tsx: no
 * scrollbar, the row fades where it goes on, arrows for a mouse). On a
 * 390px phone three covers and the edge of a fourth show, so the row reads
 * as one to swipe. The heading is the row's h2 (set in Lora by the global
 * heading rule).
 *
 * Its covers' pictures are asked for once the row comes within a screen of
 * being seen, all of them and not only the three on screen (1.7.1: the owner
 * saw pictures arrive "sporadically" in the app). Chromium already loads a
 * lazy picture sideways in a row near the screen; this is for a web view
 * that waits until it is scrolled to. `eager` is a row at the top of the
 * room, whose pictures load with the page.
 */
export function CoverRow({
  id,
  title,
  seeAll,
  eager = false,
  children,
  className,
  bleed = "page",
}: {
  id: string;
  title: ReactNode;
  /**
   * How far the row runs past its column: to the page's edges (its padding,
   * 20 and then 32 pixels), or to a window's (a sheet's 16). A page's bleed in
   * a window ran 16 pixels past both its edges on a computer, and the window
   * scrolled sideways (About this book, 2026-11-29).
   */
  bleed?: "page" | "sheet";
  /** Where the whole list is: the room's search, filtered. */
  seeAll?: string;
  /** A row the room opens on: its pictures load at once. */
  eager?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const { t } = useTranslate();
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(eager);
  useEffect(() => {
    const el = section.current;
    if (near || !el || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(
      (seen) => {
        if (seen.some((e) => e.isIntersecting)) {
          setNear(true);
          watch.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [near]);
  // The rows go in the change that draws the room's list: a See all's move is held until then.
  useLayoutEffect(() => () => arrive(SEE_ALL_ARRIVED), []);
  return (
    <RowNear.Provider value={near}>
      <section ref={section} aria-labelledby={`row-${id}`} data-reading-row={id} data-near={near ? "" : undefined} className={cn("mt-9 md:mt-11", className)}>
        <div className="flex items-baseline justify-between gap-4">
          <h2 id={`row-${id}`} className="min-w-0 text-[19px] font-semibold leading-tight tracking-[-0.01em] text-paper md:text-title-sm">
            {title}
          </h2>
          {seeAll ? (
            <Link
              href={seeAll}
              prefetch={false}
              onClick={(e) => openListInPlace(e, seeAll)}
              className="tap-press hit-44 inline-flex shrink-0 items-center gap-0.5 font-sans text-detail font-medium text-paper/60 hover:text-paper"
            >
              {t("common.seeAll")}
              <ChevronRight size={14} className="rtl:-scale-x-100" />
            </Link>
          ) : null}
        </div>
        <ScrollRail
          as="ul"
          label={typeof title === "string" ? title : undefined}
          snap
          className={bleed === "sheet" ? "-mx-4 mt-3.5" : "-mx-5 mt-3.5 md:-mx-8"}
          // pb-7 -mb-6: room under the row for the shade the feelings' doors
          // cast (24px), which the row cut at a hard line; taken back below,
          // in the gap before the next row, so nothing moves (build 89 note 13).
          trackClassName={
            bleed === "sheet"
              ? "-mb-6 gap-2.5 px-4 scroll-px-4 pb-7"
              : "-mb-6 gap-2.5 px-5 scroll-px-5 pb-7 md:gap-3.5 md:px-8 md:scroll-px-8"
          }
        >
          {children}
        </ScrollRail>
      </section>
    </RowNear.Provider>
  );
}

/**
 * A book on a row: its cover, then one or two quiet lines (what the row
 * names it, how long it is). The whole tile is the link, named by the title
 * and the author; the cover itself is hidden from assistive technology.
 *
 * The cover waits for its picture in the page's own colour and arrives whole
 * (1.8, the owner's note 13 of build 80: the room's pictures popped in), so a
 * row fills with posters and never with grey boxes that pictures land on
 * (components/covers/WorkCover.tsx, `hold`).
 */
export function CoverTile({
  card,
  href,
  label,
  meta,
  progress,
  priority,
  underNew = false,
}: {
  card: TileCard;
  href?: string;
  /** The row's name for it: a passion, "Book 8". */
  label?: string;
  meta?: string;
  /** How far the reader is, from 0 to 1, drawn as a thin track under the cover. */
  progress?: number;
  priority?: boolean;
  /** In the row headed "New in 2.1", which has said the word for all of them. */
  underNew?: boolean;
}) {
  const { t } = useTranslate();
  const near = useContext(RowNear);
  const author = card.author ?? t("reading.work.anonymous");
  // The link's name: the cover that carries the words is hidden from assistive technology.
  const name = [card.title, author].join(", ");
  // After an English title, the reader's own word for an author not known ("Anonymous").
  const byTail = ["", author].join(", ");
  const factLine = cn("line-clamp-2 text-pretty font-sans text-caption text-paper/55", label ? "mt-0.5" : "mt-2");
  return (
    <li className="w-[112px] md:w-[148px]">
      {/* No prefetch: a row scrolled past would fetch every work, and on the
          website a work's page carries its whole text. */}
      <Link href={href ?? cardHref(card)} prefetch={false} className="press-card group block rounded-[6px]">
        {/* The link's name in its languages: the title English, the author English or the reader's "Anonymous". */}
        {card.author ? (
          <span className="sr-only" lang="en" dir="ltr">
            {name}
          </span>
        ) : (
          <span className="sr-only">
            <span lang="en" dir="ltr">{card.title}</span>
            {byTail}
          </span>
        )}
        {/* New in this update (build 102 note 5): the outline round the cover, the word under it, never laid over the picture. */}
        <span className="relative block rounded-[6px]">
        <WorkCover
          title={card.title}
          author={author}
          authorLang={card.author ? "en" : null}
          iconUrl={card.cover?.src}
          focusY={card.cover?.focusY}
          crop={card.cover?.crop}
          size="row"
          priority={priority}
          eager={near}
          hold="self"
        />
          <NewGlow href={href ?? cardHref(card)} />
        </span>
        {progress !== undefined ? (
          <span aria-hidden className="mt-2 block h-[2px] overflow-hidden rounded-full bg-paper/15">
            <span className="block h-full rounded-full bg-paper/80" style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }} />
          </span>
        ) : null}
        {label ? (
          <span data-tile-label="" className="mt-2 block truncate font-sans text-detail font-semibold text-paper/90">
            {label}
          </span>
        ) : null}
        {underNew ? (
          meta ? <span className={factLine}>{meta}</span> : null
        ) : (
          <NewUntilOpened href={href ?? cardHref(card)} className={factLine}>
            {meta}
          </NewUntilOpened>
        )}
      </Link>
    </li>
  );
}

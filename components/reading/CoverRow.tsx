"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode, type Ref } from "react";

import { BookPicture } from "@/components/covers/BookPicture";
import { NewGlow, NewUntilOpened } from "@/components/library/NewMarks";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { cn } from "@/lib/cn";
import type { Progress } from "@/lib/reading/progress";
import { cardHref, type Card, type TileCard } from "@/lib/reading/select";

import css from "./library.module.css";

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

/** Opens one of the Library's own lists ("?length=under20") in place of its front page (ReadingRoom). Null anywhere else, where a link is a link. */
export const OpenList = createContext<((href: string) => void) | null>(null);

/**
 * The tap on a door to one of the Library's own lists. It opens in place, moved as a page switch is (1.9, the owner's ruling
 * of 2026-11-13: an in-page change that moves content moves as a page switch does). The room turns into its list itself and
 * tells the router after: left to the router, it came when the router had heard, and on a slow phone in one frame.
 */
export function useOpenList(href: string | undefined): (e: MouseEvent<HTMLAnchorElement>) => void {
  const open = useContext(OpenList);
  return (e) => {
    if (!open || !href?.startsWith("?") || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(href);
  };
}

/** "See all", beside a shelf's name. */
export function SeeAll({ href }: { href: string }) {
  const { t } = useTranslate();
  const onClick = useOpenList(href);
  return (
    <Link href={href} prefetch={false} onClick={onClick} className="tap-press hit-44 inline-flex shrink-0 items-center gap-0.5 font-sans text-ui font-semibold text-quiet hover:text-ink">
      {t("common.seeAll")}
      <ChevronRight size={15} className="rtl:-scale-x-100" />
    </Link>
  );
}

/** Whether a row is about to be seen, so its covers load before they are swiped to. */
const RowNear = createContext(false);

/** For a picture on a row that is not a cover (a feeling's door): whether its row is near. */
export function useRowNear(): boolean {
  return useContext(RowNear);
}

/**
 * A shelf of the Library (N24; until then a row of posters, 1.7): its name, a See all where it is a cut of a longer list,
 * and its books standing on one fine line that stays while they are drawn along it. Two books and the edge of a third show
 * on a phone, at their pictures' own shape (components/covers/BookPicture.tsx), with the title, the writer and the time
 * under each, where a library has its shelf labels: every word whole, in the reader's own letters.
 *
 * Its pictures are asked for once the shelf comes within a screen of being seen, all of them and not only those on screen
 * (1.7.1: the owner saw pictures arrive "sporadically" in the app). Chromium already loads a lazy picture sideways in a row
 * near the screen; this is for a web view that waits until it is scrolled to. `eager` is a shelf at the top of the page,
 * whose pictures load with it.
 *
 * The councils' shelves, a feeling's page and More like this draw the same one.
 */
export function CoverRow({
  id,
  title,
  seeAll,
  eager = false,
  children,
  className,
  bleed = "page",
  over,
  at,
  going,
  drawn,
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
  /** Between the shelf's name and its books: the choice that decides which stand on it. */
  over?: ReactNode;
  /** The choice whose books stand on it, by its name. */
  at?: string;
  /** Those of the choice before, while they are drawn along it and away. */
  going?: Books | null;
  /** The shelf itself, for whoever draws it along (components/reading/TimeShelf.tsx). */
  drawn?: Ref<HTMLDivElement>;
}) {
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
  return (
    <RowNear.Provider value={near}>
      <section ref={section} aria-labelledby={`row-${id}`} data-reading-row={id} data-near={near ? "" : undefined} className={cn("mt-8 md:mt-10", className)}>
        <div className="flex items-baseline justify-between gap-4">
          <h2 id={`row-${id}`} className="ui-heading min-w-0">
            {title}
          </h2>
          {seeAll ? <SeeAll href={seeAll} /> : null}
        </div>
        {over}
        <Shelf ref={drawn} label={at ?? (typeof title === "string" ? title : undefined)} bleed={bleed} going={going ?? null}>
          {children}
        </Shelf>
      </section>
    </RowNear.Provider>
  );
}

type Books = { at: string; books: ReactNode };

/** The line the books stand on, and the books. */
function Shelf({ label, bleed, going, children, ref }: { label?: string; bleed: "page" | "sheet"; going: Books | null; children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  const standing: Books = { at: label ?? "", books: children };
  return (
    <div ref={ref} data-shelf="" data-drawn-along={going ? "" : undefined} className={cn(css.shelf, "-mx-5 mt-4", bleed === "page" && "md:-mx-8")}>
      {(going ? [going, standing] : [standing]).map((row) => (
        <div key={row.at} data-going={row === going ? "" : undefined} inert={row === going}>
          <ScrollRail as="ul" label={row.at || undefined} snap trackClassName={cn("items-start gap-4 px-5 scroll-px-5 pb-1", bleed === "page" && "md:gap-5 md:px-8 md:scroll-px-8")}>
            {row.books}
          </ScrollRail>
        </div>
      ))}
    </div>
  );
}

/**
 * A book on its shelf: its picture, then its title, who wrote it, and how long it is. The whole of it is the link.
 *
 * The picture's place waits for it in the page's own color (1.8, the owner's note 13 of build 80: the room's pictures
 * popped in), so a shelf fills with books and never with grey boxes that pictures land on.
 */
export function CoverTile({
  card,
  href,
  meta,
  underNew = false,
}: {
  card: TileCard;
  href?: string;
  meta?: string;
  /** In the row headed "New in 2.1", which has said the word for all of them. */
  underNew?: boolean;
}) {
  const { t } = useTranslate();
  const near = useContext(RowNear);
  const to = href ?? cardHref(card);
  return (
    <li className={css.tile}>
      {/* No prefetch: a shelf scrolled past would fetch every work, and on the website a work's page carries its whole text. */}
      <Link href={to} prefetch={false} className="press-card group block">
        {/* New in this update (build 102 note 5): the outline round the picture, the word among the small facts. */}
        <span className="relative block rounded-[10px]">
          <BookPicture title={card.title} cover={card.cover} eager={near} hold className={cn(css.standing, "w-full")} />
          <NewGlow href={to} />
        </span>
        <span lang="en" dir="ltr" className="mt-3 block text-balance font-sans text-ui font-semibold leading-[1.25] text-ink rtl:text-right">
          {card.title}
        </span>
        {card.author ? (
          <span lang="en" dir="ltr" className="ui-caption mt-1 block rtl:text-right">
            {card.author}
          </span>
        ) : (
          <span className="ui-caption mt-1 block">{t("reading.work.anonymous")}</span>
        )}
        {underNew ? (
          meta ? <span className="ui-caption block">{meta}</span> : null
        ) : (
          <NewUntilOpened href={to} className="ui-caption block">
            {meta}
          </NewUntilOpened>
        )}
      </Link>
    </li>
  );
}

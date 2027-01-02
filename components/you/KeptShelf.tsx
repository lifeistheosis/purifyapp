"use client";

// What you have kept, on the You tab (1.8): everything a reader keeps, by
// what it is. It was four numbers on four tiles (verses, paragraphs, notes,
// bookmarks) that did not open what they counted (lib/you/you.ts says how
// each went wrong), and then, in 1.8, a list of rows.
//
// Drawn as the owner's pick A of r3-25 draws it (note 71, "the Ladder, then
// the day"): a shelf of covers, each group wearing the newest thing in it
// (lib/you/covers.ts), its count in the corner, its name and that newest
// thing at its foot, and See all with the total over the shelf. Three stand
// across the screen; past three the shelf scrolls sideways
// (components/ui/ScrollRail.tsx). Each opens Saved on its group: verses, the
// writings of the Fathers, saints, prayers, readings and icons. The journal
// closes the shelf, with the reader's newest words on it.
//
// The journal's cover opens the journal for every reader: writing in it is
// free from 1.9 (docs/1.9-build/free-and-plus.md, plus.journal.keep), and
// what Plus adds keeps its own locks inside it. Until 2026-11-11 this cover
// still wore the Plus lock and opened the upgrade sheet, from the days when
// the whole journal was Plus's (build 93 note 9, the arbiter's fact 11). The
// counts are allowed: the rule of no figures is for prayer.

import Link from "next/link";
import { useMemo, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CoverArt } from "@/components/player/CoverArt";
import { savedSource, savedTitle } from "@/components/saved/kinds";
import { verseOf } from "@/components/saved/SavedRow";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { Star } from "@/components/ui/icons/Star";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { cn } from "@/lib/cn";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import type { LocaleCode } from "@/lib/i18n/locales";
import type { JournalItem } from "@/lib/journal/feed";
import { pageText, parsePage } from "@/lib/journal/page";
import type { SavedItem } from "@/lib/saved/feed";
import { saintNameOf } from "@/lib/saved/passages";
import { coverOf, subjectOf, type YouCover } from "@/lib/you/covers";
import { keptRows, type KeptGroup } from "@/lib/you/you";
import { useCoversVersion } from "@/lib/readAloud/useCovers";

/** Each group's name: the chip of Saved it opens. A closed map of literal keys. */
const GROUP_KEY: Record<KeptGroup, string> = {
  verses: "study.saved.verses",
  writings: "saved.filter.writings",
  saints: "study.saved.saints",
  prayers: "nav.prayers",
  readings: "saved.filter.readings",
  icons: "saved.filter.icons",
};

export function KeptShelf({
  feed,
  journal,
  verseLabel,
  quiet = false,
  grid = false,
  className,
}: {
  /** A computer: three across and every group shown, none past an edge; the page's own heading and rows say the rest. */
  grid?: boolean;
  /** With nothing kept, draw nothing, not the line on how to keep a verse (round 3 of the fifteen screens). */
  quiet?: boolean;
  feed: readonly SavedItem[];
  journal: readonly JournalItem[];
  /** "John 3:16" in the reader's language. */
  verseLabel: (book: string, chapter: number, verse: number) => string;
  className?: string;
}) {
  useCoversVersion();
  const { t } = useTranslate();
  const rows = useMemo(() => keptRows(feed), [feed]);
  const newestNote = journal[0] ?? null;
  // A page's own words, as the journal's list has them: its notebook, its tags and where a verse stands are kept in the same
  // text, as marks (lib/journal/page.ts). A note on a verse is its words alone.
  const newestWords = useMemo(() => {
    if (!newestNote?.record) return newestNote?.body ?? "";
    const page = parsePage(newestNote.body);
    return pageText(page, (b) => verseLabel(b.book, b.chapter, b.from)) || page.title;
  }, [newestNote, verseLabel]);
  const total = feed.length;

  /** The newest thing in a group, as its tile names it. */
  const nameOf = (item: SavedItem): string => {
    const v = verseOf(item);
    if (v) return verseLabel(v.book, v.chapter, v.verse);
    if (item.passage) return saintNameOf(item.passage.saintSlug);
    if (item.bookmark) {
      const b = item.bookmark;
      // Three across, the name of a work is all there is room for, and its cover is already its author's face.
      if (b.kind === "writing-section" && !grid) return [savedTitle(b), b.saintName].filter(Boolean).join(" · ");
      return savedTitle(b) || savedSource(b) || "";
    }
    return "";
  };

  const heading = (
    <p id="you-kept-title" role="heading" aria-level={2} className="font-sans text-caption text-paper/55">
      {t("you.kept.title")}
    </p>
  );

  if (rows.length === 0 && !newestNote) {
    if (quiet) return null;
    return (
      <section data-you-kept="" aria-labelledby="you-kept-title" className={className}>
        <div className="px-1">{heading}</div>
        <p className="mt-2.5 flex items-center gap-2.5 px-1 font-sans text-ui text-paper/70">
          <Star size={18} className="shrink-0 text-paper/55" />
          {t("saved.emptyLine")}
        </p>
      </section>
    );
  }

  const tiles = rows.map((r) => (
    <Tile
      key={r.group}
      href={`/saved?kind=${r.group}`}
      name={t(GROUP_KEY[r.group])}
      detail={nameOf(r.newest)}
      count={r.count}
      cover={coverOf(subjectOf(r.newest))}
      data={r.group}
      className={grid ? "w-auto" : undefined}
      whole={grid}
    />
  ));

  if (grid) return tiles.length ? <ul data-you-kept="" className={cn("grid grid-cols-3 gap-2.5", className)}>{tiles}</ul> : null;

  return (
    <section ref={IS_STATIC_EXPORT ? undefined : readLetters} data-you-kept="" aria-labelledby="you-kept-title" className={className}>
      <div className="flex items-baseline justify-between gap-3 px-1">
        {heading}
        {total > 0 ? (
          <Link
            href="/saved"
            data-kept="all"
            className="tap-press -my-3 inline-flex min-h-11 items-center gap-[5px] font-sans text-detail font-semibold text-paper/80"
          >
            {t("common.seeAll")}
            <span className="font-semibold tabular-nums text-paper/55">{total}</span>
            <ChevronLeft size={12} aria-hidden className="-scale-x-100 opacity-60 rtl:scale-x-100" />
          </Link>
        ) : null}
      </div>
      <ScrollRail
        as="ul"
        snap
        arrows={false}
        label={t("you.kept.title")}
        // The row scrolls sideways, which clips what falls outside it: room
        // under the covers for their shadow, given back to the page after.
        className="-mx-5 -mb-5 mt-2.5"
        trackClassName="gap-[9px] px-5 scroll-px-5 pb-6"
      >
        {tiles}
        {newestNote ? (
          <Tile
            href="/journal"
            name={t("journal.title")}
            // The newest words written, in the reading serif, as the journal sets them.
            detail={<span className="font-serif">{newestWords.replace(/\s+/g, " ").trim()}</span>}
            count={journal.length}
            cover={null}
            data="journal"
          />
        ) : null}
      </ScrollRail>
    </section>
  );
}

/** Georgian's word for Saints has ten letters, and lost its end from 1280 to 1440 wide (round 1's checker, 2026-12-27). */
const LONG_WORD = /\S{10}/u;

/**
 * The widest word among the shelf's names, in ems of its face, for each language: Greek's Readings is 109px at 16px, and
 * a tile at 390 has 91. Greek is measured by its journal's first two words, so that the name keeps to two lines.
 * Measured on 2026-12-27; tests/smoke/kept-tiles.spec.ts catches a changed name. One size for every tile of a language,
 * so that they stay alike.
 */
const WIDEST: Record<LocaleCode, number> = {
  en: 4.33, ar: 3.53, bg: 5.67, de: 4.62, el: 7.45, es: 4.96, fil: 5.34, fr: 4.19, hu: 6.37, id: 3.56, it: 4.7,
  ka: 6.77, ne: 4.52, pl: 4.52, pt: 4.96, ro: 4.81, ru: 4.85, sr: 5.59, tr: 5.89, uk: 5.29, ur: 3.08, kmr: 4.77,
};

/**
 * An Android phone whose letters are set larger multiplies every size of letters once more, the ones we work out too, and
 * leaves the boxes. By how much is on <html> in the apps (--letters, lib/ui/lettersPrepaint.ts), where it follows a size
 * changed while the app waits; on the website, which has no such script, the shelf reads it for itself as it comes, before
 * it is painted. A name's size is then divided by it where its tile has no room for more, and the tile grows with it, so
 * the count, the picture and the words keep apart.
 */
function readLetters(shelf: HTMLElement | null) {
  if (!shelf) return;
  shelf.style.fontSize = "100px";
  const larger = parseFloat(getComputedStyle(shelf).fontSize) / 100;
  shelf.style.fontSize = "";
  if (larger > 1) shelf.style.setProperty("--letters", String(larger));
}

/** One cover on the shelf: the picture, its count in the corner, its name and its newest thing at the foot. */
function Tile({
  href,
  name,
  detail,
  count,
  cover,
  data,
  className,
  whole = false,
}: {
  className?: string;
  /** Three across a computer's column: a name of one long word is set a step smaller, so that all of it shows. */
  whole?: boolean;
  href: string;
  name: string;
  detail: ReactNode;
  count: ReactNode;
  cover: YouCover | null;
  data: string;
}) {
  const { locale } = useTranslate();
  return (
    <li className={className ?? "w-[calc((100%_-_18px)/3)] md:w-[168px]"}>
      <Link
        href={href}
        data-kept={data}
        className="you-tile dark-island tap-press @container relative block h-[calc(130px*var(--letters,1))] overflow-hidden rounded-[14px] bg-night-soft"
      >
        <CoverArt
          src={cover?.src ?? null}
          fallback={cover?.fallback}
          size={130}
          // With no picture it is the cross: on a phone a small one, between the count and a name of two lines.
          className={cn("absolute inset-0 h-full w-full object-cover", !cover && !whole && "max-md:pb-[calc(48px*var(--letters,1))] max-md:[&_.cross-plate-mark]:size-6")}
          style={{ objectPosition: cover?.focus }}
        />
        <span aria-hidden className="you-tile-shade absolute inset-0 pointer-events-none" />
        <span className="absolute end-2 top-2 inline-flex h-6 min-w-7 items-center justify-center gap-1 rounded-[10px] bg-night/70 px-[7px] font-sans text-detail font-bold tabular-nums text-paper ring-1 ring-inset ring-paper/15">
          {count}
        </span>
        <span className="absolute inset-x-2.5 bottom-2.5 text-start">
          {whole ? (
            <span className={cn("block truncate font-heading font-semibold", LONG_WORD.test(name) ? "text-ui" : "text-body", "leading-[1.15] text-paper")}>
              {name}
            </span>
          ) : (
            // Two lines where it needs them, and never cut: "Your journal" lost its end at 390.
            <span className="-me-1 block break-words max-[340px]:-me-2 max-[340px]:tracking-[-0.02em] font-heading text-body font-semibold leading-[1.15] text-paper" style={{ fontSize: `clamp(11px / var(--letters, 1), (100cqw - 17px) / (${WIDEST[locale]} * var(--letters, 1)), 16px)` }}>
              {name}
            </span>
          )}
          <span className="mt-[3px] line-clamp-2 font-sans text-[11px] leading-[1.25] text-paper/75">{detail}</span>
        </span>
      </Link>
    </li>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NewGlow, NewNumber, NewUntilOpened } from "@/components/library/NewMarks";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { useNewMarks } from "@/lib/library/newMarks";
import { FIRST_OPEN, prayerBook, type BookChapter, type BookLine } from "@/lib/prayers/book";
import type { HourSlug } from "@/lib/prayers/hourNow";
import { cropStyle, plateCrop } from "@/lib/prayers/iconCrops";
import type { RuleMeta } from "@/lib/prayers/rules";
import { serviceArt } from "@/lib/prayers/serviceArt";
import { prefersReducedMotion } from "@/lib/ui/motion";
import { canMoveInPage, movePage } from "@/lib/ui/inPageMove";
import { useOpenKept } from "@/lib/ui/openKept";

/**
 * The prayer book on a phone (1.8, note 72): the owner's pick of r3-26, "C,
 * one prayer book" (Homebase/boards/purify-master/variants/
 * r3-26-prayers-practices). One card, its four chapters by name (lib/prayers/
 * book.ts) opening one at a time onto a page of their prayers, each its name
 * and its length as a quiet figure at the row's end. Until 2.1 the chapters
 * stood under numerals, I to IV, and a dotted leader ran each prayer to its
 * length, a printed book's ornament where the app's rows are plain (round 12,
 * 6, his yes of 2026-12-20). The daily rule is open at first. A shut chapter names what is in it, so the whole
 * book can be looked over without opening anything; the line under each
 * prayer stays on its own page, and what is planned is named at a page's
 * foot.
 *
 * The Hours stand in the daily rule as one row, lit by the clock once the
 * page knows the hour (`hourNow`, read after mount by PrayersMobile, as the
 * Hours' timeline does): until then the row reads as it will and nothing is
 * lit, so nothing moves when the answer comes.
 *
 * A chapter opening below one that shuts above it would be carried up the
 * screen as the page above it closes. So the page above shuts at once and the
 * tapped chapter is put back where the finger left it before the screen is
 * painted (as the Bible's books sheet does), and its own page opens under
 * it. The card keeps scroll anchoring out (.prayer-book), so this is the
 * same on both engines.
 *
 * And the card holds its length while it does (`min-height`, until the new
 * page has opened into the room). The book closes the Prayers tab, so a
 * reader opening Devotional is often scrolled to the foot of the screen: the
 * daily rule shutting there made the page 321px shorter at once, the browser
 * pulled the scroll up to the new foot (a page cannot be scrolled past its
 * end, so the chapter could not be put back), and as Devotional's page grew
 * the scroll went down with it again, carrying the tapped chapter 278px up
 * the screen (build 87's walk, section 48). Held, the page never shortens
 * under the finger, so the chapter can always be put back; the hold lets go
 * once the fold has run, and at once with Purify's motion off.
 *
 * And the screen goes with the book as a chapter opens (1.9, build 89 note
 * 8, his words: "I don't like how it doesn't move the screen also down in a
 * smooth way"; and build 93 note 15, with every chapter shut and the second
 * opened: "Again, I want the screen to move with the bottom if it's too
 * big"). The first mend followed the opened chapter's own page, and on his
 * screen that page ended 24px over the tab bar, so the screen stayed and the
 * two chapters after it went under the bar. The book is one thing: the
 * chapters say so (`data-shown-whole`), and the page now goes until the
 * book's end is in sight, never carrying the tapped title under the header.
 * Nothing here moves it: the house's one helper does, for anything that
 * opens (lib/ui/showOpened.ts, from the mount at the root), finding this
 * chapter's page by the title's `aria-controls`. It follows the fold as it
 * runs, so it ends with it; with Purify's motion off the page is there at
 * once. The whole is the chapters, inside the card, and not the card: the
 * card's held length (above) is not the book's.
 *
 * A prayer that joined the book in this update is outlined on its row as
 * every new thing is, and the chapter that holds it wears the number while it
 * is shut (2.1's two prayers stood in the shut Devotional with nothing to say
 * so; docs/HERALD.md).
 */

/** How long a page takes to open (.book-fold in app/globals.css). */
const FOLD_MS = 240;
/** And a frame or two over, for the hold. */
const FOLD_HOLD_MS = FOLD_MS + 80;


const BOOK_BG = {
  background:
    "radial-gradient(115% 70% at 88% 4%, rgba(255,255,255,0.06) 0%, transparent 55%), linear-gradient(170deg, #26262b 0%, #1b1b1e 45%, #161619 100%)",
};

/** The one akathist the book carries (lib/prayers/akathists.ts), named under the row. */
const AKATHIST_KEY = "prayers.akathist.theotokos.title";

type Open = { at: number | null; snap: number | null };

export function PrayerBookContents({
  hourNow,
  leaveOut = [],
}: {
  hourNow: HourSlug | null;
  /**
   * What stands in its own place on the page, so the book does not name it
   * again (2.0, each thing once; the computer's Prayers): a prayer by its
   * rule's id, or the Hours and the Akathists by "hours" and "akathists".
   */
  leaveOut?: readonly string[];
}) {
  const { t, tn } = useTranslate();
  const marks = useNewMarks();
  const id = useId();
  // A line's key for leaveOut: a prayer by its rule's id, the Hours and the Akathists by their kind.
  const keep = (line: ReturnType<typeof prayerBook>[number]["lines"][number]) =>
    !leaveOut.includes(line.kind === "prayer" ? line.rule.id : line.kind);
  const chapters = prayerBook().map((chapter) => ({ ...chapter, lines: chapter.lines.filter(keep) }));
  // The daily rule at first; the chapter they had open, for a reader who opened a prayer and came back.
  const { begin, keep: keepOpen } = useOpenKept<number | null>("prayer-book", FIRST_OPEN);
  const [open, setOpen] = useState<Open>({ at: begin, snap: null });
  const book = useRef<HTMLDivElement | null>(null);
  /** The chapter just tapped and where it stood, so it stays under the finger. */
  const tapped = useRef<{ at: number; top: number } | null>(null);
  /** When the card lets go of the length it held. */
  const letGo = useRef<number | undefined>(undefined);

  function toggle(at: number, head: HTMLElement) {
    tapped.current = { at, top: head.getBoundingClientRect().top };
    const next: Open = open.at === at ? { at: null, snap: null } : { at, snap: open.at !== null && open.at < at ? open.at : null };
    const card = book.current;
    // Where motion is on, the two pages move as a change inside the page
    // (lib/ui/inPageMove.ts): the one open shuts as the one tapped opens,
    // each wiped to its new length, the chapters between and below gliding,
    // and the tapped title under the finger (the layout effect below, in the
    // same change). Their folds were a height transition each, and the
    // chapters below moved 90 to 321px in a frame (Gate 2.0).
    const foldOf = (n: number | null) => {
      const page = n === null ? null : card?.querySelector(`[data-chapter-at="${n}"]`)?.getAttribute("aria-controls");
      return page ? document.getElementById(page) : null;
    };
    const folds = [foldOf(open.at), open.at === at ? null : foldOf(at)]
      .filter((el): el is HTMLElement => !!el)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    // Made at once instead: the page shutting above the one opening shuts at
    // once, and the card holds its length until the new page has opened into it.
    if (!canMoveInPage()) {
      if (next.snap !== null && card) card.style.minHeight = `${card.offsetHeight}px`;
    }
    keepOpen(next.at);
    movePage(() => setOpen(next), { grows: folds });
  }

  useLayoutEffect(() => {
    const was = tapped.current;
    tapped.current = null;
    const card = book.current;
    const head = was ? card?.querySelector<HTMLElement>(`[data-chapter-at="${was.at}"]`) : null;
    if (was && head) {
      // Back under the finger, before the screen is painted. What follows the
      // page as it opens is the house's helper, which hears the title turn to
      // open once this has run (lib/ui/showOpened.ts).
      const off = head.getBoundingClientRect().top - was.top;
      if (Math.abs(off) > 1) window.scrollBy({ top: off, left: 0, behavior: "instant" as ScrollBehavior });
    }
    if (card?.style.minHeight) {
      window.clearTimeout(letGo.current);
      const release = () => {
        card.style.minHeight = "";
      };
      if (prefersReducedMotion()) release();
      else letGo.current = window.setTimeout(release, FOLD_HOLD_MS);
    }
  }, [open]);

  useEffect(
    () => () => {
      window.clearTimeout(letGo.current);
    },
    [],
  );

  // A catalog title when the rule has one, else the registry's English: a
  // missing key must never reach the screen as the key itself.
  const title = (r: RuleMeta) => {
    const key = `prayers.rule.${r.id}.title`;
    const v = t(key);
    return v === key ? r.title : v;
  };
  const name = (line: BookLine) =>
    line.kind === "prayer"
      ? title(line.rule)
      : line.kind === "today"
        ? // "Today's prayer", the page's own name, already in every catalog.
          t("notFound.todaysPrayer")
        : line.kind === "hours"
          ? t("ui.theHours")
          : t("prayers.akathists");

  return (
    <div
      ref={book}
      data-prayer-book=""
      className="prayer-book lm-card relative overflow-hidden rounded-[28px] py-1.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-paper/10"
      style={BOOK_BG}
    >
      {/* The book's chapters, as one thing: the page goes until their end is
          in sight when one opens. Inside the card, whose held length is not
          theirs. */}
      <div data-shown-whole="">
        {chapters.map((chapter, i) => (
          <Chapter
            key={chapter.category}
            chapter={chapter}
            at={i}
            pageId={`${id}-${i}`}
            isOpen={open.at === i}
            snap={open.snap === i}
            onToggle={toggle}
            preview={chapter.lines.map(name).join(", ")}
            fresh={marks.shut(chapter.lines.map((line) => (line.kind === "prayer" ? line.rule.href : line.href)))}
          >
            <ul>
              {chapter.lines.map((line) =>
                line.kind === "prayer" ? (
                  <PrayerLine key={line.rule.id} href={line.rule.href} title={name(line)} length={line.rule.estimatedMinutes ? tn("prayers.approxMin", line.rule.estimatedMinutes) : null} />
                ) : line.kind === "today" ? (
                  <PrayerLine key="today" href={line.href} title={name(line)} length={null} />
                ) : line.kind === "hours" ? (
                  <IconRow
                    key="hours"
                    href={line.href}
                    name={name(line)}
                    // The Hour the clock is in, named; until the page knows the
                    // hour, the Hours' own line, so the row reads as it will.
                    line={hourNow ? `${t(`prayers.rule.${hourNow}.title`)} · ${t("prayers.hoursIndex.nowMark")}` : t("ui.sanctifyTheDay")}
                    art={hourNow}
                    lit={hourNow !== null}
                  />
                ) : (
                  <IconRow key="akathists" href={line.href} name={name(line)} line={t(AKATHIST_KEY)} art="akathist-theotokos" />
                ),
              )}
            </ul>
            {/* What is planned stays in the book's data (lib/prayers/book.ts) and is not named on the page:
                a reader is shown what there is to pray (his yes of 2026-12-14 to the minimalist batch, 3). */}
          </Chapter>
        ))}
      </div>
    </div>
  );
}

/** A chapter: its number and name, what is in it while it is shut, and its page. */
function Chapter({
  chapter,
  at,
  pageId,
  isOpen,
  snap,
  onToggle,
  preview,
  fresh,
  children,
}: {
  chapter: BookChapter;
  at: number;
  pageId: string;
  isOpen: boolean;
  /** Shut at once, not folded: it was open above the chapter just opened. */
  snap: boolean;
  onToggle: (at: number, head: HTMLElement) => void;
  preview: string;
  /** How many of its prayers came with this update and have not been looked at. */
  fresh: number;
  children: React.ReactNode;
}) {
  const { t } = useTranslate();
  return (
    <section className="book-chapter relative" data-chapter={chapter.category}>
      <h3>
        <button
          type="button"
          data-chapter-at={at}
          aria-expanded={isOpen}
          aria-controls={pageId}
          onClick={(e) => onToggle(at, e.currentTarget)}
          className={cn(
            "flex w-full items-start gap-3 ps-4 pe-3.5 pt-3.5 text-start transition-colors duration-150 active:bg-paper/[0.03] motion-reduce:transition-none",
            isOpen ? "pb-2.5" : "pb-3.5",
          )}
        >
          <span className="min-w-0 flex-1">
            <span className={cn("block text-[17.5px] leading-[22px]", isOpen ? "text-paper" : "text-paper/93")}>
              {t(chapter.nameKey)}
              {isOpen ? null : <NewNumber section="prayers" n={fresh} />}
            </span>
            {isOpen ? null : (
              <span className="mt-[3px] line-clamp-2 font-sans text-[13px] font-normal leading-[1.42] text-paper/50">{preview}</span>
            )}
          </span>
          <ChevronDown size={17} className="book-turn mt-[3px] shrink-0 text-paper/50" />
        </button>
      </h3>
      {/* Shut, its page is inert: not read out, not reached by Tab. */}
      <div id={pageId} inert={!isOpen} data-open={isOpen || undefined} data-snap={snap || undefined} className="book-fold">
        <div>
          <div className="book-page">
            <div className="book-leaf mx-2.5 mb-2.5 rounded-[18px] px-1 py-1.5">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A prayer on the page: its name, and its length as a quiet figure at the row's end. */
function PrayerLine({ href, title, length }: { href: string; title: string; length: string | null }) {
  return (
    <li>
      <Link
        href={href}
        className="relative flex min-h-11 items-center gap-2 rounded-[12px] px-3 py-2.5 transition-colors duration-150 hover:bg-paper/[0.04] active:bg-paper/[0.06] motion-reduce:transition-none"
      >
        {/* Two points inside the row: the rows stand edge to edge, and two new ones would touch (build 106 note 2). */}
        <NewGlow href={href} className="inset-[2px] rounded-[10px]" />
        {/* The length sits on the name's last line, and under the name where one long word needs the row (a phone's
            larger letters). */}
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline-last gap-x-2">
          <span className="flex-1 font-heading text-[15.5px] font-semibold leading-[1.25] text-paper/92">{title}</span>
          <NewUntilOpened href={href} className="ms-auto shrink-0 font-sans text-[13px] tabular-nums text-paper/55">
            {length ? <span data-book-length="">{length}</span> : null}
          </NewUntilOpened>
        </span>
        <ChevronRight size={13} className="shrink-0 text-paper/34 rtl:-scale-x-100" />
      </Link>
    </li>
  );
}

/** A practice in the book, the Hours or the akathists: its icon on a plate, its name, one line. */
function IconRow({ href, name, line, art, lit = false }: { href: string; name: string; line: string; art: string | null; lit?: boolean }) {
  const icon = art ? serviceArt(art) : null;
  return (
    <li>
      <Link
        href={href}
        data-lit={lit || undefined}
        className={cn(
          "my-0.5 flex min-h-11 items-center gap-3 rounded-[14px] py-2 ps-2.5 pe-3 transition-colors duration-150 motion-reduce:transition-none",
          lit ? "book-lit" : "hover:bg-paper/[0.04] active:bg-paper/[0.06]",
        )}
      >
        {/* The plate travels to the same icon on the page it opens, as the pieces' and the
            Practices tiles' do (lib/ui/routeMotion.ts, 1.9): the Hours' row into the plate of
            the Hour the clock is in, the akathists' into the Theotokos's. Gate 2.0-2's motion
            walk found the row's icon on /prayers/hours/ with nothing carrying it. */}
        <span
          aria-hidden
          data-carry={icon?.src}
          className="book-plate relative h-10 w-[30px] shrink-0 overflow-hidden rounded-[6px] bg-night-soft shadow-[0_6px_14px_-6px_rgba(0,0,0,0.8)]"
        >
          {icon ? (
            <ArrivingImage
              src={icon.src}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              style={cropStyle(plateCrop(icon.slug))}
            />
          ) : null}
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-paper/12" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("book-lit-name block font-heading text-[15.5px] font-semibold leading-[1.2]", lit ? "text-paper" : "text-paper/93")}>{name}</span>
          <span className={cn("mt-0.5 block font-sans text-caption leading-[1.35]", lit ? "text-paper/85" : "text-paper/55")}>{line}</span>
        </span>
        <ChevronRight size={14} className={cn("shrink-0 rtl:-scale-x-100", lit ? "text-paper/80" : "text-paper/34")} />
      </Link>
    </li>
  );
}

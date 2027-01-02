"use client";

import Link from "next/link";
import { useEffect, type MouseEvent } from "react";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useGoToChapter, useOpening } from "@/components/saints/useWorkPlace";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { textDir } from "@/lib/i18n/textDir";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import type { Book } from "@/lib/reading/book";
import type { FirstLine } from "@/lib/reading/chapterLines";
import { packedCard } from "@/lib/reading/packedCovers";
import { forgetWorkAsk, openWorkAbout, openWorkContents } from "@/lib/saints/workNow";

import { ChapterRows } from "./ChapterRows";
import { useBookWords } from "./bookWords";
import css from "./front.module.css";
import { leafTitle } from "./leafTitle";
import "./turn.css";

/** From this many letters a title is set a step smaller on its leaf. */
const LONG = 44;

/**
 * A book's own page (N24, his word: "better reading room system ... cleaner UI"): the book lies open at its title page, as it
 * lay on the Library's table. Its picture is the left leaf, and the cover tapped in the Library travels into it; the right
 * leaf is its title, once, who wrote it, and how long and how old it is. Under it the one way in, what the book is, whole,
 * and its first chapters by name with the way to all of them. Then the text begins, as it does in a printed book.
 *
 * Until now a book opened straight on "1" under a small poster of itself, and what it was and what was in it stood behind
 * the three dots.
 *
 * It stands for a reader who opens the book at its beginning. One who left off in it, or came by a link to a chapter, opens
 * at the place, and the book is its small cover over the chapter, for the picture to travel into (components/saints/
 * useWorkPlace.ts, useOpening). A tap on the picture opens About this book in both (his word of 2026-11-10).
 *
 * Written with the page, outside the reader, so it is there before the text has come in the apps (components/saints/
 * LazyWritingReader.tsx) and a page arrives whole.
 */
export function BookFront({
  owner,
  slug,
  book: built,
  lines,
}: {
  /** Where the book's place is kept: the saint's slug, or "councils/<council>" (lib/reader/position.ts). */
  owner: string;
  slug: string;
  book: Book;
  /** Its first chapters, as the page writes them (lib/reading/chapterLines.ts, firstLines). None for a work of one. */
  lines: FirstLine[];
}) {
  const { t } = useTranslate();
  const book = packedCard(built, useCoversVersion());
  const say = useBookWords(book);
  const go = useGoToChapter();
  const stands = useOpening(owner, slug, book.first);
  // An ask no reader answered (the text was still arriving) is kept for the reader that comes; it goes with this page.
  useEffect(() => forgetWorkAsk, []);
  if (!stands) return null;

  const about = { type: "button", "aria-haspopup": "dialog", "aria-label": t("bible.aboutThisBook"), onClick: openWorkAbout, "data-about-book": "" } as const;
  if (stands === "place") {
    return (
      <div data-opening-cover="" className={css.small}>
        <button {...about} className="press-card block rounded-[7px]">
          <BookPicture title={book.title} cover={book.cover} priority className="w-16 rounded-[7px]" />
        </button>
      </div>
    );
  }

  function start(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    e.preventDefault();
    go(book.first);
  }
  return (
    <section data-book-front="" aria-labelledby="book-title" className={css.front}>
      <div className={css.book}>
        <button {...about} className={cn("press-card block text-start", css.picture)}>
          <BookPicture title={book.title} cover={book.cover} priority className="absolute inset-0 aspect-auto h-full w-full" />
        </button>
        <div className={css.title}>
          <h1 id="book-title" lang="en" dir="ltr" className={cn("ui-heading text-balance rtl:text-right", css.fits, book.title.length > LONG && css.long)} style={leafTitle(book.title)}>
            {book.title}
          </h1>
          <p lang={say.bylineLang} dir={textDir(say.bylineLang)} className="ui-line mt-2 rtl:text-right">
            {book.authorHref ? (
              <Link href={book.authorHref} data-byline="" className="hit-44 underline decoration-line underline-offset-4 hover:decoration-ink">
                {say.byline}
              </Link>
            ) : (
              <span data-byline="">{say.byline}</span>
            )}
          </p>
          <p className={cn("ui-caption", css.facts)}>
            {[say.time, say.chapters, say.era].filter(Boolean).map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
          </p>
        </div>
      </div>

      <div>
        <a href={`#s${book.first}`} onClick={start} data-start-reading="" className={cn("ui-full", css.start)}>
          {t("reading.work.start")}
        </a>
        {book.blurb ? (
          <p lang="en" dir="ltr" className={cn("ui-line rtl:text-right", css.about)}>
            {book.blurb}
          </p>
        ) : null}
      </div>

      {lines.length ? (
        <div className={css.contents}>
          <h2 id="book-contents" className="ui-heading mb-3">
            {t("saints.contents")}
          </h2>
          <div className="ui-group">
            <ol aria-labelledby="book-contents">
              <ChapterRows lines={lines} onGo={go} />
            </ol>
            {book.total > lines.length ? (
              <button type="button" aria-haspopup="dialog" onClick={openWorkContents} className="ui-row w-full text-start">
                <span className="ui-words text-accent">{t(book.total === 1 ? "reading.work.allChapters.one" : "reading.work.allChapters.other", { count: book.total })}</span>
                <ChevronRight size={16} className="rtl:-scale-x-100" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

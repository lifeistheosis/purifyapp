"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { CoverListRow } from "@/components/covers/CoverListRow";
import { WorkCover } from "@/components/covers/WorkCover";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePartWords } from "@/components/saints/partWords";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { useReadToItsEnd } from "@/lib/reading/finished";
import { useReadingHistory } from "@/lib/reading/history";
import { packedCard } from "@/lib/reading/packedCovers";
import { useReadingProgress } from "@/lib/reading/progress";
import { useReadToEnd } from "@/lib/reading/readToEnd";
import { cardHref } from "@/lib/reading/select";
import { parseShelf, yourBooks, type Shelf, type ShelfBook } from "@/lib/reading/yourBooks";
import { useMounted } from "@/lib/useMounted";

import { continueLine } from "./CoverRow";

/** Where the shelf is: a file of the build, in the apps' export too (app/reading-data/books.json). */
export const SHELF_FILE = "/reading-data/books.json";

let asked: Promise<Shelf | null> | null = null;

/**
 * The shelf, fetched once for the life of the page's script. A miss is not kept: a phone that had no
 * signal for one ask may have it for the next (as lib/bible/chapterData.ts reads its files).
 */
function loadShelf(): Promise<Shelf | null> {
  if (asked) return asked;
  const now: Promise<Shelf | null> = fetch(SHELF_FILE)
    .then((r) => (r.ok ? (r.json() as Promise<unknown>) : null))
    .then((raw) => parseShelf(raw))
    .catch(() => null);
  asked = now;
  void now.then((shelf) => {
    if (shelf === null && asked === now) asked = null;
  });
  return now;
}

/** The section heads, as the reading room's rows have them (components/reading/CoverRow.tsx). */
const HEAD = "min-w-0 text-[19px] font-semibold leading-tight tracking-[-0.01em] text-paper md:text-title-sm";
/** The quiet way on, as a row's See all is drawn (components/reading/CoverRow.tsx). */
const WAY_ON = "tap-press hit-44 inline-flex shrink-0 items-center gap-0.5 font-sans text-detail font-medium text-paper/60 hover:text-paper";

/**
 * Your books (2.0; lib/reading/yourBooks.ts): every book of the Fathers begun on this device, each where
 * it was left and the one read last first, then the books read to their end. The page drawn for the
 * owner's yes (docs/plans/v2.0/your-books/), and his word on it, "looks all good": each book is the row a
 * saint's Writings draws (components/covers/CoverListRow.tsx), its cover, its title and the saint whose
 * page holds it; a book begun says where it picks up and wears its bar, as its card in Continue reading
 * does (continueLine, shareRead), and opens there. A book finished opens at its start: reading past its
 * last words let its place go (components/saints/useWorkPlace.ts).
 *
 * All of it is the device's own, read once the page has woken (nothing on the server and in the first
 * draw), with the shelf fetched beside it; until both are in, the page holds its place.
 */
export function YourBooks() {
  const { t } = useTranslate();
  const { sayPill } = usePartWords();
  const mounted = useMounted();
  const placed = useCoversVersion();
  const history = useReadingHistory();
  const progress = useReadingProgress();
  const ended = useReadToEnd();
  const finished = useReadToItsEnd();
  // undefined while it is asked for, null when it could not be had.
  const [shelf, setShelf] = useState<Shelf | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    void loadShelf().then((s) => {
      if (live) setShelf(s);
    });
    return () => {
      live = false;
    };
  }, [attempt]);

  const books = useMemo(
    () => (mounted && shelf ? yourBooks({ shelf, history, progress, ended: ended.works, finished }) : null),
    [mounted, shelf, history, progress, ended, finished],
  );

  if (mounted && shelf === null) {
    return (
      <div className="mt-10">
        <p className="font-sans text-ui text-paper/70">{t("error.eyebrow")}</p>
        <p className="mt-3">
          <button
            type="button"
            onClick={() => {
              setShelf(undefined);
              setAttempt((n) => n + 1);
            }}
            className={WAY_ON}
          >
            {t("error.tryAgain")}
          </button>
        </p>
      </div>
    );
  }

  if (!books) return <div className="mt-6 min-h-[50vh]" aria-busy="true" />;

  if (books.begun.length === 0 && books.finished.length === 0) {
    return (
      <div className="mt-6" data-your-books="empty" data-tour="books">
        <p className="mt-10 flex items-center gap-2.5 font-sans text-ui text-paper/70">{t("reading.books.empty")}</p>
        <p className="mt-3">
          <Link href="/reading" className={WAY_ON}>
            {t("nav.reading")}
            <ChevronRight size={14} className="rtl:-scale-x-100" />
          </Link>
        </p>
      </div>
    );
  }

  const row = (key: string, book: ShelfBook, opens: string, begun?: { line: string; share?: number }) => {
    const card = packedCard({ key, cover: book.cover }, placed);
    return (
      <CoverListRow
        key={key}
        href={opens}
        cover={
          <WorkCover
            title={book.title}
            author={book.author ?? t("reading.work.anonymous")}
            authorLang={book.author ? "en" : null}
            iconUrl={card.cover?.src}
            focusY={card.cover?.focusY}
            crop={card.cover?.crop}
            size="sm"
          />
        }
        // A work's title and its saint's name are English, as a saint's Writings has them (build 90 note 4).
        title={<span lang="en" dir="ltr">{book.title}</span>}
        meta={book.saint ? <span lang="en" dir="ltr">{book.saint}</span> : undefined}
        blurb={begun?.line}
        progress={begun?.share}
      />
    );
  };

  return (
    // data-tour: what 2.0's tour lights here, the books themselves (lib/whatsNew/tour.ts).
    <div className="mt-6" data-your-books="" data-tour="books">
      {books.begun.length ? (
        <section aria-labelledby="books-reading">
          <h2 id="books-reading" className={HEAD}>
            {t("reading.continue")}
          </h2>
          <ul className="mt-2 divide-y divide-paper/8">
            {books.begun.map((b) =>
              row(b.key, b.book, b.n !== undefined ? `${cardHref(b)}#s${b.n}` : cardHref(b), {
                // Where it picks up, as its card in Continue reading says it.
                line: continueLine(b.book, { i: b.i, of: b.of, pill: b.pill, share: b.share }, t, sayPill),
                share: b.share,
              }),
            )}
          </ul>
        </section>
      ) : null}
      {books.finished.length ? (
        <section aria-labelledby="books-finished" className={books.begun.length ? "mt-9 md:mt-11" : undefined}>
          <h2 id="books-finished" className={HEAD}>
            {t("plans.finishedShort")}
          </h2>
          <ul className="mt-2 divide-y divide-paper/8">{books.finished.map((b) => row(b.key, b.book, cardHref(b)))}</ul>
        </section>
      ) : null}
    </div>
  );
}

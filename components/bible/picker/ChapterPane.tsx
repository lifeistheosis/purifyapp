"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { useBookPlaces } from "@/lib/bible/bookPlaces";
import { useBookFacts } from "@/lib/bible/bookFacts";
import { NAMED_PASSAGES, getBook } from "@/lib/bible/books";
import { KATHISMATA } from "@/lib/bible/kathismata";
import { placeHref } from "@/lib/bible/lastRead";

/** Passages with a name of their own, under the book they are in. The Prayer of Azariah opens where the Song's chapter does. */
const NAMED = NAMED_PASSAGES.filter((p) => p.id !== "azariah");

/**
 * The picked book's chapters: what the book is about in one line, then its numbers. The one the reader is in, or left the book at,
 * is lit, and a tap on it goes back to the verse. The Psalms stand in the twenty kathismata the Church prays them in.
 */
export function ChapterPane({
  slug,
  here,
  moved,
  onGo,
  onAllBooks,
}: {
  slug: string;
  here: { book: string; chapter: number };
  /** Whether the reader has picked a book since the sheet opened: the first one is simply there. */
  moved: boolean;
  onGo: (href: string) => void;
  /** The way to the list where there is room for one of the two alone (a phone's larger letters). */
  onAllBooks: (() => void) | null;
}) {
  const { t, tn, locale } = useTranslate();
  const pane = useRef<HTMLDivElement | null>(null);
  const kept = useBookPlaces()[slug];
  const facts = useBookFacts();
  const book = getBook(slug);
  const isHere = slug === here.book;
  const lit = isHere ? here.chapter : (kept?.chapter ?? 0);

  // The lit chapter is in sight as the book comes: Psalm 118 is far down its list.
  useLayoutEffect(() => {
    const box = pane.current;
    const number = box?.querySelector<HTMLElement>("[data-lit]");
    if (!box) return;
    const over = number ? number.offsetTop + number.offsetHeight + 24 - box.clientHeight : 0;
    box.scrollTop = number && over > 0 ? number.offsetTop - (box.clientHeight - number.offsetHeight) / 2 : 0;
  }, [slug]);

  if (!book) return null;
  const go = (chapter: number) => onGo((!isHere && chapter === lit && kept ? placeHref({ book: slug, ...kept }) : null) ?? `/bible/${slug}/${chapter}`);
  const numbers = (from: number, to: number): ReactNode => (
    <ol className="bp-numbers">
      {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => (
        <li key={n}>
          <button
            type="button"
            data-lit={n === lit ? "" : undefined}
            aria-label={t("bible.chapterN", { n })}
            aria-current={isHere && n === lit ? "page" : undefined}
            onClick={() => go(n)}
            className="bp-n"
          >
            {n}
          </button>
        </li>
      ))}
    </ol>
  );
  const own = locale === "en" ? facts?.[slug] : undefined;
  const named = NAMED.filter((p) => p.book === slug);
  return (
    <div ref={pane} role="group" aria-label={`${t(`bible.books.${slug}`)}: ${t("bible.chaptersLabel")}`} data-book-chapters={slug} className="bp-chapters">
      {onAllBooks ? (
        <button type="button" onClick={onAllBooks} className="bp-all">
          <ChevronLeft size={20} className="rtl:-scale-x-100" />
          {t("bible.allBooks")}
        </button>
      ) : null}
      <div key={slug} className="bp-in" data-moved={moved || undefined}>
        {own ? <p className="bp-about">{own.about}</p> : null}
        <p className="bp-count">{[tn("bible.chapterCount", book.chapters), own?.when].filter(Boolean).join(" · ")}</p>
        {slug === "psalms" ? (
          <>
            {KATHISMATA.map(([from, to], i) => (
              <section key={from} className="bp-kathisma">
                <p className="bp-of">{t("pickerNew.kathisma", { n: i + 1 })}</p>
                {numbers(from, to)}
              </section>
            ))}
            <section className="bp-kathisma bp-apart">{numbers(KATHISMATA[KATHISMATA.length - 1][1] + 1, book.chapters)}</section>
          </>
        ) : (
          numbers(1, book.chapters)
        )}
        {named.length ? (
          <ul className="bp-named">
            {named.map((p) => {
              const at = p.verse ? `${p.chapter}:${p.verse}` : String(p.chapter);
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => onGo(`/bible/${p.book}/${p.chapter}${p.verse ? `#v${p.verse}` : ""}`)} className="bp-passage">
                    <span>{t(`bible.passages.${p.id}`)}</span>
                    <small>{at}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

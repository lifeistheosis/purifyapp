"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { nextBook, prevBook, type BibleBook } from "@/lib/bible/books";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";

export function BookChapterSidebar({
  book,
  current,
}: {
  book: BibleBook;
  current: number;
}) {
  const { t } = useTranslate();
  const prev = prevBook(book.slug);
  const next = nextBook(book.slug);

  return (
    <aside data-mock-allow="stripe" data-mock-why="the line between the computer's chapter list and the page" className="hidden md:block native-md-hidden w-[240px] shrink-0 border-r border-white/8 self-stretch">
      <div className="sticky top-[72px] px-5 py-8 max-h-[calc(100dvh-72px)] overflow-y-auto scrollbar-thin">
        <Link
          href="/bible"
          className="inline-flex items-center gap-1 font-sans text-caption text-paper/45 hover:text-paper transition-colors mb-4"
        >
          <ChevronLeft size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
          {t("bible.allBooks")}
        </Link>

        <p className="font-sans text-caption font-semibold text-paper/55 mb-2">
          {t("bible.bookLabel")}
        </p>
        <div className="flex items-center justify-between gap-2 mb-5">
          {prev ? (
            <Link
              href={`/bible/${prev.slug}/1`}
              aria-label={`Previous book: ${prev.name}`}
              title={prev.name}
              className="hit-44 h-7 w-7 shrink-0 rounded-full border border-paper/15 flex items-center justify-center text-paper/55 hover:text-paper hover:border-paper/35 transition-colors"
            >
              <ChevronLeft size={14} className="rtl:-scale-x-100" />
            </Link>
          ) : (
            <span className="h-7 w-7 shrink-0" aria-hidden />
          )}
          <h2 className="font-sans text-lede font-semibold text-paper text-center truncate flex-1 min-w-0">
            {book.name}
          </h2>
          {next ? (
            <Link
              href={`/bible/${next.slug}/1`}
              aria-label={`Next book: ${next.name}`}
              title={next.name}
              className="hit-44 h-7 w-7 shrink-0 rounded-full border border-paper/15 flex items-center justify-center text-paper/55 hover:text-paper hover:border-paper/35 transition-colors"
            >
              <ChevronLeft size={14} className="-scale-x-100 rtl:scale-x-100" />
            </Link>
          ) : (
            <span className="h-7 w-7 shrink-0" aria-hidden />
          )}
        </div>

        <p className="font-sans text-caption font-semibold text-paper/55 mb-3">
          {t("bible.chaptersLabel")}
        </p>
        <div className="grid grid-cols-6 gap-1">
          {Array.from({ length: book.chapters }, (_, i) => i + 1).map((ch) => (
            <Link
              key={ch}
              href={`/bible/${book.slug}/${ch}`}
              aria-current={ch === current ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center justify-center font-sans text-detail py-1.5 rounded-sm transition-colors",
                // The chapter the reader is on stands in the house's white, as a chosen part of a
                // switch does; it was the accent's red (his word, 2026-11-29: "instead of red can
                // you do white highlight").
                ch === current
                  ? "bg-paper font-semibold text-night"
                  : "text-paper/65 hover:bg-paper/5 hover:text-paper",
              )}
            >
              {ch}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}

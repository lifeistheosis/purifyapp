"use client";

import { useCallback, useRef, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FONT_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { ReadingFinish } from "@/components/reader/ReadingFinish";
import { usePartWords } from "@/components/saints/partWords";
import { ownName } from "@/components/saints/WorkHead";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { markCarriedOn } from "@/lib/bible/firstTime";
import { textDir } from "@/lib/i18n/textDir";
import { useReadingFlow } from "@/lib/reader/readingFlow";
import { usePullOnward } from "@/lib/reader/usePullOnward";
import type { ChapterLine } from "@/lib/reading/chapterLines";
import type { SectionHead } from "@/lib/saints/parts";

const nothing = () => {};

/** The next chapter's name in a list (lib/reading/chapterLines.ts): its title, or its own first words. */
type NextWords = Pick<ChapterLine, "name" | "said" | "opens">;

/** The end of a chapter of a book, on the page: the running line over the pill is quiet by it. */
export const PART_END = "part-end";

/**
 * A chapter's end, and a book's (N24, his yes of December 26, 2026: docs/plans/reading-room/README.md): the close a chapter
 * of the Bible has (components/reader/ReadingFinish.tsx). Purify's cross is drawn from the line the page opened with, then
 * the chapter's name and "Chapter read", and the next chapter is the one way on, by name. At the last words of a book the
 * name is the book's: "You have read this to the end.", and what follows it is the page's own (`children`): the books like
 * it, and where its words are from.
 *
 * It took the place of the next chapter's name over most of an empty screen (components/saints/KeepReading.tsx, 1.8). A
 * pull past the end still turns the leaf with no tap, for a reader who keeps that setting.
 */
export function PartEnd({
  head,
  title,
  next,
  words,
  onGo,
  children,
}: {
  head: SectionHead;
  title: string;
  next: SectionHead | null;
  words: NextWords | null;
  onGo: (n: number) => void;
  children?: ReactNode;
}) {
  const { t } = useTranslate();
  const { pill } = usePartWords();
  return (
    <div className="mt-14" data-reader-chrome>
      <ReadingFinish id={PART_END} name={next ? pill(head) : title} line={next ? t("bible.chapterRead") : t("reading.work.finished")} />
      {next ? <NextPart next={next} words={words} onGo={onGo} /> : children}
    </div>
  );
}

function NextPart({ next, words, onGo }: { next: SectionHead; words: NextWords | null; onGo: (n: number) => void }) {
  const { t } = useTranslate();
  const { pill } = usePartWords();
  const { font } = useReaderPrefs();
  const { keepScrolling } = useReadingFlow();
  const row = useRef<HTMLAnchorElement>(null);
  const to = next.n;
  const pulled = useCallback(() => {
    markCarriedOn();
    onGo(to);
  }, [onGo, to]);
  usePullOnward(row, { on: keepScrolling, onSeen: nothing, onGo: pulled });
  const own = ownName(next);
  const lang = "text" in own ? "en" : undefined;
  // A part known by its title alone is named by it, and not a second time under it; "Canon I" says under it how it begins.
  const line = words?.opens ? { name: words.opens, said: true } : words && (words.said || !("text" in own)) ? words : null;
  return (
    <div className="mt-12">
      <a
        ref={row}
        href={`#s${to}`}
        data-way-on=""
        data-keep-on=""
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
          e.preventDefault();
          onGo(to);
        }}
        className="tap-press block min-h-11 py-2 text-start"
      >
        <span className="flex items-center justify-between gap-3">
          <span lang={lang} dir={textDir(lang)} className="min-w-0 font-sans text-lede font-semibold text-ink">
            {pill(next)}
          </span>
          <ChevronRight size={16} className="shrink-0 text-ink rtl:-scale-x-100" />
        </span>
        {line ? (
          <span data-way-line="" lang="en" dir="ltr" className={cn("mt-0.5 block pe-7 text-body leading-normal text-ink rtl:text-right", line.said && FONT_CLASSES[font])}>
            {line.name}
          </span>
        ) : null}
      </a>
      {/* The first time alone: once a pull has carried the reader on, app/globals.css keeps it away (lib/bible/firstTime.ts). */}
      {keepScrolling ? (
        <p data-onward-hint="" className="ui-caption">
          {t("bible.keepScrolling.hint")}
        </p>
      ) : null}
    </div>
  );
}

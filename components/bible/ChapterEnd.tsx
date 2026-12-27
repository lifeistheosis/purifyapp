"use client";

import { useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ReadingFinish } from "@/components/reader/ReadingFinish";
import { WayOn, type FirstLine } from "@/components/reader/WayOn";
import { getBook, nextChapter } from "@/lib/bible/books";
import { useBibleText, useShownBible } from "@/lib/bible/downloads/useShownBible";
import { firstWords } from "@/lib/bible/firstWords";
import { markCarriedOn } from "@/lib/bible/firstTime";
import { usePlanSession } from "@/lib/plans/session";
import { useIsNative } from "@/lib/platform/native";
import { useReadingFlow } from "@/lib/reader/readingFlow";
import { placeHere, useReadingsFlow } from "@/lib/readings/flow";
import { useOnceBelow } from "@/lib/ui/useOnceBelow";

/** The finish's own id: the running line over the pill goes quiet once it is on the screen (ChapterVerseStatus). */
export const CHAPTER_END = "chapter-end";

/**
 * A chapter's end (his yes of 2026-12-26, docs/plans/chapter-end/): the chapter closes as it opened, with its name and
 * one quiet line, and the next chapter is the one way on. It took the place of two pieces: the pager (a card for the next
 * chapter, a card for the one before, a row of books) and, under the sources, the next chapter named a second time over
 * half an empty screen. The chapter before is the bar's arrow, and the books are the title's to open; on a computer both
 * stand in the list beside the text, which carries every link the old end held.
 *
 *  - Today's readings (lib/readings/flow.ts): nothing here. A reading is often part of a chapter, so "Chapter read" would
 *    not be true, and its own bar ends it.
 *  - A reading plan's day (lib/plans/session.ts): the finish, and no way on: its own bar holds it.
 *  - Either of them ended or left, with this page still open: nothing comes in under the reader's eyes. A reading's page
 *    never says "Chapter read" until it is opened again; the way on comes once its place is below the screen, so a reader
 *    who left early and reads to the end is carried on as ever.
 *  - The last chapter of a book leads to the next book's first; the Bible's last leads nowhere.
 */
export function ChapterEnd({
  slug,
  chapter,
  v,
  nextLine,
}: {
  slug: string;
  chapter: number;
  /** The licensed translation asked for, carried on to the next chapter. */
  v?: string;
  /** The next chapter's first words in the app's own Bible. */
  nextLine: string | null;
}) {
  const { t } = useTranslate();
  const walk = useReadingsFlow();
  const planDay = usePlanSession();
  const reading = planDay?.items[planDay.at];
  const within = placeHere(walk, slug, chapter) >= 0 ? "readings" : reading?.book === slug && reading.chapter === chapter ? "plan" : null;
  // What this page has been part of since it opened.
  const [was, setWas] = useState<typeof within>(null);
  if (within && within !== was) setWas(within);
  const place = useRef<HTMLDivElement>(null);
  const unseen = useOnceBelow(place, Boolean(was) && !within);
  const next = within || (was && !unseen) ? null : nextChapter(slug, chapter);
  return (
    <>
      {within === "readings" || was === "readings" ? null : (
        <div className="mt-14">
          <ReadingFinish id={CHAPTER_END} name={`${t(`bible.books.${slug}`)} ${chapter}`} line={t("bible.chapterRead")} />
        </div>
      )}
      {next ? <NextChapter from={slug} to={next} v={v} english={nextLine} /> : <div ref={place} />}
    </>
  );
}

function NextChapter({ from, to, v, english }: { from: string; to: { slug: string; chapter: number }; v?: string; english: string | null }) {
  const { t } = useTranslate();
  const { keepScrolling } = useReadingFlow();
  // Licensed translations are the New Testament's alone, so ?v= is never carried into the Old.
  const licensed = v && getBook(to.slug)?.testament === "NT" ? `?v=${v}` : "";
  const line = useFirstLine(from, to, english, Boolean(licensed));
  return (
    <div className="mt-12">
      <WayOn href={`/bible/${to.slug}/${to.chapter}${licensed}`} name={`${t(`bible.books.${to.slug}`)}\u00a0${to.chapter}`} line={line} pull={keepScrolling} onCarried={markCarriedOn} />
    </div>
  );
}

/**
 * The next chapter's first words, as the reader will find them there: in the Bible they read in, when its book is at hand
 * (the one being read, or any in the apps, where the Bible is on the phone), else in the app's English. The name stands
 * alone where the words are not at hand: a downloaded Bible's next book on the website, a chapter it sets elsewhere, and
 * a licensed translation, whose words are not ours to carry.
 */
function useFirstLine(from: string, to: { slug: string; chapter: number }, english: string | null, licensed: boolean): FirstLine | "waiting" | null {
  const { shown } = useShownBible(to.slug);
  const native = useIsNative();
  const atHand = to.slug === from || native;
  const text = useBibleText(atHand ? shown : null, to.slug, to.chapter, getBook(to.slug)?.chapters ?? 0);
  const inEnglish = english && !licensed ? { words: english, lang: "en" } : null;
  if (!shown) return inEnglish;
  if (!text) return null;
  if (text.state === "loading") return "waiting";
  // A book that could not be read, and a chapter the Bible does not have, open in English, saying so.
  if (text.state === "failed") return inEnglish;
  if (text.page.elsewhere) return null;
  const words = text.page.sections[0]?.verses[0]?.[1];
  return words ? { words: firstWords(words), lang: shown.textLang } : inEnglish;
}

"use client";

// A chapter in a Bible the reader downloaded (1.9; lib/bible/downloads/).
//
// The words as their edition prints them, numbered as it numbers them: the
// Synodal's Psalm 50 begins with its title as verses 1 and 2, the Greek's
// Sirach with its prologue, unnumbered. Drawn as the English is drawn (the
// reader's size, font and spacing, a verse a line, its number small before
// it). What belongs to the English verses is carried across by the verse-number
// map (lib/bible/compare.ts, appVerseOf), each verse to the app's verse it stands
// for: the highlight and the note (2.0, components/bible/DownloadedVerse.tsx),
// and, beside the World English Bible, the Fathers (2.0, his word of 2026-12-01),
// its verse marked red where they comment, as the app's verse is.
//
// Each verse of the page's own chapter is a verse row as the English draws
// one (id "v12", data-verse), so the line over the pill says which verse is
// being read and how long is left, and the Bible keeps the reader's place. A
// chapter the edition has past the app's last (the Greek's Joel 4) follows
// under its own heading; a page whose verses the edition sets elsewhere says
// where, and leads there (lib/bible/downloads/page.ts).
//
// Polytonic Greek is set in Cardo (--font-greek), the one font the app
// carries that has every accent of it (the Greek beside the English uses it
// too); the reader's font choice is for the scripts it covers. The Arabic
// runs right to left whatever the app's language (its verse numbers stand at
// the start of each line, on the right), in the Naskh the serif stack carries.

import Link from "next/link";
import { Fragment, useEffect, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useWordStudy } from "@/components/bible/useWordStudy";
import { DownloadedVerse, MarkedWords, type FathersOnPage } from "@/components/bible/DownloadedVerse";
import { MobileCommentarySheet } from "@/components/bible/MobileCommentarySheet";
import { loadChapterCommentary } from "@/lib/bible/chapterData";
import { warmCommentaryFacesWhenIdle } from "@/lib/bible/warmCommentary";
import { isNativeClient } from "@/lib/platform/native";
import type { ChapterCommentary } from "@/lib/bible/load";
import { UndoBar } from "@/components/ui/UndoBar";
import { useUndo } from "@/lib/ui/useUndo";
import { useWebGreek, WebVerse } from "@/components/bible/WebVerse";
import { BIBLE_START_SIZE, FONT_CLASSES, SIZE_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { SkeletonText } from "@/components/ui/Skeleton";
import type { DownloadableBible } from "@/lib/bible/downloads/catalog";
import { verseAnchor } from "@/lib/bible/downloads/page";
import type { BibleText } from "@/lib/bible/downloads/useShownBible";
import { CandleVeil } from "@/components/reader/CandleVeil";
import { useCandlelightWorn } from "@/components/theme/useWornPalette";
import { getBook } from "@/lib/bible/books";
import { useInterlinearDrawn } from "@/lib/bible/interlinear";
import { webGreekChapter } from "@/lib/bible/webGreekIndex";
import { cn } from "@/lib/cn";
import { textDir } from "@/lib/i18n/textDir";
import { useReadingLine } from "@/lib/reader/useReadingLine";

/** The Bibles beside which the Fathers stand (2.0): the English one. The rest are in other tongues, and the notes are English. */
const FATHERS_BESIDE: ReadonlySet<string> = new Set(["en-web"]);
const NO_NOTES: ChapterCommentary = {};

export function DownloadedChapter({
  bible,
  text,
  book,
  bookName,
  chapter,
  fathersVerses = [],
  railShown = false,
}: {
  bible: DownloadableBible;
  /** Loading, or the page: never failed (the screen shows the English then). */
  text: Exclude<BibleText, { state: "failed" }>;
  book: string;
  /** The book's name, for the verse's window (2.0, components/bible/DownloadedVerse.tsx). */
  bookName: string;
  chapter: number;
  /** The app's verses of this chapter the Fathers comment on (2.0, his word of 2026-12-01: "make the commentaries be attached to WEB also not just KJV"). */
  fathersVerses?: readonly number[];
  /** The rail of the Fathers stands beside the page on a wide screen. */
  railShown?: boolean;
}) {
  const { t, locale } = useTranslate();
  const { size, font, leadingValue } = useReaderPrefs(BIBLE_START_SIZE);
  // The palette that is worn, not the one stored: Candlelight at Vespers wears it over
  // the reader's own, and a reader the gate has refused does not wear it at all.
  const candle = useCandlelightWorn();
  useReadingLine(candle);
  const greek = bible.textLang === "grc";
  const page = text.state === "ready" ? text.page : null;
  // The Greek beside the World English Bible (2.0, components/bible/WebVerse.tsx):
  // the chapters on the page that have it, read once Interlinear is on.
  const interlinear = useInterlinearDrawn();
  const withGreek = bible.id === "en-web" && interlinear ? (page?.sections ?? []).map((s) => s.chapter).filter((c) => webGreekChapter(book, c)) : [];
  const webGreek = useWebGreek(book, withGreek, withGreek.length > 0);
  const { openStudy, sheet: studySheet } = useWordStudy(getBook(book)?.testament === "OT" ? "ot" : "nt");
  // A double click's highlight, offered back for a moment, as the app's Bible offers it (components/bible/ChapterReader.tsx).
  const quick = useUndo();

  // The Fathers, carried onto the World English Bible (2.0): each of its verses
  // finds the app's verse it stands for through Compare's map, as its highlight
  // and note do (components/bible/DownloadedVerse.tsx), and is marked and opened
  // as that verse is. The chapter's notes are the file the apps carry
  // (/bible-data/commentary/, lib/bible/chapterData.ts).
  const fathersHere = FATHERS_BESIDE.has(bible.id) && fathersVerses.length > 0;
  const fathersSet = useMemo(() => new Set(fathersVerses), [fathersVerses]);
  const notesKey = `${book}/${chapter}`;
  const [readNotes, setReadNotes] = useState<{ key: string; data: ChapterCommentary } | null>(null);
  const [fathersOpen, setFathersOpen] = useState<{ verse: number; heading: string } | null>(null);
  // Read at once, not on the first tap: the English page carries its notes, and a sheet that opened
  // before they came said there were none (the walk of 2026-12-01). In the apps they are in the bundle.
  useEffect(() => {
    if (!fathersHere) return;
    let live = true;
    let stopFaces = () => {};
    void loadChapterCommentary(book, chapter).then((data) => {
      if (!live || !data) return;
      setReadNotes({ key: `${book}/${chapter}`, data });
      // And the faces its sheet rises in, fetched once the chapter has settled (build 102 note 4, lib/ui/warmFaces.ts).
      stopFaces = warmCommentaryFacesWhenIdle(data, isNativeClient());
    });
    return () => {
      live = false;
      stopFaces();
    };
  }, [book, chapter, fathersHere]);
  const notes = readNotes?.key === notesKey ? readNotes.data : NO_NOTES;
  const fathers: FathersOnPage | null = fathersHere
    ? {
        verses: fathersSet,
        rail: railShown,
        open: (verse, heading) => {
          setFathersOpen({ verse, heading });
          if (readNotes?.key === notesKey) return;
          void loadChapterCommentary(book, chapter).then((data) => {
            if (data) setReadNotes({ key: `${book}/${chapter}`, data });
          });
        },
      }
    : null;

  if (text.state === "loading") {
    return (
      <div aria-busy="true" className="pt-1">
        <SkeletonText lines={9} />
      </div>
    );
  }

  if (!page) return null;
  if (page.elsewhere) {
    return (
      <div className="rounded-[18px] border border-paper/10 bg-paper/[0.03] px-5 py-5" data-bible-elsewhere="">
        <p className="font-sans text-detail leading-[1.55] text-paper/80">{t("bible.downloads.elsewhere", { chapter: page.elsewhere })}</p>
        <Link
          href={`/bible/${book}/${page.elsewhere}`}
          className="tap-press mt-3 inline-flex min-h-11 items-center rounded-pill border border-paper/15 bg-paper/[0.04] px-4 font-sans text-detail font-semibold text-paper hover:border-paper/30"
        >
          {t("bible.downloads.goToChapter", { chapter: page.elsewhere })}
        </Link>
      </div>
    );
  }

  return (
    <article
      lang={bible.textLang}
      dir={textDir(bible.textLang)}
      data-bible={bible.id}
      className={cn("text-paper/90", FONT_CLASSES[font], SIZE_CLASSES[size])}
      style={{ ...(leadingValue ? { lineHeight: leadingValue } : {}), ...(greek ? { fontFamily: "var(--font-greek), serif" } : {}) }}
    >
      {candle ? <CandleVeil /> : null}
      <div className={cn("page-open-words space-y-2", candle && "candle-reading")}>
        {page.sections.map((section) => (
          <Fragment key={section.chapter}>
            {section.chapter !== chapter ? (
              <h2 lang={locale} dir={textDir(locale)} className="pt-8 pb-2 text-center font-sans text-ui font-normal text-paper/55">
                {t("bible.chapterN", { n: section.chapter })}
              </h2>
            ) : null}
            {section.verses.map(([label, words], i) => {
              const own = section.chapter === chapter && typeof label === "number";
              const greekHere = webGreek?.chapters.get(section.chapter);
              return (
                <div key={i} id={verseAnchor(section.chapter, chapter, label)} data-verse={own ? "" : undefined} className="scroll-mt-24 -mx-2 px-2 py-0.5">
                  {/* The verse's own tools (2.0): its window, and the app's verse's highlight and note. */}
                  <DownloadedVerse
                    bible={bible}
                    book={book}
                    bookName={bookName}
                    pageChapter={chapter}
                    chapter={section.chapter}
                    verse={typeof label === "number" ? label : ""}
                    words={words}
                    greek={!!greekHere}
                    fathers={fathers}
                    onQuickHighlight={quick.offer}
                  >
                    {(look, greekOpenerRef, mark) =>
                      greekHere ? (
                        <WebVerse
                          label={label}
                          words={words}
                          greek={typeof label === "number" ? greekHere.get(label) : undefined}
                          strongs={webGreek!.strongs}
                          onWordStudy={openStudy}
                          look={look}
                          wordsOpenGreek={false}
                          greekOpenerRef={greekOpenerRef}
                          mark={mark}
                        />
                      ) : (
                        <MarkedWords label={label} words={words} look={look} mark={mark} />
                      )
                    }
                  </DownloadedVerse>
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
      {withGreek.length ? studySheet : null}
      {fathersHere ? (
        <MobileCommentarySheet
          bookName={bookName}
          chapter={chapter}
          verse={fathersOpen?.verse ?? null}
          heading={fathersOpen?.heading ?? null}
          commentary={notes}
          onClose={() => setFathersOpen(null)}
        />
      ) : null}
      <UndoBar entry={quick.entry} onUndo={quick.undo} />
    </article>
  );
}

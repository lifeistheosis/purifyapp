"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import type { Verse, ChapterCommentary } from "@/lib/bible/load";
import { englishOf, type OpenedInterlinear } from "@/lib/bible/interlinearColumns";
import type { CrossRefItem } from "@/lib/bible/crossRefShape";
import {
  loadChapterCrossRefs,
  loadInterlinear,
  loadStrongs,
  peekChapterGreek,
} from "@/lib/bible/chapterData";
import { warmCommentaryFacesWhenIdle, warmCommentaryWhenIdle } from "@/lib/bible/warmCommentary";
import { useInterlinearDrawn } from "@/lib/bible/interlinear";
import { HebrewCredit, HebrewHeadNote } from "@/components/bible/HebrewNote";
import { OtOriginalHead } from "@/components/bible/OtOriginalHead";
import { GREEK_FIRST, useOtOriginal } from "@/lib/bible/otOriginal";
import { isNativeClient } from "@/lib/platform/native";
import { proseByDefault } from "@/lib/reader/flowDefault";
import { plusFeaturesNow } from "@/lib/entitlements/usePlusFeatures";
import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { CrossRefSheet } from "./CrossRefSheet";
import { useWordStudy } from "./useWordStudy";
import type { StrongsEntry } from "@/lib/bible/strongs";
import { VerseRow } from "./VerseRow";
import { CommentarySheetHost, type CommentaryOpener } from "./CommentarySheetHost";
import { HighlightLegend } from "./HighlightLegend";
import {
  BIBLE_START_SIZE,
  FONT_CLASSES,
  SIZE_CLASSES,
  useReaderPrefs,
} from "@/components/reader/ReaderPrefs";
import { useReadingLine } from "@/lib/reader/useReadingLine";
import { CandleVeil } from "@/components/reader/CandleVeil";
import { useCandlelightWorn } from "@/components/theme/useWornPalette";
import { cn } from "@/lib/cn";
import { reportNowReading } from "@/lib/profile/client";
import { useOpenKept } from "@/lib/ui/openKept";
import { useUndo } from "@/lib/ui/useUndo";
import { UndoBar } from "@/components/ui/UndoBar";

/** What was read for one chapter, tagged with the chapter it belongs to. */
type Read<T> = { key: string; data: T } | null;

export function ChapterReader({
  book,
  bookName,
  chapter,
  verses,
  commentaryVerses,
  commentary,
  hasInterlinear = false,
  crossRefVerses,
  testament = "NT",
  paragraphStarts,
}: {
  book: string;
  /** Display name of the book (e.g. "Matthew"). Used by the verse
   *  right-click menu to build copy-as-quote and copy-reference strings. */
  bookName: string;
  chapter: number;
  verses: Verse[];
  /** The verses the Fathers comment on: where the mark is drawn. */
  commentaryVerses?: number[];
  /** The chapter's commentary, when the page carries it (the website does,
   *  so a search engine reads it). Absent in the apps, where it is a file
   *  fetched the first time a verse's commentary is opened. */
  commentary?: ChapterCommentary;
  /** Whether the Greek can stand beside this chapter. The Greek itself, the
   *  English tagged to pair with it and the lexicon are files, fetched when
   *  the reader switches the Greek on (lib/bible/chapterData.ts). */
  hasInterlinear?: boolean;
  /** The verses that have cross-references (New Testament only): where the
   *  mark is drawn. The references are a file, fetched when a Plus reader
   *  opens one. */
  crossRefVerses?: number[];
  /** "OT" or "NT": the testament the word study opens on. */
  testament?: string;
  /** Paragraph view (1.7): the verses that begin a paragraph here, from
   *  data/bible/paragraphs.json. None: the chapter stays a verse a line. */
  paragraphStarts?: number[];
}) {
  // Large for a reader who has never chosen a size (1.8): BIBLE_START_SIZE.
  const { size, font, leadingValue } = useReaderPrefs(BIBLE_START_SIZE);
  // Candlelight (1.9, the owner's pick A and B): the verse being read lit,
  // the rest a little dimmed, a soft glow where the eye rests, dark edges.
  // The palette that is worn, not the one stored: Candlelight at Vespers wears it over
  // the reader's own, and a reader the gate has refused does not wear it at all.
  const candle = useCandlelightWorn();
  useReadingLine(candle);
  // Paragraph view: where the chapter has paragraphs, and not while the
  // Greek stands beside each verse. Whether they run as paragraphs is the
  // reader's choice on <html>, or the book's own way where they never chose
  // (2.1, round 6 item 2; lib/reader/flowDefault.ts): app/globals.css draws it,
  // so the page drawn before the app wakes is the page the reader keeps.
  const starts = new Set(paragraphStarts ?? []);
  const key = `${book}/${chapter}`;
  // "Now reading" on the reader's Community profile, if they turned it on
  // (lib/profile/client.ts checks the switch on this device; the server
  // checks the real one). Book and chapter only, once per chapter.
  useEffect(() => {
    reportNowReading(`${book}/${chapter}`);
  }, [book, chapter]);
  // A verse marked or unmarked by a double tap is offered back for a moment (1.8).
  const quick = useUndo();
  const has = useMemo(() => new Set(commentaryVerses ?? []), [commentaryVerses]);
  const hasRefs = useMemo(() => new Set(crossRefVerses ?? []), [crossRefVerses]);

  // The Greek, read when it is switched on and not before. Until 1.5.1 every
  // chapter page carried it, the English tagged to pair with it and a cut of
  // the lexicon, twice over, for a switch most readers leave off. A reader
  // who has it on sees the English first and the Greek a moment later, as
  // they already did: the switch lives on the device and the page is drawn
  // before it is read.
  //
  // From 2.0 (build 102 note 7) the chapter turns a moment after the switch
  // moves, in a transition (useInterlinearDrawn), and where the Greek is
  // already read (the ••• sheet reads it ahead, lib/bible/warmInterlinear.ts)
  // the chapter turns with it in that same turn: once, not English rows first
  // and the Greek after them.
  const interlinearOn = useInterlinearDrawn();
  const flowable = !interlinearOn && starts.size > 0;
  const [greek, setGreek] = useState<Read<{ lines: OpenedInterlinear; strongs: Record<string, StrongsEntry> }>>(null);
  const greekWanted = hasInterlinear && interlinearOn;
  if (greekWanted && greek?.key !== key) {
    const ready = peekChapterGreek(book, chapter);
    if (ready) setGreek({ key, data: ready });
  }
  useEffect(() => {
    if (!greekWanted) return;
    let live = true;
    void Promise.all([loadInterlinear(book, chapter), loadStrongs()]).then(([lines, strongs]) => {
      const read = `${book}/${chapter}`;
      if (live && lines) startTransition(() => setGreek((had) => (had?.key === read ? had : { key: read, data: { lines, strongs: strongs ?? {} } })));
    });
    return () => {
      live = false;
    };
  }, [book, chapter, greekWanted]);
  // What was read for another chapter is never drawn beside this one.
  const g = greek?.key === key ? greek.data : null;
  // The Hebrew beside an Old Testament chapter (1.9, lib/bible/hebrewText.ts),
  // read with the Greek in the same file: each verse's line, the first verse
  // of each run beside which none stands, and whether a written word in
  // brackets occurs, so the note over the chapter says what the brackets are.
  // From 2.1 (GREEK_FIRST, lib/bible/otOriginal.ts) one original at a time stands beside an Old
  // Testament chapter: the Greek, the Church's standard, unless the reader chose the Hebrew.
  const otChoice = useOtOriginal();
  const choosing = GREEK_FIRST && testament === "OT" && greekWanted;
  const greekBeside = !choosing || otChoice === "greek";
  const hebrewLines = g?.lines.hebrew;
  const hebrewHere = !!hebrewLines && Object.keys(hebrewLines).length > 0;
  const hebrewShown = interlinearOn && hebrewHere && (!choosing || otChoice === "hebrew");
  const apartFrom = new Map((g?.lines.hebrewApart ?? []).map((run) => [run[0], run] as const));
  const hebrewWritten = hebrewHere && Object.values(hebrewLines!).some(([, words]) => words.includes("("));

  // The commentary, read the first time a verse's commentary is opened,
  // unless the page brought it. In the apps it is also read ahead once the
  // chapter has settled, so that first tap does not wait for it
  // (lib/bible/warmCommentary.ts).
  const hasNotes = !commentary && (commentaryVerses?.length ?? 0) > 0;
  useEffect(() => {
    if (!hasNotes) return;
    return warmCommentaryWhenIdle(book, chapter, isNativeClient());
  }, [book, chapter, hasNotes]);
  // A page that brought its commentary (the website) still has its faces to
  // fetch before the sheet rises in them (build 102 note 4, lib/ui/warmFaces.ts).
  useEffect(() => {
    if (!commentary) return;
    return warmCommentaryFacesWhenIdle(commentary, isNativeClient());
  }, [commentary]);
  // The sheet holds the verse open and the notes it read, so a tap draws the
  // sheet and not this chapter's verses again (build 102 note 4,
  // components/bible/CommentarySheetHost.tsx).
  const sheet = useRef<CommentaryOpener>(null);
  const openCommentary = (n: number) => sheet.current?.open(n);

  // Cross-references are Plus: shown to everyone, opened for Plus, and the
  // upgrade sheet named for them for everyone else
  // (lib/entitlements/usePlusFeatures.ts). Read when one is opened.
  // Left by one of their links, they stand open at it again on Back (N66): a
  // reader goes through them one by one, and until 2.1 the second began at the
  // verse again.
  const [refsVerse, setRefsVerse] = useState<number | null>(null);
  const keptRefs = useOpenKept<{ verse: number; from: string } | null>("linked verses", null);
  const [refsFrom, setRefsFrom] = useState<string | undefined>(undefined);
  const [readRefs, setReadRefs] = useState<Read<Record<number, CrossRefItem[]>>>(null);
  const refs = readRefs?.key === key ? readRefs.data : null;
  const upgrade = useUpgradeModal();
  // The Greek word study, Plus the same way (components/bible/useWordStudy.tsx).
  const { openStudy, sheet: studySheet } = useWordStudy(testament === "OT" ? "ot" : "nt");
  const openRefs = (n: number, from?: string) => {
    void plusFeaturesNow().then(async (ok) => {
      if (ok === false) {
        // Nobody asked for them on the way back: they only stand where they stood.
        if (!from) upgrade.open("crossrefs");
        return;
      }
      if (!refs) {
        // A file that cannot be read opens nothing, rather than throwing
        // past the tap (Fable's release check 1, B2).
        const data = await loadChapterCrossRefs(book, chapter).catch(() => null);
        if (!data) return;
        setReadRefs({ key: `${book}/${chapter}`, data });
      }
      setRefsFrom(from);
      setRefsVerse(n);
    });
  };
  const cameBackTo = useRef(keptRefs.begin);
  useEffect(() => {
    const open = cameBackTo.current;
    cameBackTo.current = null;
    if (open) openRefs(open.verse, open.from);
    // Once, as the chapter opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <article
        className={cn(
          "text-paper/90",
          FONT_CLASSES[font],
          SIZE_CLASSES[size],
        )}
        style={leadingValue ? { lineHeight: leadingValue } : undefined}
      >
        {/* The first lines arrive one after another as the chapter opens
            (page-open-words, globals.css "The page", 1.8). The chapter's
            first verse wears its number, in red with a dot where the
            Fathers comment, as every verse does: the title over it is the
            page's opening now, and the drop cap it had until 1.7 is not in
            the owner's pick (round 2, B). */}
        {candle ? <CandleVeil /> : null}
        {choosing ? <OtOriginalHead /> : null}
        {hebrewShown ? <HebrewHeadNote written={hebrewWritten} /> : null}
        {/* Run as paragraphs, two verses share a line, and the block that holds
            the lines sets their order, whatever each verse says of its own
            words. So it says it: this is the app's English, left to right under
            Arabic and Urdu too. Until 2026-12-25 it did not, and John 1 ended
            "And he saith unto things than these." A Bible in another language
            is not drawn here: its page says its own (DownloadedChapter.tsx). */}
        <div
          dir={flowable ? "ltr" : undefined}
          className={cn("page-open-words space-y-2", flowable && "reading-flow", candle && "candle-reading")}
          data-flow-default={flowable ? (proseByDefault(book) ? "prose" : "lines") : undefined}
        >
          {verses.map((v) => (
            <VerseRow
              key={v.n}
              paraStart={flowable && starts.has(v.n)}
              book={book}
              bookName={bookName}
              chapter={chapter}
              verse={v}
              hasCommentary={has.has(v.n)}
              greekAvailable={hasInterlinear}
              onOpenCommentary={
                has.has(v.n) ? () => openCommentary(v.n) : undefined
              }
              originalText={greekBeside ? g?.lines.text[v.n] : undefined}
              originalTokens={greekBeside ? g?.lines.tokens[v.n] : undefined}
              englishTokens={greekBeside ? englishOf(g?.lines, v.n, v.text) : undefined}
              hebrew={hebrewShown ? hebrewLines![v.n] : undefined}
              hebrewApart={hebrewShown ? apartFrom.get(v.n) : undefined}
              strongs={g?.strongs}
              onOpenCrossRefs={hasRefs.has(v.n) ? () => openRefs(v.n) : undefined}
              onWordStudy={openStudy}
              onQuickHighlight={quick.offer}
            />
          ))}
        </div>
        {hebrewShown ? <HebrewCredit /> : null}
        <HighlightLegend book={book} chapter={chapter} />
      </article>
      {studySheet}
      <CrossRefSheet
        book={book}
        chapter={chapter}
        verse={refsVerse}
        items={refsVerse !== null ? (refs?.[refsVerse] ?? []) : []}
        from={refsFrom}
        onClose={() => {
          keptRefs.keep(null);
          setRefsVerse(null);
        }}
        onLeave={(from) => {
          if (refsVerse !== null) keptRefs.keep({ verse: refsVerse, from });
          setRefsVerse(null);
        }}
      />
      {has.size > 0 && (
        <CommentarySheetHost opener={sheet} book={book} bookName={bookName} chapter={chapter} commentary={commentary} />
      )}
      <UndoBar entry={quick.entry} onUndo={quick.undo} />
    </>
  );
}

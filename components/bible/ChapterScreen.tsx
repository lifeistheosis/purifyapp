"use client";

import type { ReactNode } from "react";

import { BibleFirstTime } from "@/components/bible/BibleFirstTime";
import { BibleLanguageOffer } from "@/components/bible/BibleLanguageOffer";
import { BibleSearch } from "@/components/bible/BibleSearch";
import { BookChapterSidebar } from "@/components/bible/BookChapterSidebar";
import { BookSwitcher } from "@/components/bible/BookSwitcher";
import { ChapterBookmarkButton } from "@/components/bible/ChapterBookmarkButton";
import { ChapterDiscussions } from "@/components/bible/ChapterDiscussions";
import { ChapterEnd } from "@/components/bible/ChapterEnd";
import { ChapterKeyNav } from "@/components/bible/ChapterKeyNav";
import { DownloadedChapter } from "@/components/bible/DownloadedChapter";
import { ChapterWheel } from "@/components/bible/ReaderWheels";
import { KeptPlace } from "@/components/bible/KeptPlace";
import { ReadingsFlowBar } from "@/components/bible/ReadingsFlowBar";
import { PlanFlowBar } from "@/components/plans/PlanFlowBar";
import { ListenButton, ReadAloudFollow } from "@/components/bible/ReadAloud";
import { GreekNumberingNote } from "@/components/bible/GreekNumberingNote";
import { HebrewChapterNote } from "@/components/bible/HebrewNote";
import { InterlinearToggle } from "@/components/bible/InterlinearToggle";
import { LazyStudyRail } from "@/components/bible/LazyStudyRail";
import { MobileChapterPill } from "@/components/bible/MobileChapterPill";
import { ReaderSettingsMenu } from "@/components/bible/ReaderSettingsMenu";
import { AmbienceButton } from "@/components/player/AmbienceButton";
import { ReadingProgressBar } from "@/components/bible/ReadingProgressBar";
import { RestoreTranslation } from "@/components/bible/RestoreTranslation";
import { TitleTranslation } from "@/components/bible/TitleTranslation";
import { TranslationSwitcher } from "@/components/bible/TranslationSwitcher";
import { VerseFocusFlash } from "@/components/bible/VerseFocusFlash";
import { SourceList, marked, type ListedSource } from "@/components/citations/Marked";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { T } from "@/components/i18n/T";
import { BIBLE_START_SIZE, ReaderFocusButton, ReaderFocusController, ReaderPrefsProvider } from "@/components/reader/ReaderPrefs";
import { DayKeptAt } from "@/components/onboarding/DayFrame";
import { KeepDay } from "@/components/streak/KeepDay";
import type { BibleBook, NamedPassageId } from "@/lib/bible/books";
import { openBooks } from "@/lib/bible/booksSheet";
import { useDownloadedChapter } from "@/lib/bible/downloads/useShownBible";
import { useInterlinearDrawn } from "@/lib/bible/interlinear";
import { interlinearOffered, webGreekBook, webGreekChapter } from "@/lib/bible/webGreekIndex";
import { hebrewLine } from "@/lib/bible/psalmNumbers";
import { numberedApart } from "@/lib/bible/numberedApart";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { cn } from "@/lib/cn";
import { useScrollAway } from "@/lib/ui/scrollAway";
import Link from "next/link";
import { LICENCE_PAGES } from "@/lib/credits/licencePages";
import { WebOnly } from "@/components/platform/PlatformGate";

import { textShown } from "@/lib/voices/voices";
import "./focus.css";

/** Where a mark in a book's introduction leads: its source, under the introduction. */
const INTRO_SOURCE = "intro-source-";

/**
 * A chapter of the Bible, as a screen: the bars, the switchers, the title,
 * and the places the verses and the Fathers go.
 *
 * It is one client component for the reason components/layout/AppFrame.tsx
 * is one. Each client component a SERVER component renders is named in the
 * page's payload on a line of its own, about 590 bytes here, and this page
 * drew twenty-six of them straight from app/(app)/bible/[book]/[chapter]:
 * 15 KB of a 51 KB chapter, on each of 1,362 chapters, and the screen's own
 * markup written out beside them every time. Drawn from here they are named
 * once, in this file's code.
 *
 * Nothing about the screen changed. The server page still reads the chapter
 * and fills three places:
 *
 *  - `topBar`, the phone's bar. It is mounted from the page because the back
 *    bar's own list of screens that have a bar is checked against pages and
 *    layouts, and only there (lib/nav/__tests__/backBar.test.ts). A bar
 *    mounted in here would be one that check cannot see.
 *  - `reader`, the verses. The public-domain reader in the apps, and on the
 *    website a licensed translation when one is chosen.
 *  - `rail`, the Fathers beside the text on a wide screen. The website writes
 *    them into the page; the apps' page says "fetched", and the screen reads
 *    them when the rail is first seen (LazyStudyRail.tsx).
 *
 * The last two stay the server's so that an app never carries the code of
 * the pair it does not use. Whatever else belongs to a chapter's screen goes
 * in here, not back in the page.
 *
 * Phones and tablets, 1.8: the page (the owner's pick B of round 2, locked
 * 2026-10-27; Homebase/boards/purify-master/variants/02-bible). No bar at
 * all: the way back and ••• stand on two round plates over the page (the
 * page's `topBar`, MobileTopBar `plates`; Aa went inside ••• on the owner's
 * pick B of 2026-10-28), and the chapter opens like a book, on its words:
 * the book's name over "Chapter 1", a short rule, then the first lines,
 * arriving one after another (globals.css, "The page"). What stood above the
 * title until 1.7 (the row of pills, the search, the chapter strip), the top
 * bar's own buttons and the reader's settings are in the ••• sheet
 * (ReaderSheet); the floating pill at the foot turns the chapter, says
 * the verse and the minutes left, and holds Listen. The plates, the pill
 * and, in the apps, the tab bar step away as the reader reads on and come
 * back on a scroll up (lib/ui/scrollAway.ts). The words are Large for a
 * reader who has never chosen a size (BIBLE_START_SIZE). On a tablet the
 * text is one column in the middle, the Fathers open in the sheet a phone
 * uses. The computer keeps its toolbar, its popovers and the study rail, and
 * opens on the same title.
 */
export function ChapterScreen({
  book,
  chapter,
  totalVerses,
  showInterlinear,
  greekNumberedApart,
  hebrewNote = null,
  configuredLicensed,
  licensedId,
  usingLicensed,
  intro,
  introFacts = null,
  introSources = [],
  hasChapterCommentary,
  commentaryVerses = [],
  namedWhole,
  namedInner,
  nextLine,
  topBar,
  reader,
  rail,
}: {
  book: BibleBook;
  chapter: number;
  totalVerses: number;
  /** The Greek can sit beside this chapter's verses. */
  showInterlinear: boolean;
  /** An Old Testament chapter whose Greek is numbered apart from its English. */
  greekNumberedApart: boolean;
  /**
   * An Old Testament chapter beside which the Hebrew does not stand, and why
   * (lib/bible/hebrewText.ts): its book or this chapter is not in the Hebrew
   * Bible, or the two do not answer verse for verse here.
   */
  hebrewNote?: "book" | "chapter" | "apart" | null;
  /** Licensed translations that are set up, for the switcher. */
  configuredLicensed: string[];
  /** The licensed translation asked for, carried on to the next chapter. */
  licensedId: string | null;
  /** A licensed translation is what the reader is showing. */
  usingLicensed: boolean;
  /** "About this book", on a book's first chapter. */
  intro: string | null;
  /** Who wrote it, when, what it is: the head of "Before you read" (1.7). */
  introFacts?: { by: string; when: string; about: string } | null;
  /** The quotations in "About this book", numbered where they stand, each with its line (1.8). */
  introSources?: ListedSource[];
  hasChapterCommentary: boolean;
  /** The verses the Fathers comment on, for a downloaded Bible that carries them (2.0, the World English Bible). */
  commentaryVerses?: number[];
  /** The name the Church knows the whole chapter by, if it has one. */
  namedWhole: NamedPassageId | null;
  /** Named passages that begin partway through the chapter. */
  namedInner: readonly { id: NamedPassageId; verse: number }[];
  /** The next chapter's first words, for the way on at this one's end (ChapterEnd). */
  nextLine: string | null;
  /** The phone's bar over the chapter. The page mounts it; see below. */
  topBar: ReactNode;
  reader: ReactNode;
  /** Null for a book with no commentary at all: the rail is not drawn. "fetched" where the page carries none of its notes. */
  rail: ReactNode | "fetched";
}) {
  const slug = book.slug;
  // A Bible the reader downloaded (1.9, lib/bible/downloads/): the chapter in
  // its words, when the reader reads in it and it has the book. Until its
  // book is read the page holds its place; a book that cannot be had shows
  // the English, and says so, as does a book the Bible does not have, and a
  // chapter it does not have: the Bibles of the Hebrew canon end the Psalms at
  // 150 and Daniel at 12, so Psalm 151 and Susanna and Bel are in English.
  const { t } = useTranslate();
  const { lacking, downloaded, missing, unopened } = useDownloadedChapter(slug, chapter, book.chapters);
  // Beside a Bible that numbers as most Bibles do (the Hebrew's Psalms), a
  // chapter it numbers apart from the app's has no rail: the Fathers' notes
  // follow the app's numbers and would stand at the wrong verses, or on the
  // wrong psalm (2.0, suggestions.md item 29; lib/bible/numberedApart.ts).
  const fathers = rail === "fetched" ? <LazyStudyRail book={slug} chapter={chapter} empty={!hasChapterCommentary} /> : rail;
  const railShown = downloaded?.bible.psalms === "hebrew" && numberedApart(slug, chapter) ? null : fathers;
  // The Interlinear switch, where it changes the page: over the English where
  // its Greek or Hebrew stands, over the World English Bible where a chapter of
  // its book has the Greek, and over no other downloaded Bible (2.0;
  // lib/bible/webGreekIndex.ts). The WEB says where the Greek beside it comes
  // from, and why a chapter of it has none.
  const greekOffered = interlinearOffered(showInterlinear, downloaded?.bible.id ?? null, slug);
  const interlinearOn = useInterlinearDrawn();
  const webPage = downloaded?.bible.id === "en-web" && downloaded.text.state === "ready" ? downloaded.text.page : null;
  const webHasOwn = !!webPage?.sections.some((s) => s.chapter === chapter);
  const webGreekHere = webHasOwn && webGreekChapter(slug, chapter);
  const webGreekApart = webHasOwn && webGreekBook(slug) && !webGreekHere;
  // Under a psalm's number, where most Bibles have it: for the app's
  // Septuagint numbering, and a Bible that keeps it (the Synodal, the Greek).
  // A Bible numbered as the Hebrew (the Van Dyck, the Reina-Valera, the
  // Serbian) is where most Bibles are already, so its page says nothing.
  const psalmLine = slug === "psalms" && downloaded?.bible.psalms !== "hebrew" ? hebrewLine(chapter) : null;
  // The line that says the red verse numbers open the Fathers, where they do (the first time alone, 2.1).
  const showsHint = hasChapterCommentary && !usingLicensed && (!downloaded || downloaded.bible.id === "en-web");
  const verses = downloaded?.text.state === "ready" && downloaded.text.page.last ? downloaded.text.page.last : totalVerses;
  // Listen, wherever the page shows words a voice may read (1.9): not a
  // licensed translation, nor a downloaded page that only says where its verses stand.
  const listens = !usingLicensed && !(downloaded?.text.state === "ready" && downloaded.text.page.elsewhere);
  // The round buttons over the page, the pill at its foot and the app's tab
  // bar step away while the reader reads on, and come back on a scroll up.
  useScrollAway();
  return (
    <ReaderPrefsProvider>
      <ReaderFocusController />
      {topBar}
      <div className="bg-night flex">
        <ChapterKeyNav slug={slug} chapter={chapter} />
        <VerseFocusFlash />
        {/* Today's readings, one after another (1.7). */}
        <ReadingsFlowBar book={slug} chapter={chapter} />
        {/* A reading plan's day, chapter by chapter (1.7). Only one of the two
            is ever under way (lib/plans/session.ts). */}
        <PlanFlowBar book={slug} chapter={chapter} />
        {/* The verse being read aloud, lit and kept in view (1.7), in the
            Bible the page shows it in (1.9). */}
        <ReadAloudFollow book={slug} chapter={chapter} bible={downloaded?.bible ?? null} />
        <ReadingProgressBar slug={slug} bookName={book.name} chapter={chapter} totalVerses={verses} />
        <MobileChapterPill
          slug={slug}
          chapter={chapter}
          totalVerses={verses}
          // Listen plays Heart's recording of the English where it has one
          // (his word of 2026-11-16: the one prerecorded voice). Not over a
          // licensed translation, whose words are not ours to have read aloud,
          // nor a downloaded Bible, nor a page whose verses stand in another
          // chapter (as the computer's toolbar has it).
          listen={listens}
          bible={downloaded?.bible ?? null}
          textKey={downloaded ? `${downloaded.bible.id}:${downloaded.text.state}` : undefined}
        />
        {/* "Use Purify in Русский?", once, as a Bible in another language is picked (1.9). */}
        <BibleLanguageOffer />
        {/* Twenty seconds of a chapter keeps the day for the streak. */}
        <KeepDay strand="day:reading" />
        {/* The computer's parts of this screen are the website's alone: the apps never show them, at any width, and
            drew them hidden with every chapter (2.1; components/platform/NotInApps.tsx says why). */}
        <WebOnly>
          <div data-reader-chrome className="contents">
            <BookChapterSidebar book={book} current={chapter} />
          </div>
        </WebOnly>
        {/* On a phone and a tablet the page starts under the round plates
            (under-plates, globals.css): the plates' row and the design's
            space under it. The computer's header is 72px tall and fixed. */}
        <section className="flex-1 px-5 md:px-10 under-plates md:pt-16 pb-10 md:pb-16 safe-pb-reader min-w-0">
          <div className="mx-auto max-w-[1200px] w-full">
            {/* The computer's toolbar: one row of the reader's pills in two
                groups, "which scripture" on the left (Translation, Book,
                Save) and "how to read it" on the right (Listen, Ambience,
                Reader, Interlinear, Focus), then the verse search. Size, font
                and spacing live in the Reader popover. A book the Fathers do
                not comment on has no rail, and the text stands in the middle,
                so the toolbar takes the text's width there. Phones and
                tablets have the round buttons over the page instead. */}
            <WebOnly>
              <div className="hidden md:block native-md-hidden" data-reader-chrome>
                {/* The two groups part to the ends of one line. A book with no rail
                    stands in the text's 680 pixels, where the pills do not fit on one
                    line: there the line takes the width its pills need, centred over
                    the text as the title is, and never less than the text's (his word,
                    2026-11-29: "button pills clearly bugged", Wisdom 2, where the second
                    group stood under the first on a line of its own). Only a screen too
                    narrow for one line lets the second group under the first, at the
                    left, as before ("the reader is clearly has ui bugs and
                    misalignments", 2 Kings 16). */}
                <div
                  className={cn("mb-4 flex items-center justify-between gap-2.5 flex-wrap", !railShown && "mx-auto w-fit min-w-[min(680px,100%)] max-w-full")}
                  data-reader-toolbar=""
                >
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <TranslationSwitcher currentSlug={slug} configuredLicensed={configuredLicensed} />
                    <BookSwitcher currentSlug={slug} />
                    <ChapterBookmarkButton book={slug} bookName={book.name} chapter={chapter} />
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {/* Read aloud, where the chapter has a reading (1.7). It
                        stood at the end of the title's line until the title
                        became the page's opening (1.8). */}
                    {listens ? <ListenButton book={slug} chapter={chapter} bookName={book.name} bible={downloaded?.bible ?? null} /> : null}
                    {/* Ambience, lit while a sound plays (1.7, the owner's
                        note 25): the computer's place for the phone's sound
                        button on the chapter's pill. */}
                    <AmbienceButton variant="toolbar" />
                    <ReaderSettingsMenu startSize={BIBLE_START_SIZE} at={{ book: slug, chapter, text: usingLicensed ? null : textShown(downloaded?.bible) }} />
                    {greekOffered && <InterlinearToggle />}
                    <ReaderFocusButton />
                  </div>
                </div>
                <div className={cn("mb-6", !railShown && "mx-auto max-w-[680px] xl:max-w-[clamp(680px,calc(465px+17.1vw),794px)]")}>
                  <BibleSearch />
                </div>
              </div>
            </WebOnly>

            <RestoreTranslation testament={book.testament} />
            {/* A change of translation keeps the reader's verse: once the
                chapter stands in the new one, the verse is set back at the
                reading place (build 93 note 20, lib/bible/keepPlace.ts). */}
            <KeptPlace
              textKey={downloaded ? `${downloaded.bible.id}:${downloaded.text.state}` : usingLicensed ? `licensed:${licensedId}` : "english"}
              ready={downloaded ? downloaded.text.state === "ready" : true}
            />

            {/* 280px at lg, 320 at xl, and only where there is a rail. At
                exactly 1024 (iPad landscape, small laptops) the old 320 +
                gap-10 beside the 240px chapter sidebar left the verse column
                about 344px wide, narrower than on a phone. In the apps a
                tablet has no rail (native-md-block): the Fathers open in the
                sheet, and the column stands in the middle. */}
            <div
              className={cn(
                "reader-grid native-md-block",
                railShown && "lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-10",
              )}
            >
              {/* Reader column */}
              <div className="min-w-0 mx-auto w-full max-w-[680px] xl:max-w-[clamp(680px,calc(465px+17.1vw),794px)]">
                {/* The chapter opens like a book (1.8, the owner's pick B of
                    round 2): the book's name, large, over "Chapter 1", and a
                    short rule, all in the middle, then the words. One
                    heading, so a screen reader hears "John, Chapter 1". The
                    name arrives, then the chapter, then the rule draws out
                    from its middle and the first lines come in one after
                    another (globals.css, "The page"); with motion off they
                    are simply there. "John 1" on one line with Listen at its
                    end was the 1.7 title; Listen ends the pill now.
                    On a phone and a tablet the title opens the books (1.8,
                    the owner's pick A of r3-20): the Bible tab is the
                    chapter now, so the books are chosen from it, and a small
                    chevron after "Chapter 1" says so. The heading stays one
                    heading; the way to the books lies over it. Focus puts
                    the way and its chevron away with the pill, so a tap on
                    the title only brings back the way out of focus. */}
                <header id="chapter-title" className="mb-5 text-center">
                  <div className="relative">
                    <h1 className="text-paper">
                      <span className="page-open-title block text-balance break-words text-[40px] leading-[1.08] min-[380px]:text-[44px]">
                        <T k={`bible.books.${slug}`} />
                      </span>{" "}
                      <span className="page-open-sub mt-1.5 block font-sans text-ui font-normal tracking-normal text-paper/55">
                        {/* On a computer the wheel turned over it steps through the chapters (2.0, ChapterWheel). */}
                        <ChapterWheel slug={slug} chapter={chapter}>
                          <T k="bible.chapterN" replacements={{ n: chapter }} />
                        </ChapterWheel>
                        <span aria-hidden data-reader-chrome className="ms-[5px] inline-flex align-[-3px] text-paper/50 md:hidden native-md-inline-flex">
                          <ChevronDown size={17} />
                        </span>
                      </span>
                    </h1>
                    <TitleOpensBooks slug={slug} chapter={chapter} />
                  </div>
                  {/* The translation beside the chapter, one tap from the page on a
                      phone and a tablet (build 93 note 20). */}
                  <TitleTranslation currentSlug={slug} configuredLicensed={configuredLicensed} />
                  {/* The passages the Church knows by name, said where a reader looks.
                      Daniel 13 IS Susanna and 14 IS Bel and the Dragon, so they get their
                      name as a subtitle; Daniel 3 holds the Prayer of Azariah and the Song
                      of the Three partway through, so it links straight to where each
                      begins. Numbers only beside the names, so nothing new to translate.
                      See NAMED_PASSAGES in lib/bible/books.ts for why (2026-09-25). */}
                  {namedWhole ? (
                    <p className="page-open-sub mt-2 font-serif italic text-title-sm md:text-title text-paper/75">
                      <T k={`bible.passages.${namedWhole}`} />
                    </p>
                  ) : null}
                  {/* A psalm's other number, where most Bibles count it
                      differently: our 22 is their 23 (1.7). */}
                  {psalmLine ? (
                    <p className="page-open-sub mt-2 font-sans text-caption text-paper/55">
                      <T k={psalmLine.key} replacements={psalmLine.values} />
                    </p>
                  ) : null}
                  {namedInner.length > 0 ? (
                    <p className="page-open-sub mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 font-sans text-caption text-paper/60">
                      {namedInner.map((p) => (
                        <a
                          key={p.id}
                          href={`#v${p.verse}`}
                          className="underline decoration-paper/25 underline-offset-4 hover:text-paper hover:decoration-paper/60"
                        >
                          <T k={`bible.passages.${p.id}`} /> {chapter}:{p.verse}
                        </a>
                      ))}
                    </p>
                  ) : null}
                  <span aria-hidden className="page-open-rule mx-auto mt-5 block h-px w-7 bg-paper/25" />
                </header>
                {(greekNumberedApart && !downloaded) || webGreekApart ? <GreekNumberingNote /> : null}
                {hebrewNote && !downloaded ? <HebrewChapterNote state={hebrewNote} /> : null}

                {/* Before you read (1.7, the owner's "Do all of these" of
                    2026-10-15): at the start of every book, what it is, who
                    wrote it and when; the longer word about it opens below.
                    Drafts for the owner's and his priest's read
                    (data/bible/intros). Folded to one line under the title
                    from 1.8, so the chapter still opens on its words (the
                    owner's pick B of round 2, which draws John 1 with nothing
                    between the rule and the first verse): a tap opens it in
                    place. Its earlier look, a shouted label and a second box
                    with a ▾ character, was cut as vibe coded on 2026-10-16. */}
                {/* Each glides open where it stands (data-fold-glide, lib/ui/inPageMove.ts): what it lets
                    down is uncovered by its clip and the chapter glides down by its transform, so nothing
                    is pictured and nothing jumps; shut, what it showed folds up into its title. The page
                    has its height at once and follows it (lib/ui/showOpened.ts). Pictured, the two folds,
                    one in the other, took 0.6s before the page could follow, with the top bar drawn out
                    of its place (his word, 2026-11-29: "opening the before you read and the about this
                    book is buggy"); folded by their own height, they pushed the chapter down 64px in one
                    frame at a phone's speed (Gate 20's motion walk, 2026-12-05). */}
                {intro && introFacts ? (
                  <details className="ui-card p-0 page-open-after group/intro mb-6" data-fold-glide="" data-before-you-read="">
                    <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-5 font-sans text-detail font-semibold text-paper/70 transition-colors group-open/intro:text-paper/90 [&::-webkit-details-marker]:hidden">
                      <T k="bible.beforeYouRead" />
                      <svg aria-hidden width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-paper/50 transition-transform duration-300 ease-house group-open/intro:rotate-180 motion-reduce:transition-none">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </summary>
                    <div className="border-t border-paper/[0.08] px-5 pt-4 pb-4">
                      <p lang="en" dir="ltr" className="font-serif text-body leading-[1.55] text-paper/90">{introFacts.about}</p>
                      {/* The labels are the reader's words; the facts, English, say so each (build 90 note 4). */}
                      <dl className="mt-3 grid grid-cols-2 gap-3 font-sans text-caption">
                        <div className="min-w-0">
                          <dt className="text-paper/50"><T k="bible.introBy" /></dt>
                          <dd lang="en" dir="ltr" className="mt-0.5 text-paper/80">{introFacts.by}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-paper/50"><T k="bible.introWhen" /></dt>
                          <dd lang="en" dir="ltr" className="mt-0.5 text-paper/80">{introFacts.when}</dd>
                        </div>
                      </dl>
                    </div>
                    <details className="group/about border-t border-paper/[0.08]" data-fold-glide="">
                      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-5 font-sans text-detail font-semibold text-paper/70 transition-colors group-open/about:text-paper/90 [&::-webkit-details-marker]:hidden">
                        <T k="bible.aboutThisBook" />
                        <svg aria-hidden width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-paper/50 transition-transform duration-300 ease-house group-open/about:rotate-180 motion-reduce:transition-none">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </summary>
                      <div className="px-5 pb-5 font-serif text-body leading-[1.7] text-paper/80 whitespace-pre-line">
                        {marked(intro, introSources, INTRO_SOURCE)}
                      </div>
                      {/* Where its quotations stand (1.8): numbered where
                          they are, listed under the word about the book. */}
                      <SourceList id="intro-sources" idPrefix={INTRO_SOURCE} sources={introSources} lang="en" heading="h3" className="mx-5 mb-5 border-t border-paper/[0.08] pt-5" />
                    </details>
                  </details>
                ) : null}
                {intro && !introFacts && (
                  <details className="ui-card p-0 page-open-after mb-6 group transition-colors" data-before-you-read="">
                    <summary className="cursor-pointer list-none px-6 py-4 flex items-center justify-between">
                      <span className="font-sans text-caption font-semibold text-paper/55 group-open:text-paper/75 transition-colors">
                        <T k="bible.aboutThisBook" />
                      </span>
                      <span aria-hidden className="text-paper/55 group-open:rotate-180 transition-transform motion-reduce:transition-none duration-200 text-caption">
                        <ChevronDown size={14} className="block" />
                      </span>
                    </summary>
                    <div className="px-6 pb-6 -mt-1 font-serif text-body leading-[1.7] text-paper/80 whitespace-pre-line">
                      {marked(intro, introSources, INTRO_SOURCE)}
                    </div>
                    <SourceList id="intro-sources" idPrefix={INTRO_SOURCE} sources={introSources} lang="en" className="mx-6 mb-6 border-t border-paper/[0.08] pt-5" />
                  </details>
                )}

                {/* "Before you read" and the line under it, the first time alone (2.1, his yes of 2026-12-14 to
                    the minimalist batch, 8): what this device has seen is read before the page paints, and
                    app/globals.css keeps them away from then on (lib/bible/firstTime.ts). */}
                <BibleFirstTime book={slug} chapter={chapter} intro={Boolean(intro)} hint={showsHint} />

                {/* Commentary discoverability. The desktop study rail (lg+) is always
                    visible; below lg, and on a tablet in the apps, the Fathers open by
                    tapping a marked verse number, which first-time readers don't discover
                    (community, #purify-suggestions: "How am I able to read his
                    commentary?"). This names the affordance, as one plain line: it was a
                    red-tinted box until 1.7. */}
                {showsHint && (
                  <p className="page-open-after mb-6 lg:hidden native-md-block font-sans text-detail leading-[1.55] text-paper/70" data-bible-hint="">
                    <span className="font-semibold text-paper"><T k="bible.readWithFathers" /></span>{" "}
                    <T k="bible.commentaryHint1" />{" "}
                    <span className="font-semibold text-comment"><T k="bible.commentaryHintRed" /></span>{" "}
                    <T k="bible.commentaryHint2" />
                  </p>
                )}

                {/* The chosen Bible has no such book (the Greek has no 2 Esdras)
                    or chapter (Psalm 151 in a Bible of the Hebrew canon), or its
                    book could not be read: the English, saying why. */}
                {lacking || missing || unopened ? (
                  <p className="page-open-after mb-6 font-sans text-detail leading-[1.55] text-paper/70" data-bible-note="">
                    {lacking
                      ? t("bible.downloads.notInBible", { book: t(`bible.books.${slug}`) })
                      : missing
                        ? t("bible.downloads.chapterNotInBible")
                        : t("bible.downloads.couldNotOpen")}
                  </p>
                ) : null}

                {/* The Fathers beside the World English Bible: the verses they comment on, and whether the rail is beside it (2.0). */}
                {downloaded ? <DownloadedChapter bible={downloaded.bible} text={downloaded.text} book={slug} bookName={book.name} chapter={chapter} fathersVerses={commentaryVerses} railShown={!!railShown} /> : reader}

                {/* When this chapter is today's step of a reader's first week (2.0, off for readers), the
                    day is kept once its last verse has stood on the screen a moment (the owner's yes of
                    2026-11-23). Nothing is drawn, and for any other reader nothing is here at all
                    (components/onboarding/DayFrame.tsx). */}
                <DayKeptAt />

                {/* Everything under the last verse. It has a least height, so that the last verse has left the screen before the
                    page's end can turn it (app/globals.css, "A chapter's room"). */}
                <div data-chapter-foot="">
                  {/* The chapter's own end: the finish, and the next chapter, which opens by a tap or by reading on past the
                      end (his yes of 2026-12-26, docs/plans/chapter-end/). */}
                  <ChapterEnd key={`${slug}/${chapter}`} slug={slug} chapter={chapter} v={licensedId ?? undefined} nextLine={nextLine} />

                  {/* What readers are saying about this chapter in Community, and a
                      way to start a conversation about it. */}
                  <ChapterDiscussions key={`talk/${slug}/${chapter}`} book={slug} bookName={t(`bible.books.${slug}`)} chapter={chapter} />

                  {/* The computer's keys. A tablet in the apps reads as a phone does. */}
                  {!usingLicensed && (
                    <p className="hidden md:block native-md-hidden mt-10 mb-3 font-sans text-eyebrow text-paper/55 leading-[1.6]" data-reader-chrome>
                      ← → <T k="bible.readerShortcuts" />
                    </p>
                  )}

                  {!usingLicensed && (
                    <p className="mt-6 md:mt-3 font-sans text-eyebrow text-paper/55 leading-[1.6]">
                      <T k={downloaded ? `bible.downloads.source.${downloaded.bible.id}` : "bible.chapterSources"} />
                      {webGreekHere && interlinearOn ? (
                        <>
                          {" "}
                          <T k={book.testament === "NT" ? "bible.downloads.greekBeside.nt" : "bible.downloads.greekBeside.ot"} />
                        </>
                      ) : null}
                    </p>
                  )}
                  {/* The GPL asks that its terms travel with the text (the Almeida of 1911): its page, offline in the
                      apps, on a line of its own under the source, so the source keeps its even lines. */}
                  {!usingLicensed && downloaded && LICENCE_PAGES[downloaded.bible.id] ? (
                    <Link
                      href={LICENCE_PAGES[downloaded.bible.id]}
                      data-licence-link={downloaded.bible.id}
                      className="inline-flex min-h-11 items-center font-sans text-eyebrow text-paper/55 underline underline-offset-2 decoration-paper/30 hover:text-paper"
                    >
                      <T k="credits.gpl.link" />
                    </Link>
                  ) : null}
                </div>

                {/* Mobile + tablet: commentary is opened on demand via the
                    verse-number glyph; ChapterReader owns the MobileCommentarySheet. */}
              </div>

              {/* Desktop study rail: the website's wide screen only. */}
              {railShown ? (
                <aside className="hidden lg:block native-md-hidden" data-reader-chrome>
                  <div className="sticky top-[88px] max-h-[calc(100dvh-104px)] overflow-y-auto scrollbar-thin pr-2 -mr-2">
                    <p className="font-sans text-caption font-semibold text-paper/55 mb-4">
                      <T k="bible.patristicCommentary" />
                    </p>
                    {railShown}
                  </div>
                </aside>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </ReaderPrefsProvider>
  );
}

/**
 * The title's way to the books, on a phone and a tablet (1.8, r3-20 A): a
 * button over the heading, so the heading itself stays the page's one h1,
 * read as "John, Chapter 1", and this is read as what the pill's name says
 * it does. It opens the sheet the pill holds (lib/bible/booksSheet.ts). The
 * computer chooses a book from its toolbar's Book pill and has no sheet, so
 * it has no button here either.
 */
function TitleOpensBooks({ slug, chapter }: { slug: string; chapter: number }) {
  const { t } = useTranslate();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={t("bible.pickChapterCurrentAria", { book: t(`bible.books.${slug}`), chapter })}
      data-title-books=""
      data-reader-chrome
      onClick={openBooks}
      className="absolute inset-0 rounded-2xl md:hidden native-md-block"
    />
  );
}

"use client";

import { ListenHere } from "@/components/reading/ListenHere";
import { listenTitle } from "@/lib/listen/texts";
import { SelectionToolsLazy } from "@/components/reading/SelectionToolsLazy";
import { listenId } from "@/lib/listen/texts";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { houseWords, printedWords } from "@/lib/saints/printed";
import type { WritingContent, Section, SectionLine } from "@/lib/saints/load";
import type { Saint } from "@/lib/saints/saints";
import {
  atOf,
  divisionsOf,
  findAt,
  parseAt,
  shownMarks,
  placeWords,
  synopsisChapter,
  synopsisWords,
  type ParagraphPlace,
  type WorkDivisions,
} from "@/lib/saints/divisions";
import { loadPosition } from "@/lib/reader/position";
import { partShare } from "@/lib/reading/shareWork";
import { workHref } from "@/lib/reading/workHref";
import { moveLegacyAnnotations } from "@/lib/saints/layoutMoves";
import { carryMovedPlaces } from "@/lib/saints/carryMoves";
import { movesInto, movesOutOf } from "@/lib/saints/workMoves";
import { partsOf, neighbours, type SectionHead } from "@/lib/saints/parts";
import { placeOf } from "@/lib/citations/cite";
import { ParagraphRow } from "./ParagraphRow";
import { VoiceBand } from "./VoiceBand";
import { MobileWorkPill } from "./MobileWorkPill";
import { WorkHead } from "./WorkHead";
import { WorkContents } from "./WorkContents";
import { usePartWords } from "./partWords";
import { atBeginning, chapterOf, useChapterTarget, useGoToChapter, useKeepPlace, useLanding } from "./useWorkPlace";
import { FONT_CLASSES, SIZE_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { AboutBook } from "@/components/reading/AboutBook";
import { MoreLikeThis } from "@/components/reading/MoreLikeThis";
import { PartEnd } from "@/components/reading/PartEnd";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { lineOf, linesOf } from "@/lib/reading/chapterLines";
import type { Book } from "@/lib/reading/book";
import { citedAs } from "@/lib/reading/citedAs";
import { saidAgain } from "@/lib/reading/incipit";
import { WORK_ABOUT_EVENT, WORK_CONTENTS_EVENT, answerWorkAsk, hearWaitingWorkAsk, setWorkNow } from "@/lib/saints/workNow";
import { useScrollAway } from "@/lib/ui/scrollAway";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { unitFor } from "@/lib/desktop/presenceModes";
import type { TileCard } from "@/lib/reading/select";
import { EarnedMoment } from "@/components/reader/EarnedMoment";
import { ReadToEndMark } from "@/components/reading/ReadToEndMark";
import { UndoBar } from "@/components/ui/UndoBar";
import { useUndo } from "@/lib/ui/useUndo";

/** What About this book and a book's end show: the book, the key it is counted by, and the books like it. */
export type AboutWork = { book: Book; key: string; like: TileCard[] };

/**
 * The reader of a Father's work, one chapter at a time as a page of its own in the work's page (1.8, his pick A of r3-29,
 * "As the Bible reads"; the one reader of N24, his yes of December 26, 2026, docs/plans/reading-room/README.md):
 *
 *  - Opened at its beginning, a book stands at its own page first (components/reading/BookFront.tsx), and its first chapter
 *    begins under it. Opened where the reader left off, it opens there.
 *  - A chapter has its own name over its words (WorkHead), its words with no box round them, and one close, which is also
 *    the way on (components/reading/PartEnd.tsx). Its leaf turns to the next (lib/reading/turnLeaf.ts).
 *  - The Bible's pill turns the chapters (MobileWorkPill); the contents list them by name (WorkContents); ••• holds the
 *    settings, the bookmark, About this book and the search (MobileWorkActions). The round buttons, the pill and the tab bar
 *    step away while the reader reads on (lib/ui/scrollAway.ts).
 *
 * The parts have one name everywhere, the work's own (lib/saints/parts.ts). Chapters stay inside the work's page: the works'
 * 4,739 parts as pages would not fit the apps' 240 MB.
 *
 * Which chapter: the address's (#sN, #p-N-I, #at-1.1.1), else the kept place (lib/reader/position.ts), else the first. A
 * return lands on the paragraph the reader stopped at and the rest of the chapter steps back for a moment, as a verse lands
 * (globals.css, data-place-focus), on the motion switch.
 */
export function WritingReader({
 saint,
 content,
 openedAt,
 author,
 about,
}: {
 saint: Saint;
 content: WritingContent;
 /**
  * When the page opened (performance.now()), for a reader whose text
  * arrives after it: LazyWritingReader in the apps. A reader who has
  * touched the page since then is not taken to their saved place.
  */
 openedAt?: number;
 /**
  * Who wrote the work, as its cover says him (1.8): a citation names the
  * author, who is not always the saint whose page the work is on (the Life
  * of Antony is St Athanasius's). Null for a work no one signed, which is
  * cited by its title alone; the saint's name when it is not given.
  */
 author?: string | null;
 /** The book, for About this book and the books like it; none where the work has none. */
 about?: AboutWork | null;
}) {
 const { t } = useTranslate();
 const { size, font } = useReaderPrefs();
 const { pill } = usePartWords();
 const key = `${saint.slug}/${content.slug}`;
 // The round buttons over the page, the pill and the tab bar step away while
 // the reader reads on, and come back on a scroll up.
 useScrollAway();

 // The edition's own divisions laid over the text (1.8, lib/saints/
 // divisions.ts), and the parts' names read from them (lib/saints/parts.ts).
 const divisions = useMemo(() => divisionsOf(key, content), [key, content]);
 const { heads, contents } = useMemo(() => partsOf(content.sections, divisions, content.title), [content.sections, divisions, content.title]);

 // Highlights and notes kept under a work's old layout follow their
 // paragraphs to where they stand now (lib/saints/layoutMoves.ts), and what
 // was kept under the address of a part that has left this work, or come
 // into it, follows it there (lib/saints/workMoves.ts).
 useEffect(() => {
 moveLegacyAnnotations(saint.slug, content.slug);
 if (movesOutOf(saint.slug, content.slug).length || movesInto(saint.slug, content.slug).length) carryMovedPlaces();
 }, [saint.slug, content.slug]);

 // ── Which chapter (components/saints/useWorkPlace.ts) ─────────────────────
 const target = useChapterTarget(saint.slug, content.slug);
 const at = useMemo(
 () =>
 chapterOf(target, content.sections, (place) => {
 const path = parseAt(place);
 return divisions && path ? findAt(divisions, content, path) : null;
 }),
 [target, content, divisions],
 );
 const sec = content.sections.find((s) => s.n === at.n) ?? content.sections[0];
 const head = heads.find((h) => h.n === sec.n) ?? heads[0];
 const { prev, next } = neighbours(heads, sec.n);
 const words = useMemo(() => sec.paragraphs.map((p) => (p.trim() ? p.trim().split(/\s+/).length : 0)), [sec]);

 const go = useGoToChapter();
 const first = content.sections[0]?.n ?? 1;
 // The book's own page stands over the chapter, with its name on it already.
 const front = Boolean(about) && atBeginning(target, first);

 // The chapter on the screen, for the ••• sheet over the page (lib/saints/workNow.ts),
 // and what its Share hands on: the work's page, at the chapter being read in
 // a work of more than one (build 95 note 15, lib/reading/shareWork.ts).
 const page = workHref(saint.slug, content.slug);
 const several = content.sections.length > 1;
 useEffect(() => {
 const label = pill(head);
 setWorkNow({ saintSlug: saint.slug, saintName: saint.name, workSlug: content.slug, workTitle: content.title, sectionN: sec.n, sectionTitle: sec.title, label, share: partShare({ title: content.title, page }, several ? { n: sec.n, label } : null) });
 }, [saint.slug, saint.name, content.slug, content.title, sec.n, sec.title, head, pill, page, several]);
 useEffect(() => () => setWorkNow(null), []);

 // ── The sheets ─────────────────────────────────────────────────────────
 const [sheet, setSheet] = useState<"contents" | "about" | null>(null);
 // Where the reader is in the book as its contents open: none on the book's own page, before its first words are read.
 const [spot, setSpot] = useState<{ n: number; paragraph: number } | null>(null);
 const spotNow = useRef<() => { n: number; paragraph: number } | null>(() => null);
 useEffect(() => {
  spotNow.current = () => {
   const kept = loadPosition(saint.slug, content.slug);
   if (kept?.sectionN === sec.n) return { n: sec.n, paragraph: kept.paragraph };
   return front ? null : { n: sec.n, paragraph: 0 };
  };
 }, [saint.slug, content.slug, sec.n, front]);
 useEffect(() => {
 const contentsOpen = () => {
  answerWorkAsk();
  setSpot(spotNow.current());
  setSheet("contents");
 };
 const aboutOpen = () => {
  answerWorkAsk();
  setSheet("about");
 };
 window.addEventListener(WORK_CONTENTS_EVENT, contentsOpen);
 window.addEventListener(WORK_ABOUT_EVENT, aboutOpen);
 // A tap on the book's page before this reader was here (the apps read a work's text a moment after its page opens): heard now.
 hearWaitingWorkAsk();
 return () => {
 window.removeEventListener(WORK_CONTENTS_EVENT, contentsOpen);
 window.removeEventListener(WORK_ABOUT_EVENT, aboutOpen);
 };
 }, []);
 // A chapter opened from inside a sheet (the book's Continue) closes it.
 const [sheetFor, setSheetFor] = useState(target);
 if (sheetFor !== target) {
 setSheetFor(target);
 if (sheet) setSheet(null);
 }

 // ── Landing, and the place kept (components/saints/useWorkPlace.ts) ─────
 // A return lands on the paragraph the reader stopped at, the rest of the
 // chapter stepping back for a moment; the reader's own scroll keeps it,
 // with the reading room's progress.
 useLanding(saint.slug, content.slug, target, at, openedAt);
 const pillOf = useCallback((n: number) => heads.find((h) => h.n === n)?.pill, [heads]);
 useKeepPlace(saint.slug, content.slug, content.sections, key, pillOf);

 // Every chapter by its name, made once the contents are asked for (lib/reading/chapterLines.ts).
 const [listed, setListed] = useState(false);
 if (sheet === "contents" && !listed) setListed(true);
 const lines = useMemo(() => (listed ? linesOf(content.sections, heads, contents, divisions) : []), [listed, content.sections, heads, contents, divisions]);
 const following = useMemo(() => {
  const s = next ? content.sections.find((x) => x.n === next.n) : null;
  return s && next ? lineOf(s, next) : null;
 }, [content.sections, next]);

 const cites: Cites = { divisions, author: author === undefined ? saint.name : author };
 const many = content.sections.length > 1;

 return (
 <article
 // What the desktop app's Discord status reads to say where the reader
 // is (lib/desktop/presenceAssemble.ts, readPlace). Plain page facts.
 data-presence-work={content.title}
 data-presence-author={saint.name}
 data-presence-sections={content.sections.length}
 data-presence-unit={unitFor(content.sections[0]?.title)}
 data-work-reader=""
 className={`pb-24 safe-pb-reader ${FONT_CLASSES[font]} ${SIZE_CLASSES[size]}`}
 >
 {/* Any words of the work, selected and marked (build 93 note 13). */}
 <SelectionToolsLazy />
 {/* One chapter, as its own page: keyed by its number, so the page opens
 again as the Bible's chapter does (globals.css, "The page"). */}
 <section key={sec.n} id={`s${sec.n}`} data-chapter={sec.n} className={`mx-auto w-full max-w-[680px] xl:max-w-[36em] scroll-mt-24 ${front ? "pt-10" : ""}`}>
 <WorkHead head={head} title={content.title} under={front} />
 <div className="page-open-after">
 <SectionParagraphs saint={saint} content={content} sec={sec} head={head} cites={cites} art={about?.book.cover?.src ?? null} />
 </div>
 {sec.notes?.length ? (
 <aside aria-label={t("saints.notesOn", { title: sec.title })} className="mt-10 border-t border-line pt-6">
 <p className="mb-4 font-sans text-caption font-semibold text-quiet">{t("saints.notes")}</p>
 <ul className="space-y-4">
 {sec.notes.map((note, i) => (
 <li key={i} className="font-sans text-ui leading-[1.55] text-quiet">
 {note}
 </li>
 ))}
 </ul>
 </aside>
 ) : null}

 {/* The last chapter's foot: the work read to its end once it comes
     into view, towards the Cappadocian palette (1.9, rec 79,
     lib/reader/earned.ts). */}
 {next ? null : <ReadToEndMark kind="work" id={key} />}

 <PartEnd head={head} title={content.title} next={next} words={following} onGo={go}>
 {about?.like.length ? <MoreLikeThis cards={about.like} /> : null}
 <footer id="source" className="ui-caption mt-10 scroll-mt-24">
 {t("prayers.reader.sourceLabel")} {content.source}
 </footer>
 </PartEnd>

 {/* A computer turns back here; a phone has the pill. */}
 {many && prev ? <Back to={prev} onGo={go} /> : null}
 </section>

 {/* The moment the Cappadocian palette is earned: after the work's last
     words and their source, the last thing on the page (build 95 note 27). */}
 {next ? null : <EarnedMoment palette="cappadocian" />}

 <MobileWorkPill head={head} prev={prev} next={next} heads={heads} onGo={go} words={words} waits={front} />
 <WorkContents
 open={sheet === "contents"}
 onClose={() => setSheet(null)}
 title={content.title}
 lines={lines}
 current={spot}
 onGo={(n, i) => go(n, i, true)}
 onAbout={about ? () => setSheet("about") : undefined}
 share={partShare({ title: content.title, page }, null)}
 />
 {about ? (
 <AboutBook
 open={sheet === "about"}
 onClose={() => setSheet(null)}
 book={about.book}
 source={content.source}
 place={sec.citation ? houseWords(sec.citation) : undefined}
 like={about.like}
 />
 ) : null}
 </article>
 );
}

/** The chapter before, at the foot of the words on a computer, where no pill floats. */
function Back({ to, onGo }: { to: SectionHead; onGo: (n: number) => void }) {
 const { pill } = usePartWords();
 return (
 <div data-work-pager="" className="mt-8 hidden md:flex native-md-hidden" data-reader-chrome>
 <button type="button" onClick={() => onGo(to.n)} className="ui-quiet">
 <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
 <span>{pill(to)}</span>
 </button>
 </div>
 );
}

/**
 * How the paragraphs of a work are cited (1.8): its divisions, if it keeps
 * them, and who wrote it.
 */
type Cites = { divisions: WorkDivisions | null; author: string | null };

/**
 * A short line the edition sets between paragraphs (lib/saints/load.ts,
 * SectionLine), laid over the text: the Gospel's words in the text's own
 * type, as the lemmas that open a paragraph are; the edition's headings, the
 * editor's notes of where a fragment comes from and a gap's stars in the
 * quiet sans of the edition's headings, never as the author's words. Not a
 * paragraph: nothing on it is highlighted, noted or cited.
 */
function EditionLine({ line }: { line: SectionLine }) {
 if (line.kind === "lemma") {
 return (
 <p lang="en" dir="ltr" data-edition-line="lemma" className="py-0.5 text-ink leading-[1.7]">
 {line.text}
 </p>
 );
 }
 if (line.kind === "heading") {
 return (
 <p lang="en" dir="ltr" data-edition-line="heading" className="pt-4 first:pt-0 font-sans text-caption font-semibold text-quiet">
 {line.text}
 </p>
 );
 }
 return (
 <p lang="en" dir="ltr" data-edition-line={line.kind} className={line.kind === "break" ? "font-sans text-caption text-quiet text-center" : "font-sans text-caption text-quiet"}>
 {line.text}
 </p>
 );
}

// Shared framing + citation + paragraph stack.
function SectionParagraphs({
 saint,
 content,
 sec,
 head,
 cites,
 art,
}: {
 saint: Saint;
 content: WritingContent;
 sec: Section;
 head: SectionHead;
 cites: Cites;
 /** The book's cover picture, which the dock and Now Playing wear while it is read aloud; null for the plate. */
 art: string | null;
}) {
  const { t } = useTranslate();
 // A paragraph marked or unmarked by a double tap is offered back for a
 // moment, as a verse is (build 90 note 10).
 const quick = useUndo();
 const { divisions } = cites;
 const index = content.sections.indexOf(sec);
 const places = divisions && index >= 0 ? divisions.places[index] ?? [] : [];
 // The work's last words: read past them and the reader's place is let go.
 let lastWords = -1;
 if (index === content.sections.length - 1) {
 for (let i = 0; i < sec.paragraphs.length; i++) if (sec.paragraphs[i].trim()) lastWords = i;
 }
 // The edition's own number, right under the chapter's name that says it.
 const number = head.count && "level" in head.count.name ? head.count.name.n : null;
 const begins = sec.paragraphs.findIndex((p) => p.trim());
 // Only a work whose file prints no numbers of its own (the Confessions)
 // shows them beside the text; elsewhere the edition's numbers are in the
 // text already ("2. Whence then") or in the section's title.
 const quiet = Boolean(divisions?.scheme.table);
 /**
  * The paragraph's citation, the words a copy carries and the line every
  * quotation in the app has (lib/citations/cite.ts): "St. Augustine of
  * Hippo, Confessions, Book I, Chapter 1, §1, tr. Pusey".
  */
 // The edition's short lines, each before the paragraph it stood over.
 const linesAt = new Map<number, SectionLine[]>();
 for (const line of sec.lines ?? []) linesAt.set(line.before, [...(linesAt.get(line.before) ?? []), line]);
 function citeOf(place: ParagraphPlace | null): string | undefined {
 if (!divisions || !place) return sec.citation ? citedAs(saint.name, content.title, sec.title, houseWords(sec.citation)) : undefined;
 const { place: where, mark } = placeWords(divisions, place.path, sec.title, placeOf);
 return [cites.author, content.title, where, mark, divisions.edition].filter(Boolean).join(", ");
 }
 return (
 <>
 {/* The section read aloud, where it has a recording (1.9, lib/listen/recordings.ts):
 first the Lives that are a witness's own words. Whose words: the witness the
 section names, else the saint whose page it is. */}
 <ListenHere
 id={listenId("work", saint.slug, content.slug, sec.n)}
 title={listenTitle(content.title, sec.title, content.sections.length)}
 by={sec.voiceAuthor ?? saint.name}
 art={art}
 className="mb-6"
 />
 {sec.framing && (
 <div className="mb-8">
 <p className="ui-caption mb-1 font-semibold">
 {t("saints.editorsNote")}
 </p>
 <p lang="en" dir="ltr" className="ui-line">
{houseWords(sec.framing)}
 </p>
 </div>
 )}

 {/* Whose words these are, when they are not the saint's. Sits directly
 above the text it qualifies, so a reader who skipped the editor's
 note above still cannot mistake a retelling or a hymn for a Father
 speaking. Renders nothing for `voice: "saint"` and for the sections
 not yet classified. */}
 <VoiceBand voice={sec.voice} voiceAuthor={sec.voiceAuthor} saint={saint} />

 {/* Editorial prose drops out of the reading serif into sans, so the
 register is legible at a glance and not only from the band. */}
 {/* The work's words keep their edition's dashes, and say so to checkMock;
 an editorial section's prose is the house's own, and never does. */}
 <div
 className={sec.voice === "editorial" ? "space-y-5 xl:space-y-[1.15em] font-sans" : "space-y-5 xl:space-y-[1.15em]"}
 data-mock-allow={sec.voice === "editorial" ? undefined : "emdash"}
 data-mock-why={sec.voice === "editorial" ? undefined : "the work's own words, as its edition prints them"}
 >
 {sec.paragraphs.map((p, i) => {
 const lines = linesAt.get(i);
 const body = paragraph(p, i);
 if (!lines) return body;
 return (
 <Fragment key={`lines-${i}`}>
 {lines.map((line, k) => (
 <EditionLine key={k} line={line} />
 ))}
 {body}
 </Fragment>
 );
 })}
 {(linesAt.get(sec.paragraphs.length) ?? []).map((line, k) => (
 <EditionLine key={`end-${k}`} line={line} />
 ))}
 </div>
 <UndoBar entry={quick.entry} onUndo={quick.undo} />
 </>
 );

 function paragraph(p: string, i: number) {
 // An empty paragraph is a slot kept where an edition's footnote had
 // been read in as the text: nothing to show, but the paragraphs after
 // it keep their numbers, which readers' highlights and notes are kept by.
 if (!p.trim()) return null;
 const place = places[i] ?? null;
 // The edition's own heading for a chapter ("§54. ...", "Chapter
 // I.--..."): the chapter's number and its summary, set apart from the
 // author's words as the edition sets it, never cited as them.
 if (place?.synopsis && divisions) {
 const chapter = synopsisChapter(divisions, p);
 return (
 <div key={i} id={`p-${sec.n}-${i}`} data-division="heading" data-place={`${sec.n}:${i}`} className="scroll-mt-24 pt-6 first:pt-0">
 {chapter !== null ? (
 <p className="font-sans text-caption font-semibold text-quiet mb-1.5">
 {t("saints.division.chapter", { n: chapter })}
 </p>
 ) : null}
 {/* A chapter's heading without its number, which stands over it; a summary that opens no chapter, whole. */}
<p lang="en" dir="ltr" className="font-sans text-ui text-quiet leading-[1.55]">{houseWords(chapter !== null ? synopsisWords(p) : p)}</p>
 </div>
 );
 }
 const marks = quiet && divisions ? shownMarks(divisions, place) : [];
 const inner = marks[marks.length - 1];
 const heads = marks.slice(0, -1).filter((m) => m.level === "chapter");
 const row = (
 <ParagraphRow
 key={i}
 saintSlug={saint.slug}
 saintName={saint.name}
 workSlug={content.slug}
 workTitle={content.title}
 sectionN={sec.n}
 sectionTitle={sec.title}
 paragraphIdx={i}
// A Father's words with his edition's dash; an editorial section's, the house's (lib/saints/printed.ts).
 text={sec.voice === "editorial" ? houseWords(p) : printedWords(p)}
 cite={citeOf(place)}
 at={place && place.begins > 0 ? atOf(place.path) : undefined}
 mark={inner ? String(inner.n) : undefined}
 hush={i === begins && number !== null ? saidAgain(p, number) : 0}
 workEnd={i === lastWords}
 onQuickHighlight={quick.offer}
 />
 );
 if (!heads.length) return row;
 return (
 <div key={i} data-division="chapter" className="pt-4 first:pt-0">
 {heads.map((h) => (
 <p key={h.level} className="font-sans text-caption font-semibold text-quiet mb-2">
 {t("saints.division.chapter", { n: h.n })}
 </p>
 ))}
 {row}
 </div>
 );
 }
}

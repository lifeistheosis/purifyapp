"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

import { FONT_CLASSES, SIZE_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { AboutBook } from "@/components/reading/AboutBook";
import { MoreLikeThis, type LikeCard } from "@/components/reading/MoreLikeThis";
import { PartEnd } from "@/components/reading/PartEnd";
import { MobileWorkPill } from "@/components/saints/MobileWorkPill";
import { WorkContents } from "@/components/saints/WorkContents";
import { WorkHead } from "@/components/saints/WorkHead";
import { usePartWords } from "@/components/saints/partWords";
import { atBeginning, chapterOf, useChapterTarget, useGoToChapter, useKeepPlace, useLanding } from "@/components/saints/useWorkPlace";
import type { Book } from "@/lib/reading/book";
import type { ChapterLine, PartLine } from "@/lib/reading/chapterLines";
import { partShare } from "@/lib/reading/shareWork";
import { neighbours, partsOf } from "@/lib/saints/parts";
import { WORK_ABOUT_EVENT, WORK_CONTENTS_EVENT, answerWorkAsk, hearWaitingWorkAsk, setWorkNow } from "@/lib/saints/workNow";
import { useScrollAway } from "@/lib/ui/scrollAway";

/**
 * A council's document in the reader of the Fathers' works (1.8, his build 80 note 12 and his pick of r3-03: "every book
 * opened in the room's reader"; since round 6 his pick A of r3-29, "As the Bible reads"; since N24 with the same page of its
 * own, head, end and contents as every other book: components/saints/WritingReader.tsx). One section at a time as its own
 * page; the Bible's pill on its fade; the contents by name; About this book from the contents and from •••; and the
 * reader's place kept to the paragraph, with no expiry (lib/reader/position.ts, under "councils/<its council>"), a return
 * landing on it.
 *
 * The page writes the text, each section at its own address (#s3), which the quotations elsewhere in the app open, and its
 * paragraphs as places (data-place); this shows the one being read and hides the rest, by a rule of its own written with the
 * page, so the first frame is already the right one. What follows the document (data-council-foot: the way to learn its
 * council, its source, the council's own page) is the page's too, and stands under its last section alone. The titles are
 * the document's own, in its English.
 */
export function CouncilReader({
  positionKey,
  docSlug,
  page,
  title,
  sections,
  lines,
  book,
  source,
  places,
  like = [],
  children,
}: {
  /** Where its place is kept: "councils/<council>", beside the Fathers' "<saint>". */
  positionKey: string;
  docSlug: string;
  /** Its own page, "/councils/<council>/<document>": what Share hands on (build 95 note 15). */
  page: string;
  /** The document's title. */
  title: string;
  sections: { n: number; title: string }[];
  /** Its sections by name, with how long each takes (lib/reading/chapterLines.ts). */
  lines: (ChapterLine | PartLine)[];
  /** The document as a book, for About this book. */
  book: Book;
  /** The edition its words are from, in full. */
  source: string;
  /** Where each section stands in the printed book, by its number. */
  places?: Record<number, string>;
  /** The books like it: its council's others (lib/councils/books.ts, booksLike). */
  like?: LikeCard[];
  /** The text, written by the page: its sections, each with id `s<n>` and data-council-part. */
  children: ReactNode;
}) {
  const { size, font } = useReaderPrefs();
  const { pill } = usePartWords();
  useScrollAway();

  const { heads } = useMemo(() => partsOf(sections, null, title), [sections, title]);
  const target = useChapterTarget(positionKey, docSlug);
  const at = useMemo(() => chapterOf(target, sections), [target, sections]);
  const head = heads.find((h) => h.n === at.n) ?? heads[0];
  const { prev, next } = neighbours(heads, head.n);
  const go = useGoToChapter();
  const front = atBeginning(target, sections[0]?.n ?? 1);
  const following = useMemo(() => lines.find((l): l is ChapterLine => !("part" in l) && l.n === next?.n) ?? null, [lines, next]);
  useLanding(positionKey, docSlug, target, at);
  useKeepPlace(positionKey, docSlug, sections, null);

  // The words of the section on the screen, for the minutes left.
  const [words, setWords] = useState<number[]>([]);
  useEffect(() => {
    const rows = document.querySelectorAll<HTMLElement>(`[data-council-part="${head.n}"] [data-place]`);
    const out: number[] = [];
    rows.forEach((row) => {
      const i = Number(row.getAttribute("data-place")?.split(":")[1]);
      if (Number.isInteger(i)) out[i] = (row.textContent ?? "").split(/\s+/).filter(Boolean).length;
    });
    // Read from the page once the section shows: the text is the page's.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWords(Array.from(out, (w) => w ?? 0));
  }, [head.n]);

  // Share hands on the section being read, in a document of more than one (lib/reading/shareWork.ts).
  const several = sections.length > 1;
  useEffect(() => {
    const label = pill(head);
    // No bookmark here: a council's document is not a saint's work (lib/bookmarks.ts).
    setWorkNow({
      saintSlug: "",
      saintName: "",
      workSlug: docSlug,
      workTitle: title,
      sectionN: head.n,
      sectionTitle: head.n ? sections.find((s) => s.n === head.n)?.title ?? "" : "",
      label,
      share: partShare({ title, page }, several ? { n: head.n, label } : null),
    });
  }, [docSlug, title, head, sections, pill, page, several]);
  useEffect(() => () => setWorkNow(null), []);

  const [sheet, setSheet] = useState<"contents" | "about" | null>(null);
  useEffect(() => {
    const contentsOpen = () => {
      answerWorkAsk();
      setSheet("contents");
    };
    const aboutOpen = () => {
      answerWorkAsk();
      setSheet("about");
    };
    window.addEventListener(WORK_CONTENTS_EVENT, contentsOpen);
    window.addEventListener(WORK_ABOUT_EVENT, aboutOpen);
    // A tap on the book's page before this reader was here: heard now.
    hearWaitingWorkAsk();
    return () => {
      window.removeEventListener(WORK_CONTENTS_EVENT, contentsOpen);
      window.removeEventListener(WORK_ABOUT_EVENT, aboutOpen);
    };
  }, []);
  const [sheetFor, setSheetFor] = useState(target);
  if (sheetFor !== target) {
    setSheetFor(target);
    if (sheet) setSheet(null);
  }

  return (
    // The page goes on under it, the source and the way to the council's page, and its end keeps the reader's room (safe-pb-reader, there).
    <article data-council-reader="" data-work-reader="" className={`${next ? "pb-24 safe-pb-reader" : "pb-4"} ${FONT_CLASSES[font]} ${SIZE_CLASSES[size]}`}>
      {/* The section being read, and only it, and what follows the document under its last: a rule written with the page. */}
      <style>{`[data-council-reader] [data-council-part]:not([data-council-part="${head.n}"])${next ? ", [data-council-foot]" : ""} { display: none; }`}</style>
      <div key={head.n} className={`mx-auto w-full max-w-[680px] xl:max-w-[36em] ${front ? "pt-10" : ""}`}>
        <WorkHead head={head} title={title} under={front} />
      </div>
      {/* Keyed by the section, so a section opens as the Bible's chapter does. */}
      <div key={`words-${head.n}`} className="page-open-after">
        {children}
      </div>
      <div className="mx-auto w-full max-w-[680px] xl:max-w-[36em]">
        <PartEnd key={head.n} head={head} title={title} next={next} words={following} onGo={go}>
          {like.length ? <MoreLikeThis cards={like} /> : null}
        </PartEnd>
      </div>
      <MobileWorkPill head={head} prev={prev} next={next} heads={heads} onGo={go} words={words} waits={front} />
      <WorkContents
        open={sheet === "contents"}
        onClose={() => setSheet(null)}
        title={title}
        lines={lines}
        current={{ n: head.n, paragraph: 0 }}
        onGo={(n, i) => go(n, i, true)}
        onAbout={() => setSheet("about")}
        share={partShare({ title, page }, null)}
      />
      <AboutBook open={sheet === "about"} onClose={() => setSheet(null)} book={book} source={source} place={places?.[head.n]} like={like} />
    </article>
  );
}

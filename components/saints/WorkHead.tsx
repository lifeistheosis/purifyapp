"use client";

import { NewOnPage } from "@/components/library/NewMarks";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { cn } from "@/lib/cn";
import { textDir } from "@/lib/i18n/textDir";
import type { PartName, SectionHead } from "@/lib/saints/parts";
import { openWorkAbout, openWorkContents } from "@/lib/saints/workNow";

import { usePartWords } from "./partWords";

/** The id of a chapter's head: the running line over the pill opens once it has gone up. */
export const WORK_HEAD_ID = "work-chapter-title";

/** From this many letters a part's own title is set a step smaller. */
const LONG = 40;

/** What this page of the book is called: "Chapter 5", "Homily 15", a part's own title. */
export function ownName(head: SectionHead): PartName {
  if (head.group && head.sub) return head.sub;
  return head.count?.name ?? head.pill.name;
}

/**
 * A chapter of a book opens with its own name (N24, drawn on his yes of December 26, 2026: docs/plans/reading-room/
 * README.md): the book's name small over it, "Chapter 5" large with the chevron that opens the contents, the title the
 * edition gives it, and the short rule. Until then the book's name was the large one on every chapter, three lines of it
 * on a phone, and the chapter stood small under it.
 *
 * The book's name opens About this book. A part of a larger one says so beside it ("Conferences · Conference 10"). Right
 * under the book's own page (`under`, components/reading/BookFront.tsx) its name stands there already and not again, and
 * a work of one part needs no name at all: its words begin.
 */
export function WorkHead({ head, title, under = false }: { head: SectionHead; /** The book's name. */ title: string; under?: boolean }) {
  const { say } = usePartWords();
  const one = head.sub === null;
  const Heading = under ? "h2" : "h1";
  const own = ownName(head);
  const name = say(own);
  // A name of the work's own is English and says so; a part's name from the catalog is the reader's (build 90 note 4).
  const lang = "text" in own ? "en" : undefined;
  const part = head.group ? say(head.name) : null;
  return (
    <header id={WORK_HEAD_ID} data-work-head="" className="mb-6 text-center">
      {/* New in the library, until the reader has been here (build 102 note 5). */}
      <NewOnPage className="mx-auto mb-2" />
      {under && one ? null : (
        <Heading className="text-ink">
          {under && !part ? null : (
            <button type="button" aria-haspopup="dialog" data-about-book="" onClick={openWorkAbout} className="page-open-sub ui-line hit-44 mx-auto mb-1 block text-balance">
              {under || one ? null : (
                <span lang="en" dir="ltr">
                  {title}
                </span>
              )}
              {part ? `${under ? "" : " \u00b7 "}${part}` : null}
            </button>
          )}{" "}
          {one ? (
            <span lang="en" dir="ltr" className={cn("page-open-title block text-balance", title.length > LONG ? "text-title-sm" : "text-title")}>
              {title}
            </span>
          ) : (
            <button
              type="button"
              lang={lang}
              dir={textDir(lang)}
              aria-haspopup="dialog"
              data-title-contents=""
              onClick={openWorkContents}
              className={cn("page-open-title mx-auto block text-balance", name.length > LONG ? "text-title-sm" : "text-title")}
            >
              {name}
              {"\u00a0"}
              <span aria-hidden data-reader-chrome className="inline-flex align-middle text-quiet">
                <ChevronDown size={20} />
              </span>
            </button>
          )}
        </Heading>
      )}
      {head.caption && !(under && one) ? (
        <p lang="en" dir="ltr" data-work-caption="" className="page-open-sub ui-text mx-auto mt-2 max-w-[34ch] text-balance">
          {head.caption}
        </p>
      ) : null}
      <span aria-hidden className="page-open-rule mx-auto mt-5 block h-px w-7 bg-line" />
    </header>
  );
}

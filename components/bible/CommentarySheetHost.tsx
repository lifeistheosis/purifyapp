"use client";

// The Fathers' sheet over a chapter, holding its own state: the verse open,
// and the chapter's notes once they are read.
//
// Build 102 note 4, the owner, 2026-12-04: "the patristic commentary, when it
// does come up, it's also buggy and not smooth." Measured on the export at a
// phone's speed, on John 1's first verse: the verse open was held by the
// chapter, so the tap that opened the sheet drew all 51 of the chapter's
// verses again before the sheet could begin to rise (the verses' own code
// 51ms of the tap's 450ms, and React's work for them more), and in the apps,
// where the notes are read on the first tap, the chapter was drawn a second
// time when they came. Held here, the tap draws the sheet and nothing else:
// the chapter keeps a way to open it that never changes, and its verses stay
// as they are.

import { useImperativeHandle, useState, type Ref } from "react";

import { loadChapterCommentary } from "@/lib/bible/chapterData";
import type { ChapterCommentary } from "@/lib/bible/load";

import { MobileCommentarySheet } from "./MobileCommentarySheet";

/** How a chapter opens its sheet: at a verse, and with the verse as the reader tapped it where that is not the app's number (the World English Bible's). */
export type CommentaryOpener = { open: (verse: number, heading?: string | null) => void };

const NO_NOTES: ChapterCommentary = {};

export function CommentarySheetHost({
  opener,
  book,
  bookName,
  chapter,
  commentary,
}: {
  opener: Ref<CommentaryOpener>;
  book: string;
  bookName: string;
  chapter: number;
  /** The chapter's notes where the page has them already; otherwise they are read here, on the first open. */
  commentary?: ChapterCommentary | null;
}) {
  const key = `${book}/${chapter}`;
  const [shown, setShown] = useState<{ verse: number; heading: string | null } | null>(null);
  const [read, setRead] = useState<{ key: string; data: ChapterCommentary } | null>(null);
  const notes = commentary ?? (read?.key === key ? read.data : null);
  useImperativeHandle(
    opener,
    () => ({
      open: (verse, heading = null) => {
        if (notes) return setShown({ verse, heading });
        // It rises once its notes are read, in one draw with them (2.1, N61). Until then it rose empty and
        // short, and a sheet that fills after it has risen rests at its full height and not at 60%: the
        // first tap in a chapter opened it over the verse, the next ones under it.
        void loadChapterCommentary(book, chapter).then((data) => {
          if (data) setRead({ key: `${book}/${chapter}`, data });
          setShown({ verse, heading });
        });
      },
    }),
    [book, chapter, notes],
  );
  return (
    <MobileCommentarySheet
      bookName={bookName}
      chapter={chapter}
      verse={shown?.verse ?? null}
      heading={shown?.heading ?? null}
      commentary={notes ?? NO_NOTES}
      onClose={() => setShown(null)}
    />
  );
}

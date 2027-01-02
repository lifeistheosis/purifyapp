"use client";

import { useState } from "react";
import { ReaderSheet } from "@/components/bible/ReaderSheet";
import { More } from "@/components/ui/icons/More";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { TOP_ICON, TOP_PLATE } from "@/components/nav/topPlate";
import { getBook } from "@/lib/bible/books";
import { useDownloadedChapter } from "@/lib/bible/downloads/useShownBible";
import { interlinearOffered } from "@/lib/bible/webGreekIndex";

/**
 * The Bible reader's round button over the page, opposite the way back (1.8,
 * the owner's pick B of round 2, "The page": "No bar at all, only two round
 * buttons over the page"; Homebase/boards/purify-master/variants/02-bible).
 * It is the page's top bar's `trailing` (MobileTopBar `plates`), which draws
 * it on its round plate.
 *
 * Two round buttons, not three (the owner's pick B of 2026-10-28,
 * r18/choose/4-bible-buttons: "Two (Aa inside •••)"): the way back, and •••.
 * It opens one sheet (./ReaderSheet.tsx), which holds the chapter's own
 * things, every setting of the page and every look. Until 2.1 it opened a
 * list whose first row opened the settings, a second sheet over the chapter
 * (note 23 of 2026-12-29: "better reader settings design and function").
 *
 * Hidden on `md+` on the website, which has the toolbar's pills; a tablet in
 * the apps keeps the phone's button.
 */
export function MobileReaderActions({
  book,
  bookName,
  chapter,
  showInterlinear = false,
  configuredLicensed = [],
}: {
  book: string;
  bookName: string;
  chapter: number;
  /** Whether this chapter offers the Interlinear Greek toggle (NT, public-domain text). */
  showInterlinear?: boolean;
  /** Licensed translation ids whose API access is configured. */
  configuredLicensed?: string[];
}) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  // Over a downloaded Bible the switch is offered only where it changes the
  // page: the World English Bible's Greek (2.0; lib/bible/webGreekIndex.ts),
  // asked as the page itself asks (lib/bible/downloads/useShownBible.ts).
  const { downloaded } = useDownloadedChapter(book, chapter, getBook(book)?.chapters ?? chapter);

  return (
    <>
      <button
        type="button"
        aria-label={t("bible.moreActions")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`tap-press ${TOP_PLATE}`}
      >
        <More size={TOP_ICON.size} />
      </button>

      <ReaderSheet
        open={open}
        onClose={() => setOpen(false)}
        book={book}
        bookName={bookName}
        chapter={chapter}
        showInterlinear={interlinearOffered(showInterlinear, downloaded?.bible.id ?? null, book)}
        configuredLicensed={configuredLicensed}
      />
    </>
  );
}

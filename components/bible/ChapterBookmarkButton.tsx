"use client";

import { useBookmarks } from "@/lib/bookmarks";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { UndoBar } from "@/components/ui/UndoBar";
import { softTick } from "@/lib/ui/softTick";
import { useUndo } from "@/lib/ui/useUndo";
import { useTranslate } from "@/components/i18n/MessagesProvider";

import { ReaderPill } from "./ReaderPill";

/**
 * The computer's chapter bookmark, in the reader's toolbar: the reader's pill
 * (components/bible/ReaderPill.tsx), filled once the chapter is saved. It
 * writes a `bible-chapter` bookmark through the shared `useBookmarks` hook
 * (the plumbing verses and saints' sections use, so it shows on /saved and
 * syncs when signed in).
 *
 * Phones and tablets save from the reader's ••• sheet (ReaderMoreSheet, 1.8):
 * the toolbar is the website's on a wide screen only.
 *
 * Saving says so in the app's one bar at the foot, "Saved to bookmarks", with
 * View, the way to /saved where it now is (2.0; his word of 2026-11-30: "make
 * a small notification pop up when you click bookmark and then within that
 * small notification that appears you can click where that bookmark actually
 * goes too"). Removing it is a removal like any other: "Removed", Undo.
 */
export function ChapterBookmarkButton({
  book,
  bookName,
  chapter,
}: {
  book: string;
  bookName: string;
  chapter: number;
}) {
  const { t } = useTranslate();
  const bookmarks = useBookmarks();
  const locator = { kind: "bible-chapter" as const, book, chapter };
  const isOn = bookmarks.isBookmarked(locator);

  const note = useUndo();
  const entry = { kind: "bible-chapter" as const, book, bookName, chapter, label: `${bookName} ${chapter}` };

  function toggle() {
    bookmarks.toggle(entry);
    // The same save as the phone's top bar, felt the same way where a
    // device can. Removing it is not felt.
    if (!isOn) {
      softTick();
      note.offer({ label: t("today.verse.savedToBookmarks"), restore: () => {}, go: { label: t("profile.view"), href: "/saved" } });
    } else {
      note.offer({ label: t("saved.removed"), restore: () => bookmarks.toggle(entry) });
    }
  }

  return (
    <>
      <ReaderPill
        pressed={isOn}
        onClick={toggle}
        aria-pressed={isOn}
        // The word on the pill is its name; the longer line is its tooltip.
        title={isOn ? t("bible.removeChapterBookmark") : t("bible.bookmarkThisChapter")}
      >
        <Bookmark size={15} fill={isOn ? "currentColor" : "none"} className="shrink-0" />
        <span>{isOn ? t("common.saved") : t("common.save")}</span>
      </ReaderPill>
      <UndoBar entry={note.entry} onUndo={note.undo} onGo={note.dismiss} />
    </>
  );
}

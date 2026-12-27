"use client";

// What a reader has kept and written, read once off the device for the reader's own page on a computer (his note 31):
// the lists You reads on a phone (components/mobile/YouMobile.tsx), by the same functions, so a count on one cover is
// the count on the page it opens.

import { useCallback, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { verseOf } from "@/components/saved/SavedRow";
import { localBookNames } from "@/lib/bible/books";
import { useJournal } from "@/lib/bible/journal";
import { useBookmarks } from "@/lib/bookmarks";
import { useJournalRecords } from "@/lib/journal/entries";
import { journalFeed } from "@/lib/journal/feed";
import { todayKey } from "@/lib/rhythm/dayKey";
import { inFilter, savedFeed } from "@/lib/saved/feed";
import { useSavedHighlights } from "@/lib/saved/highlights";
import { useSavedPassages, useSavedWords } from "@/lib/saved/passages";
import { verseForDay } from "@/lib/you/you";

export function useYourKeeping() {
  const { t } = useTranslate();
  const { bookmarks } = useBookmarks();
  const highlights = useSavedHighlights();
  const passages = useSavedPassages();
  const marked = useSavedWords();
  const notes = useJournal();
  const records = useJournalRecords();
  const feed = useMemo(() => savedFeed(bookmarks, highlights, passages, marked), [bookmarks, highlights, passages, marked]);
  const journal = useMemo(() => journalFeed(notes, records), [notes, records]);

  const books = useMemo(() => localBookNames(t), [t]);
  const verseLabel = useCallback(
    (book: string, chapter: number, verse: number) => `${books[book] ?? t(`bible.books.${book}`)} ${chapter}:${verse}`,
    [books, t],
  );
  const [today] = useState(() => todayKey());
  const verseToday = useMemo(() => {
    const item = verseForDay(
      feed.filter((i) => inFilter(i, "verses")),
      today,
    );
    const v = item ? verseOf(item) : null;
    return v ? { ...v, reference: verseLabel(v.book, v.chapter, v.verse) } : null;
  }, [feed, today, verseLabel]);

  return { feed, journal, verseLabel, verseToday };
}

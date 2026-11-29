"use client";

// Which Bible a chapter is shown in, and its words for the page (1.9;
// ./catalog.ts). The chapter's screen asks here (components/bible/ChapterScreen.tsx):
// the reader's chosen Bible when it has the book (and, in the apps, is on
// the phone), and the English otherwise.

import { useEffect, useState } from "react";

import { useIsNative } from "@/lib/platform/native";

import { downloadableBible, hasBook, type DownloadableBible } from "./catalog";
import { useBibleChoice } from "./choice";
import { biblePage, type BiblePage } from "./page";
import { readBibleBook, useBibles } from "./store";

export type ShownBible = {
  /** The Bible the chapter is shown in, or null for the English. */
  shown: DownloadableBible | null;
  /** The chosen Bible, when it has no such book: the chapter is in English, and says why. */
  lacking: DownloadableBible | null;
};

const ENGLISH: ShownBible = { shown: null, lacking: null };

/** The Bible a chapter of `book` is shown in. */
export function useShownBible(book: string): ShownBible {
  const choice = useBibleChoice();
  const { saved } = useBibles();
  const native = useIsNative();
  const bible = downloadableBible(choice);
  if (!bible || (native && !saved[bible.id])) return ENGLISH;
  return hasBook(bible, book) ? { shown: bible, lacking: null } : { shown: null, lacking: bible };
}

export type BibleText = { state: "loading" } | { state: "ready"; page: BiblePage } | { state: "failed" };

/**
 * A chapter's words in a downloaded Bible: loading while its book is read
 * (from the phone, or the website on the web), then the page, or failed when
 * the book cannot be had (the page then shows the English and says so).
 * Null when no Bible is shown.
 */
export function useBibleText(bible: DownloadableBible | null, book: string, chapter: number, appChapters: number): BibleText | null {
  const key = bible ? `${bible.id}/${book}/${chapter}` : null;
  const [read, setRead] = useState<{ key: string; text: BibleText } | null>(null);
  useEffect(() => {
    if (!bible || !key) return;
    let live = true;
    void readBibleBook(bible.id, book).then((file) => {
      if (live) setRead({ key, text: file ? { state: "ready", page: biblePage(file, chapter, appChapters) } : { state: "failed" } });
    });
    return () => {
      live = false;
    };
  }, [bible, key, book, chapter, appChapters]);
  if (!bible) return null;
  return read?.key === key ? read.text : { state: "loading" };
}

export type DownloadedChapter = {
  /** The chosen Bible when it has no such book: the chapter is in English, and says why. */
  lacking: DownloadableBible | null;
  /** The Bible and its page, while its book is read or once it is: what the chapter shows. */
  downloaded: { bible: DownloadableBible; text: Exclude<BibleText, { state: "failed" }> } | null;
  /** The Bible has the book but not this chapter (Psalm 151 in a Bible of the Hebrew canon): the English, saying so. */
  missing: DownloadableBible | null;
  /** Its book could not be read: the English, saying so. */
  unopened: DownloadableBible | null;
};

/**
 * What a chapter of `book` shows of a downloaded Bible (2.0: taken out of
 * components/bible/ChapterScreen.tsx so the phone's buttons over the page ask
 * the same question as the page). A book is read once and kept (./store.ts),
 * so asking twice reads nothing twice.
 */
export function useDownloadedChapter(book: string, chapter: number, appChapters: number): DownloadedChapter {
  const { shown, lacking } = useShownBible(book);
  const text = useBibleText(shown, book, chapter, appChapters);
  const read = shown && text && text.state !== "failed" ? { bible: shown, text } : null;
  const missing = read?.text.state === "ready" && read.text.page.sections.length === 0 && !read.text.page.elsewhere ? read.bible : null;
  return {
    lacking,
    downloaded: missing ? null : read,
    missing,
    unopened: shown && text?.state === "failed" ? shown : null,
  };
}

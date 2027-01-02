"use client";

import { useMemo } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { Book } from "@/lib/reading/book";
import { eraKey, traditionKey } from "@/lib/reading/catalog";

import { readingTime } from "./CoverRow";

/** What a book's page and About this book say of it, in the reader's language. */
export function useBookWords(book: Book) {
  const { t, tn } = useTranslate();
  return useMemo(() => {
    const name = book.author ?? t("reading.work.anonymous");
    return {
      byline: book.byline === "by" ? t("reading.work.by", { name }) : book.byline === "about" ? t("reading.work.about", { name }) : name,
      /** The byline is the book's own English: a council and its year. */
      bylineLang: book.byline === "council" ? "en" : undefined,
      time: [book.selections ? t("reading.work.selections") : null, readingTime(book.minutes, t)].filter(Boolean).join(" · "),
      era: book.era ? t(eraKey(book.era)) : null,
      traditions: (book.traditions ?? []).map((id) => t(traditionKey(id))),
      // A book's own word: in Arabic and Serbian a chapter of the Bible is called by another.
      chapters: book.total > 1 ? tn("libraryNew.chapters", book.total) : null,
    };
  }, [book, t, tn]);
}

"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { getBook, getNewTestamentCategories, getOldTestamentCategories } from "@/lib/bible/books";
import { DOWNLOADABLE_BIBLES, hasBook } from "@/lib/bible/downloads/catalog";
import { useBibles } from "@/lib/bible/downloads/store";
import { isSelectable } from "@/lib/bible/translations";
import { useIsNative } from "@/lib/platform/native";
import { useTranslationChoice } from "./TranslationList";
import { WheelPicker } from "./WheelPicker";

/**
 * The reader's three wheels (2.0, components/bible/WheelPicker.tsx): the
 * chapter under the book's name, the book's pill and the translation's pill.
 * Each opens what its own list opens, the same way: a chapter and a book as
 * the chapter keys and the book list do, a translation as its row does.
 */

/** "Chapter 1" under the book's name: every chapter of the book. */
export function ChapterWheel({ slug, chapter, children }: { slug: string; chapter: number; children: ReactNode }) {
  const { t } = useTranslate();
  const router = useRouter();
  const count = getBook(slug)?.chapters ?? 0;
  const choices = Array.from({ length: count }, (_, i) => ({ id: String(i + 1), label: t("bible.chapterN", { n: i + 1 }) }));
  return (
    <WheelPicker choices={choices} current={String(chapter)} onPick={(n) => router.push(`/bible/${slug}/${n}`)}>
      {children}
    </WheelPicker>
  );
}

/** The book's pill: every book, in the order the book list gives them, each opened at its first chapter. */
export function BookWheel({ currentSlug, children }: { currentSlug: string; children: ReactNode }) {
  const { t } = useTranslate();
  const router = useRouter();
  const choices = [...getOldTestamentCategories(), ...getNewTestamentCategories()]
    .flatMap((c) => c.books)
    .map((b) => ({ id: b.slug, label: t(`bible.books.${b.slug}`) }));
  return (
    <WheelPicker choices={choices} current={currentSlug} onPick={(slug) => router.push(`/bible/${slug}/1`)}>
      {children}
    </WheelPicker>
  );
}

/**
 * The translation's pill: what its list opens with one click. The English that
 * can be picked, then each Bible that is ready (on the website all are; in the
 * apps, those on the device) and has this book.
 */
export function TranslationWheel({
  currentSlug,
  configuredLicensed,
  children,
}: {
  currentSlug: string;
  configuredLicensed: readonly string[];
  children: ReactNode;
}) {
  const native = useIsNative();
  const { saved } = useBibles();
  const { list, current, choose, shown, chooseBible } = useTranslationChoice(currentSlug, configuredLicensed);
  const english = list.filter((tr) => isSelectable(tr, configuredLicensed));
  const bibles = DOWNLOADABLE_BIBLES.filter((b) => (!native || Boolean(saved[b.id])) && hasBook(b, currentSlug));
  const choices = [
    ...english.map((tr) => ({ id: `en:${tr.id}`, label: tr.shortLabel })),
    ...bibles.map((b) => ({ id: `bible:${b.id}`, label: b.shortLabel })),
  ];
  const at = shown ? `bible:${shown.id}` : `en:${current.id}`;
  return (
    <WheelPicker
      choices={choices}
      current={at}
      onPick={(id) => {
        const cut = id.indexOf(":");
        const kind = id.slice(0, cut);
        const key = id.slice(cut + 1);
        if (kind === "en") {
          const tr = english.find((x) => x.id === key);
          if (tr) choose(tr);
        } else {
          const b = bibles.find((x) => x.id === key);
          if (b) chooseBible(b);
        }
      }}
    >
      {children}
    </WheelPicker>
  );
}

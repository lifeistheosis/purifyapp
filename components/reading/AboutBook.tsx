"use client";

import Link from "next/link";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { Sheet } from "@/components/ui/Sheet";
import { textDir } from "@/lib/i18n/textDir";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import type { Book } from "@/lib/reading/book";
import { themeKey } from "@/lib/reading/catalog";
import { packedCard } from "@/lib/reading/packedCovers";

import { useBookWords } from "./bookWords";
import { MoreLikeThis, type LikeCard } from "./MoreLikeThis";

/**
 * About this book (1.8; anew with N24): what a reader in the middle of a book may want to know of it, in a sheet over the
 * chapter. In his photo its title stood twice, on the poster and right under it. Now it stands once, beside the book's
 * picture, with who wrote it; then what the book is, whole; its facts, each with its name; its themes, each opening the
 * Library at it; where its words come from, with the place of the chapter on the screen; and the books like it.
 *
 * The book's own page (components/reading/BookFront.tsx) is its beginning; this is its record.
 */
export function AboutBook({
  open,
  onClose,
  book: built,
  source,
  place,
  like = [],
}: {
  open: boolean;
  onClose: () => void;
  book: Book;
  /** The edition its words are from, in full. */
  source?: string;
  /** Where the chapter on the screen stands in the printed book: it stood over every chapter until now. */
  place?: string;
  like?: LikeCard[];
}) {
  const { t } = useTranslate();
  const book = packedCard(built, useCoversVersion());
  const say = useBookWords(book);
  const facts = [
    { name: t("reading.filter.length"), is: [say.time, say.chapters].filter(Boolean).join(" · ") },
    say.era ? { name: t("reading.filter.era"), is: say.era } : null,
    say.traditions.length ? { name: t("reading.filter.tradition"), is: say.traditions.join(" · ") } : null,
  ].filter((f) => f !== null);
  const { provenance } = book;
  return (
    <Sheet open={open} onClose={onClose} title={t("bible.aboutThisBook")} openFull desktop>
      <div data-about-sheet="" className="pb-4">
        <div className="flex items-center gap-4">
          <BookPicture title={book.title} cover={book.cover} eager carry={false} className="w-[84px] rounded-[10px]" />
          <div className="min-w-0 flex-1">
            <h2 lang="en" dir="ltr" className="ui-heading text-balance rtl:text-right">
              {book.title}
            </h2>
            {book.subtitle ? (
              <p lang="en" dir="ltr" className="ui-caption mt-1 rtl:text-right">
                {book.subtitle}
              </p>
            ) : null}
            <p lang={say.bylineLang} dir={textDir(say.bylineLang)} className="ui-line mt-1 rtl:text-right">
              {book.authorHref ? (
                <Link href={book.authorHref} data-byline="" className="hit-44 underline decoration-line underline-offset-4 hover:decoration-ink">
                  {say.byline}
                </Link>
              ) : (
                <span data-byline="">{say.byline}</span>
              )}
            </p>
          </div>
        </div>
        {book.blurb ? (
          <p lang="en" dir="ltr" className="ui-text mt-5 rtl:text-right">
            {book.blurb}
          </p>
        ) : null}
        <dl className="ui-group mt-5">
          {facts.map((f) => (
            <div key={f.name} className="ui-row">
              <dt className="ui-words">{f.name}</dt>
              <dd className="ui-line max-w-[62%] text-end">{f.is}</dd>
            </div>
          ))}
        </dl>
        {book.themes?.length ? (
          <ul aria-label={t("reading.work.themes")} className="mt-5 flex flex-wrap gap-2">
            {book.themes.map((id) => (
              <li key={id}>
                <Link href={`/reading?theme=${id}`} prefetch={false} className="ui-quiet ui-small hit-44">
                  {t(themeKey(id))}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {provenance || source || place || book.edition ? (
          <div data-book-source="" className="ui-caption mt-6 grid gap-2">
            {provenance ? (
              <p data-provenance={provenance.kind} className="flex items-start gap-1.5 text-ink">
                {provenance.kind === "checked" ? <Check size={15} className="mt-0.5 shrink-0" /> : null}
                <span>{provenance.kind === "ours" ? t("reading.work.ours") : t(provenance.withNotes ? "reading.work.checkedNotes" : "reading.work.checked", { edition: provenance.edition })}</span>
              </p>
            ) : null}
            {place ? (
              <p lang="en" dir="ltr" data-book-place="" className="rtl:text-right">
                {place}
              </p>
            ) : null}
            {source ?? book.edition ? (
              <p>
                {t("prayers.reader.sourceLabel")} <span lang="en" dir="ltr">{source ?? book.edition}</span>
              </p>
            ) : null}
          </div>
        ) : null}
        {like.length ? <MoreLikeThis cards={like} inSheet /> : null}
      </div>
    </Sheet>
  );
}

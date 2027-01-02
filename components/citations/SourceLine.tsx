"use client";

import Link from "next/link";

import { Reference } from "@/components/bible/Reference";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { textDir } from "@/lib/i18n/textDir";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import type { ShownCite } from "@/lib/citations/cite";
import { cn } from "@/lib/cn";

type T = (key: string, replacements?: Record<string, string | number>) => string;

/**
 * The line under a quotation (1.8): where the words come from, exactly, the
 * same everywhere the app quotes Scripture or a Father. It began as the
 * place under each passage of the reading room's collections and is shared
 * from there.
 *
 *   John 3:16, King James Version
 *   St. Augustine of Hippo, Confessions, Book I, Chapter 1, §1, tr. Pusey
 *
 * The place is the link, and it opens the words where they stand: the
 * verses in the Bible, the paragraph in its work. A text the library does
 * not carry is named with its edition and has no link. Words no
 * public-domain text we can find carries say so, quietly, in place of a
 * source (lib/citations/cite.ts, `untraced`).
 *
 * The link is a line or two of small type, under 44px tall, so it wears
 * hit-44 (app/globals.css): its touchable area reaches 44px without moving a
 * pixel of the line (1.9, the arbiter's go of 2026-11-09).
 *
 * A range of verses or of pages is kept whole where the line wraps ("pp. 144-146").
 *
 * The book of the Bible and the translation are in the reader's language
 * (bible.books.*); the Fathers' works keep their English names, as the
 * library has them.
 */
export function SourceLine({ cite, className }: { cite: ShownCite; className?: string }) {
  const { t, locale } = useTranslate();
  const words = "font-sans text-detail leading-[1.45]";
  // The line's frame and its own words are the reader's, said so on each, so the line reads rightly
  // inside an English page too (build 90 note 4); the Fathers' English names inside it say theirs.
  if (cite.kind === "untraced") {
    return (
      <p data-cite="untraced" lang={locale} dir={textDir(locale)} className={cn(words, "text-quiet", className)}>
        {t("cite.untraced")}
      </p>
    );
  }
  if (cite.kind === "text") {
    return (
      <p data-cite="text" lang={locale} dir={textDir(locale)} className={cn(words, "text-quiet", className)}>
        <Words cite={cite} t={t} />
      </p>
    );
  }
  if (cite.kind === "summary") {
    // Our words about his teaching, set where his would be: said plainly,
    // then the Father and the work they speak of, with no link (1.8).
    return (
      <div data-cite="summary" lang={locale} dir={textDir(locale)} className={cn(words, className)}>
        <p className="text-quiet">{t("cite.summary")}</p>
        <p lang="en" dir="ltr" className="mt-0.5 text-quiet">
          <span className="font-medium text-ink">{cite.author}</span>
          <Reference>{cite.work ? `, ${cite.work}` : ""}</Reference>
        </p>
      </div>
    );
  }
  if (cite.kind === "inexact") {
    // Close to a passage the app carries, not as its edition prints it: said
    // plainly, then the passage, to read and compare.
    return (
      <div data-cite="inexact" lang={locale} dir={textDir(locale)} className={cn(words, className)}>
        <p className="text-quiet">{t("cite.inexact")}</p>
        <Link
          href={cite.of.href}
          prefetch={false}
          className="tap-press hit-44 mt-0.5 inline-flex max-w-full items-start gap-1.5 text-quiet hover:text-ink"
        >
          <span className="min-w-0">
            <Words cite={cite.of} t={t} />
          </span>
          <ChevronRight size={14} className="mt-[3px] shrink-0 rtl:-scale-x-100" />
        </Link>
      </div>
    );
  }
  return (
    <Link
      href={cite.href}
      prefetch={false}
      data-cite={cite.kind}
      lang={locale}
      dir={textDir(locale)}
      className={cn("tap-press hit-44 inline-block max-w-full text-quiet hover:text-ink", words, className)}
    >
      {/* The arrow follows the last word, on whichever line that is, and never stands alone on one. It is drawn, so the
          line still says exactly what a copy of it says. */}
      <span className="after:relative after:top-[0.05em] after:text-[1.5em] after:leading-[0] after:content-['\00a0\203a']">
        <Words cite={cite} t={t} />
      </span>
    </Link>
  );
}

function Words({ cite, t }: { cite: Exclude<ShownCite, { kind: "untraced" | "inexact" | "summary" }>; t: T }) {
  if (cite.kind === "scripture") {
    return (
      <>
        <span className="font-medium text-ink">
          <Reference>{`${t(`bible.books.${cite.book}`)} ${cite.reference}`}</Reference>
        </span>
        <span>{`, ${t(cite.translation === "kjv" ? "reading.collection.kjv" : "reading.collection.brenton")}`}</span>
      </>
    );
  }
  if (cite.kind === "text") {
    return (
      <span lang="en" dir="ltr">
        <span className="font-medium text-ink">{cite.author}</span>
        <Reference>{["", cite.work, cite.place, cite.edition].filter((part, k) => k === 0 || part).join(", ")}</Reference>
      </span>
    );
  }
  const where = cite.place ? `${cite.work}, ${cite.place}` : cite.work;
  const mark = cite.mark ? `, ${cite.mark}` : "";
  return (
    <span lang="en" dir="ltr">
      {cite.author ? (
        <>
          <span className="font-medium text-ink">{cite.author}</span>
          <Reference>{`, ${where}${mark}`}</Reference>
        </>
      ) : (
        // A work no one signed is cited by its title alone.
        <span className="font-medium text-ink">
          <Reference>{`${where}${mark}`}</Reference>
        </span>
      )}
      {cite.edition ? <span className="text-quiet">
          <Reference>{`, ${cite.edition}`}</Reference>
        </span> : null}
    </span>
  );
}

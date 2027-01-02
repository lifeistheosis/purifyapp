"use client";

// What a page is about, over its words (update notes, N13): the verse, the reading or the question it was begun from, with the
// face of who wrote the book. Its name opens the place it stands in. It was two small grey lines between hairlines.
//
// A page not kept yet may still turn to something else: the cross takes the subject off, and what there is to write about
// stands on the page again (components/journal/BeginFrom.tsx). A kept page keeps what it was written about.

import Link from "next/link";

import { SourceMark } from "@/components/florilegium/Cover";
import { Leads } from "@/components/florilegium/LineBand";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { Pen } from "@/components/ui/icons/Pen";
import { cn } from "@/lib/cn";
import { bookPicture } from "@/lib/florilegium/pictures";
import type { JournalSource } from "@/lib/journal/entries";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { useVerseWords } from "@/lib/saved/verseWords";

/** Where a page's subject stands in the app. */
function placeOf(source: JournalSource): string {
  if (source.type === "verse") return `/bible/${source.book}/${source.chapter}#v${source.verse}`;
  if (source.type === "chapter") return `/bible/${source.book}/${source.chapter}`;
  if (source.type === "reading") return `/bible/${source.book}/${source.chapter}#v${source.from}`;
  return `/plans/${source.planId}`;
}

export function AboutCard({
  source,
  prompt,
  sourceLabel,
  openLink,
  onRemove,
}: {
  source?: JournalSource;
  prompt?: string;
  sourceLabel: (source: JournalSource) => string;
  /** Its name opens where it stands; left out where the page was opened from there. */
  openLink: boolean;
  onRemove?: () => void;
}) {
  const { t } = useTranslate();
  const native = useIsNative();
  useCoversVersion();
  const book = source && source.type !== "plan-day" ? source.book : null;
  const name = source ? sourceLabel(source) : null;
  const named = name ? (
    <span dir="auto">
      {name}
      {openLink ? <Leads /> : null}
    </span>
  ) : null;
  return (
    <section data-journal-about={source?.type ?? "question"} className="ui-card relative">
      <div className={cn("flex items-center gap-3", onRemove && "pe-9")}>
        {book ? (
          <SourceMark picture={bookPicture(book, native)} book />
        ) : (
          <span aria-hidden className="ui-plate grid shrink-0 place-items-center bg-fill text-ink">
            <Pen size={20} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          {prompt ? (
            <p dir="auto" className="font-sans text-body font-semibold leading-[1.35]">
              {prompt}
            </p>
          ) : null}
          {named ? (
            source && openLink ? (
              <Link href={placeOf(source)} data-journal-about-place="" className={cn("tap-press hit-44 relative inline-block max-w-full", prompt ? "ui-line mt-0.5" : "font-sans text-body font-semibold leading-[1.35]")}>
                {named}
              </Link>
            ) : (
              <p className={prompt ? "ui-line mt-0.5" : "font-sans text-body font-semibold leading-[1.35]"}>{named}</p>
            )
          ) : null}
        </div>
      </div>
      {source?.type === "verse" ? <VerseWords book={source.book} chapter={source.chapter} verse={source.verse} /> : null}
      {onRemove ? (
        <button type="button" aria-label={t("journalNew.aboutRemove")} data-journal-about-remove="" onPointerDown={(e) => e.preventDefault()} onClick={onRemove} className="ui-icon absolute end-2 top-2 text-quiet">
          <Close size={16} />
        </button>
      ) : null}
    </section>
  );
}

/** The verse itself, whole, in the reading face. */
function VerseWords({ book, chapter, verse }: { book: string; chapter: number; verse: number }) {
  const words = useVerseWords(book, chapter, verse, true);
  if (!words.text) return null;
  return (
    <p dir="auto" data-journal-about-words="" className="mt-3 font-serif text-body leading-[1.55]">
      {words.text}
    </p>
  );
}

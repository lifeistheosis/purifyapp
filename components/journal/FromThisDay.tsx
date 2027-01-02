"use client";

// From this day (lib/bible/journal.ts, fromThisDay): what a reader wrote on this day of an earlier month, brought back.
// Plus's. A reader without Plus sees that one is waiting, with the mark, and the card opens the upgrade sheet named for the
// journal: shown, never hidden.

import Link from "next/link";

import { PlusMark } from "@/components/billing/PlusMark";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { JournalEntry } from "@/lib/bible/journal";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { noteKey } from "@/lib/journal/feed";
import { WRITE_HREF } from "@/lib/journal/openWriting";

export function FromThisDay({
  notes,
  bookName,
  onLocked,
  onOpen,
}: {
  notes: readonly JournalEntry[];
  bookName: (slug: string) => string;
  /** Given, the reader has no Plus. */
  onLocked?: () => void;
  onOpen: (note: JournalEntry) => void;
}) {
  const { t, locale } = useTranslate();
  const dayOf = (iso: string | null) => {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric", year: "numeric" }).format(new Date(iso));
    } catch {
      return "";
    }
  };
  if (onLocked) {
    return (
      <section data-journal-remembered="locked" className="ui-card p-0">
        <button type="button" onClick={onLocked} className="tap-press block min-h-11 w-full p-5 text-start">
          <span className="flex flex-wrap items-center gap-2">
            <span className="ui-heading">{t("journal.fromThisDay")}</span>
            <PlusMark />
          </span>
          <span className="ui-line mt-1 block">{t("journal.fromThisDayPlus")}</span>
        </button>
      </section>
    );
  }
  return (
    <section aria-labelledby="journal-remembered" data-journal-remembered="" className="ui-group">
      <h2 id="journal-remembered" className="ui-heading px-5 pb-1 pt-5">
        {t("journal.fromThisDay")}
      </h2>
      <ul>
        {notes.map((n) => (
          <li key={noteKey(n.book, n.chapter, n.verse)}>
            <Link href={WRITE_HREF} onClick={() => onOpen(n)} className="ui-row px-5 py-1">
              <span className="min-w-0 flex-1">
                <span dir="auto" data-mock-allow="cut" data-mock-why="a reader's own note, cut after its first lines; the whole of it opens with a tap" className="line-clamp-3 whitespace-pre-line font-serif text-body leading-[1.5]">
                  {n.note}
                </span>
                <span className="ui-caption mt-1 block">
                  <bdi>{`${bookName(n.book)} ${n.chapter}:${n.verse}`}</bdi>
                  {n.at ? ` · ${dayOf(n.at)}` : ""}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

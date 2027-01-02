"use client";

// The pages of the journal written in a gathering (2.1: a gathering is a notebook too), at the foot of it. Only when there
// are some: "Write a page" stands at the head, and an empty list with one button in it said it twice (update notes, N12).
// Opened from here, a page comes back here.

import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useVerseCardLabel } from "@/components/journal/PageBlocks";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { useJournalRecords } from "@/lib/journal/entries";
import { askJournalPage } from "@/lib/journal/gatheringActions";
import { pagesIn } from "@/lib/journal/gatherings";

export function GatheringPages({ title }: { title: string }) {
  const { t, locale } = useTranslate();
  const router = useRouter();
  const records = useJournalRecords();
  const verseLabel = useVerseCardLabel();
  const pages = useMemo(() => pagesIn(title, records, verseLabel), [title, records, verseLabel]);
  if (pages.length === 0) return null;
  const day = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric" }).format(new Date(iso));
    } catch {
      return "";
    }
  };
  /** One line of the page's words: its own breaks would end the row early. */
  const line = (words: string) => words.replace(/\s+/g, " ").trim();
  return (
    <section aria-labelledby="gathering-pages" data-gathering-pages="" data-print-hide="" className="mt-8">
      <h2 id="gathering-pages" className="ui-heading">
        {t("study.florilegium.pages")}
      </h2>
      <ul className="ui-group mt-3">
        {pages.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              data-gathering-page-row={p.id}
              onClick={() => {
                askJournalPage(p.id);
                router.push("/journal/");
              }}
              className="ui-row"
            >
              <span className="ui-words">
                <span dir="auto" data-mock-allow="cut" data-mock-why="a reader's own title or words, cut after two lines in a list of their pages" className="line-clamp-2">
                  {p.title || line(p.words)}
                </span>
                <small>{day(p.at)}</small>
              </span>
              <ChevronRight size={16} className="rtl:-scale-x-100" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

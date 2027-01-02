"use client";

// What there is to write about (update notes, N13): today's readings, the verses highlighted today, a reading plan's questions
// that wait, and a question for the day. Each is one row that begins a page about it, with the face of who wrote the book
// beside it.
//
// They stood at the head of the journal until then, in a card that came before everything a reader had written. They are
// asked for where a reader looks for something to write about: on the page with nothing on it yet
// (components/journal/JournalWritePage.tsx), and on a journal with nothing in it yet.

import { useMemo, useState, type ReactNode } from "react";

import { SourceMark } from "@/components/florilegium/Cover";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Pen } from "@/components/ui/icons/Pen";
import { Reference } from "@/components/bible/Reference";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import { useChurchDayAtOnce } from "@/lib/calendar/useChurchDay";
import { bookPicture } from "@/lib/florilegium/pictures";
import { READING_KIND_KEY } from "@/lib/journal/churchDay";
import { useDismissedPlanDays, useJournalRecords, type JournalPrompt, type JournalSource } from "@/lib/journal/entries";
import { emptyPromptKey, localDayKey, planPrompts } from "@/lib/journal/feed";
import { dayGuide } from "@/lib/plans/guide";
import { usePlanGuide } from "@/lib/plans/guideContent";
import { usePlans } from "@/lib/plans/progress";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { highlightFrom } from "@/lib/saved/feed";
import { useMounted } from "@/lib/useMounted";

import { useSourceLabel } from "./useSourceLabel";

type Highlighted = { book: string; chapter: number; verse: number };

/** What a page is begun from: a place, a question, or a question of a place. */
export type Beginning = { source?: JournalSource; prompt?: JournalPrompt };

/** The verses highlighted on this device today, newest first. */
function highlightedToday(today: string): Highlighted[] {
  const out: { h: Highlighted; at: string }[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith("purify:bible:")) continue;
      const h = highlightFrom(key, window.localStorage.getItem(key));
      if (h?.at && localDayKey(h.at) === today) out.push({ h: { book: h.book, chapter: h.chapter, verse: h.verse }, at: h.at });
    }
  } catch {
    return [];
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 3).map((x) => x.h);
}

/** A reading plan's questions that still wait for an answer, and the plan's day as a page's source (lib/journal/feed.ts, planPrompts). */
export function useWaitingQuestions() {
  const { locale } = useTranslate();
  const plans = usePlans();
  const records = useJournalRecords();
  const dismissed = useDismissedPlanDays();
  const guide = usePlanGuide(locale);
  const { sourceLabel } = useSourceLabel();
  const waiting = useMemo(
    () => (guide ? planPrompts(plans, records, dismissed, (planId, day) => dayGuide(guide.own, guide.en, planId, day)?.questions ?? null) : null),
    [guide, plans, records, dismissed],
  );
  return useMemo(() => {
    if (!waiting) return null;
    const source: JournalSource = { type: "plan-day", planId: waiting.planId, day: waiting.day, label: "" };
    const label = sourceLabel(source);
    return { ...waiting, source: { ...source, label } as JournalSource, label };
  }, [waiting, sourceLabel]);
}

export function BeginFrom({ onBegin, opens = false }: { onBegin: (from: Beginning) => void; /** A row opens the writing page: it ends in the chevron. On the page itself it does not. */ opens?: boolean }) {
  const { t } = useTranslate();
  const native = useIsNative();
  const mounted = useMounted();
  // The covers the apps carry can be drawn again once the newest have come.
  useCoversVersion();
  const day = useChurchDayAtOnce();
  const books = useMemo(() => localBookNames(t), [t]);
  const bookName = (slug: string) => books[slug] ?? t(`bible.books.${slug}`);
  const waiting = useWaitingQuestions();
  const [now] = useState(() => new Date());
  // The reader's own day, held at noon in UTC (lib/calendar/useToday.ts).
  const todayKey = day ? day.today.toISOString().slice(0, 10) : null;
  const highlights = useMemo(() => (todayKey ? highlightedToday(todayKey) : []), [todayKey]);
  if (!mounted || !day) return null;

  const rows: { key: string; lead: ReactNode; name: string; line?: string; from: Beginning }[] = [
    ...day.readings.map((r) => {
      // The whole reference, as Today prints it: a reading may run on into the next chapter.
      const at = referenceIn(r.label, r.book, books);
      const kind = t(READING_KIND_KEY[r.kind]);
      return {
        key: `reading:${r.book}-${r.chapter}-${r.from}`,
        lead: <SourceMark picture={bookPicture(r.book, native)} book />,
        name: kind,
        line: at,
        from: { source: { type: "reading" as const, kind: r.kind, book: r.book, chapter: r.chapter, from: r.from, to: r.to, label: `${kind} · ${at}` } },
      };
    }),
    ...highlights.map((h) => {
      const at = `${bookName(h.book)} ${h.chapter}:${h.verse}`;
      return {
        key: `highlight:${h.book}-${h.chapter}-${h.verse}`,
        lead: <SourceMark picture={bookPicture(h.book, native)} book />,
        name: t("saved.kind.highlight"),
        line: at,
        from: { source: { type: "verse" as const, book: h.book, chapter: h.chapter, verse: h.verse, label: at } },
      };
    }),
    ...(waiting?.questions ?? []).map((q) => ({
      key: `plan:${q.key}`,
      lead: <Question />,
      name: q.text,
      line: waiting?.label,
      from: { prompt: { key: q.key, text: q.text }, source: waiting?.source },
    })),
    { key: "day", lead: <Question />, name: t(emptyPromptKey(now)), from: { prompt: { text: t(emptyPromptKey(now)) } } },
  ];

  return (
    <section aria-labelledby="journal-begin" data-journal-begin="">
      <h2 id="journal-begin" className="ui-heading">
        {t("journalNew.about")}
      </h2>
      <ul className="ui-group mt-3">
        {rows.map((r) => (
          <li key={r.key}>
            <button
              type="button"
              data-journal-from={r.key.split(":")[0]}
              // A row takes no cursor from the words: the keyboard stays as it is.
              onPointerDown={(e) => (opens ? undefined : e.preventDefault())}
              onClick={() => onBegin(r.from)}
              className="ui-row"
            >
              {r.lead}
              <span dir="auto" className="ui-words">
                {r.name}
                {r.line ? <small><Reference>{r.line}</Reference></small> : null}
              </span>
              {opens ? <ChevronRight size={16} className="rtl:-scale-x-100" /> : null}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Where a place has a face, a question has the pen. */
function Question() {
  return (
    <span aria-hidden className="ui-plate grid place-items-center bg-fill text-ink">
      <Pen size={20} />
    </span>
  );
}

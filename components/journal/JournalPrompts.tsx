"use client";

// The reading plan's questions, waiting in the journal (1.7, the owner's
// note 23: "the reading plan's questions land here as entries you can
// answer"). Only the day read most recently, never a backlog
// (lib/journal/feed.ts, planPrompts). Answer opens the writing page with the
// question and the plan's day on top; Not now puts that day's questions aside.
//
// One question at a time, after what was written last (N13 of the update
// notes): three of them at the page's head pushed everything a reader had
// written off the screen. The next one comes once this one has its answer, and
// all of them stand on the page with nothing on it yet
// (components/journal/BeginFrom.tsx).

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { PlanQuestion } from "@/lib/journal/feed";

export function JournalPrompts({
  question,
  dayLabel,
  onAnswer,
  onNotNow,
}: {
  question: PlanQuestion;
  /** "Day 6: Matthew 6" in the reader's language. */
  dayLabel: string;
  onAnswer: (q: PlanQuestion) => void;
  onNotNow: () => void;
}) {
  const { t } = useTranslate();
  return (
    <section aria-labelledby="journal-prompts" data-journal-prompts="" className="ui-card">
      <h2 id="journal-prompts" className="ui-heading">
        {t("journal.prompts.title")}
      </h2>
      <p className="ui-line">{dayLabel}</p>
      <p dir="auto" className="ui-text mt-3">
        {question.text}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" data-journal-answer="" onClick={() => onAnswer(question)} className="ui-quiet">
          {t("catechism.answer")}
        </button>
        <button type="button" data-journal-not-now="" onClick={onNotNow} className="ui-quiet">
          {t("journal.prompts.notNow")}
        </button>
      </div>
    </section>
  );
}

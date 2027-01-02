"use client";

// The finished day's questions (1.7, the owner's note 22: "2 or 3 questions
// to answer in a line or skip (saved to the journal)"). Each in Lora with
// one line under it. Keep in my journal saves each one answered as a
// question in the journal, with the question and the plan's day on it
// (lib/journal/entries.ts). Skip saves nothing: the questions wait at the
// top of the journal instead, until answered or put aside there.

import Link from "next/link";
import { useId, useState } from "react";

import { SourceLine } from "@/components/citations/SourceLine";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { textDir } from "@/lib/i18n/textDir";
import { addRecord } from "@/lib/journal/entries";
import type { GuideQuestion } from "@/lib/plans/guide";
import { softTick } from "@/lib/ui/softTick";

export function PlanQuestions({
  planId,
  day,
  questions,
  dayLabel,
}: {
  planId: string;
  /** The plan's day, from 0. */
  day: number;
  questions: GuideQuestion[];
  /** "Day 6: Matthew 6", kept on each answer. */
  dayLabel: string;
}) {
  const { t } = useTranslate();
  const id = useId();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [kept, setKept] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const any = questions.some((q) => (answers[q.key] ?? "").trim());

  if (skipped || questions.length === 0) return null;

  if (kept > 0) {
    return (
      <p role="status" className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-ui text-quiet">
        {t("plans.finish.kept")}
        <Link href="/journal" className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4">
          {t("journal.title")}
        </Link>
      </p>
    );
  }

  const keep = () => {
    let n = 0;
    for (const q of questions) {
      const body = (answers[q.key] ?? "").trim();
      if (!body) continue;
      addRecord({ kind: "question", body, prompt: { key: q.key, text: q.text }, source: { type: "plan-day", planId, day, label: dayLabel } });
      n += 1;
    }
    if (n) softTick();
    setKept(n);
  };

  return (
    <section aria-labelledby={`${id}-title`} data-plan-questions="" className="mt-10">
      <p id={`${id}-title`} role="heading" aria-level={2} className="font-sans text-ui font-semibold text-ink">
        {t("plans.finish.toSitWith")}
      </p>
      <ul className="mt-4 space-y-6">
        {questions.map((q, i) => (
          <li key={q.key}>
            <label htmlFor={`${id}-${i}`} lang={q.lang} dir={textDir(q.lang)} className="block font-serif text-body leading-[1.5] text-ink">
              {q.text}
            </label>
            {/* The verse the question quotes, under it (1.8). */}
            {q.sources?.map((s, k) => <SourceLine key={k} cite={s} className="mt-1" />)}
            <input dir="auto"
              id={`${id}-${i}`}
              type="text"
              maxLength={500}
              enterKeyHint={i === questions.length - 1 ? "done" : "next"}
              value={answers[q.key] ?? ""}
              onChange={(e) => setAnswers((a) => ({ ...a, [q.key]: e.target.value }))}
              placeholder={t("plans.finish.placeholder")}
              className="ui-field mt-2"
            />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={keep}
          disabled={!any}
          className="ui-full"
        >
          {t("plans.finish.keep")}
        </button>
        <button
          type="button"
          onClick={() => setSkipped(true)}
          className="tap-press inline-flex min-h-11 items-center rounded-pill px-3 font-sans text-ui text-quiet hover:text-ink"
        >
          {t("plans.finish.skip")}
        </button>
      </div>
    </section>
  );
}

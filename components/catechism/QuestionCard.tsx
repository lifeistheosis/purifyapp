"use client";

import { useId, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { Answer, ClientQuestion } from "@/lib/catechism/types";

/**
 * One question: the prompt and the way to answer it.
 *
 * Every option is a real <button aria-pressed>, so a keyboard reaches them in
 * order and a screen reader hears the choice; the typed answer is a labelled
 * <input> inside a <form>, so Enter submits. After the reveal the buttons stay
 * in the tab order (aria-disabled, not disabled) and simply stop responding,
 * so focus is never thrown away.
 *
 * MOTION. The options arrive in a `.cascade` with the tight step, the same
 * entrance the Today surface uses; the card is keyed by question id in the
 * parent so it replays per question. On reveal the correct option fills over
 * `--duration-fast` on `--ease-house`, and its mark rises in with the
 * existing `.rise-in`. Nothing new is defined: under reduced motion every
 * one of those already collapses to its end state.
 */

const OPTION =
  "flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left font-serif text-body leading-[1.5] transition-[background-color,border-color,color] [transition-duration:var(--duration-fast)] [transition-timing-function:var(--ease-house)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quiet";

function optionClass(state: "idle" | "chosen" | "correct" | "dim"): string {
  switch (state) {
    case "correct":
      return "border-accent bg-card text-ink";
    case "chosen":
      return "border-quiet bg-card text-quiet";
    case "dim":
      return "border-transparent bg-card text-quiet";
    default:
      return "border-transparent bg-card text-ink hover:border-quiet";
  }
}

function Mark({ shown }: { shown: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-detail font-sans font-semibold",
        shown ? "rise-in bg-accent text-on" : "invisible",
      )}
    >
      ✓
    </span>
  );
}

export function QuestionCard({
  question,
  index,
  total,
  given,
  revealed,
  onAnswer,
}: {
  question: ClientQuestion;
  index: number;
  total: number;
  given: Answer | null;
  revealed: boolean;
  onAnswer: (answer: Answer) => void;
}) {
  const { t } = useTranslate();
  const promptId = useId();
  const inputId = useId();
  const [typed, setTyped] = useState("");

  const stateFor = (value: Answer, isCorrect: boolean) => {
    if (!revealed) return given === value ? "chosen" : "idle";
    if (isCorrect) return "correct";
    return given === value ? "chosen" : "dim";
  };

  const choose = (value: Answer) => {
    if (revealed) return;
    onAnswer(value);
  };

  return (
    <div>
      <p className="font-sans text-caption text-quiet">
        {t("catechism.progress", { n: index + 1, total })}
      </p>
      <p
        id={promptId}
        className="mt-3 font-heading text-title-sm font-semibold leading-[1.3] text-ink"
      >
        {question.prompt}
      </p>

      {question.type === "fill_word" ? (
        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (revealed || !typed.trim()) return;
            onAnswer(typed);
          }}
        >
          <label htmlFor={inputId} className="font-sans text-caption text-quiet">
            {t("catechism.typedLabel")}
          </label>
          <input dir="auto"
            id={inputId}
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            value={revealed && typeof given === "string" ? given : typed}
            onChange={(e) => setTyped(e.target.value)}
            readOnly={revealed}
            aria-describedby={promptId}
            placeholder={t("catechism.typedPlaceholder")}
            className={cn(
              "ui-field font-serif text-body",
              revealed ? "border-line text-quiet" : "border-line focus:border-quiet",
            )}
          />
          {!revealed && (
            <button
              type="submit"
              disabled={!typed.trim()}
              className="ui-quiet ui-on self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quiet"
            >
              {t("catechism.answer")}
            </button>
          )}
        </form>
      ) : (
        <div
          role="group"
          aria-labelledby={promptId}
          className="cascade cascade-tight cascade-rise mt-6 flex flex-col gap-2.5"
        >
          {question.type === "true_false"
            ? ([true, false] as const).map((value) => {
                const state = stateFor(value, question.answer === value);
                return (
                  <button
                    key={String(value)}
                    type="button"
                    aria-pressed={given === value}
                    aria-disabled={revealed || undefined}
                    onClick={() => choose(value)}
                    className={cn(OPTION, optionClass(state))}
                  >
                    <Mark shown={state === "correct"} />
                    <span>{value ? t("catechism.true") : t("catechism.false")}</span>
                  </button>
                );
              })
            : (question.options ?? []).map((label, i) => {
                const state = stateFor(i, question.answer === i);
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={given === i}
                    aria-disabled={revealed || undefined}
                    onClick={() => choose(i)}
                    className={cn(OPTION, optionClass(state))}
                  >
                    <Mark shown={state === "correct"} />
                    <span>{label}</span>
                  </button>
                );
              })}
        </div>
      )}
    </div>
  );
}

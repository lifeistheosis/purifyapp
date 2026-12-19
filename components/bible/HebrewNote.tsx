"use client";

import { Fragment } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useInterlinearDrawn } from "@/lib/bible/interlinear";
import { hebrewWords } from "@/lib/bible/hebrewWords";
import { cn } from "@/lib/cn";
import { GREEK_FIRST, useOtOriginal } from "@/lib/bible/otOriginal";

/**
 * What the reader is told about the Hebrew beside the Old Testament (1.9,
 * lib/bible/hebrewText.ts), said only with the interlinear on, as the
 * Greek's own note is (GreekNumberingNote.tsx), so its absence never reads as
 * a fault and its presence never as the Church's text.
 */

/** Why the Hebrew does not stand beside this chapter. */
export function HebrewChapterNote({ state }: { state: "book" | "chapter" | "apart" }) {
  const { t } = useTranslate();
  const on = useInterlinearDrawn();
  // From 2.1 the Hebrew's note is said only while the Hebrew is the original chosen (lib/bible/otOriginal.ts).
  const choice = useOtOriginal();
  if (!on || (GREEK_FIRST && choice !== "hebrew")) return null;
  const key = state === "book" ? "bible.hebrew.notInBook" : state === "chapter" ? "bible.hebrew.notInChapter" : "bible.hebrew.apart";
  return (
    <p data-hebrew-note={state} className="mb-8 rounded-md border border-paper/10 bg-paper/[0.03] px-4 py-3 font-sans text-detail leading-[1.55] text-paper/65">
      {t(key)}
    </p>
  );
}

/**
 * Over a chapter the Hebrew stands beside: what it is, and what its brackets
 * mean where it has them. Said before the first verse, so the Hebrew is never
 * read as the Church's text.
 */
export function HebrewHeadNote({ written }: { written: boolean }) {
  const { t } = useTranslate();
  return (
    <div data-hebrew-head="" className="mb-6 font-sans">
      <p className="text-detail leading-[1.55] text-paper/65">
        {t("bible.hebrew.head")}
        {written ? <> {t("bible.hebrew.written")}</> : null}
      </p>
    </div>
  );
}

/**
 * Under a chapter the Hebrew stands beside: whose mappings place its verses
 * (the Copenhagen Alliance's, CC BY-SA 4.0, credited in Compare's own words).
 * It stood under the note over the chapter until 2.1, and with the note
 * before it put Genesis 1's first verse two thirds down the screen; at the
 * owner's yes of 2026-12-10 the credit stands at the chapter's foot, on the
 * same page as the verses it places.
 */
export function HebrewCredit() {
  const { t } = useTranslate();
  return (
    <p data-hebrew-credit="" className="mt-8 font-sans text-caption leading-[1.5] text-paper/60">
      {t("bible.compareCredit")} {t("bible.hebrew.wordsCredit")}
    </p>
  );
}

/**
 * A verse's Hebrew. A word written in the Hebrew and read as the next one stands in brackets before it,
 * quieter than the words read. From 2.1, where the verse's words carry their Strong's numbers
 * (lib/bible/hebrewText.ts), each word with one is a button that opens its card, as a Greek word does
 * (GreekLine.tsx); the rest stay plain.
 */
export function HebrewWords({
  text,
  numbers,
  onOpen,
}: {
  text: string;
  numbers?: string;
  onOpen?: (strongs: string, word: string, el: HTMLElement) => void;
}) {
  const { t } = useTranslate();
  if (!numbers || !onOpen) return <PlainHebrew text={text} />;
  const nums = numbers.split(" ");
  let k = 0;
  return (
    <>
      {hebrewWords(text).map(({ word, space, counted }, i) => {
        const n = counted ? nums[k++] : undefined;
        const written = word.startsWith("(");
        const s = n && n !== "0" ? `H${n}` : null;
        return (
          <Fragment key={i}>
            {space && i > 0 ? " " : ""}
            {s ? (
              <button
                type="button"
                // A word in the verse's own line, as the Greek's are: the 44px rule's own exception, named.
                data-mock-allow="target"
                data-mock-why="a word in the verse's own line"
                onClick={(e) => onOpen(s, word.replace(/[()]/g, ""), e.currentTarget)}
                aria-label={t("bible.lookUpWord", { word: word.replace(/[()]/g, "") })}
                className={cn(
                  "font-[inherit] inline cursor-pointer rounded-[3px] border-b border-dotted border-paper/25 transition-colors duration-150 hover:border-paper/70 hover:text-paper",
                  written && "text-paper/60",
                )}
                {...(written ? { "data-hebrew-written": "" } : {})}
              >
                {word}
              </button>
            ) : (
              <span className={written ? "text-paper/60" : undefined}>{word}</span>
            )}
          </Fragment>
        );
      })}
    </>
  );
}

/** The Hebrew as it stood before 2.1, where a verse has no numbers. */
function PlainHebrew({ text }: { text: string }) {
  const parts = text.split(/(\([^()]+\))/);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("(") && p.endsWith(")") ? (
          <span key={i} data-hebrew-written="" className="text-paper/60">
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

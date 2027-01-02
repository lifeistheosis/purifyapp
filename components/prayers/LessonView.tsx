"use client";

import { useMemo } from "react";

import { SourceList, marked, type ListedSource, type Mark } from "@/components/citations/Marked";
import { T } from "@/components/i18n/T";
import { useInReadersLanguage, type Loaders } from "@/components/i18n/useInReadersLanguage";
import type { ShownCite } from "@/lib/citations/cite";
import { cn } from "@/lib/cn";
import type { PrayerLesson } from "@/lib/prayers/learning";
import { lessonBlocks, lessonPlace, type Block, type LessonPlace } from "@/lib/prayers/lessonText";
import { CROSS_FIGURE_LESSON } from "@/lib/prayers/signOfTheCross";
import { useModernLessonPrayer } from "@/lib/prayers/useModernRule";
import { textDir } from "@/lib/i18n/textDir";
import { lessonIcon } from "@/lib/prayers/headIcon";

import { LessonEnd } from "./LessonEnd";
import { SignOfTheCrossFigure } from "./SignOfTheCrossFigure";
import { StageIcon } from "./StageIcon";
import "./ways/lesson.css";

/**
 * Every language Learn to pray is written in besides English, each its own
 * file, loaded on the device when the reader's language is one of them (1.9,
 * components/i18n/useInReadersLanguage.ts). A type alone is taken from
 * lib/prayers/learning.ts, which holds both files: no language rides in the
 * code of a reader who does not read it. lib/i18n/__tests__/serverLocale.test.ts
 * holds every lessons.<lang>.json to a row here.
 */
export const LESSON_FILES: Loaders<PrayerLesson[]> = {
  de: () => import("@/data/prayers/learning/lessons.de.json").then((m) => m.default as unknown as PrayerLesson[]),
};

/**
 * After each line of a lesson that says a Father taught something, a small
 * number that leads to where it comes from, at the lesson's foot (1.8,
 * components/citations/Marked.tsx).
 */
const SOURCE = "lesson-source-";

function LessonText({ blocks, lang, marks = [] }: { blocks: Block[]; lang: string; marks?: Mark[] }) {
  if (!blocks.length) return null;
  return (
    <div lang={lang} dir={textDir(lang)} className="lesson-text">
      {blocks.map((b, i) => {
        // More room above a heading than below it.
        const gap = i === 0 ? "" : b.kind === "heading" ? "mt-9" : blocks[i - 1].kind === "heading" ? "mt-2" : "mt-[1.4em]";
        if (b.kind === "heading") {
          return (
            <h2 key={i} className={cn(gap, "ui-heading")}>
              {b.lines[0]}
            </h2>
          );
        }
        if (b.kind === "list") {
          return (
            <ul key={i} className={cn(gap, "list-disc space-y-2 ps-5 marker:text-quiet")}>
              {b.lines.map((line, j) => (
                <li key={j}>{marked(line, marks, SOURCE)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className={cn(gap, "whitespace-pre-line")}>
            {marked(b.lines[0], marks, SOURCE)}
          </p>
        );
      })}
    </div>
  );
}

/**
 * A lesson of Learn to pray in the reader's language (1.9): the page writes
 * the English, and a German reader's lesson is the German file's, with its
 * own way on. Where each line that credits a Father comes from is the same
 * place in every language (the test holds the files to the same places), so
 * the page reads it once, on the server (`shown`), and the words are the
 * reader's.
 */
export function LessonView({ english, shown }: { english: LessonPlace<PrayerLesson>; shown: (ShownCite | null)[] }) {
  const id = english.lesson.id;
  // This lesson's place in each other language's list, from that language's file.
  const loaders = useMemo<Loaders<LessonPlace<PrayerLesson>>>(
    () => ({ de: async () => lessonPlace(await LESSON_FILES.de!(), id) ?? english }),
    [id, english],
  );
  const { value: place, lang, coming } = useInReadersLanguage(english, loaders, id);
  const { lesson, prev, next, ids } = place;
  // Its quoted prayer in the English the reader picked in Settings, Prayers (2.1); the lesson's own words never change.
  const modernPrayer = useModernLessonPrayer(lesson.id, coming ? "" : lang);
  const introBlocks = lessonBlocks(lesson.intro);
  const firstHeading = introBlocks.findIndex((b) => b.kind === "heading");
  const figureAt = firstHeading < 0 ? introBlocks.length : firstHeading;
  const sources: ListedSource[] = (lesson.sources ?? []).map((s, i) => ({ words: s.words, n: i + 1, shown: shown[i] ?? null }));
  const marks: Mark[] = sources.map(({ words, n }) => ({ words, n }));

  return (
    <div className="prayer-two">
      <header className="prayer-two-head prayer-lesson">
        <div className="prayer-stage">
          <StageIcon icon={lessonIcon(lesson.id)} data-carry-into="" />
        </div>
        <div className="prayer-two-words">
          <h1 id="lesson-title" lang={lang} dir={textDir(lang)} className="prayer-name">
            {lesson.title}
          </h1>
          <p className="prayer-line">
            <T k="prayers.lessonMeta" replacements={{ order: lesson.order, minutes: lesson.estimatedMinutes }} />
          </p>
        </div>
      </header>

      <div className="prayer-two-rest">
        {/* The Sign of the Cross carries its drawing where its how begins,
            before "The hand" (components/prayers/SignOfTheCrossFigure.tsx). */}
        {lesson.id === CROSS_FIGURE_LESSON ? (
          <div>
            <LessonText blocks={introBlocks.slice(0, figureAt)} lang={lang} marks={marks} />
            <SignOfTheCrossFigure />
            <LessonText blocks={introBlocks.slice(figureAt)} lang={lang} marks={marks} />
          </div>
        ) : (
          <LessonText blocks={introBlocks} lang={lang} marks={marks} />
        )}

        {lesson.prayer ? (
          <section aria-labelledby="lesson-prayer" className="ui-card lesson-prayer">
            <h2 id="lesson-prayer" className="ui-caption">
              <T k="footer.prayer" />
            </h2>
            <div lang={lang} dir={textDir(lang)} className="whitespace-pre-line font-serif">
              {modernPrayer ?? lesson.prayer}
            </div>
          </section>
        ) : null}

        {lesson.tryThis ? (
          <section aria-labelledby="lesson-try">
            <h2 id="lesson-try" className="ui-heading">
              <T k="prayers.tryThis" />
            </h2>
            <p lang={lang} dir={textDir(lang)} className="lesson-text mt-2">
              {lesson.tryThis}
            </p>
          </section>
        ) : null}

        {/* Where the lines that credit a Father come from (1.8): the line
            every quotation in the app has, or, for most of these, the plain
            word that they are not yet traced to a public-domain text. */}
        <SourceList id="lesson-sources" idPrefix={SOURCE} sources={sources} lang={lang} />

        <LessonEnd id={lesson.id} lessonIds={ids} prev={prev} next={next} />
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DayEnd, useDayHere } from "@/components/onboarding/DayFrame";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { markLessonRead, nextLessonId, useLessonsRead } from "@/lib/prayers/lessonProgress";

type Neighbour = { id: string; title: string } | null;

/** How long a lesson's last words stay on the screen before it counts as read. */
const READ_AFTER_MS = 2000;

/**
 * The foot of a lesson (1.7): where it is marked read and the way on is.
 *
 * A lesson is read once its end has been on the screen for two seconds,
 * counted only while the page is visible: scrolling past it on the way
 * somewhere else does not read it. Then its ring closes and it says so, in a
 * place kept for it, so the way on never moves from under a finger (2.1, N25).
 * The next lesson is the one action, the previous a quiet link. After the last
 * lesson the way on is a rule of the reader's own (/prayers/personal).
 *
 * On a day of a reader's first week (2.0, off for readers; the owner's "keep
 * going" of 2026-11-23): when this lesson is today's step, its end gives way.
 * The frame's end stands where the one action stood, the week's line and
 * "Done for today" (components/onboarding/DayFrame.tsx), since the lesson's
 * own button leads away from the week. The way on stays, as a quiet link like
 * the way back, and "Lesson read" is left unsaid: the day's end says it, and
 * a screen says each thing once. The lesson is still marked read, as for
 * every reader.
 */
export function LessonEnd({
  id,
  lessonIds,
  prev,
  next,
}: {
  id: string;
  /** Every lesson, in order, so the last one can tell when all are read. */
  lessonIds: string[];
  prev: Neighbour;
  next: Neighbour;
}) {
  const { t } = useTranslate();
  const read = useLessonsRead();
  const end = useRef<HTMLDivElement>(null);
  const isRead = read.has(id);

  useEffect(() => {
    const el = end.current;
    if (!el || isRead || typeof IntersectionObserver === "undefined") return;
    let timer: number | undefined;
    const io = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting && document.visibilityState === "visible") {
        timer = window.setTimeout(() => markLessonRead(id), READ_AFTER_MS);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [id, isRead]);

  const allRead = isRead && nextLessonId(read, lessonIds) === null;
  // This lesson is today's step of the reader's first week, waiting or kept today.
  const day = useDayHere();
  return (
    <div ref={end} data-lesson-end="" data-read={isRead || undefined} className="lesson-end">
      {day ? (
        <>
          <DayEnd plain className="mb-2 w-full text-start" />
          <Link href={next ? `/prayers/learning/${next.id}` : "/prayers/personal"} data-lesson-on="" className="ui-quiet tap-press">
            {next ? t("prayers.learning.nextLessonNamed", { title: next.title }) : t("prayers.learning.makeYourRule")}
            <ChevronRight size={16} className="shrink-0 rtl:-scale-x-100" />
          </Link>
        </>
      ) : (
        <>
          <svg aria-hidden viewBox="0 0 56 56" className="lesson-ring">
            <circle cx="28" cy="28" r="26" pathLength={1} transform="rotate(-90 28 28)" />
            <path d="M18.5 29 25 35.5 38 21.5" pathLength={1} />
          </svg>
          <p role="status" className="lesson-said">
            {isRead ? t(allRead ? "prayers.learning.allRead" : "prayers.learning.lessonRead") : null}
          </p>
          <Link href={next ? `/prayers/learning/${next.id}` : "/prayers/personal"} className="ui-full tap-press">
            {next ? t("prayers.learning.nextLessonNamed", { title: next.title }) : t("prayers.learning.makeYourRule")}
          </Link>
        </>
      )}
      {prev ? (
        <Link href={`/prayers/learning/${prev.id}`} className="ui-quiet tap-press">
          <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
          {t("prayers.learning.previousLessonNamed", { title: prev.title })}
        </Link>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { Question } from "@/lib/start/questions";

import "@/components/prayers/ways/lesson.css";

/** How long the end stands on the screen before its ring closes: long enough to be seen, and no wait. */
const SEEN_MS = 700;

/**
 * The end of Start here (2.1, N31), under the seventh answer. Its one button leads to a parish, where the seven questions
 * lead; then the ring closes, as at the end of a lesson (components/prayers/LessonEnd.tsx), and Today is there for the days
 * after. Nothing in it moves from under a finger.
 */
export function QuestionEnd({ door }: { door: Question["door"] }) {
  const { t } = useTranslate();
  const end = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = end.current;
    if (!el || seen || typeof IntersectionObserver === "undefined") return;
    let timer: number | undefined;
    const io = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(() => setSeen(true), SEEN_MS);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [seen]);

  return (
    <>
      <div className="start-door">
        <Link href={door.href} data-question-door="" className="ui-full tap-press">
          {t(door.title)}
        </Link>
        <p className="prayer-line">{t(door.note)}</p>
      </div>
      <div ref={end} data-question-end="" data-read={seen || undefined} className="lesson-end">
        <svg aria-hidden viewBox="0 0 56 56" className="lesson-ring">
          <circle cx="28" cy="28" r="26" pathLength={1} transform="rotate(-90 28 28)" />
          <path d="M18.5 29 25 35.5 38 21.5" pathLength={1} />
        </svg>
        <p className="prayer-line">{t("newcomer.today")}</p>
        <Link href="/prayers/today" className="ui-quiet tap-press">
          {t("orderGift.toToday")}
        </Link>
        <p className="prayer-line start-closing">{t("start.closing")}</p>
      </div>
    </>
  );
}

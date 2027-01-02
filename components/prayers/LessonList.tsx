"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { textDir } from "@/lib/i18n/textDir";
import { lessonIcon } from "@/lib/prayers/headIcon";
import { nextLessonId, useLessonsRead } from "@/lib/prayers/lessonProgress";

import { WayRow } from "./ways/WayRow";

export type LessonRow = {
  id: string;
  order: number;
  title: string;
  summary: string;
  estimatedMinutes: number;
};

/**
 * Learn to pray's way in and its lessons in order (1.7, the owner's note 16: "lessons in order with progress"; drawn anew for
 * 2.1, N25). The way in is the page's one button and names the next lesson to read; each lesson read says so, with a check.
 * That is all the progress there is: which lessons are done, no score.
 */
export function LessonWayIn({ lessons }: { lessons: LessonRow[] }) {
  const { t } = useTranslate();
  const read = useLessonsRead();
  const nextId = nextLessonId(read, lessons.map((l) => l.id));
  const next = lessons.find((l) => l.id === nextId) ?? null;

  if (!next) {
    return (
      <>
        <p className="prayer-line prayer-kept">
          <Check size={15} />
          {t("prayers.learning.allRead")}
        </p>
        <Link href="/prayers/personal" className="ui-full tap-press prayer-begin">
          {t("prayers.learning.makeYourRule")}
        </Link>
      </>
    );
  }
  return (
    <Link href={`/prayers/learning/${next.id}`} data-learn-next="" className="ui-full tap-press prayer-begin">
      {read.size === 0 ? t("prayers.learning.start") : t("prayers.learning.next", { title: next.title })}
    </Link>
  );
}

export function LessonList({ lessons, lang }: { lessons: LessonRow[]; lang: string }) {
  const { t } = useTranslate();
  const read = useLessonsRead();
  return (
    <ol className="ui-group">
      {lessons.map((l) => (
        <WayRow
          key={l.id}
          id={l.id}
          href={`/prayers/learning/${l.id}`}
          icon={lessonIcon(l.id).src}
          name={l.title}
          facts={[t("prayers.lessonMeta", { order: l.order, minutes: l.estimatedMinutes })]}
          done={read.has(l.id) ? t("prayers.learning.read") : null}
          about={l.summary}
          lang={{ lang, dir: textDir(lang) }}
        />
      ))}
    </ol>
  );
}

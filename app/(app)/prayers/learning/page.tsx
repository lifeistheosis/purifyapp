import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { LessonListHere, LessonWayInHere } from "@/components/prayers/LessonsInReadersLanguage";
import { WayHead } from "@/components/prayers/ways/WayHead";
import { lessonsFor } from "@/lib/prayers/learning";
import { rowsOf } from "@/lib/prayers/lessonText";

export const metadata = {
  title: "Learn to pray",
  description:
    "An Orthodox beginner's path to prayer: the Sign of the Cross, the Jesus Prayer, the Trisagion, and a simple morning and evening rule.",
};

// Learn to pray (1.7, the owner's note 16; made anew for 2.1, N25): the drawing its card on Prayers wears, one button that
// opens the next lesson to read, and the lessons in order, each under its icon. The marks live on the device
// (lib/prayers/lessonProgress.ts), so the list and the button are client children. The lessons are English and German
// (data/prayers/learning): the page writes the English rows and a German reader's are loaded on the device (1.9,
// components/prayers/LessonsInReadersLanguage.tsx).
export default function LearnToPrayPage() {
  const lessons = lessonsFor("en");
  const minutes = lessons.reduce((sum, l) => sum + l.estimatedMinutes, 0);
  const rows = rowsOf(lessons);
  return (
    <>
      <MobileTopBar titleKey="ui.learnToPray" back backFallback="/prayers" revealTitleOn="learn-title" />
      <section className="prayer-page prayer-page-long" aria-labelledby="learn-title">
        <div className="prayer-two">
          <WayHead
            id="learn-title"
            title={<T k="ui.learnToPray" />}
            line={
              <>
                <T k="prayers.lessonCount" count={lessons.length} />
                {" · "}
                <T k="prayers.reader.aboutMin" replacements={{ min: minutes }} />
              </>
            }
            src="/art/prayers/learn-wide.v1.webp"
          >
            <LessonWayInHere lessons={rows} />
          </WayHead>
          <LessonListHere lessons={rows} />
        </div>
      </section>
    </>
  );
}

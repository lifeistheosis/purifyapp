"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { studyPlace, type ReadState } from "@/lib/theology/path";
import { usePathProgress } from "@/lib/theology/usePathProgress";
import { textDir } from "@/lib/i18n/textDir";

import { FatherFace } from "./FatherFace";

export type ContentsFather = { key: string; name: string; slug?: string; iconUrl?: string };
export type ContentsPart = { heading: string; fathers: ContentsFather[]; passages: number };

/** At most this many faces beside a part. */
const FACES = 3;

/**
 * Contents (1.8, round 3 r3-13, C's "before you read" in the owner's hybrid of B and C): a study's parts, in its own order,
 * each with the Fathers it brings by face as they stand in the text; the Fathers no part names, at the end. A part is a way
 * into the reading (2.1): a tap opens the study there. Those read are checked, and the one in hand lies on a step of ground.
 */
export function StudyContents({ slug, parts, end }: { slug: string; parts: ContentsPart[]; end: { fathers: ContentsFather[]; passages: number } }) {
  const { t } = useTranslate();
  const total = parts.length;
  const { finished, begun, reached, resume } = studyPlace(usePathProgress(), slug, total);
  const stateOf = (n: number): ReadState => (finished || n < reached ? "read" : begun && n === resume ? "next" : "ahead");

  return (
    <section data-study-contents="" aria-labelledby="study-contents">
      <h2 id="study-contents" className="ui-heading">
        {t("saints.contents")}
      </h2>
      <ol className="ui-group mt-3">
        {parts.map((part, i) => {
          const n = i + 1;
          const state = stateOf(n);
          return (
            <li key={n} data-part-state={state}>
              <Link href={`/theology/${slug}/read#part-${n}`} className="ui-row">
                <span className="study-part-n">
                  {state === "read" ? (
                    <>
                      <Check size={18} className="mx-auto" />
                      <span className="sr-only">{t("paths.read")}</span>
                    </>
                  ) : (
                    n
                  )}
                </span>
                {/* A part's own heading is English; in its place the reader's words ("Part 2"), with the page. */}
                <span lang={part.heading ? "en" : undefined} dir={textDir(part.heading ? "en" : undefined)} className="ui-words rtl:text-right">
                  {part.heading || t("paths.part", { n, total })}
                </span>
                <Faces fathers={part.fathers} />
              </Link>
            </li>
          );
        })}
        {end.passages > 0 ? (
          <li data-part-state="end">
            <div className="ui-row">
              <span className="study-part-n" />
              <span className="ui-words text-quiet">{t("study.theology.fromTheFathers")}</span>
              <Faces fathers={end.fathers} />
            </div>
          </li>
        ) : null}
      </ol>
    </section>
  );
}

/** A part's Fathers by face, a few, and by name to a screen reader. */
function Faces({ fathers }: { fathers: ContentsFather[] }) {
  if (fathers.length === 0) return null;
  return (
    <span className="face-stack flex shrink-0">
      {fathers.slice(0, FACES).map((f) => (
        <FatherFace key={f.key} father={f} size={30} />
      ))}
      <span lang="en" dir="ltr" className="sr-only">
        {fathers.map((f) => f.name).join(", ")}
      </span>
    </span>
  );
}

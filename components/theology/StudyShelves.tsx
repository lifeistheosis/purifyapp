"use client";

import Link from "next/link";
import { NewGlow, NewPill } from "@/components/library/NewMarks";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import type { PathRead } from "@/lib/theology/path";
import { usePathProgress } from "@/lib/theology/usePathProgress";

import { FatherFace } from "./FatherFace";
import { ReadMeta } from "./PathRead";
import { WholeIcon } from "./WholeIcon";
import { WAY_FACT, WAY_H2, WAY_TRAY } from "./wayStyle";

/** A subject of the faith and the studies the library holds on it. */
export type StudyShelf = {
  /** The subject's id, which is its step on the path. */
  id: string;
  title: string;
  line: string;
  /** The subject's icon (lib/theology/subjects.ts). */
  picture: string;
  /** Its studies, as the path builds them (lib/theology/pathSteps.ts). */
  studies: PathRead[];
};

/**
 * Doctrine's shelves (1.9, build 89 note 2): the treatises by subject, in the
 * order of the Creed, as the hub's path has them. Each shelf is headed by its
 * subject's icon whole in its own light on a small plate (the nine plates of
 * the hub, components/theology/PathPlates.tsx), with the subject's name and
 * its line, and opens that step of the path. The plates' numerals are left
 * off here: a subject with no study yet has no shelf, and I, III, IV would
 * read as shelves gone missing. Under it one raised tray of its
 * studies, each wearing the face of the Father it quotes most (the hub's
 * "Recently added", a step's studies), with what a step shows beside it: its
 * length, or the part the reader is in while it is begun, and a check once
 * it is read to its end (lib/theology/usePathProgress.ts, kept on the device
 * by the study's own reader, so it is the same whichever way the study was
 * opened).
 *
 * Until 1.9 this was a column of titles, lengths, subtitles and summaries
 * under hairlines, with no picture.
 */
export function StudyShelves({ shelves }: { shelves: StudyShelf[] }) {
  const { t } = useTranslate();
  const progress = usePathProgress();
  return (
    <>
      {shelves.map((shelf, at) => (
        <section key={shelf.id} data-study-shelf={shelf.id} aria-labelledby={`shelf-${shelf.id}`} className={at === 0 ? "mt-7" : "mt-8"}>
          <Link href={`/theology/path/${shelf.id}`} className="tap-press flex items-center gap-3.5">
            <span aria-hidden data-row-picture="" className="path-plate w-[56px] shrink-0">
              <WholeIcon src={shelf.picture} eager={at < 3} className="aspect-[4/5] w-full rounded-[3px]" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id={`shelf-${shelf.id}`} lang="en" dir="ltr" className={`${WAY_H2} rtl:text-right`}>
                {shelf.title}
              </h2>
              <p lang="en" dir="ltr" className="mt-1 font-sans text-caption leading-[1.42] text-paper/55 rtl:text-right">
                {shelf.line}
              </p>
            </div>
            <ChevronRight size={14} className="shrink-0 text-paper/45 rtl:-scale-x-100" />
          </Link>

          <ul className={`${WAY_TRAY} mt-3`}>
            {shelf.studies.map((study) => {
              const read = progress.read.includes(study.id);
              return (
                <li key={study.id} className="theology-rule">
                  <Link
                    href={study.href}
                    data-read-state={read ? "read" : undefined}
                    className="theology-row relative flex min-h-[60px] items-center gap-3 rounded-[14px] px-2.5 py-2.5 theology-row-leaves"
                  >
                    {/* New in the library, until it is opened (build 102 note 5). */}
                    <NewGlow href={study.href} />
                    {study.father ? (
                      <span data-row-picture="" className="shrink-0">
                        <FatherFace father={study.father} size={38} />
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1">
                      <NewPill href={study.href} className="mb-1" />
                      <span lang="en" dir="ltr" className={`block font-serif text-[17px] font-semibold leading-[1.3] rtl:text-right ${read ? "text-paper/60" : "text-paper"}`}>
                        {study.title}
                      </span>
                    </span>
                    <span className={WAY_FACT}>
                      <ReadMeta read={study} progress={progress} />
                    </span>
                    {read ? (
                      <>
                        <Check size={15} className="shrink-0 text-paper/60" />
                        <span className="sr-only">{t("paths.read")}</span>
                      </>
                    ) : (
                      <ChevronRight size={16} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

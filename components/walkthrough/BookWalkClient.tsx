"use client";

import { Fragment } from "react";
import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FrameHeading } from "@/components/page/FrameHeading";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { CrossPlate } from "@/components/ui/CrossPlate";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { avifFor } from "@/lib/media/streamed";
import { todayKey } from "@/lib/rhythm/dayKey";
import type { BookMeta } from "@/lib/walkthroughs/bookPage";
import { nextChapter, totals, walkStreak } from "@/lib/walkthroughs/progress";
import { useWalkProgress } from "@/lib/walkthroughs/useWalkProgress";

import { WalkStory } from "./WalkStory";

import "@/components/page/frame.css";
import "./walk.css";

const SEP = " · ";

/**
 * A walked book's own page (note 74: "the walking with Job could be revamped"): a walk one can see. Its icon whole, for the
 * painter wrote his name on it, then the walk's name, how far the reader has come, and one way on, all on the first screen.
 * Beside them on a computer, under them on a phone, the story in its parts (./WalkStory.tsx). At the foot, once there are any,
 * the reader's own sentences.
 *
 * On a computer the icon and the way on stay while the story passes, as Christ does on History's line. Everything the reader
 * has done is kept on this device (lib/walkthroughs/progress.ts).
 */
export function BookWalkClient({ meta }: { meta: BookMeta }) {
  const { t, tn, locale } = useTranslate();
  const p = useWalkProgress(meta.book);
  const done = totals(p).chapters;
  const streak = walkStreak(p, todayKey());
  const walked = new Set(Object.keys(p.done).map(Number));
  const chapters = meta.parts.flatMap((part) => part.chapters);
  const next = nextChapter(p, meta.total);
  const resume = chapters.some((c) => c.n === next) ? next : null;
  const far =
    next === null
      ? []
      : done > 0
        ? [t("walk.progressOf", { done, total: meta.total }), ...(streak > 0 ? [tn("walk.streakDays", streak)] : [])]
        : [tn("bible.chapterCount", meta.total), t("walk.free")];
  const ledger = chapters.flatMap((c) => {
    const said = p.ledger[String(c.n)];
    return said?.text ? [{ ...c, ...said }] : [];
  });

  return (
    <section className="pf wk bg-night" aria-labelledby="walk-book-title">
      <div className="pf-in">
        <div className="pf-row wk-walk">
          <header className="pf-stay wk-head">
            <Icon src={meta.cover} />
            <div className="wk-words">
              <h1 id="walk-book-title" lang="en" dir="ltr">
                {meta.title}
              </h1>
              <p data-walk-done={done > 0 || undefined} className="wk-far">
                {next === null ? t("walk.walkedInFull") : null}
                {/* Each fact stays whole: a narrow phone breaks the line at the dot. */}
                {far.map((fact, i) => (
                  <Fragment key={fact}>
                    {i > 0 ? SEP : null}
                    <span className="whitespace-nowrap">{fact}</span>
                  </Fragment>
                ))}
              </p>
              <Along parts={meta.parts} walked={walked} />
              {resume ? (
                <Link href={`/walkthroughs/${meta.book}/${resume}`} data-walk-resume className="wk-go tap-press">
                  {done === 0 ? t("walk.begin") : t("walk.continueN", { n: resume })}
                  <ChevronRight size={16} className="shrink-0 rtl:-scale-x-100" />
                </Link>
              ) : null}
            </div>
          </header>

          <div className="pf-rest">
            <p lang="en" dir="ltr" className="wk-about">
              {meta.intro}
            </p>
            {locale !== "en" ? <p className="wk-english">{t("walk.englishForNow")}</p> : null}
            <WalkStory book={meta.book} parts={meta.parts} walked={walked} next={resume} />
            <p lang="en" dir="ltr" className="wk-about wk-how">
              {meta.how}
            </p>
          </div>
        </div>

        {ledger.length > 0 ? (
          <section className="pf-row wk-ledger" aria-labelledby="walk-ledger">
            <div className="pf-words">
              <FrameHeading id="walk-ledger" k="walk.yourLedger" />
              <p className="pf-line">{t("walk.ledgerPrivate")}</p>
            </div>
            <ol className="pf-beside wk-said">
              {ledger.map((l) => (
                <li key={l.n}>
                  <Link href={`/walkthroughs/${meta.book}/${l.n}`} prefetch={false} className="wk-sentence min-h-[44px] tap-press">
                    <span className="wk-sentence-words">
                      <bdi>{l.text}</bdi>
                    </span>
                    <span className="wk-sentence-of">
                      <span lang="en" dir="ltr">
                        {l.title}
                      </span>
                      {SEP}
                      {new Date(l.at).toLocaleDateString(dateLocale(locale), { month: "short", day: "numeric" })}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </div>
    </section>
  );
}

/** The book's icon, whole, on the app's plate: with no signal the plate stands in its place. */
function Icon({ src }: { src: string | null }) {
  const avif = avifFor(src);
  return (
    <div aria-hidden className="wk-icon">
      <CrossPlate size="hero" className="size-full" />
      {src ? (
        <picture>
          {avif ? <source type="image/avif" srcSet={avif} /> : null}
          <ArrivingImage src={src} width={1024} height={1024} fetchPriority="high" />
        </picture>
      ) : null}
    </div>
  );
}

/**
 * How far along, at one look: the whole book in its parts, each as long as its chapters are many, filled as they are walked. The
 * words over it say the same, so it is hidden from a screen reader.
 */
function Along({ parts, walked }: { parts: BookMeta["parts"]; walked: ReadonlySet<number> }) {
  return (
    <div aria-hidden className="wk-along">
      {parts.map((part) => {
        const of = part.chapters.length;
        const done = part.chapters.filter((c) => walked.has(c.n)).length;
        return (
          <span key={part.id} style={{ flexGrow: of }}>
            <span style={{ width: `${(done / of) * 100}%` }} />
          </span>
        );
      })}
    </div>
  );
}

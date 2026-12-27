"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FrameHeading, longestWord } from "@/components/page/FrameHeading";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { nextReadIndex, started, stepInHand, stepStates, type PathStep } from "@/lib/theology/path";
import { usePathProgress } from "@/lib/theology/usePathProgress";

import { noteOpened } from "./PathRead";

/**
 * Where each icon is cut on the wall (CSS object-position): its frame is three wide by four tall, as nearly every icon is, so
 * each stands all but whole. Named here only where the middle would lose what the icon is of.
 */
const CUT: Readonly<Record<string, string>> = {
  christ: "50% 4%",
  theotokos: "50% 22%",
  "last-things": "50% 0%",
};

/**
 * The faith by subject, on a computer (note 74): the nine icons in the order of the Creed, all in one look, and in the wall's
 * first place its words: the page's name and the reader's way on. A reader who is new begins; one who has begun reads which
 * read comes next, and goes on to it. Each icon opens its step, as the nine plates do on a phone (./PathPlates.tsx).
 *
 * The reader's place is kept on the device (lib/theology/usePathProgress.ts). The wall is the same before it is known: only
 * the words' foot, the ring round the step in hand and the checks come with it, and nothing moves.
 */
export function TheologyWall({ steps }: { steps: PathStep[] }) {
  const { t } = useTranslate();
  const progress = usePathProgress();
  const states = stepStates(steps, progress);
  const begun = started(progress);
  const { step, done } = stepInHand(steps, progress);
  const at = begun && !done ? nextReadIndex(step.reads, progress) : -1;
  const read = at >= 0 ? step.reads[at] : null;

  return (
    <section className="pf-row" aria-labelledby="theology-wide">
      <div className="pf-words tw-first">
        <header>
          {/* In the apps the page's own bar names it. */}
          <FrameHeading as="h1" id="theology-wide" k="nav.discoverMenu.theology" className="native-md-hidden" />
          <p className="pf-line" style={longestWord(t("study.theology.byFaith"))}>
            {t("study.theology.byFaith")}
          </p>
        </header>
        <div className="tw-way">
          <div data-tour="theology-path">
            {/* What comes next, unless it bears its step's own name, which stands on the icon in hand. */}
            {read && read.title !== step.title ? (
              <p lang="en" dir="ltr" className="tw-read">
                {read.title}
              </p>
            ) : null}
            <div className="tw-on-line">
              {done ? (
                <a href="#go-deeper" className="tw-go tap-press">
                  {t("study.apologetics.goDeeper")}
                </a>
              ) : read ? (
                <Link href={read.href} onClick={() => noteOpened(read, step.id)} className="tw-go tap-press">
                  {t("common.continue")}
                </Link>
              ) : (
                <Link href={`/theology/path/${step.id}`} className="tw-go tap-press">
                  {t(begun ? "common.continue" : "onboard.day1.open")}
                </Link>
              )}
              {begun ? <span className="tw-of">{t("readingsFlow.of", { n: done ? steps.length : step.n, total: steps.length })}</span> : null}
            </div>
          </div>
          <Link href="/theology/creed" data-tour="creed" className="tw-creed tap-press">
            <span className="pf-name">{t("creed.title")}</span>
            <ChevronRight size={16} className="tw-on rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
      <ol className="pf-wall">
        {steps.map((s, i) => {
          const state = states[i] ?? "ahead";
          const here = begun && state === "current";
          return (
            <li key={s.id}>
              <Link href={`/theology/path/${s.id}`} aria-current={here ? "step" : undefined} data-here={here ? "" : undefined} className="pf-tile tw-icon tap-press">
                <span className="pf-tile-in dark-island">
                  <span data-carry={s.picture.src} className="pf-tile-pic">
                    <ArrivingImage src={s.picture.src} loading="lazy" decoding="async" style={{ objectPosition: CUT[s.id] ?? "50% 50%" }} />
                  </span>
                  <span data-carry-over="" className="pf-tile-words">
                    <span lang="en" dir="ltr" className="pf-name">
                      {s.title}
                    </span>
                  </span>
                  {state === "walked" ? (
                    <span className="tw-walked">
                      <Check size={14} strokeWidth={2.4} />
                      <span className="sr-only">{t("walk.walked")}</span>
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

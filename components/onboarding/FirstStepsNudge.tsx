"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { reached } from "@/lib/ab/device";
import { countWeekStep } from "@/lib/analytics/moreCount";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useCourseOrder } from "@/lib/calendar/useChurch";
import { churchDayOf } from "@/lib/calendar/useChurchDay";
import { useTodayAtOnce } from "@/lib/calendar/useToday";
import { dismissNudge, putKeptCardAway, readWeek, wasOnboardedAgain, writeWeek } from "@/lib/onboarding/state";
import { countDayOne } from "@/lib/onboarding/count";
import { keptOnPage } from "@/lib/onboarding/dayFrame";
import { firstOpening, stepOpening, type StepOpening, type StepParts } from "@/lib/onboarding/openStep";
import { DAY_ONE_KEYS, dayOneFor, type DayOneKey } from "@/lib/onboarding/space";
import { useDayOneShown } from "@/lib/onboarding/useDayOne";
import { useSpace } from "@/lib/onboarding/useSpace";
import { useKeptCardAway, useWeekDay, useWeekToday } from "@/lib/onboarding/useWeek";
import { WEEK_LENGTH, afterMet, localDay, stepPassed, stepTaken } from "@/lib/onboarding/week";
import { WEEK_END_PICTURE, WEEK_PICTURES, type WeekPicture } from "@/lib/onboarding/weekPicture";
import { dayWalk, hrefOf, startReadingsFlow } from "@/lib/readings/flow";

import { WeekCard } from "./WeekCard";

/**
 * "Your Day 1": the first step the onboarding handoff chose for this reader
 * (lib/onboarding/space.ts, dayOneFor), right under Today's first screen,
 * before the verse of the day. Never over the picture or above it (his word
 * of 2026-12-29; from 2026-11-22 it stood first on the screen). It rises in
 * once. One suggestion, dismissible, gone once taken. Its dress is
 * ./WeekCard.tsx: the day's own picture at its side, and the whole card the
 * door (2.1, his Yes of January 1, 2027).
 *
 * While it shows, the streak's rope waits until it is taken or dismissed
 * (1.8, the owner's pick B of round 6, "Day 1 alone"). Both read whether it
 * is up from lib/onboarding/useDayOne.ts, so they change in the same render.
 * What stands over it gives the space above; its own is under it (mb-4).
 *
 * With the roads on (1.9, lib/onboarding/flags.ts) the same card carries the
 * reader's first week: seven steps chosen by their road, one a day
 * (lib/onboarding/week.ts). The next appears the next day they open Purify.
 * Nothing counts up and nothing is lost on a day away; closing a step passes
 * it over, and two passed over in a row end the week quietly. Each step
 * shows its page's own name and no more: the name and the picture say it.
 *
 * With the day's frame on (2.0, lib/onboarding/flags.ts, off for readers) a
 * step is kept by the reader's own Done at the end of its page
 * (components/onboarding/DayFrame.tsx), not by opening it. So opening writes
 * nothing and the card waits here, and once the day is kept the card says so
 * until tomorrow, with tomorrow's step by name: nothing leaves Today under
 * the finger, unless the reader puts that card away. That holds for the steps whose page the frame serves
 * (lib/onboarding/dayFrame.ts); any other step is taken when it is opened,
 * as it always was, so no day is left that cannot be kept.
 *
 * Two steps name the Church's own day, and with the frame the card opens
 * the day itself (lib/onboarding/dayStep.ts): Today's readings starts the
 * day's readings as one walk and opens the first of them, and the Church's
 * year opens the page of who leads the day. The card keeps each step's name.
 *
 * The week's close (2.0, docs/plans/onboarding-2.0.md, 5.1 and mock-up 14,
 * with the frame): on the day the seventh is kept, the card says the week is
 * kept, in one sentence, with tomorrow's step by name, and the end is shown
 * in the house's motion. From the next day the reader opens Purify, that step
 * is the card's, called their next step, with its own Begin (5.2); it is
 * taken when it is opened, as a step was before the frame.
 */
export function FirstStepsNudge() {
  const { t } = useTranslate();
  const { level, intent, background } = useSpace();
  const ready = useDayOneShown();
  // With the roads on (1.9), today's step of the reader's first week.
  const week = useWeekToday();
  // With the day's frame on (2.0): the same week, with the step kept today. Null without the frame.
  const day = useWeekDay();
  const away = useKeptCardAway();
  const opening = useStepOpening();
  // Today's step as the card opens it: with the frame, as the day itself opens it (lib/onboarding/dayStep.ts).
  const weekStep = week ? (day && day.waiting === week.index ? day.steps[week.index] : week.step) : null;
  // The day's readings, for the one step that is them: the walk the card starts, in the order Today lists them.
  const readingsDay = weekStep?.key === "readings" && weekStep.kept === "walk";
  const churchDay = useTodayAtOnce();
  const [style] = useCalendarStyleDefault();
  const order = useCourseOrder();
  const walk = useMemo(() => (readingsDay && churchDay ? dayWalk(churchDayOf(churchDay, style, order)) : []), [readingsDay, churchDay, style, order]);

  // Kept today on its own page, by the reader's Done or by a prayer's own end: the card says so until tomorrow, in place of the step.
  if (day && day.kept != null && !week && keptOnPage(day.steps[day.kept])) {
    if (away) return null;
    const putAway = () => putKeptCardAway(localDay(new Date()));
    // The seventh, kept by the reader's own act: the week's close.
    if (day.kept === WEEK_LENGTH - 1 && day.closed) {
      const after = day.beyond;
      return (
        <WeekCard
          data-first-step-kept=""
          data-week-close=""
          className="mb-4"
          state="close"
          picture={WEEK_END_PICTURE}
          title={t("onboard.week.close")}
          line={after ? t("onboard.week.tomorrow", { title: t(after.titleKey) }) : null}
          marks={WEEK_LENGTH}
          onClose={putAway}
        />
      );
    }
    const next = day.steps[day.kept + 1];
    return (
      <WeekCard
        data-first-step-kept=""
        className="mb-4"
        state="kept"
        picture={next ? WEEK_PICTURES[next.key] : WEEK_END_PICTURE}
        title={t("onboard.week.kept", { n: day.kept + 1 })}
        line={next ? t("onboard.week.tomorrow", { title: t(next.titleKey) }) : null}
        marks={day.kept + 1}
        onClose={putAway}
      />
    );
  }
  if (!ready) return null;
  // A reader who was back when they answered is not on their first day: the
  // same card, called their next step.
  const again = wasOnboardedAgain();

  if (week && weekStep) {
    const step = weekStep;
    const today = () => localDay(new Date());
    // With the frame on, and a day that is kept on its page (by Done at its end, or by a prayer's own end): not here.
    const framed = day != null && keptOnPage(step);
    const open = opening({
      count: () => {
        if (week.index === 0 && isDayOneKey(step.key)) {
          countDayOne(step.key, {
            ...(background ? { background } : {}),
            ...(level ? { level } : {}),
            ...(intent ? { intent } : {}),
          });
        }
        // With the frame a step can be opened again before it is kept: counted the first time.
        if (!framed || firstOpening(week.index, today(), window.localStorage)) countWeekStep(week.index + 1, "opened");
        if (week.index === 0) reached("first_step");
      },
      // Written once the card has left with its page, never at the tap (lib/onboarding/openStep.ts).
      // With the day's frame nothing is written here: the day is kept by the reader's Done on its page.
      keep: framed ? () => {} : () => writeWeek(stepTaken(readWeek(), today())),
    });
    return (
      <StepCard
        // A reader who is back is not in their first week: the same steps, called their next step.
        eyebrow={again ? t("onboard.returning.nextEyebrow") : t("onboard.week.title")}
        // The marks say which of the seven it is; said aloud, the count stands in the words.
        spoken={again ? undefined : t("onboard.week.eyebrow", { n: week.index + 1 })}
        marks={week.index + 1}
        title={t(step.titleKey)}
        picture={WEEK_PICTURES[step.key]}
        // The day's readings open at the first of them, as Today's own Read all does.
        href={walk.length ? hrefOf(walk[0]) : step.href}
        // Closed unopened: this step is passed over, and the next comes tomorrow.
        onClose={() => {
          countWeekStep(week.index + 1, "passed");
          writeWeek(stepPassed(readWeek(), today()));
        }}
        // The first step is the Day 1 the counts have always taken, where it
        // is one of theirs. The days after it are not counted: their sentence
        // on the privacy page is not agreed (notes/onboarding-fable.md, 5.2).
        //
        // The day's readings are started as one walk at each tap, before the
        // first of them opens, so the Bible's reader has its bar and its Done
        // from its first frame: that Done keeps the day.
        onOpen={
          walk.length
            ? () => {
                startReadingsFlow(walk);
                open();
              }
            : open
        }
      />
    );
  }

  // The day after the week's close: the step after the week, called the reader's next step.
  if (day?.after) {
    const after = day.after;
    const today = () => localDay(new Date());
    return (
      <StepCard
        eyebrow={t("onboard.returning.nextEyebrow")}
        title={t(after.titleKey)}
        picture={WEEK_PICTURES[after.key]}
        href={after.href}
        // Closed unopened: it is behind the reader, and nothing comes after it until the Church's own days are drawn (5.4).
        onClose={() => writeWeek(afterMet(readWeek(), today(), true))}
        onOpen={opening({
          // Not counted: nothing new is counted until the privacy page's sentence says so (5.1).
          count: () => {},
          keep: () => writeWeek(afterMet(readWeek(), today(), false)),
        })}
      />
    );
  }

  const step = dayOneFor(level, intent);
  return (
    <StepCard
      eyebrow={again ? t("onboard.returning.nextEyebrow") : t("onboard.day1.eyebrow")}
      title={t(`onboard.day1.${step.key}.title`)}
      picture={WEEK_PICTURES[step.key]}
      href={step.href}
      onClose={dismissNudge}
      onOpen={opening({
        // Counted only here, where the reader chose it: the website sends a
        // reader straight to their first step as the questions end, which
        // is not a choice and is not counted.
        count: () =>
          countDayOne(step.key, {
            ...(background ? { background } : {}),
            ...(level ? { level } : {}),
            ...(intent ? { intent } : {}),
          }),
        keep: () => dismissNudge(),
      })}
    />
  );
}

/**
 * A tap on Begin, in two parts (lib/onboarding/openStep.ts): what is only
 * counted, now; and what takes the card off Today, once the card has left the
 * screen with its page. Taking the card off at the tap made Today jump under
 * the finger before the page's transition had begun (measured 2026-11-22).
 */
function useStepOpening(): (parts: StepParts) => () => void {
  const opening = useRef<StepOpening | null>(null);
  useEffect(
    () => () => {
      opening.current?.left();
      opening.current = null;
    },
    [],
  );
  return (parts) => () => {
    if (!opening.current) opening.current = stepOpening(parts);
    opening.current.tapped();
  };
}

function isDayOneKey(key: string): key is DayOneKey {
  return (DAY_ONE_KEYS as readonly string[]).includes(key);
}

/** A step that waits: Day 1, each day of a first week, and the step after it. */
function StepCard({
  eyebrow,
  spoken,
  title,
  picture,
  marks,
  href,
  onClose,
  onOpen,
}: {
  eyebrow: string;
  /** The small line as it is said aloud, where it says more than it shows. */
  spoken?: string;
  title: string;
  picture: WeekPicture;
  marks?: number;
  href: string;
  onClose: () => void;
  onOpen: () => void;
}) {
  const { t } = useTranslate();
  const open = t("onboard.day1.open");
  return (
    <WeekCard
      data-first-step=""
      className="ob-day1-in mb-4"
      state="waits"
      picture={picture}
      eyebrow={eyebrow}
      spoken={`${spoken ?? eyebrow}. ${title}. ${open}`}
      title={title}
      marks={marks}
      action={open}
      href={href}
      onOpen={onOpen}
      onClose={onClose}
    />
  );
}

"use client";

// Your first Liturgy, on Today (1.7, the owner's note 27 of 2026-10-16: "a
// reminder on Today for that Sunday"). From six days before the day the
// reader chose until the day itself: when it is, their church, how much of
// their checklist is done, and the way back into their guide. On the day it
// says the one thing the guide says most: it nearly always goes well.
//
// Two looks since 1.8, by the type of reader (the owner's round 17,
// transitionary, "A and B"; lib/today/smallLook.ts): an Orthodox reader gets
// one quiet line, a reader who is learning or new to the faith a card with
// the guide's door as a white pill. The same words, days and door in both.
//
// Local and quiet: the plan is on the device (lib/start/liturgyPlan.ts), the
// day is the device's own (lib/calendar/useToday.ts), and nothing is asked of
// a server. Nothing is drawn until the page knows the day, so the static
// export never bakes a reminder in. The reader can put it away for that day.
// It imports none of the guide's words, so Today's script carries none.
//
// After the day (2.0, onboarding section 5.3: mock-up 15, the owner's yes of
// 2026-12-03, "Yes, build it"). From the day after the day chosen until six
// days after it, the same card asks once: "Did you go?", with the day and the
// parish under it, and "I went" and "Not yet" as two pills of one weight.
// "I went" is a finish of its own, the week's close's (app/globals.css, the
// week's close: a soft light comes down into the card, the line comes up,
// then the next), with the guide's own words for coming back as the next
// step; it stands for the rest of that day. "Not yet" asks the guide's own
// "When are you going?", with this Sunday in one tap or "Not sure yet", which
// closes it as it does in the guide. Each change moves in the house's motion
// (lib/ui/inPageMove.ts), and the × folds the card away. All of it is kept in
// the guide's own place on the device, never sent and never counted. It is
// part of the new first week, so it stands behind the day's frame's switch
// (lib/onboarding/flags.ts, lit for every reader at his word of 2026-12-03).

import Link from "next/link";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Close } from "@/components/ui/icons/Close";
import { Lampada } from "@/components/ui/icons/Lampada";
import { useToday } from "@/lib/calendar/useToday";
import { cn } from "@/lib/cn";
import { dayFrameEnabled } from "@/lib/onboarding/flags";
import { useReaderType } from "@/lib/onboarding/useReaderType";
import {
  CHECK_IDS,
  afterFor,
  chooseDay,
  dayOf,
  formatDay,
  kindNameKey,
  reminderFor,
  sayNotYet,
  sayWent,
  sundaysFrom,
  updatePlan,
  useLiturgyPlan,
  type AfterCard,
  type KindId,
} from "@/lib/start/liturgyPlan";
import { smallLook, type SmallLook } from "@/lib/today/smallLook";
import { movePage, partsAfter } from "@/lib/ui/inPageMove";

export function FirstLiturgyReminder({ className }: { className?: string }) {
  const { t, locale } = useTranslate();
  const plan = useLiturgyPlan();
  const todayDate = useToday();
  const type = useReaderType();
  if (!todayDate) return null;
  const today = dayOf(todayDate);
  const after = dayFrameEnabled() ? afterFor(plan, today) : null;
  if (after) return <AfterLook look={smallLook(type)} card={after} kind={plan.kind} today={today} className={className} />;
  const due = reminderFor(plan, today);
  if (!due) return null;

  const when =
    due.daysAway === 0
      ? t("calendar.today")
      : due.daysAway === 1
        ? t("start.liturgy.today.tomorrow")
        : formatDay(due.date, locale);
  const parts = [
    plan.kind && plan.kind !== "unsure" ? t(kindNameKey(plan.kind)) : null,
    t("start.liturgy.ready.count", { n: plan.checked.length, total: CHECK_IDS.length }),
  ].filter((part): part is string => Boolean(part));

  return (
    <FirstLiturgyLook
      look={smallLook(type)}
      when={when}
      parts={parts}
      onDay={due.daysAway === 0}
      onHide={() => updatePlan((p) => ({ ...p, hiddenFor: due.date }))}
      className={className}
    />
  );
}

/**
 * The reminder as each type of reader sees it. `parts` is their church and
 * the checklist's count; `onDay`, the day itself, adds the calm line.
 */
export function FirstLiturgyLook({
  look,
  when,
  parts,
  onDay,
  onHide,
  className,
}: {
  look: SmallLook;
  when: string;
  parts: string[];
  onDay: boolean;
  onHide: () => void;
  className?: string;
}) {
  const { t } = useTranslate();
  const hide = (
    <button
      type="button"
      onClick={onHide}
      aria-label={t("start.liturgy.today.hide")}
      className="tap-press inline-flex size-11 shrink-0 items-center justify-center rounded-full text-paper/50 hover:text-paper"
    >
      <Close size={14} />
    </button>
  );

  if (look === "line") {
    // A: one quiet line, the candle lit, the guide behind the whole line.
    const heading = [t("start.liturgy.title"), when].join(" · ");
    return (
      <section
        aria-labelledby="first-liturgy-reminder"
        data-look="line"
        className={cn("today-small flex items-center gap-1 border-y border-paper/8", className)}
      >
        <Link href="/start/first-liturgy" className="tap-press flex min-w-0 flex-1 items-center gap-3 py-[13px] ps-1">
          <Lampada size={18} className="today-glyph-lit shrink-0 text-paper" />
          <span className="min-w-0 flex-1">
            <span id="first-liturgy-reminder" className="block font-sans text-ui font-semibold leading-snug text-paper">
              {heading}
            </span>
            <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/55">{parts.join(" · ")}</span>
            {onDay ? <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/80">{t("start.liturgy.today.calm")}</span> : null}
          </span>
          <ChevronRight size={16} className="shrink-0 text-paper/40 rtl:-scale-x-100" />
        </Link>
        <span className="-me-2">{hide}</span>
      </section>
    );
  }

  // B: a card, the day large, and the guide's door as a white pill.
  return (
    <section
      aria-labelledby="first-liturgy-reminder"
      data-look="card"
      className={cn("today-small rounded-[22px] border border-paper/11 bg-paper/[0.035] px-[18px] py-4", className)}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2.5">
            <Lampada size={22} className="today-glyph-lit shrink-0 text-paper" />
            <span id="first-liturgy-reminder" className="font-sans text-caption font-semibold text-paper/60">
              {t("start.liturgy.title")}
            </span>
          </p>
          <p className="mt-2 font-heading text-title-sm font-semibold leading-tight text-paper">{when}</p>
          <p className="mt-1 font-sans text-detail text-paper/60">{parts.join(" · ")}</p>
          {onDay ? <p className="mt-1 font-sans text-detail text-paper/80">{t("start.liturgy.today.calm")}</p> : null}
        </div>
        <span className="-me-2 -mt-2">{hide}</span>
      </div>
      <Link
        href="/start/first-liturgy"
        className="tap-press mt-3 inline-flex min-h-11 items-center rounded-pill border border-paper/22 bg-paper/[0.03] px-[18px] font-sans text-ui font-semibold text-paper"
      >
        {t("start.liturgy.today.open")}
      </Link>
    </section>
  );
}

/** The answers' pill: the guide's own door, as the card draws it. */
const PILL =
  "tap-press inline-flex min-h-11 items-center rounded-pill border border-paper/22 bg-paper/[0.03] px-[18px] font-sans text-ui font-semibold text-paper";

/** Whether "I went"'s finish has been shown since the app was opened: like the week's close, it moves once. */
let wentShown = false;

/**
 * The card after the day (2.0, 5.3): "Did you go?", the guide's own "When are you going?" after
 * "Not yet", or the finish after "I went". The same card and line as the reminder, in their place.
 */
export function AfterLook({
  look,
  card,
  kind,
  today,
  className,
}: {
  look: SmallLook;
  card: AfterCard;
  kind: KindId | null;
  today: string;
  className?: string;
}) {
  const { t, locale } = useTranslate();
  const went = card.kind === "went";
  const [moving] = useState(() => !(went && wentShown));
  useEffect(() => {
    if (went) wentShown = true;
  }, [went]);

  // Each answer moves the card in the house's motion: what changes size is pictured on its own, and
  // what stands below it glides to its new place (lib/ui/inPageMove.ts). The card is found from the
  // tap, as Today's road cards find theirs.
  const move = (e: MouseEvent<HTMLElement>, change: () => void) => {
    const box = e.currentTarget.closest("[data-liturgy-after]");
    movePage(change, { grows: [box], glides: partsAfter(box) });
  };
  const sundays = sundaysFrom(today);
  const answer = (label: string, act: () => void, data: string) => (
    <button key={data} type="button" data-liturgy-answer={data} onClick={(e) => move(e, act)} className={PILL}>
      {label}
    </button>
  );
  const answers: ReactNode[] | null =
    card.kind === "ask"
      ? [answer(t("start.liturgy.today.went"), () => void sayWent(today), "went"), answer(t("start.liturgy.today.notYet"), () => void sayNotYet(), "notYet")]
      : card.kind === "when"
        ? [
            answer(sundays.todayIsSunday ? t("calendar.today") : t("start.liturgy.when.thisSunday"), () => void chooseDay(sundays.first), "sunday"),
            answer(t("start.liturgy.when.notSure"), () => void chooseDay(null), "notSure"),
          ]
        : null;
  const line =
    card.kind === "ask" ? t("start.liturgy.today.ask") : card.kind === "when" ? t("start.liturgy.when.title") : t("start.liturgy.today.wentDone");
  const sub =
    card.kind === "ask"
      ? [formatDay(card.date, locale), kind && kind !== "unsure" ? t(kindNameKey(kind)) : null].filter(Boolean).join(" · ")
      : card.kind === "went"
        ? t("start.liturgy.after.again.body")
        : null;
  const hide = (
    <button
      type="button"
      onClick={(e) => move(e, () => void updatePlan((p) => ({ ...p, hiddenFor: card.date })))}
      aria-label={t("start.liturgy.today.hide")}
      className="tap-press inline-flex size-11 shrink-0 items-center justify-center rounded-full text-paper/50 hover:text-paper"
    >
      <Close size={14} />
    </button>
  );
  const finish = went ? { "data-week-close": moving ? "moving" : "" } : {};
  const pool = went ? <div key="pool" aria-hidden className="week-close-pool" /> : null;

  if (look === "line") {
    // The quiet line: the same question and answers in the line's own type. Holding a question it is
    // no longer one door, so its arrow goes and its × stands level with the question.
    return (
      <section
        aria-labelledby="first-liturgy-reminder"
        data-look="line"
        data-liturgy-after={card.kind}
        {...finish}
        className={cn("today-small flex items-start gap-1 border-y border-paper/8", went && "relative overflow-hidden", className)}
      >
        {pool}
        <div key="line" className={cn("flex min-w-0 flex-1 items-start gap-3 py-[13px] ps-1", went && "relative")}>
          <Lampada size={18} className="today-glyph-lit mt-0.5 shrink-0 text-paper" />
          <div className="min-w-0 flex-1">
            <p
              id="first-liturgy-reminder"
              aria-live="polite"
              className={cn("font-sans text-ui font-semibold leading-snug text-paper", went && "week-close-a relative")}
            >
              {[t("start.liturgy.title"), line].join(" · ")}
            </p>
            {sub ? (
              <p className={cn("mt-0.5 font-sans text-caption leading-snug text-paper/55", went && "week-close-b relative leading-[1.55]")}>{sub}</p>
            ) : null}
            {answers ? <div className="mt-3 flex flex-wrap gap-2.5">{answers}</div> : null}
          </div>
        </div>
        <span key="hide" className={cn("-me-2 mt-0.5", went && "relative")}>
          {hide}
        </span>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="first-liturgy-reminder"
      data-look="card"
      data-liturgy-after={card.kind}
      {...finish}
      className={cn("today-small rounded-[22px] border border-paper/11 bg-paper/[0.035] px-[18px] py-4", went && "relative overflow-hidden", className)}
    >
      {pool}
      <div key="card" className={cn("flex items-start gap-3", went && "relative")}>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2.5">
            <Lampada size={22} className="today-glyph-lit shrink-0 text-paper" />
            <span id="first-liturgy-reminder" className="font-sans text-caption font-semibold text-paper/60">
              {t("start.liturgy.title")}
            </span>
          </p>
          <p aria-live="polite" className={cn("mt-2 font-heading text-title-sm font-semibold leading-tight text-paper", went && "week-close-a relative")}>
            {line}
          </p>
          {sub ? (
            <p className={went ? "week-close-b relative mt-1.5 font-sans text-detail leading-[1.55] text-paper/65" : "mt-1 font-sans text-detail text-paper/60"}>{sub}</p>
          ) : null}
        </div>
        <span className="-me-2 -mt-2">{hide}</span>
      </div>
      {answers ? (
        <div key="answers" className="mt-3 flex flex-wrap gap-2.5">
          {answers}
        </div>
      ) : null}
    </section>
  );
}

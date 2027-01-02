"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlanRead } from "@/components/plans/PlanHead";
import { PlanName, planName } from "@/components/plans/PlanName";
import { PlanPicture } from "@/components/plans/PlanPicture";
import { PREMIUM_CHIP } from "@/components/premium/PremiumUI";
import { localBookNames } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useToday } from "@/lib/calendar/useToday";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { READING_PLANS, dayLabel, getPlan, type ReadingPlan } from "@/lib/plans/plans";
import { seasonNow } from "@/lib/plans/season";
import { catchUp, nextDay, planStreak, startPlan, usePlans, type PlanProgress } from "@/lib/plans/progress";
import { hrefOfReading, startPlanSession } from "@/lib/plans/session";
import { useMounted } from "@/lib/useMounted";

import "./plans.css";

/**
 * The reading plans (his pick for Practice of 2026-11-06, "a mix of A and B"). Continue first: the plan read most lately, its
 * day, today's reading and how long it takes, how far it has come, and Continue, which opens the day's reading with the plan's
 * bar at its foot, as Begin on the plan's own page does. Then, from two weeks before a season of the Church's year to its
 * feast, that season's plan (lib/plans/season.ts). Then the other plans, each the picture of the saint its books are attributed
 * to (his rule of 2026-11-09: David for the Psalter, St. John for the four Gospels; lib/plans/cover.ts) over its name.
 *
 * Every picture is whole at its head with nothing laid over it (PlanPicture.tsx). Until January 2, 2027 a tile's picture faded
 * into the tile under its name, which took the kings' crowns at the top and the beards at the foot.
 *
 * Plus is shown with its mark, never hidden.
 */
export function PlansClient({ minutes }: { minutes: Record<string, number> }) {
  const { t, tn } = useTranslate();
  const router = useRouter();
  const upgrade = useUpgradeModal();
  const mounted = useMounted();
  const locked = usePlusFeatures() === false;
  const state = usePlans();
  const books = useMemo(() => localBookNames(t), [t]);
  const bookName = useCallback((slug: string) => books[slug] ?? t(`bible.books.${slug}`), [books, t]);
  const progressOf = (id: string) => (mounted ? state[id] : undefined);
  const streak = mounted ? planStreak(state) : 0;
  const catching = mounted ? catchUp(state) : null;

  // The plan to continue: begun and not finished, the one read most lately.
  const current =
    READING_PLANS.filter((p) => {
      const progress = progressOf(p.id);
      return progress && nextDay(p, progress) !== null;
    }).sort((a, b) => lastRead(progressOf(b.id)).localeCompare(lastRead(progressOf(a.id))))[0] ?? null;
  // The season's plan, unless it is the one under way, which Continue shows.
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const today = useToday();
  const season = today ? seasonNow(today, style, reckoning) : null;
  const seasonPlan = season && season.planId !== current?.id ? (getPlan(season.planId) ?? null) : null;
  const tiles = READING_PLANS.filter((p) => p.id !== current?.id && p.id !== seasonPlan?.id);

  const begin = (plan: ReadingPlan, day: number) => {
    if (locked) {
      upgrade.open("plans");
      return;
    }
    startPlan(plan.id);
    const session = startPlanSession(plan, day);
    if (session) router.push(hrefOfReading(session.items[0]));
  };

  return (
    <div className="mt-6 pb-16">
      {/* 1.9 (s4-05): yesterday missed is offered back, never a broken streak. */}
      {catching !== null ? (
        <p className="mb-3 font-sans text-detail font-semibold text-ink">{t("plans.catchUp", { streak: tn("plans.streak", catching) })}</p>
      ) : streak > 0 ? (
        <p className="mb-3 font-sans text-detail font-semibold text-ink">{tn("plans.streak", streak)}</p>
      ) : null}

      {current ? (
        <ContinueCard
          plan={current}
          progress={progressOf(current.id)}
          reading={(day) => dayLabel(current.days[day], bookName)}
          minutes={minutes[current.id] ?? null}
          onContinue={(day) => begin(current, day)}
        />
      ) : null}

      {season && seasonPlan ? (
        <SeasonCard plan={seasonPlan} begins={season.begins} minutes={minutes[seasonPlan.id] ?? null} locked={locked} first={!current} />
      ) : null}

      {tiles.length > 0 ? (
        <section aria-labelledby={current || seasonPlan ? "plans-more" : undefined} aria-label={current || seasonPlan ? undefined : t("plans.title")} className={cn((current || seasonPlan) && "mt-8")}>
          {current || seasonPlan ? (
            <h2 id="plans-more" className="text-caption text-quiet">
              {t("plans.more")}
            </h2>
          ) : null}
          <ul className={cn("pl-tiles", (current || seasonPlan) && "mt-3")} data-plans-tiles="" data-tour="plans">
            {tiles.map((plan) => {
              const progress = progressOf(plan.id);
              const next = progress ? nextDay(plan, progress) : null;
              const where = !progress
                ? tn("plans.days", plan.days.length)
                : next === null
                  ? t("plans.finishedShort")
                  : t("plans.dayOf", { day: next + 1, total: plan.days.length });
              return (
                <li key={plan.id}>
                  <Link
                    href={`/plans/${plan.id}`}
                    data-plan-tile={plan.id}
                    className="ui-card tap-press block h-full overflow-hidden p-0"
                  >
                    {/* Whole over the words, and nothing laid on it. It travels into the head of the plan's own page, and back. */}
                    <PlanPicture plan={plan} tile />
                    <span className="pl-tile-words block px-4 pb-4 pt-3">
                      <span className="ui-text pl-name block font-semibold leading-snug" style={planName(t(`plans.${plan.id}.name`))}>
                        <PlanName name={t(`plans.${plan.id}.name`)} />
                      </span>
                      <span className="ui-caption mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        {where}
                        {locked ? <span className={cn(PREMIUM_CHIP, "px-2")}>{t("study.purifyPlus")}</span> : null}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/** The last day a plan was read on, or begun on: the day keys sort as text. */
export function lastRead(progress: PlanProgress | undefined): string {
  if (!progress) return "";
  return Object.values(progress.done).reduce((last, day) => (day > last ? day : last), progress.startedOn);
}

/** The plan read most lately: its day, today's reading, how far, and Continue. */
function ContinueCard({
  plan,
  progress,
  reading,
  minutes,
  onContinue,
}: {
  plan: ReadingPlan;
  progress: PlanProgress | undefined;
  reading: (day: number) => string;
  minutes: number | null;
  onContinue: (day: number) => void;
}) {
  const { t } = useTranslate();
  const next = nextDay(plan, progress);
  if (next === null) return null;
  const read = progress ? Object.keys(progress.done).length : 0;
  const total = plan.days.length;
  return (
    <section aria-labelledby="plans-continue" data-plans-continue="" className="ui-card">
      <p className="font-sans text-caption font-semibold text-quiet">{t("plans.dayOf", { day: next + 1, total })}</p>
      <h2 id="plans-continue" className="mt-1 text-title-sm leading-snug text-ink">
        <Link href={`/plans/${plan.id}`} className="hit-44 hover:underline">
          {t(`plans.${plan.id}.name`)}
        </Link>
      </h2>
      <p className="mt-1 font-sans text-caption text-quiet">
        {minutes ? `${reading(next)} · ${t("plans.minutesADay", { min: minutes })}` : reading(next)}
      </p>
      {/* No zero as a first sight (round 1's rule, build 97 note 7): the bar from the first day read. */}
      {read > 0 ? (
        <PlanRead read={read} total={total} />
      ) : null}
      <button
        type="button"
        onClick={() => onContinue(next)}
        data-plan-continue=""
        className="ui-full mt-4 w-full"
      >
        {t("plans.continue")}
      </button>
    </section>
  );
}

/**
 * The season's plan, first among those not begun: the same card as stands at the head of its own page (PlanHead.tsx), the
 * season's picture whole beside the plan's name, so a tap carries the card itself over. Before the season, the day it begins.
 */
function SeasonCard({
  plan,
  begins,
  minutes,
  locked,
  first,
}: {
  plan: ReadingPlan;
  begins: Date | null;
  minutes: number | null;
  locked: boolean;
  /** Nothing stands above it: no Continue. */
  first: boolean;
}) {
  const { t, tn, locale } = useTranslate();
  // In a language the device can write (lib/i18n/deviceDates.ts), at noon UTC as the season gives it.
  const date = begins ? new Intl.DateTimeFormat(dateLocale(locale), { day: "numeric", month: "long", timeZone: "UTC" }).format(begins) : null;
  const name = t(`plans.${plan.id}.name`);
  return (
    <section aria-labelledby="plans-season" data-plans-season="" data-tour="plans" className={cn(!first && "mt-4")}>
      <Link href={`/plans/${plan.id}`} className="ui-card pl-card tap-press">
        <PlanPicture plan={plan} />
        <span className="pl-words">
          {date ? <span className="ui-caption pl-when mb-1.5 font-semibold">{t("plans.season.begins", { date })}</span> : null}
          <h2 id="plans-season" className="ui-heading pl-name text-balance" style={planName(name)}>
            <PlanName name={name} />
          </h2>
          <span className="pl-facts ui-caption">
            <span>{tn("plans.days", plan.days.length)}</span>
            {minutes ? <span>{t("plans.minutesADay", { min: minutes })}</span> : null}
            {locked ? (
              <span className="mt-1">
                <span className={PREMIUM_CHIP}>{t("study.purifyPlus")}</span>
              </span>
            ) : null}
          </span>
        </span>
        <span className="ui-line pl-line">{t(`plans.${plan.id}.body`)}</span>
      </Link>
    </section>
  );
}

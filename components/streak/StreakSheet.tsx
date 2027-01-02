"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useKeptToday } from "@/components/today/PrayNowCard";
import { Check } from "@/components/ui/icons/Check";
import { Sheet } from "@/components/ui/Sheet";
import { readLastRead } from "@/lib/bible/lastRead";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useChurchDay } from "@/lib/calendar/useChurchDay";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { hourPrayer } from "@/lib/prayers/hourPrayer";
import { todayRuleCard } from "@/lib/prayers/myRule";
import { prayerDoor } from "@/lib/prayers/prayerDoor";
import { ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { useMyRule } from "@/lib/prayers/useMyRule";
import { READINGS_RULE, dayWalk, hrefOf, leadsOn, goToReading, startReadingsFlow } from "@/lib/readings/flow";
import { momentDue, momentSeen } from "@/lib/streak/moment";
import { FLAME_STEPS, flameOf, nextStep, type Flame } from "@/lib/streak/steps";
import { useStreak, type StreakView } from "@/lib/streak/useStreak";
import { firstReadings, firstSaint, ymdOf } from "@/lib/today/firstScreen";
import { OPEN_STORY, storyOn, useStoryRead } from "@/lib/today/stories";
import { useReducedMotion } from "@/lib/ui/motion";
import { LivingFlame, type Fire } from "./LivingFlame";
import { StreakFlame } from "./StreakFlame";
import { WeekStrip } from "./WeekStrip";

import "./streak-sheet.css";

/**
 * Where "Pray" and "Read" go: the prayer of the hour, and the chapter left open.
 *
 * The prayer of the hour is the one Begin on Today opens, the reader's own
 * rule before the day's (lib/prayers/prayerDoor.ts). This split at noon on its
 * own, so an afternoon reader was offered the Morning Rule on Today and sent
 * to the Evening Rule from here.
 */
export function keepDayLinks(): { pray: string; read: string } {
  const last = typeof window === "undefined" ? null : readLastRead();
  return {
    pray: prayerDoor(ruleIdForHour(new Date().getHours())),
    read: last ? `/bible/${last.book}/${last.chapter}` : "/bible",
  };
}

/** How much smaller two candles stand than one flame, and the middle one of three. */
const SIDE = 0.7;
const MIDDLE = 0.86;
/** From how far beside its place each of a row parts, of the flame's height: two from the one before them, three from the two. */
const PARTS: Record<Flame["lights"], readonly number[]> = { 1: [0], 2: [0.29, -0.29], 3: [0.36, 0, -0.36] };

/** The flame, or as many candles as the streak carries. */
function Lights({ flame, size, fire, grew = false }: { flame: Flame; size: number; fire: Fire; grew?: boolean }) {
  const { lights } = flame;
  return (
    <span className="streak-lights">
      {Array.from({ length: lights }, (_, i) => (
        <LivingFlame
          key={`${flame.id}${i}`}
          nth={i}
          size={lights === 1 ? size : Math.round(size * (lights === 3 && i === 1 ? MIDDLE : SIDE))}
          tier={flame.flame}
          fire={fire}
          from={grew ? Math.round(size * PARTS[lights][i]) : undefined}
        />
      ))}
    </span>
  );
}

/** Words that the moment changes: the old ones leave, and the new ones come in their place. */
function Swap({ was, children }: { was?: ReactNode; children: ReactNode }) {
  if (was === undefined) return <>{children}</>;
  return (
    <span className="streak-swap">
      <span aria-hidden>{was}</span>
      <span>{children}</span>
    </span>
  );
}

/** The count. In the moment only the digit that changes turns; a number that grows longer turns whole. */
function Count({ days, was }: { days: number; was?: number }) {
  const now = String(days);
  const old = was ? String(was) : now;
  if (old === now) return <p className="streak-count">{now}</p>;
  const turn = (a: string, b: string, key?: number) => (
    <span key={key} className="streak-turn">
      <span>{a}</span>
      <span>{b}</span>
    </span>
  );
  return (
    <p className="streak-count">
      <span className="sr-only">{now}</span>
      <span aria-hidden>{old.length === now.length ? [...now].map((d, i) => (d === old[i] ? d : turn(old[i], d, i))) : turn(old, now)}</span>
    </p>
  );
}

/**
 * The flame and the count. `was` is the count before the day was kept: it is given while that moment plays, and `over` keeps
 * the flame as the moment left it, so that nothing starts anew.
 */
export function StreakHero({ view, size = 84, was, over = false }: { view: StreakView; size?: number; was?: number; over?: boolean }) {
  const { tn } = useTranslate();
  const flame = flameOf(view.current);
  const old = was ? flameOf(was) : flame;
  const grew = old.id !== flame.id;
  const fire: Fire = was !== undefined ? "kept" : view.keptToday ? "rest" : view.atRisk ? "low" : "day";
  return (
    <div className="flex flex-col items-center text-center">
      <span className="streak-fire" style={{ height: size }}>
        {view.current === 0 ? (
          <StreakFlame size={size} state="out" className="text-paper" />
        ) : (
          <>
            {grew && !over ? <Lights key="old" flame={old} size={size} fire="gone" /> : null}
            <Lights key={flame.id} flame={flame} size={size} fire={fire} grew={grew} />
          </>
        )}
      </span>
      {/* A streak that has lapsed shows no zero: the grey flame, and the line under it says how to begin again (2.1, the
          fifty, 14, his yes of 2026-12-14). */}
      {view.current > 0 ? (
        <>
          <Count days={view.current} was={over ? undefined : was} />
          <p className="ui-text streak-days">{tn("streak.daysInARow", view.current)}</p>
        </>
      ) : null}
    </div>
  );
}

/** How near the next step is: a mark for each day where there are few of them, one line where there are many. */
function Track({ from, to, days, fills = false }: { from: number; to: number; days: number; fills?: boolean }) {
  const all = to - from;
  const on = days - from;
  return (
    <div aria-hidden className="ui-track">
      {all <= 20 ? (
        Array.from({ length: all }, (_, i) => <i key={i} data-on={i < on || undefined} data-fills={(fills && i === on - 1) || undefined} />)
      ) : (
        <i className="streak-run" data-fills={fills || undefined}>
          <b style={{ "--run": `${(on / all) * 100}%`, "--was": `${((on - 1) / all) * 100}%` } as React.CSSProperties} />
        </i>
      )}
    </div>
  );
}

function Nearer({ days, was }: { days: number; was?: number }) {
  const { t, tn } = useTranslate();
  const next = nextStep(days);
  const old = was ? nextStep(was) : null;
  if (!next || days === 0) return null;
  const words = (s: NonNullable<typeof next>) => tn("todayNew.toStep", s.left, { step: s.flame ? t(s.flame.the) : s.to });
  return (
    <div className="streak-next">
      {/* A step is reached: its last mark fills, and then the next step's own track comes. */}
      {old && old.to !== next.to ? (
        <span className="streak-swap" data-late="">
          <Track from={old.from} to={old.to} days={days} fills />
          <Track from={next.from} to={next.to} days={days} />
        </span>
      ) : (
        <Track from={next.from} to={next.to} days={days} fills={old !== null} />
      )}
      <p className="ui-text">
        <Swap was={old ? words(old) : undefined}>{words(next)}</Swap>
      </p>
    </div>
  );
}

/** Every flame a streak grows through, and the best run beside them. */
function Flames({ current, best }: { current: number; best: number }) {
  const { t, tn } = useTranslate();
  const now = flameOf(current);
  return (
    <section aria-labelledby="streak-flames" className="mt-8">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 id="streak-flames" className="ui-heading">
          {t("streak.tiersTitle")}
        </h3>
        {best > 0 ? (
          <p className="ui-line">
            {t("streak.bestLabel")} {tn("streak.days", best)}
          </p>
        ) : null}
      </div>
      <ol className="ui-group streak-flames">
        {FLAME_STEPS.map((f) => {
          const lit = current >= f.at;
          return (
            <li key={f.id} className="ui-row" data-lit={lit || undefined}>
              <span aria-hidden className="streak-small" data-lights={f.lights}>
                {Array.from({ length: f.lights }, (_, i) => (
                  <StreakFlame key={i} size={f.lights === 1 ? 30 : f.lights === 2 ? 22 : 18} tier={f.flame} />
                ))}
              </span>
              <span className="ui-words">
                {t(f.name)}
                <small>
                  {tn("streak.days", f.at)}
                  {current > 0 && f.id === now.id ? ` · ${t("streak.tierNow")}` : null}
                </small>
              </span>
              {lit ? (
                <span>
                  <Check size={20} />
                  <span className="sr-only">{t("streak.tierLit")}</span>
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      {current >= FLAME_STEPS[FLAME_STEPS.length - 1].at ? <p className="ui-line mt-3">{t("streak.allBadges")}</p> : null}
    </section>
  );
}

/** The hour's prayer, as Begin on Today opens it: the reader's own rule where they have that half, else the day's. */
function useHourPrayer(): { id: string; label: string; href: string } {
  const { t } = useTranslate();
  const { id, href } = hourPrayer(ruleIdForHour(new Date().getHours()), todayRuleCard(useMyRule(), ruleIdForHour(new Date().getHours())));
  return { id, label: t(`todayNew.begin.${id}`), href };
}

/**
 * The next thing of the day that is not done yet: the hour's prayer, which keeps the day; then the saint's story; then the
 * Gospel. So the sheet always ends in one thing to do, and after the last of them it says the day is done. On a day that is
 * kept already, the midday prayers wait until after the two: they are one more, and nothing hangs on them.
 */
function useNext(keptToday: boolean, onClose: () => void): { label: string; href: string; onClick: () => void } | null {
  const { t } = useTranslate();
  const router = useRouter();
  const kept = useKeptToday();
  const day = useChurchDay();
  // Whoever stands in the large place on Today (lib/today/firstScreen.ts): his story opens there.
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const his = day && firstSaint(day, style, reckoning);
  const story = storyOn(his?.saint?.slug, his?.on);
  const [read] = useStoryRead(story?.slug ?? null, day ? ymdOf(day.today) : "");
  const prayer = useHourPrayer();
  const prays = kept(prayer.id) ? null : { label: prayer.label, href: prayer.href, onClick: onClose };
  if (prays && !(keptToday && prayer.id === "midday")) return prays;
  if (story && !read)
    return {
      label: t("todayNew.meetSaint", { minutes: story.minutes }),
      href: "/",
      onClick: () => {
        onClose();
        router.push("/");
        window.setTimeout(() => window.dispatchEvent(new Event(OPEN_STORY)), 340);
      },
    };
  const walk = day ? dayWalk(day) : [];
  const at = day ? firstReadings(day).findIndex((r) => r.kind === "gospel") : -1;
  if (walk[at] && !kept(READINGS_RULE))
    return {
      label: t("todayNew.readGospel"),
      href: hrefOf(walk[at]),
      onClick: () => {
        if (leadsOn(walk)) {
          startReadingsFlow(walk);
          goToReading(at);
        }
        onClose();
      },
    };
  return prays;
}

export function StreakSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslate();
  return (
    <Sheet open={open} onClose={onClose} title={t("streak.title")} desktop openFull>
      {open ? <StreakBody onClose={onClose} /> : null}
    </Sheet>
  );
}

/** The sheet has risen before the moment begins; and how long it lasts (streak-sheet.css). */
const RISES_MS = 420;
const MOMENT_MS = 2200;

/** The first time the sheet is opened after the day was kept it stands as it was, and then the day is added before the reader's eyes. */
function useMoment(view: StreakView): "before" | "now" | "over" | null {
  const still = useReducedMotion();
  const [phase, setPhase] = useState<"before" | "now" | "over" | null>(() => (!still && view.keptToday && momentDue("sheet") ? "before" : null));
  const plays = phase !== null;
  useEffect(() => {
    if (!plays) return;
    momentSeen("sheet");
    const now = window.setTimeout(() => setPhase("now"), RISES_MS);
    const over = window.setTimeout(() => setPhase("over"), RISES_MS + MOMENT_MS);
    return () => {
      window.clearTimeout(now);
      window.clearTimeout(over);
    };
  }, [plays]);
  return phase;
}

function StreakBody({ onClose }: { onClose: () => void }) {
  const { t, locale } = useTranslate();
  const view = useStreak();
  const next = useNext(view.keptToday, onClose);
  const prayer = useHourPrayer();
  const moment = useMoment(view);
  // The very first day has no day before it: its flame alone catches.
  const before = Math.max(view.current - 1, 1);
  const seen: StreakView =
    moment === "before"
      ? { ...view, current: before, keptToday: false, strip: view.strip.map((d, i, all) => (i === all.length - 1 ? { ...d, state: "today" } : d)) }
      : view;
  const turns = moment === "now";
  const was = turns && before !== view.current ? before : undefined;
  const line = (kept: boolean) => t(kept ? (next ? "streak.keptShort" : "streak.keptToday") : seen.current > 0 ? "streak.notYet" : "streak.start");
  // A day a save held is named, so the reader knows why the flame still burns; how many saves there are is never said.
  const held = view.strip.find((d) => d.state === "saved");
  const weekday = (date: string) => new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
  return (
    <div className="streak-sheet" data-moment={moment ?? undefined}>
      <StreakHero view={seen} was={turns || moment === "over" ? before : undefined} over={moment === "over"} />
      <Nearer days={seen.current} was={was} />
      <WeekStrip strip={seen.strip} catches={turns || moment === "over"} className="mt-6" />
      {held ? <p className="ui-line mt-2 text-center">{t("streak.daySaved", { day: weekday(held.date) })}</p> : null}
      {next ? (
        <Link href={next.href} onClick={next.onClick} className="ui-full tap-press mt-5 flex w-full">
          {moment === "before" ? prayer.label : <Swap was={turns ? prayer.label : undefined}>{next.label}</Swap>}
        </Link>
      ) : null}
      <p className="ui-line mt-3 text-center">
        <Swap was={turns ? line(false) : undefined}>{line(seen.keptToday)}</Swap>
      </p>
      <Flames current={view.current} best={view.best} />
      {view.signedIn ? null : (
        <p className="ui-line mt-5 text-center">
          <Link href="/signin?next=/" onClick={onClose} className="hit-44">
            {t("streak.signIn")}
          </Link>
        </p>
      )}
    </div>
  );
}

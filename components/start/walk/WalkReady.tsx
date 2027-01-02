"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { useToday } from "@/lib/calendar/useToday";
import {
  CHECK_IDS,
  REMINDER_DAYS,
  chooseDay,
  dayOf,
  daysBetween,
  formatDay,
  reminderStarts,
  sundaysFrom,
  toggleCheck,
  upcomingDate,
  useLiturgyPlan,
} from "@/lib/start/liturgyPlan";
import { walkHref } from "@/lib/start/walk";
import { onRadioKeys } from "@/lib/ui/radioKeys";
import { useMounted } from "@/lib/useMounted";

import "@/components/prayers/ways/lesson.css";

/** Where to go on, as in the guide of 1.7. */
const NEXT = [
  { label: "start.liturgy.link.creed", href: "/prayers/creed" },
  { label: "start.step.cross.title", href: "/prayers/learning/sign-of-the-cross" },
  { label: "start.step.parish.title", href: "/parishes" },
  { label: "start.liturgy.link.start", href: "/start" },
] as const;

/** The ring closes once the page has come in, and is seen to. */
const CLOSES_MS = 480;

/**
 * The end of the guide (2.1, N27): the ring closes, and what is still to do stands under it: the day, the six lines of the
 * checklist, and where to go on. The day and the lines are kept on the device, as they always were (lib/start/liturgyPlan.ts).
 */
export function WalkReady() {
  const { t } = useTranslate();
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setClosed(true), CLOSES_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="walk-one">
      <header data-read={closed || undefined} className="walk-end">
        <svg aria-hidden viewBox="0 0 56 56" className="lesson-ring">
          <circle cx="28" cy="28" r="26" pathLength={1} transform="rotate(-90 28 28)" />
          <path d="M18.5 29 25 35.5 38 21.5" pathLength={1} />
        </svg>
        <h1 id="walk-title" className="prayer-name">
          {t("start.liturgy.ready.title")}
        </h1>
        <p className="prayer-line">{t("newcomer.liturgy.ready.watch")}</p>
      </header>
      <Day />
      <Checklist />
      <section aria-labelledby="walk-next" className="walk-note">
        <h2 id="walk-next" className="ui-heading">
          {t("start.liturgy.ready.next")}
        </h2>
        <ul className="ui-group">
          {NEXT.map((door) => (
            <li key={door.href}>
              <Link href={door.href} className="ui-row">
                <span className="ui-words">{t(door.label)}</span>
                <ChevronRight size={16} className="rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Link href={walkHref(1)} replace className="ui-quiet tap-press justify-self-center">
        {t("start.liturgy.ready.again")}
      </Link>
    </div>
  );
}

type Choice = "first" | "second" | "other" | "none";

/** The day, chosen here, and what Today will do about it. */
function Day() {
  const { t, locale } = useTranslate();
  const plan = useLiturgyPlan();
  const now = useToday();
  const today = now ? dayOf(now) : null;
  const sundays = today ? sundaysFrom(today) : null;
  const date = today ? upcomingDate(plan, today) : null;
  const [other, setOther] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  const chosen: Choice = other ? "other" : !date ? "none" : date === sundays?.first ? "first" : date === sundays?.second ? "second" : "other";
  const choices: { id: Choice; name: string; day?: string }[] = [
    {
      id: "first",
      name: t(sundays?.todayIsSunday ? "calendar.today" : "start.liturgy.when.thisSunday"),
      day: sundays ? formatDay(sundays.first, locale) : undefined,
    },
    { id: "second", name: t("start.liturgy.when.nextSunday"), day: sundays ? formatDay(sundays.second, locale) : undefined },
    { id: "other", name: t("start.liturgy.when.other"), day: chosen === "other" && date ? formatDay(date, locale) : undefined },
    { id: "none", name: t("start.liturgy.when.notSure") },
  ];
  const at = choices.findIndex((c) => c.id === chosen);
  const pick = (i: number) => {
    const { id } = choices[i];
    if (!sundays) return;
    if (id === "first") chooseDay(sundays.first);
    if (id === "second") chooseDay(sundays.second);
    if (id === "none") chooseDay(null);
    setOther(id === "other");
    if (id === "other") window.setTimeout(() => field.current?.focus(), 0);
  };

  return (
    <section aria-labelledby="walk-day" className="walk-note">
      <h2 id="walk-day" className="ui-heading">
        {t("newcomer.liturgy.when.ask")}
      </h2>
      <p className="ui-line">{t("newcomer.liturgy.when.remind")}</p>
      <div role="radiogroup" aria-labelledby="walk-day" className="ui-group">
        {choices.map((c, i) => {
          const on = i === at;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => onRadioKeys(e, choices.length, at, pick)}
              className="ui-row"
            >
              <span className="ui-words">
                {c.name}
                {c.day ? <small>{c.day}</small> : null}
              </span>
              <span aria-hidden data-on={on ? "" : undefined} className="ui-check">
                <Check size={15} strokeWidth={2.4} />
              </span>
            </button>
          );
        })}
      </div>
      {chosen === "other" ? (
        <input
          ref={field}
          type="date"
          aria-label={t("start.liturgy.when.otherLabel")}
          min={today ?? undefined}
          value={date ?? ""}
          onChange={(e) => {
            const day = e.currentTarget.value;
            if (/^\d{4}-\d{2}-\d{2}$/.test(day) && (!today || daysBetween(today, day) >= 0)) chooseDay(day);
          }}
          className="ui-field"
        />
      ) : null}
      {date && today ? (
        <p className="ui-line">
          {daysBetween(today, date) <= REMINDER_DAYS
            ? t("start.liturgy.ready.reminderNow")
            : t("start.liturgy.ready.reminderFrom", { date: formatDay(reminderStarts(date), locale) })}
        </p>
      ) : null}
    </section>
  );
}

/** The six lines of the checklist, each ticked by a tap and kept. */
function Checklist() {
  const { t } = useTranslate();
  const mounted = useMounted();
  const plan = useLiturgyPlan();
  const checked = mounted ? plan.checked : [];
  return (
    <section aria-labelledby="walk-list" className="walk-note">
      <div>
        <h2 id="walk-list" className="ui-heading">
          {t("start.liturgy.ready.checklist")}
        </h2>
        <p className="ui-line">{t("start.liturgy.ready.count", { n: checked.length, total: CHECK_IDS.length })}</p>
      </div>
      <ul className="ui-group">
        {CHECK_IDS.map((id) => {
          const on = checked.includes(id);
          return (
            <li key={id}>
              <button type="button" role="checkbox" aria-checked={on} onClick={() => toggleCheck(id)} className="ui-row">
                <span className={on ? "ui-words text-quiet" : "ui-words"}>{t(`start.liturgy.check.${id}`)}</span>
                <span aria-hidden data-on={on ? "" : undefined} className="ui-check">
                  <Check size={15} strokeWidth={2.4} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

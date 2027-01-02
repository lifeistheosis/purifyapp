"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DayKeptBy } from "@/components/onboarding/DayFrame";
import { StageIcon } from "@/components/prayers/StageIcon";
import { Check } from "@/components/ui/icons/Check";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { useChurch } from "@/lib/calendar/useChurch";
import { useToday } from "@/lib/calendar/useToday";
import { CHECK_IDS, dayOf, formatDay, kindNameKey, upcomingDate, useLiturgyPlan } from "@/lib/start/liturgyPlan";
import { QUESTIONS } from "@/lib/start/questions";
import { AT_END, WALK, walkHref } from "@/lib/start/walk";
import { useMounted } from "@/lib/useMounted";

import "./walk.css";

/** The Mystical Supper, the icon of the question that leads here: it goes along into this page. */
const PICTURE = QUESTIONS.find((q) => q.id === "sunday")!.picture;

/**
 * Your first Liturgy, its first page (2.1, N27: "your first liturgy system full revamp"): what the Liturgy is, who may come,
 * one button, and the six parts, each open to be read by itself. It asks nothing. Who has begun goes on where they were; for
 * who has read it through the button is their plan, with the day and how much of the checklist is done.
 */
export function WalkOpening() {
  const { t, locale } = useTranslate();
  const [church] = useChurch();
  const mounted = useMounted();
  const plan = useLiturgyPlan();
  const today = useToday();
  const date = today ? upcomingDate(plan, dayOf(today)) : null;
  const day = date ? formatDay(date, locale) : null;
  const done = mounted && plan.done;
  const reached = mounted ? Math.min(plan.reached, WALK.length) : 0;
  const begin = done
    ? { href: walkHref(AT_END), name: t("start.liturgy.ready.plan") }
    : reached > 0
      ? { href: walkHref(reached), name: `${t("common.continue")} · ${t("paths.part", { n: reached, total: WALK.length })}` }
      : { href: walkHref(1), name: t("onboard.day1.open") };
  return (
    <section className="prayer-page prayer-page-long">
      {/* When the guide is today's step of a reader's first week, having read it through keeps the day (components/onboarding/
          DayFrame.tsx). This draws nothing. */}
      <DayKeptBy done={done} />
      {/* A computer has no phone bar: the way back to Start here. */}
      <div className="mx-auto hidden w-full max-w-[920px] pb-3 md:block native-md-hidden">
        <Link href="/start" className="ui-quiet ui-small hit-44">
          <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
          {t("nav.discoverMenu.start")}
        </Link>
      </div>
      <article data-walk-opening="" className="prayer-two">
        <header className="prayer-two-head walk-head">
          <div className="prayer-stage">
            <StageIcon icon={PICTURE} data-carry-into={PICTURE.src} />
          </div>
          <div className="prayer-two-words">
            <h1 id="walk-title" className="prayer-name">
              {t("start.liturgy.intro.title")}
            </h1>
            <p className="prayer-line text-pretty">{t("newcomer.liturgy.intro.what")}</p>
            <Link href={begin.href} data-walk-begin="" className="ui-full tap-press prayer-begin">
              {begin.name}
            </Link>
            {/* Who has read it through comes back for the day and the checklist. */}
            {done ? (
              <p data-walk-plan="" className="ui-line walk-day">
                {[day, t("start.liturgy.ready.count", { n: plan.checked.length, total: CHECK_IDS.length })].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>
        </header>
        <div className="prayer-two-rest">
          <div className="walk-welcome">
            <p className="ui-text">{t("newcomer.liturgy.intro.anyone")}</p>
            <p className="ui-text">{t("start.liturgy.intro.calm")}</p>
          </div>
          <ol data-walk-parts="" className="ui-group">
            {WALK.map((part, i) => {
              const n = i + 1;
              const read = done || n < reached;
              return (
                <li key={part.id}>
                  <Link href={walkHref(n)} className="ui-row">
                    <span className="walk-part-n">
                      {read ? (
                        <>
                          <Check size={18} className="mx-auto" />
                          <span className="sr-only">{t("paths.read")}</span>
                        </>
                      ) : (
                        n
                      )}
                    </span>
                    <span className="ui-words">
                      {t(part.title)}
                      {part.id === "customs" && mounted && plan.kind ? <small>{t(kindNameKey(plan.kind))}</small> : null}
                    </span>
                    <ChevronRight size={16} className="rtl:-scale-x-100" />
                  </Link>
                </li>
              );
            })}
          </ol>
          {/* A reader with no church yet needs one before any of this, above all on a Saturday. */}
          {mounted && church ? null : (
            <div className="ui-group">
              <Link href="/parishes" className="ui-row">
                <span className="ui-words">{t("start.step.parish.title")}</span>
                <ChevronRight size={16} className="rtl:-scale-x-100" />
              </Link>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}

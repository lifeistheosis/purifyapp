"use client";

import { Fragment, useEffect, type CSSProperties, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { TRIM } from "@/components/marketing/front/trim";
import { AccountStep } from "@/components/onboarding/OnboardingFlow";
import { PrimaryButton } from "@/components/onboarding/PrimaryButton";
import { SaintFace } from "@/components/today/SaintFace";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { FacePlate } from "@/components/ui/CrossPlate";
import { PurifyMark } from "@/components/ui/PurifyMark";
import { ART } from "@/lib/art/art";
import { cn } from "@/lib/cn";
import { dateLocale } from "@/lib/i18n/deviceDates";
import type { FrontDay } from "@/lib/marketing/frontDays";
import { LONG_TITLE } from "@/lib/marketing/frontTitle";
import { firstDayPicture } from "@/lib/onboarding/firstPictures";
import { plainPictureUrl } from "@/lib/media/streamed";
import type { Intent } from "@/lib/onboarding/space";
import { isNativeClient } from "@/lib/platform/native";
import { dayAfter, type WeekStep } from "@/lib/onboarding/week";

/** The heading each step is known by to a screen reader (FirstSteps.tsx). */
export const HEADING = "first-steps-heading";

export const PRAYER_PICTURE = "/sections/prayers.v4.jpg";

/** A picture over a step's words: from edge to edge on a phone, in the middle of a computer (app/globals.css, .fs-room). In
 *  the apps the week's are the website's, as every cover is (lib/media/streamed.ts). */
function Picture({ src, alt, focus, short = false }: { src: string; alt: string; focus: string; short?: boolean }) {
  return (
    <div className={cn("fs-room fs-ground pointer-events-none", short && "fs-room-short")}>
      <div className="fs-picture">
        <ArrivingImage src={plainPictureUrl(src)} alt={alt} draggable={false} className="block size-full object-cover" style={{ objectPosition: focus }} />
      </div>
    </div>
  );
}

/** The words of a step under a picture: at the foot, where a thumb is. */
function Foot({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("relative mx-auto w-full max-w-md shrink-0 px-6 pb-5 md:pb-[8svh] fs-foot", className)}>{children}</div>;
}

const longDay = (at: Date, locale: string) => new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(at);

/**
 * The front page's own church, name, line and day, each in the place it has there, so a tap that opens Purify feels like
 * one place: the store's button goes, and Begin comes at the foot, where every later step has its button. The apps open
 * on it (lib/onboarding/flags.ts, FIRST_STEPS_CHURCH).
 */
export function TodayChurch({ day, onBegin, onSkip }: { day: FrontDay | null; onBegin: () => void; onSkip: () => void }) {
  const { t, locale } = useTranslate();
  const date = day && longDay(day.at, locale);
  return (
    <div data-first-screen="today" className="dark-island flex min-h-full flex-1 flex-col bg-night text-paper">
      <div className="fs-top relative z-10 flex shrink-0 items-center px-5 pb-px md:px-8">
        <span className="flex h-[72px] flex-1 items-center gap-3 font-sans text-title-sm font-bold tracking-[-0.01em] text-paper">
          <span className="inline-flex size-9 items-center justify-center">
            <PurifyMark size={24} />
          </span>
          Purify
        </span>
        <button type="button" onClick={onSkip} className="-me-3 inline-flex min-h-11 shrink-0 items-center rounded-pill px-3 font-sans text-caption font-medium text-paper">
          {t("onboard.skip")}
        </button>
      </div>
      {/* This screen is dark on every palette, so in Light too the picture runs under the bar. */}
      <div className="mist-hero flex-1" style={{ minHeight: 0, "--mist-under": "73px" } as CSSProperties}>
        <div className="mist-hero-stage" style={{ flexShrink: 1 }}>
          <div className="mist-hero-picture bg-night">
            <div className="mist-hero-art">
              {/* The apps carry two of the front page's cuts under their own names, the phone's and the wide one a tablet needs;
                  the front page's own pictures stay out of their build. */}
              {isNativeClient() ? (
                <picture>
                  <source media="(min-width: 768px), (min-aspect-ratio: 3/4)" type="image/avif" srcSet="/onboarding/church-wide.v1.avif" />
                  <source media="(min-width: 768px), (min-aspect-ratio: 3/4)" type="image/webp" srcSet="/onboarding/church-wide.v1.webp" />
                  <source type="image/avif" srcSet="/onboarding/church.v1.avif" />
                  <img src="/onboarding/church.v1.webp" alt={ART.parish.alt} />
                </picture>
              ) : (
              <picture>
                <source media="(min-width: 768px), (min-aspect-ratio: 3/4)" type="image/avif" srcSet="/front/church-wide.v1.avif 1x, /front/church-wide-2x.v1.avif 2x" />
                <source media="(min-width: 768px), (min-aspect-ratio: 3/4)" type="image/webp" srcSet="/front/church-wide.v1.webp 1x, /front/church-wide-2x.v1.webp 2x" />
                <source type="image/avif" srcSet="/front/church-2x.v1.avif" />
                <img src="/front/church-2x.v1.webp" alt={ART.parish.alt} />
              </picture>
              )}
            </div>
          </div>
          <div className="mist-hero-words">
            <div className="mx-auto w-full max-w-[1240px] px-5 pt-6 md:px-8 lg:py-0">
              <h1
                id={HEADING}
                // Its size, its measure and its breaks are the front page's (FrontTitle.tsx), so no language runs into the church.
                className={cn(
                  TRIM,
                  LONG_TITLE.includes(locale)
                    ? "text-[min(30px,8vw)] md:max-w-[13em] md:text-[40px] lg:max-w-[11em] xl:text-[46px]"
                    : "text-[min(36px,9.6vw)] md:max-w-[11em] md:text-[40px] lg:max-w-[9em] lg:text-[48px] xl:text-[56px]",
                  "whitespace-pre-line text-balance leading-[1.08] tracking-[-0.03em] text-paper md:[hyphens:manual] md:[overflow-wrap:normal] rtl:leading-[1.3] rtl:tracking-normal",
                )}
              >
                {t("home.heroH1")}
              </h1>
            </div>
          </div>
        </div>
        {/* As tall as the front page's button, day and readings together, so the church stands exactly where it stood. On a
            short phone, where that page scrolls, this one closes up instead, and in the apps as far as the phone's own
            bars ask, so Begin is always whole (app/globals.css, .fs-day). */}
        <div className="fs-day mx-auto flex h-[267px] w-full max-w-[1240px] shrink-0 flex-col px-5 pb-5 pt-8 md:px-8 lg:h-auto lg:flex-row lg:items-center lg:gap-10 lg:pb-14 [@media(max-height:700px)]:h-[196px]">
          <div className="flex min-w-0 items-center gap-4">
            {day?.face ? (
              <span className="relative size-14 shrink-0 overflow-hidden rounded-full">
                <FacePlate size="disc" />
                {/* Small from the website, which cuts it; whole in the apps, which cannot. */}
                <SaintFace picture={day.face.picture} centred={{ cover: day.face.cover }} width={isNativeClient() ? undefined : 256} className="relative" />
              </span>
            ) : null}
            <span className="grid min-w-0 gap-3">
              {day ? <span className={cn(TRIM, "font-sans text-[13px] leading-[1.4] text-paper/70")}>{day.fast ? `${date} · ${t(`calendar.fast.${day.fast}.label`)}` : date}</span> : null}
              {day?.name ? (
                <span lang="en" dir="ltr" className={cn(TRIM, "font-sans text-[15px] font-semibold leading-[1.4] text-paper rtl:text-right")}>
                  {day.name}
                </span>
              ) : null}
            </span>
          </div>
          <div className="mt-auto lg:order-first lg:mt-0 lg:w-[220px]">
            <PrimaryButton onClick={onBegin}>{t("onboard.welcome.begin")}</PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The prayer as it is prayed: two breaths, the names He is called by and what is asked of Him, each in its own phrases, so
 *  that a line ends where a voice would. The names end at the second comma, or at the third where the first word stands
 *  alone ("Uram, Jézus Krisztus, Isten Fia,"). */
export function breaths(prayer: string): [string[], string[]] {
  const phrases = (prayer.match(/[^,\u060C]+[,\u060C]?/g) ?? [prayer]).map((p) => p.trim());
  const names = phrases[0].includes(" ") ? 2 : 3;
  return [phrases.slice(0, names), phrases.slice(names)];
}

/** Pieces that a line breaks between, and inside only where one is wider than the line. */
const Whole = ({ of }: { of: ReactNode[] }) =>
  of.map((piece, i) => (
    <Fragment key={i}>
      {i ? " " : null}
      <span className="inline-block">{piece}</span>
    </Fragment>
  ));

/** One short prayer before any question. "Amen" ends it; "Not now" passes it. */
export function OnePrayer({ onAmen, onNotNow }: { onAmen: () => void; onNotNow: () => void }) {
  const { t } = useTranslate();
  return (
    <>
      <Picture src={PRAYER_PICTURE} alt={t("onboard.first.icon")} focus="50% 0%" />
      <Foot className="text-center">
        <h1 id={HEADING} className="onboard-step-in font-sans text-[15px] text-paper" style={{ "--heading-weight": 500, animationDelay: "120ms" } as CSSProperties}>
          {t("onboard.day1.jesusPrayer.title")}
        </h1>
        <p className="onboard-step-in mt-3 text-balance font-serif text-[29px] leading-[1.32] text-paper" style={{ animationDelay: "220ms" }}>
          <Whole of={breaths(t("prayers.today.jesusPrayerText")).map((said, i) => <Whole key={i} of={said} />)} />
        </p>
        <div className="fs-way onboard-step-in mt-8" style={{ animationDelay: "420ms" }}>
          <PrimaryButton onClick={onAmen}>{t("community.respond.amen")}</PrimaryButton>
          <button type="button" onClick={onNotNow} className="mt-2 inline-flex min-h-11 items-center px-4 font-sans text-caption font-medium text-paper/70 transition-colors hover:text-paper">
            {t("onboard.reminders.notNow")}
          </button>
        </div>
      </Foot>
    </>
  );
}

/** How long the finish stands: the mark is drawn, the words come after it, and they are read. */
const FINISH_MS = 2600;

/**
 * The finish every end wears (app/globals.css, "A finish, the same at every end"): the line, the cross drawn out of it,
 * the words the prayer rope ends on, and nothing behind them. It passes by itself, and a tap passes it sooner.
 */
export function Finish({ onPass }: { onPass: () => void }) {
  const { t } = useTranslate();
  useEffect(() => {
    const id = window.setTimeout(onPass, FINISH_MS);
    return () => window.clearTimeout(id);
  }, [onPass]);
  return (
    <button type="button" data-moment="" onClick={onPass} aria-label={t("onboard.continue")} aria-describedby={HEADING} className="fs-finish flex flex-1 flex-col items-center justify-center pb-24 text-center outline-none">
      <span className="rule-complete-lamp">
        <PurifyMark size={64} />
      </span>
      <span id={HEADING} data-finish-words="" className="mt-7 block text-balance px-8 font-sans text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-paper rtl:tracking-normal">
        {t("prayers.rope.glory")}
      </span>
    </button>
  );
}

/** The account, right after the prayer: there is something to carry now. Everything it does is the welcome's own. */
export function Account({ onWithout, onSend, onSignedIn }: { onWithout: () => void; onSend: () => void; onSignedIn: () => void }) {
  const { t } = useTranslate();
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-5 pt-5 md:flex-none md:my-auto md:py-10">
      <h1 id={HEADING} className="onboard-step-in text-balance text-[30px] leading-[1.1] tracking-[-0.025em] text-paper rtl:leading-[1.3] rtl:tracking-normal" style={{ animationDelay: "60ms" }}>
        {t("onboard.account.title")}
      </h1>
      <p className="onboard-step-in mt-3 font-sans text-ui leading-[1.6] text-paper/75" style={{ animationDelay: "120ms" }}>
        {t("account.publicBody")}
      </p>
      <div className="fs-way onboard-step-in mt-auto pt-10" style={{ animationDelay: "200ms" }}>
        <AccountStep onSkip={onWithout} skipLabel={t("onboard.account.skip")} onSend={onSend} onSignedIn={onSignedIn} />
      </div>
    </div>
  );
}

/** Their first week, in place of a wait: day one with its button, and the seven days by name, the Liturgy on its Sunday. */
export function FirstWeek({ week, today, first, onBegin }: { week: readonly WeekStep[]; today: string; first: Intent | null; onBegin: () => void }) {
  const { t, locale } = useTranslate();
  const lead = week[0];
  const picture = firstDayPicture(lead.key, first);
  const names = new Intl.DateTimeFormat(dateLocale(locale), { weekday: "short", timeZone: "UTC" });
  return (
    <>
      <Picture src={picture.src} alt="" focus={picture.focus} short />
      <Foot>
        <p className="onboard-step-in font-sans text-[15px] font-medium text-paper" style={{ animationDelay: "80ms" }}>
          {t("onboard.week.title")} · {t("nav.today")}
        </p>
        <h1
          id={HEADING}
          className="onboard-step-in mt-1.5 text-balance text-[36px] leading-[1.05] tracking-[-0.03em] text-paper rtl:leading-[1.3] rtl:tracking-normal"
          style={{ "--heading-weight": 700, animationDelay: "140ms" } as CSSProperties}
        >
          {t(lead.titleKey)}
        </h1>
        {lead.bodyKey ? (
          <p className="onboard-step-in mt-2 font-sans text-ui leading-[1.5] text-paper/80" style={{ animationDelay: "200ms" }}>
            {t(lead.bodyKey)}
          </p>
        ) : null}
        <div className="fs-way onboard-step-in mt-5" style={{ animationDelay: "260ms" }}>
          <PrimaryButton onClick={onBegin}>{t("onboard.day1.open")}</PrimaryButton>
        </div>
        <ol className="mt-5">
          {week.slice(1).map((step, i) => {
            const sunday = step.key === "firstLiturgy";
            return (
              <li key={step.key} className="ob-rise flex min-h-[38px] items-center gap-4 py-1 font-sans text-ui leading-snug" style={{ animationDelay: `${320 + i * 50}ms` }}>
                <span className={cn("w-11 shrink-0", sunday ? "font-semibold text-paper" : "text-paper/70")}>{names.format(new Date(`${dayAfter(today, i + 1)}T12:00:00Z`))}</span>
                <span className={cn("min-w-0 flex-1", sunday ? "font-semibold text-paper" : "text-paper/85")}>{t(step.titleKey)}</span>
              </li>
            );
          })}
        </ol>
      </Foot>
    </>
  );
}

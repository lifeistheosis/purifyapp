"use client";

// Today's first screen, "The hour" (2.1, his pick of 2026-12-27; the drawing: docs/plans/v2.1/suggestions/notes/21-looks/):
// one great picture that turns with the hour's prayer, the day and its fast in one quiet line, a greeting or the great
// feast's name, one white Begin, and under it the day's saint and its readings.
//
// The page is drawn before anyone knows the reader's clock, so every word that waits for it is a marked place
// (data-f), blank in the server's drawing. A script beside this markup fills them before the first paint
// (lib/today/firstPaint.ts), and this component writes the same words over them once it wakes: both take them from
// lib/today/firstScreen.ts. suppressHydrationWarning stands on each place for that reason alone, and a blank one is "",
// never null: React lets a text it wrote be another by then, and throws the page away over one where it wrote none.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

import { Reference } from "@/components/bible/Reference";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useBarOverPicture } from "@/components/mobile/barOverPicture";
import { PrayerDoorLink } from "@/components/prayers/screen/PrayerDoorLink";
import { SaintFace } from "@/components/today/SaintFace";
import { SaintStory } from "@/components/today/SaintStory";
import { useKeptToday } from "@/components/today/PrayNowCard";
import { PictureCreditNote } from "@/components/saints/PictureCredit";
import { Cross } from "@/components/ui/icons/Cross";
import { Play } from "@/components/ui/icons/Play";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import type { ReadingRef } from "@/lib/calendar/orthodox";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useChurchDay, type ChurchDay } from "@/lib/calendar/useChurchDay";
import { cn } from "@/lib/cn";
import { isolatedName } from "@/lib/credits/saintPictures";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { getLocale } from "@/lib/i18n/locales";
import { readerTypeOf } from "@/lib/onboarding/readerType";
import { useSpace } from "@/lib/onboarding/useSpace";
import { plainPictureUrl } from "@/lib/media/streamed";
import { isNativeClient } from "@/lib/platform/native";
import { hourPrayer } from "@/lib/prayers/hourPrayer";
import { todayRuleCard } from "@/lib/prayers/myRule";
import { greetingPartAt, ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { useHour } from "@/lib/prayers/useHour";
import { useMyRule } from "@/lib/prayers/useMyRule";
import { useNameDayToday } from "@/lib/profile/useNameDayToday";
import { dayWalk, goToReading, hrefOf, leadsOn, startReadingsFlow } from "@/lib/readings/flow";
import { listenParts, startListening } from "@/lib/readings/listen";
import { isEngraving } from "@/lib/saints/engravings";
import { useStreak } from "@/lib/streak/useStreak";
import { FIRST_AT, FIRST_ID, firstAt } from "@/lib/today/firstPaint";
import { HOUR_PICTURES, firstFastKey, firstFeast, firstReadings, firstRows, firstSaint, rowKey, ymdOf, type FirstPicture, type FirstSaint } from "@/lib/today/firstScreen";
import { paschaCount } from "@/lib/today/greeting";
import { saintPicture, type SaintPicture } from "@/lib/today/saintFaces";
import { OPEN_STORY, storyOn, useStoryRead, warmStory } from "@/lib/today/stories";
import { useFirstName } from "@/lib/today/useFirstName";
import { glide } from "@/lib/ui/glide";
import { partsAfter } from "@/lib/ui/inPageMove";
import { useIsoLayoutEffect } from "@/lib/ui/useIsoLayoutEffect";

import "./engraved.css";
import "./first-screen.css";

const GREETING = { morning: "today.greetingMorning", afternoon: "today.greetingAfternoon", evening: "today.greetingEvening" } as const;

/**
 * `app`: the apps' Today, under their own bar, which holds the screen's h1; the greeting has no name there, as before.
 * `days`: on the website, the days the page may be opened on: their saints and readings are in the page, unseen, for the
 * script to show the reader's own. `paint`: that script, which stands right after what it fills.
 */
export function FirstScreen({ app = false, days, paint }: { app?: boolean; days?: readonly string[]; paint?: ReactNode }) {
  const [turned, setTurned] = useState(false);
  return (
    <>
      <Screen key={turned ? "turned" : "first"} app={app} days={days} onTurned={setTurned} />
      {paint}
    </>
  );
}

function Screen({ app, days, onTurned }: { app: boolean; days?: readonly string[]; onTurned: (turned: true) => void }) {
  const { locale, t, tn } = useTranslate();
  const hour = useHour();
  const day = useChurchDay();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const { fasting } = useSpace();
  const mine = useMyRule();
  const kept = useKeptToday();
  const name = useFirstName(!app);
  const nameDay = useNameDayToday();
  const { atRisk } = useStreak();
  const screen = useRef<HTMLElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  useBarOverPicture(picture, line);

  // The clock and the day are known together, on the device; until then every place is as the script left it.
  const known = hour !== null && day !== null ? { hour, day } : null;
  const at = known ? firstAt(known.day.today, known.hour) : null;
  // The hour or the day turned while the page woke, or the script did not know the day (a page kept offline). React knows nothing of what the script showed, so it would leave
  // standing what is no longer so ("Prayed today", yesterday's feast): the screen is drawn anew, before the paint.
  useIsoLayoutEffect(() => {
    const said = screen.current?.getAttribute(FIRST_AT);
    if (at === null || !said) return;
    screen.current?.removeAttribute(FIRST_AT);
    if (said !== at) onTurned(true);
  }, [at, onTurned]);
  const ruleId = known ? ruleIdForHour(known.hour) : null;
  const own = ruleId ? todayRuleCard(mine, ruleId) : null;
  const prayer = ruleId ? hourPrayer(ruleId, own) : null;
  const feast = known ? firstFeast(known.day, style, reckoning) : null;
  const fastKey = known ? firstFastKey(known.day, fasting) : null;
  const pascha = known ? paschaCount(known.day.pascha.daysAway) : null;
  const says = (at: Date, weekday: boolean) =>
    new Intl.DateTimeFormat(dateLocale(locale), { ...(weekday ? { weekday: "long" } : {}), month: "long", day: "numeric", timeZone: "UTC" }).format(at);
  const greeting = known ? t(GREETING[greetingPartAt(known.hour)]) : "";
  const shown = feast?.picture ?? (ruleId ? HOUR_PICTURES[ruleId] : null);
  const Title = app ? "h2" : "h1";

  return (
    <section ref={screen} id={FIRST_ID} className="tf" data-app={app || undefined} data-part={(feast?.picture ? "feast" : ruleId) ?? undefined} suppressHydrationWarning>
      <div className="tf-stage">
        <Picture picture={shown} rtl={getLocale(locale).dir === "rtl"} hold={picture} />
        <div className="tf-words">
          <div className="tf-in">
            <p ref={line} id="today-first-line" className="tf-line tf-things">
              <Link href="/calendar" data-f="date" className="hit-44" suppressHydrationWarning>
                {known ? says(known.day.today, true) : ""}
              </Link>
              <span data-f="fast-is" hidden={!fastKey} suppressHydrationWarning>
                <Between />
                <Link href="/fasting" data-f="fast" className="hit-44" suppressHydrationWarning>
                  {fastKey ? t(fastKey) : ""}
                </Link>
              </span>
              <span data-f="pascha-is" hidden={!pascha} suppressHydrationWarning>
                <Between />
                <span data-f="pascha" suppressHydrationWarning>
                  {pascha ? ("count" in pascha ? tn(pascha.key, pascha.count) : t(pascha.key)) : ""}
                </span>
              </span>
              <span data-f="nameday" hidden={!known || !nameDay} suppressHydrationWarning>
                <Between />
                {t("profile.nameDayToday")}
              </span>
            </p>
            {/* A reader on the Old Calendar sees its own date too: the saint and the fast are looked up on it. */}
            <p data-f="julian" hidden={!known || style !== "old"} className="tf-line" suppressHydrationWarning>
              {t("calendar.reckoning.old")}
              <Dot />
              <span data-f="old" suppressHydrationWarning>
                {known && style === "old" ? says(new Date(known.day.today.getTime() - 13 * 86_400_000), false) : ""}
              </span>
            </p>
            <Title id="today-dateline" data-f="title" className="tf-title" data-long={feast ? "" : undefined} suppressHydrationWarning>
              <Link href={feast?.href ?? "/"} data-f="feast-door" className="hit-44" hidden={!feast} suppressHydrationWarning>
                {/* The calendar's names are English, and read from the left. */}
                <span lang="en" dir="ltr" data-f="feast" suppressHydrationWarning>
                  {feast?.name ?? ""}
                </span>
              </Link>
              <span data-f="greet" suppressHydrationWarning>
                {known && !feast ? `${greeting}${name ? ", " : "."}` : ""}
              </span>
              <span data-f="who" className="tf-who" suppressHydrationWarning>
                {known && !feast && name ? `${name}.` : ""}
              </span>
            </Title>
            <div className="tf-act">
              {/* It opens the prayer over Today (2.1, his note 83). Before the page has woken it is the link the script wrote. */}
              <PrayerDoorLink href={prayer?.href ?? "/prayers"} data-f="begin" data-pray-hour="" className="tf-begin tap-press" suppressHydrationWarning>
                {t("today.prayNow.begin")}
              </PrayerDoorLink>
              <p className="tf-prayer">
                <span data-f="prayer" className="tf-prayer-name" suppressHydrationWarning>
                  {prayer ? t(prayer.titleKey) : ""}
                </span>
                <span className="tf-soft">
                  <span data-f="minutes" suppressHydrationWarning>
                    {prayer?.minutes ? t("today.minRead", { count: prayer.minutes }) : ""}
                  </span>
                  <span data-f="prayed" hidden={!ruleId || !kept(own ? own.id : ruleId)} suppressHydrationWarning>
                    <Dot />
                    {t("shop.prayedToday")}
                  </span>
                  {/* From 6 pm with the day not kept: Begin is what keeps the flame, so it is said here, once (N21). */}
                  {app && atRisk ? (
                    <span data-flame="">
                      <span data-dot="">
                        <Dot />
                      </span>
                      {t("todayNew.keepsFlame")}
                    </span>
                  ) : null}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Day day={known?.day ?? null} saint={known ? firstSaint(known.day, style, reckoning) : null} days={days} />
    </section>
  );
}

/** The dot before each thing on the day's line after the first: out of sight where the thing begins a line of its own. */
function Between() {
  return (
    <span aria-hidden className="tf-dot">
      ·
    </span>
  );
}

function Dot() {
  return (
    <>
      {"\u00a0"}
      <span aria-hidden>·</span>{" "}
    </>
  );
}

/**
 * The one picture. Its address is written by hand, by the script and then here, and only when it is another: React would
 * write the same address over the script's, and the browser would fetch and draw it a second time.
 */
function Picture({ picture, rtl, hold }: { picture: FirstPicture | null; rtl: boolean; hold: RefObject<HTMLDivElement | null> }) {
  const wide = useRef<HTMLSourceElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const print = useRef<HTMLSpanElement>(null);
  useIsoLayoutEffect(() => {
    const el = img.current;
    if (!picture || !el) return;
    const across = (rtl ? picture.wideRtl : picture.wide) ?? picture.wide ?? null;
    const sheet = (src: string) => `url("${src}") ${picture.focus ?? "50% 30%"} / cover no-repeat`;
    print.current?.style.setProperty("--sheet", sheet(picture.src));
    print.current?.style.setProperty("--sheet-wide", sheet(across ?? picture.src));
    if ((wide.current?.getAttribute("srcset") ?? null) !== across) {
      if (across) wide.current?.setAttribute("srcset", across);
      else wide.current?.removeAttribute("srcset");
    }
    el.style.objectPosition = picture.focus ?? "";
    if (el.getAttribute("src") !== picture.src) el.setAttribute("src", picture.src);
    if (el.complete && el.naturalWidth) return;
    // It comes in with a short fade when it has to be waited for. One that never comes stays unseen: no mark of it.
    const come = () => el.removeAttribute("data-coming");
    el.setAttribute("data-coming", "");
    el.addEventListener("load", come);
    return () => el.removeEventListener("load", come);
  }, [picture, rtl]);
  return (
    <div ref={hold} className="tf-pic">
      <span ref={print} aria-hidden data-f="print" className="print" suppressHydrationWarning />
      <picture>
        <source ref={wide} media="(min-width: 768px)" data-f="wide" suppressHydrationWarning />
        <img ref={img} alt="" className="printed" data-f="picture" decoding="async" fetchPriority="high" suppressHydrationWarning />
      </picture>
    </div>
  );
}

/** Whom the day is of, and what is read: one quiet row on a computer. */
function Day({ day, saint, days }: { day: ChurchDay | null; saint: FirstSaint | null; days?: readonly string[] }) {
  const waiting = day === null;
  // Only the drawing the server made, and the one that wakes it, hold every day the page may be opened on.
  const rows = useMemo(() => (waiting && days ? firstRows(days) : null), [waiting, days]);
  const saints = rows ? rows.saints : saint ? [{ key: rowKey(saint), row: saint }] : [];
  const readings = rows ? rows.readings : day ? [{ key: readingsKey(day), row: firstReadings(day), day }] : [];
  return (
    <div data-f="day" data-held={waiting ? "" : undefined} className="tf-day" suppressHydrationWarning>
      {saints.map(({ key, row }, i) => (
        <Saint key={key} saint={row} at={i} hidden={waiting} day={day} />
      ))}
      {readings.map((r, i) => (
        <Readings key={r.key} list={r.row} day={r.day} at={i} hidden={waiting} />
      ))}
    </div>
  );
}

const readingsKey = (day: ChurchDay) => [...day.readings, ...day.ordinaryReadings, ...day.commemorationReadings].map((r) => r.label).join("|");

/**
 * His place on Today (N33): his icon in a plate, his name, and under it the first line of his story, which opens over the
 * screen. With no story written yet, the line is his title and the tap opens his page, as before. Once the story is read
 * its ring is quiet, and what it left with the reader stands in the line's place for the rest of the day. Who stands here
 * when the day's first name has no icon is settled in lib/today/firstScreen.ts; where nobody has one, there is no plate: the
 * name and the calendar's own line on it, in words alone.
 */
function Saint({ saint, at, hidden, day }: { saint: FirstSaint; at: number; hidden: boolean; day: ChurchDay | null }) {
  const { t } = useTranslate();
  const { level, background } = useSpace();
  const native = isNativeClient();
  const plate = useRef<HTMLSpanElement>(null);
  const [from, setFrom] = useState<{ box: DOMRect | null; carried: boolean } | null>(null);
  const picture: SaintPicture | null = saint.icon ? { kind: "icon", src: plainPictureUrl(saint.icon, native), focusY: 0 } : saintPicture(saint.saint, native);
  const story = storyOn(saint.saint?.slug, saint.on);
  const [read, markRead] = useStoryRead(story ? story.slug : null, day ? ymdOf(day.today) : "");
  // The streak's sheet opens it too, when the day's prayer is done.
  const told = story !== null && !hidden;
  const own = saint.saint?.iconUrl;
  // Out of the place it has on Today, with the picture that stands there: with no connection, the one the app carries.
  const open = useCallback(() => {
    const box = plate.current?.getBoundingClientRect();
    setFrom({ box: box?.width ? box : null, carried: own !== undefined && plate.current?.querySelector("img")?.getAttribute("src") === own });
  }, [own]);
  useEffect(() => {
    if (!told) return;
    window.addEventListener(OPEN_STORY, open);
    return () => window.removeEventListener(OPEN_STORY, open);
  }, [told, open]);
  // Its words are fetched once the page stands still, so the tap finds them.
  const warm = told ? story.slug : null;
  useEffect(() => {
    if (!warm) return;
    const soon = window.setTimeout(() => warmStory(warm), 1200);
    return () => window.clearTimeout(soon);
  }, [warm]);
  const walk = day ? dayWalk(day) : [];
  const gospel = day ? firstReadings(day).findIndex((r) => r.kind === "gospel") : -1;
  return (
    <>
      <Link
        href={saint.href}
        data-saint={at}
        data-story={story ? (read ? "read" : "new") : undefined}
        hidden={hidden}
        className="tf-saint tap-press"
        onClick={
          story
            ? (e) => {
                e.preventDefault();
                open();
              }
            : undefined
        }
        suppressHydrationWarning
      >
        {/* His picture travels into his page, to the icon it shows, as every saint's does (lib/ui/routeMotion.ts). */}
        {picture ? (
          <span className="tf-plate">
            <span ref={plate} className={cn("tf-icon", isEngraving(picture.src) && "engraved")} data-carry={story ? undefined : saint.saint?.iconUrl || undefined}>
              <Cross size={44} aria-hidden className="tf-cross" />
              <SaintFace picture={picture} lazy width={native ? undefined : 256} className="absolute inset-0" />
              <PictureCreditNote src={picture.src} />
            </span>
          </span>
        ) : null}
        <span className="tf-tale">
          {saint.above ? (
            <span lang="en" dir="ltr" className="tf-above">
              {saint.above}
            </span>
          ) : null}
          <span className="tf-label">
            {t(saint.feast && !saint.saint ? "calendar.feastAria" : "today.saintEyebrow")}
            {story ? (
              <>
                <Dot />
                {t("today.minRead", { count: story.minutes })}
              </>
            ) : null}
          </span>
          <span lang="en" dir="ltr" className="tf-name">
            {saint.name}
          </span>
          {story || saint.line ? (
            <span lang="en" dir="ltr" className="tf-hook" data-said={read || undefined}>
              {story ? (read ? story.kept : story.hook) : saint.line}
              {read && story?.from ? (
                <>
                  {" "}
                  <span className="tf-from">{story.from}</span>
                </>
              ) : null}
            </span>
          ) : null}
          {saint.also ? (
            <span className="tf-also">
              <bdi>{t("todayNew.alsoToday", { name: isolatedName(saint.also) })}</bdi>
            </span>
          ) : null}
        </span>
      </Link>
      {story && from && picture ? (
        <SaintStory
          slug={story.slug}
          picture={picture}
          iconUrl={own}
          from={from}
          reader={readerTypeOf(level, background)}
          next={
            walk[gospel]
              ? {
                  label: t("todayNew.thenGospel"),
                  href: hrefOf(walk[gospel]),
                  onClick: leadsOn(walk)
                    ? () => {
                        startReadingsFlow(walk);
                        goToReading(gospel);
                      }
                    : undefined,
                }
              : null
          }
          onRead={markRead}
          onClose={() => setFrom(null)}
        />
      ) : null}
    </>
  );
}

const KIND = { epistle: "bible.kindEpistleLong", gospel: "bible.kindGospelLong", ot: "bible.kindOtLong" } as const;

function Readings({ list, day, at, hidden }: { list: ReadingRef[]; day: ChurchDay; at: number; hidden: boolean }) {
  const { t } = useTranslate();
  const books = localBookNames(t);
  // A tap on one begins the day's readings as one walk, at that one, as "Read all" does from the first.
  const walk = dayWalk(day);
  // The same passages read aloud, only the verses read today (lib/readings/listen.ts).
  const parts = listenParts(walk, (item) => ({ title: referenceIn(item.label, item.places[0].book, books), artist: t(KIND[item.kind]) }));
  // With no connection and the book not saved nothing can play: a line under the readings says so.
  const [unheard, setUnheard] = useState(false);
  const part = useRef<HTMLDivElement>(null);
  // The line is let down and what stands under it makes room: in one frame it pushed the page down (the gate on 124).
  const say = (none: boolean) => {
    if (none === unheard) return;
    glide(() => setUnheard(none), { moves: partsAfter(part.current), opens: () => [part.current?.querySelector(".tf-unheard")] });
  };
  return (
    <div ref={part} data-readings={at} hidden={hidden} className="tf-readings" suppressHydrationWarning>
      {list.map((r, i) => (
        <Link
          key={r.label}
          href={hrefOf(walk[i])}
          onClick={
            leadsOn(walk)
              ? () => {
                  startReadingsFlow(walk);
                  goToReading(i);
                }
              : undefined
          }
          className="tf-part"
        >
          <span className="tf-label">{t(KIND[r.kind])}</span>
          <span className="tf-white">
            <Reference>{referenceIn(r.label, r.book, books)}</Reference>
          </span>
        </Link>
      ))}
      {parts.length ? (
        <button
          type="button"
          aria-label={t("readAloud.listen")}
          onClick={() => void startListening(parts).then((came) => came !== "replaced" && say(came === "unheard"))}
          className="tf-listen tap-press"
        >
          <Play size={16} className="translate-x-px" data-mock-allow="mirror" data-mock-why="a play mark points right in every language, as media controls do" />
        </button>
      ) : null}
      {unheard ? (
        <p role="status" className="tf-unheard">
          {t("chants.needsConnection")}
        </p>
      ) : null}
    </div>
  );
}

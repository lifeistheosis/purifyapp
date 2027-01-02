"use client";

// The page of the one who invites (N28). Until now this was a picture; his words on it: "could be actualized way better than
// just a photo". So it is the friend's own page, with blanks: the same church, the same words, and what is filled in here is
// what they will read.
//
// The church, the hour, the place and the name stay on this phone, so next week's invitation is one tap. Sent, it has a
// finish of its own: the church comes near until its door stands open, and the reader is asked to pray for the friend.

import Link from "next/link";
import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { useToday } from "@/lib/calendar/useToday";
import { withCapital } from "@/lib/i18n/capital";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { clockLine, clockParts } from "@/lib/notifications/clock";
import { HOURS, LONGEST, NOTHING, invitationOf, keep, messageOf, packed, readKept, sundaysAhead, titleKey, typed, type Invitation, type Kept } from "@/lib/parishes/come";
import { COME } from "@/lib/parishes/comeSwitch";
import { shareText } from "@/lib/share/shareImage";
import { addDays, dateOf, dayOf, daysBetween } from "@/lib/start/liturgyPlan";
import { movePage } from "@/lib/ui/inPageMove";
import { softTick } from "@/lib/ui/softTick";
import { useMounted } from "@/lib/useMounted";

import { ComeFacts } from "./ComeFacts";
import { ComeHead } from "./ComeHead";
import "./come.css";

/** When the phone ticks: as the door stands open (./come.css, the walk). */
const ARRIVED_MS = 900;
/** What parts two facts on one line. */
const DOT = " · ";
/** The furthest day an invitation is made for. */
const FURTHEST = 365;

export function InviteMaker() {
  // What the phone remembers is there from the first frame wherever the page is drawn on the phone.
  const here = useMounted();
  return <Maker key={here ? "here" : "server"} kept={here ? readKept() : NOTHING} />;
}

function Maker({ kept }: { kept: Kept }) {
  const { t, locale } = useTranslate();
  const todayDate = useToday();
  const today = todayDate ? dayOf(todayDate) : null;
  const sundays = today ? sundaysAhead(today) : null;
  const [picked, setPicked] = useState<string | null>(null);
  const [hour, setHour] = useState(kept.hour);
  const [church, setChurch] = useState(kept.church);
  const [where, setWhere] = useState(kept.where);
  const [name, setName] = useState(kept.name);
  const [sent, setSent] = useState<{ invitation: Invitation; copied: boolean } | null>(null);
  const [walk, setWalk] = useState(false);
  /** The message by itself, where the phone has neither a share sheet nor a clipboard to give it to. */
  const [byHand, setByHand] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);

  // A day picked while the page stood open may have gone by.
  const day = (today && picked && daysBetween(today, picked) >= 0 ? picked : null) ?? sundays?.[0] ?? null;
  const ready = invitationOf({ day: day ?? undefined, hour, church, where, name });

  function finish(invitation: Invitation, copied: boolean) {
    setWalk(true);
    movePage(() => {
      setSent({ invitation, copied });
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    });
    window.setTimeout(softTick, ARRIVED_MS);
    window.setTimeout(() => title.current?.focus({ preventScroll: true }), 0);
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    keep(ready);
    const { title: subject, text, link } = messageOf(ready, t, locale);
    const how = await shareText(subject, text, link);
    if (how === "dismissed") return;
    if (how !== "failed") return finish(ready, false);
    const whole = `${text}\n${link}`;
    try {
      await navigator.clipboard.writeText(whole);
      finish(ready, true);
    } catch {
      setByHand(whole);
    }
  }

  const again = () => {
    movePage(() => {
      setSent(null);
      setByHand(null);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    });
  };

  return (
    <article className="come" data-maker="" data-at={sent ? "door" : undefined} data-walk={walk || undefined}>
      <ComeHead />
      <header data-carry-over="" className="come-words">
        <h1 id="come-title" ref={title} tabIndex={-1} className="come-title outline-none">
          {t(sent ? "come.sent" : titleKey(day ?? "2027-01-10"))}
        </h1>
        <p className="ui-line mx-auto mt-1 max-w-[34ch] text-balance">{t(sent ? (sent.copied ? "come.copied" : "come.sentNames") : "invite.body")}</p>
      </header>
      {sent ? (
        <Finish invitation={sent.invitation} onAgain={again} />
      ) : (
        <form className="come-form" onSubmit={(e) => void send(e)} autoComplete="off">
          <DayBlank day={day} today={today} sundays={sundays} locale={locale} onPick={setPicked} />
          <HourBlank hour={hour} locale={locale} onPick={setHour} />
          <Line label={t("start.liturgy.ready.church")} hint={t("come.churchHint")} value={church} longest={LONGEST.church} onType={setChurch} />
          <Line label={t("come.where")} optional hint={t("come.whereHint")} value={where} longest={LONGEST.where} onType={setWhere} />
          <Line label={t("come.name")} optional value={name} longest={LONGEST.name} onType={setName} last />
          <div>
            <button type="submit" data-invite-send="" disabled={!ready} className="ui-full tap-press w-full">
              {t("shop.send")}
            </button>
            {ready ? (
              <Link href={`${COME}#${packed(ready)}`} prefetch={false} data-invite-look="" onClick={() => keep(ready)} className="come-under">
                {t("come.look")}
              </Link>
            ) : (
              <p className="come-under">{t("come.needs")}</p>
            )}
            {byHand ? <p className="ui-card ui-line mt-2 whitespace-pre-line break-words select-all">{byHand}</p> : null}
          </div>
        </form>
      )}
    </article>
  );
}

/** The days, one tap each: the two Sundays ahead, named by their dates since "next Sunday" is two days to two people, and any other. */
function DayBlank({ day, today, sundays, locale, onPick }: { day: string | null; today: string | null; sundays: [string, string] | null; locale: string; onPick: (day: string) => void }) {
  const { t } = useTranslate();
  const id = useId();
  const other = day !== null && !sundays?.includes(day);
  return (
    <div role="group" aria-labelledby={id} className="come-blank">
      <p id={id} className="come-label">
        {t("start.liturgy.ready.day")}
      </p>
      <div className="ui-choice" data-faces="">
        {(sundays ?? [null, null]).map((d, i) => (
          <button key={i} type="button" aria-pressed={d !== null && d === day} disabled={d === null} onClick={() => d && onPick(d)} className="come-part-day">
            <DayWords day={d} locale={locale} />
          </button>
        ))}
        <label className="come-part-day come-pick" aria-current={other || undefined}>
          {other ? <DayWords day={day} locale={locale} /> : t("start.liturgy.when.other")}
          <input
            type="date"
            aria-label={t("start.liturgy.when.otherLabel")}
            value={other && day ? day : ""}
            min={today ?? undefined}
            max={today ? addDays(today, FURTHEST) : undefined}
            onClick={openPicker}
            onChange={(e) => {
              const d = e.currentTarget.value;
              if (/^20\d\d-\d\d-\d\d$/.test(d) && today && daysBetween(today, d) >= 0) onPick(d);
            }}
          />
        </label>
      </div>
    </div>
  );
}

function DayWords({ day, locale }: { day: string | null; locale: string }) {
  if (!day) return <small>{"\u00a0"}</small>;
  const lang = dateLocale(locale);
  const weekday = new Intl.DateTimeFormat(lang, { weekday: "long" }).format(dateOf(day));
  return (
    <>
      <small>{withCapital(weekday, lang)}</small>
      <span>{new Intl.DateTimeFormat(lang, { month: "short", day: "numeric" }).format(dateOf(day))}</span>
    </>
  );
}

/** When it begins. None is chosen for the reader the first time: a wrong hour would bring a friend late. */
function HourBlank({ hour, locale, onPick }: { hour: string; locale: string; onPick: (hour: string) => void }) {
  const { t } = useTranslate();
  const id = useId();
  const other = hour !== "" && !(HOURS as readonly string[]).includes(hour);
  return (
    <div role="group" aria-labelledby={id} className="come-blank">
      <p id={id} className="come-label">
        {t("come.hour")}
      </p>
      <div className="ui-choice">
        {HOURS.map((h) => (
          <button key={h} type="button" aria-pressed={h === hour} aria-label={clockLine(h, locale)} onClick={() => onPick(h)}>
            {clockParts(h, locale).clock}
          </button>
        ))}
        <label className="come-pick" aria-current={other || undefined}>
          {other ? clockLine(hour, locale) : t("search.group.other")}
          <input
            type="time"
            aria-label={t("come.hour")}
            value={other ? hour : ""}
            onClick={openPicker}
            onChange={(e) => {
              if (/^\d\d:\d\d$/.test(e.currentTarget.value)) onPick(e.currentTarget.value);
            }}
          />
        </label>
      </div>
    </div>
  );
}

/** A mouse lands on the field's words, which open nothing by themselves; a finger opens the phone's own picker anyway. */
function openPicker(e: { currentTarget: HTMLInputElement }): void {
  try {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) e.currentTarget.showPicker();
  } catch {
    // An older browser: the field takes what is typed.
  }
}

/** A line to write on. What may not stand in an invitation never appears in it. */
function Line({ label, optional = false, hint, value, longest, onType, last = false }: { label: string; optional?: boolean; hint?: string; value: string; longest: number; onType: (text: string) => void; last?: boolean }) {
  const { t } = useTranslate();
  const id = useId();
  // The next line, and after the last one the keyboard goes away: Return never sends by itself.
  const next = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const lines = [...(e.currentTarget.form?.querySelectorAll<HTMLInputElement>('input[type="text"]') ?? [])];
    const after = lines[lines.indexOf(e.currentTarget) + 1];
    if (after) after.focus();
    else e.currentTarget.blur();
  };
  return (
    <div className="come-blank">
      <label htmlFor={id} className="come-label">
        {label}
        {optional ? (
          <span>
            {DOT}
            {t("common.optional")}
          </span>
        ) : null}
      </label>
      <input
        id={id}
        type="text"
        dir="auto"
        value={value}
        placeholder={hint}
        autoCapitalize="words"
        enterKeyHint={last ? "done" : "next"}
        onKeyDown={next}
        onChange={(e) => onType(typed(e.currentTarget.value, longest))}
        className="ui-field"
      />
    </div>
  );
}

function Finish({ invitation, onAgain }: { invitation: Invitation; onAgain: () => void }) {
  const { t } = useTranslate();
  return (
    <div data-invite-sent="">
      <ComeFacts invitation={invitation} />
      <div className="ui-group mt-3">
        <Way href="/prayers/names">
          {t("prayers.mine.namesHeading")}
        </Way>
        <Way href={`${COME}#${packed(invitation)}`}>{t("come.look")}</Way>
      </div>
      <button type="button" data-invite-again="" onClick={onAgain} className="ui-quiet tap-press mt-4 w-full">
        {t("come.again")}
      </button>
      {TEST_BUILD ? <p className="ui-caption mt-4 text-center">{t("come.testLink")}</p> : null}
    </div>
  );
}

function Way({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} prefetch={false} className="ui-row">
      <span className="ui-words">{children}</span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </Link>
  );
}

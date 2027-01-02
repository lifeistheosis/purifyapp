"use client";

// The page a friend opens (N28; his Yes of January 1, 2027: a page in place of a picture, with the parish, the hour and what
// a first Liturgy is like, and Purify).
//
// Why it stands so. Whoever opens it may have never been in an Orthodox church, and has one question: shall I go? So the
// first screen is the invitation and nothing else: the church, who asks, the day, the hour and the place, and one answer.
// Under it is what a person wants to know before saying yes, in the order they will meet it. The answer is a moment: the
// church on its hill comes near until its door stands open.
//
// The whole of it stands in the link after the # (lib/parishes/come.ts). The page is plain HTML with no name in it, and the
// phone that opens it writes the name in. It closes the day after.

import Link from "next/link";
import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PhoneStoreAsk } from "@/components/marketing/storeBits";
import { WebOnly } from "@/components/platform/PlatformGate";
import { Print } from "@/components/ui/Print";
import { PurifyMark } from "@/components/ui/PurifyMark";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { useToday } from "@/lib/calendar/useToday";
import { clockLine } from "@/lib/notifications/clock";
import { calendarFile, calendarLink } from "@/lib/parishes/calendarFile";
import { answerOf, comeAt, coming, isOwn, isSunday, onComing, opened, packed, sayComing, titleKey, type Invitation, type Opened } from "@/lib/parishes/come";
import { mobileStore } from "@/lib/platform/mobileWeb";
import { isNativeClient } from "@/lib/platform/native";
import { shareFile, shareText } from "@/lib/share/shareImage";
import { shareLink } from "@/lib/site";
import { chooseDay, dayOf, readPlan } from "@/lib/start/liturgyPlan";
import { downloadFile } from "@/lib/ui/downloadFile";
import { softTick } from "@/lib/ui/softTick";

import { ComeFacts } from "./ComeFacts";
import { ComeHead } from "./ComeHead";
import "./come.css";

const GUIDE = "/start/first-liturgy";

/** When the phone ticks: as the door stands open (./come.css, the walk). */
const ARRIVED_MS = 900;
/** How long a button says that it has copied. */
const COPIED_MS = 2400;

/** The questions of somebody who has not been, answered in the guide's own lines. */
const ASKED = ["before.wear", "before.length", "during.standing", "during.communion", "before.children"] as const;

/**
 * What the address says today. Null until the phone has read it: the page that comes from the website has no name in it.
 * It is read before the first paint, and not while the page is drawn: then the address bar may still have the last page's.
 */
function useOpened(): Opened | null {
  const today = useToday();
  const [hash, setHash] = useState<string | null>(null);
  useLayoutEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return useMemo(() => (hash === null || !today ? null : opened(hash, dayOf(today))), [hash, today]);
}

export function ComePage() {
  const { t, locale } = useTranslate();
  const read = useOpened();
  const invitation = read?.kind === "open" ? read.invitation : null;
  const closed = read && !invitation ? read.kind : null;
  const part = invitation ? packed(invitation) : "";
  // The one who invites may try the answer on their own invitation: it is kept nowhere.
  const own = useMemo(() => part !== "" && isOwn(part), [part]);
  const [tried, setTried] = useState("");
  const kept = useSyncExternalStore(onComing, coming, () => "");
  const yes = part !== "" && (own ? tried : kept) === part;
  // Only an answer given now walks: a page opened again stands at the door already.
  const [walk, setWalk] = useState(false);

  function answer(now: boolean) {
    if (!invitation) return;
    setWalk(true);
    if (own) setTried(now ? part : "");
    else {
      sayComing(now ? part : "");
      // The guide counts to the same day, and lets it go again.
      if (now) chooseDay(invitation.day);
      else if (readPlan().date === invitation.day) chooseDay(null);
    }
    if (now) window.setTimeout(softTick, ARRIVED_MS);
  }

  const sunday = !invitation || isSunday(invitation.day);
  return (
    <article className="come" data-at={yes ? "door" : undefined} data-walk={walk || undefined} data-come={read?.kind ?? "reading"}>
      <ComeHead />
      <header data-carry-over="" className="come-words">
        <p id="come-first" className="come-from">
          {closed ? t("invite.sheet") : invitation?.name ? t("come.from", { name: invitation.name }) : t("come.you")}
        </p>
        {closed ? (
          <h1 id="come-title" className="come-title">
            {t(closed === "passed" ? "come.passed" : "come.broken")}
          </h1>
        ) : (
          <h1 id="come-title" className="come-title come-swap" aria-live="polite">
            <span data-off={yes || undefined} aria-hidden={yes || undefined}>
              {t(sunday ? "invite.title" : "come.other")}
            </span>
            <span data-off={!yes || undefined} aria-hidden={!yes || undefined}>
              {t(sunday ? "come.see" : "come.seeOther")}
            </span>
          </h1>
        )}
        {closed ? <p className="ui-text mx-auto mt-3 max-w-[30ch]">{t(closed === "passed" ? "come.passedBody" : "come.brokenBody")}</p> : null}
      </header>

      {closed ? (
        // Nothing of what the friend wrote is shown, and the two ways on are.
        <div className="mt-8 grid gap-3">
          <GuideDoor />
          <Link href="/parishes" prefetch={false} className="ui-card ui-row">
            <span className="ui-words">{t("parishes.title")}</span>
            <ChevronRight size={18} className="rtl:-scale-x-100" />
          </Link>
        </div>
      ) : (
        <>
          {invitation ? (
            <>
              <ComeFacts invitation={invitation} />
              <Answer key={part} invitation={invitation} own={own} yes={yes} onAnswer={answer} locale={locale} />
            </>
          ) : (
            // The room the day, the church and the answer will take.
            <div aria-hidden className="h-[18rem]" />
          )}
          <Learn hour={invitation?.hour} />
          {invitation ? <p className="ui-caption mt-9 text-center">{t("come.keeps")}</p> : null}
        </>
      )}
    </article>
  );
}

/** The one answer, and when it is given the two things that follow: the friend told, and the day written down. */
function Answer({ invitation, own, yes, onAnswer, locale }: { invitation: Invitation; own: boolean; yes: boolean; onAnswer: (now: boolean) => void; locale: string }) {
  const { t } = useTranslate();
  const tell = useRef<HTMLButtonElement>(null);
  const come = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const asked = t(titleKey(invitation.day));

  const turn = (now: boolean) => {
    onAnswer(now);
    // What was pressed is gone from under the finger: a keyboard and a screen reader go on with what took its place.
    requestAnimationFrame(() => (now ? tell : come).current?.focus({ preventScroll: true }));
  };

  async function send() {
    const words = answerOf(invitation, t, locale);
    if ((await shareText(asked, words)) !== "failed") return;
    try {
      await navigator.clipboard.writeText(words);
      setCopied(true);
      window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      // Neither a share sheet nor a clipboard: the friend writes it in their own words.
    }
  }

  function calendar() {
    const words = { title: t("invite.what"), note: `${asked}\n${shareLink(GUIDE)}` };
    if (!isNativeClient() && mobileStore() === "googlePlay") {
      window.open(calendarLink(invitation, words), "_blank", "noopener");
      return;
    }
    const file = new Blob([calendarFile(invitation, { ...words, made: new Date() })], { type: "text/calendar;charset=utf-8" });
    if (isNativeClient()) void shareFile(file, "liturgy.ics", "", "text/calendar");
    else downloadFile(file, "liturgy.ics");
  }

  return (
    <div className="come-act come-swap">
      <div data-off={yes || undefined} inert={yes}>
        <button ref={come} type="button" data-come-yes="" onClick={() => turn(true)} className="ui-full tap-press w-full">
          {t("come.yes")}
        </button>
        <p className="come-under">{t(own ? "come.own" : "come.yesNote")}</p>
      </div>
      <div data-off={!yes || undefined} inert={!yes}>
        <div className="come-two">
          <button ref={tell} type="button" data-come-tell="" onClick={() => void send()} className="ui-full tap-press">
            {copied ? t("common.copied") : invitation.name ? t("come.tell", { name: invitation.name }) : t("come.tellFriend")}
          </button>
          <button type="button" data-come-calendar="" onClick={calendar} className="ui-quiet tap-press">
            {t("come.calendar")}
          </button>
        </div>
        <button type="button" data-come-back="" onClick={() => turn(false)} className="come-under w-full">
          {t("come.takeBack")}
        </button>
      </div>
    </div>
  );
}

/** What is so for every invitation: the page has it before the address is read, and nothing of it moves after. */
function Learn({ hour }: { hour?: string }) {
  const { t, locale } = useTranslate();
  const at = (time: string) => clockLine(time, locale);
  const ends = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    const over = (h * 60 + m + 90) % 1440;
    return `${Math.floor(over / 60)}:${String(over % 60).padStart(2, "0")}`;
  };
  // Until the hour is known its line keeps its room.
  const steps = [
    { picture: "prayers", when: hour ? at(comeAt(hour)) : "\u00a0", name: "start.liturgy.part.arrive.title", body: "start.liturgy.before.arrive.body" },
    { picture: "chants", when: hour ? at(hour) : "\u00a0", name: "start.liturgy.part.during.title", body: "come.liturgy" },
    { picture: "chat", when: hour ? t("come.about", { time: at(ends(hour)) }) : "\u00a0", name: "start.liturgy.part.after.title", body: "start.liturgy.after.coffee.body" },
  ];
  return (
    <>
      <section className="come-part" aria-labelledby="come-there">
        <h2 id="come-there" className="ui-heading">
          {t("come.there")}
        </h2>
        <ol className="come-steps">
          {steps.map(({ picture, when, name, body }) => (
            <li key={picture} className="come-step">
              <span aria-hidden className="tile come-arch">
                <Print src={`/art/window/${picture}.v1.webp`} />
                {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
                <img src={`/art/window/${picture}.v1.webp`} alt="" width={264} height={352} loading="lazy" decoding="async" className="printed" />
              </span>
              <div className="come-step-words">
                <small>{when}</small>
                <h3>{t(name)}</h3>
                <p>{t(body)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="come-part" aria-labelledby="come-before">
        <h2 id="come-before" className="ui-heading">
          {t("start.liturgy.part.before.title")}
        </h2>
        <div className="ui-group mt-3">
          {ASKED.map((id) => (
            <details key={id} className="come-ask">
              <summary className="ui-row">
                <span className="ui-words">{t(`start.liturgy.${id}.title`)}</span>
                <ChevronDown size={16} />
              </summary>
              <p>{t(`start.liturgy.${id}.body`)}</p>
            </details>
          ))}
        </div>
        <div className="mt-3">
          <GuideDoor />
        </div>
      </section>

      {/* Whoever reads this in the app has Purify already. */}
      <WebOnly>
        <section className="come-part" aria-labelledby="come-purify">
          <PurifyMark size={34} />
          <h2 id="come-purify" className="ui-heading mt-3">
            {t("home.apps.title")}
          </h2>
          <p className="ui-line mt-1">{t("home.apps.body")}</p>
          <PhoneStoreAsk className="mt-4" rating={false} />
        </section>
      </WebOnly>
    </>
  );
}

function GuideDoor() {
  const { t } = useTranslate();
  return (
    <Link href={GUIDE} prefetch={false} className="ui-card ui-row">
      <span aria-hidden className="tile come-door">
        <Print src="/art/window/start.v1.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
        <img src="/art/window/start.v1.webp" alt="" width={264} height={352} loading="lazy" decoding="async" className="printed" />
      </span>
      <span className="ui-words">
        {t("onboard.day1.firstLiturgy.title")}
        <small>{t("onboard.day1.firstLiturgy.body")}</small>
      </span>
      <ChevronRight size={18} className="rtl:-scale-x-100" />
    </Link>
  );
}

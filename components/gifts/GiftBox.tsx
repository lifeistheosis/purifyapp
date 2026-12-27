"use client";

// A gift is opened here, in the reader's own language: one of ours, one a reader bought for a friend, and the code on a
// printed card (./CardGiftClient.tsx), Plus and Pro alike. docs/plans/v2.1/gift-box/README.md has each choice and why.
//
// One movement from the tap: the cord is untied, the lid lifts, and the card inside comes up to the reader. It is a
// box, a cord and a card on the page's own night. No light stands behind it, nothing sparkles and nothing plays.
//
//   * Transform and opacity only, and no backdrop-filter: the Android WebView bleeds imagery through it.
//   * THE CARD NEVER SHOWS WHAT THEY DO NOT HAVE. The claim is sent at the tap and the cord comes off meanwhile, but
//     the lid waits for its answer. The last day on the card is the one the claim wrote, never one worked out here.
//   * It can be hurried: a tap on the way goes straight to the card.
//   * Less motion asked for: nothing moves, and the open box takes the closed one's place.
//   * Whatever it has to say fits: a long name, larger letters on the phone, and the words of a failed opening, whose
//     room is kept from the first so that nothing moves to make it.
//   * Portaled to <body>, or its z-index stands inside whatever stacking context the page made.

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { apiFetch } from "@/lib/api/client";
import { emitEntitlementsChanged } from "@/lib/entitlements/refresh";
import { closedPlace, KNOT_GIVES_MS, LIFT_MS, liftFrames, UNTIE_MS, type BoxPhase, type Pose, type Side, type Size } from "@/lib/gifts/opening";
import { endings, giftLength, giftUntil, sentences, whole } from "@/lib/gifts/words";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { useEscape } from "@/lib/ui/escape";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { prefersReducedMotion } from "@/lib/ui/motion";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/ui/overlay";
import { softTick } from "@/lib/ui/softTick";

import { TiedBox } from "./TiedBox";

export type PendingGift = {
  id: string;
  tier: "plus" | "pro";
  days: number;
  message: string | null;
  /** Who gave it, when a reader bought it for you (20261002). */
  from_name?: string | null;
};

/** From a printed card's page it opens by itself, once it has arrived and stood a moment. */
const ITSELF_MS = 900;
/** After the cord is off and no answer has come: say so. */
const SLOW_MS = 240;
/** No answer in this long is no answer: the cord goes back on, and the way out is there again. */
const PATIENCE_MS = 20_000;
/** A second tap this soon is the end of a double tap: not a wish to hurry, and not a wish to go on. */
const DOUBLE_TAP_MS = 400;
/** app/globals.css, giftbox-out. */
const LEAVE_MS = 180;
/** Past so many letters the browser no longer evens the lines out: then at least no word is left alone on the last. */
const LONG_LINE = 120;

/** The one button, here and on the printed card's page before it. */
export const PILL = "tap-press flex min-h-[52px] w-full items-center justify-center rounded-pill bg-paper px-6 text-center font-sans text-[16px] font-semibold text-night";

type Fit = { card: Size; pose: Pose; name: number };

/** Ask for the gift. Answers the last day it now runs to, or throws. */
async function claim(gift: PendingGift): Promise<string> {
  const res = await apiFetch("/api/gifts/claim", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ giftId: gift.id }),
  });
  const got = (await res.json().catch(() => null)) as { plusUntil?: string | null; proUntil?: string | null } | null;
  const until = gift.tier === "pro" ? got?.proUntil : got?.plusUntil;
  if (!res.ok || !until || !(Date.parse(until) > Date.now())) throw new Error(`gift ${res.status}`);
  return until;
}

export function GiftBox({
  gift,
  onDone,
  onPage = false,
}: {
  gift: PendingGift;
  /** Called when the box is finished with: opened, or left for another day. */
  onDone: () => void;
  /** The printed card's page. They have tapped "Open your gift" there, so it opens by itself, and their next page takes its place. */
  onPage?: boolean;
}) {
  const { t, locale } = useTranslate();
  const id = useId();
  const [phase, setPhase] = useState<BoxPhase>("sealed");
  const [asked, setAsked] = useState(onPage);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState(false);
  const [until, setUntil] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [fit, setFit] = useState<Fit | null>(null);
  /** Letters so large, or a name so long, that what is kept whole does not fit a line. */
  const [tight, setTight] = useState(false);
  // What the closed card holds room for, unseen, until the claim says the day.
  const [guess] = useState(() => new Date(Date.now() + gift.days * 86_400_000));

  const root = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const sorry = useRef<HTMLParagraphElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  /** The opening under way. A new number ends the one before it, and so does the window's going. */
  const run = useRef({ id: 0, tapped: 0, opened: 0, hurried: false, hurry: () => {} });
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, then: () => void) => {
    timers.current.push(window.setTimeout(then, ms));
  }, []);

  useEffect(() => {
    lockBodyScroll();
    root.current?.focus({ preventScroll: true });
    const state = run.current;
    return () => {
      unlockBodyScroll();
      state.id += 1;
      timers.current.forEach((n) => window.clearTimeout(n));
      timers.current = [];
    };
  }, []);

  // The card is measured where it lies, and the box is made round it.
  useLayoutEffect(() => {
    const parts = [root, room, scene, card, name, foot];
    const measure = () => {
      const [w, r, s, c, n, f] = parts.map((p) => p.current);
      if (!w || !r || !s || !c || !n || !f) return;
      if ([n, ...c.querySelectorAll("p")].some((line) => line.scrollWidth > line.clientWidth)) setTight(true);
      const size = { w: c.offsetWidth, h: c.offsetHeight };
      const top = r.offsetTop;
      const place = closedPlace(size, { top, foot: Math.min(top + r.offsetHeight, w.clientHeight - f.offsetHeight) }, top + s.offsetTop + size.h / 2, n.offsetHeight, sorry.current?.offsetHeight);
      const next: Fit = { card: size, pose: place.pose, name: place.name - top };
      setFit((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
    };
    measure();
    const seen = new ResizeObserver(measure);
    parts.forEach((p) => p.current && seen.observe(p.current));
    return () => seen.disconnect();
  }, [tight]);

  const start = useCallback(
    async (after: number) => {
      const state = run.current;
      const me = ++state.id;
      const here = () => state.id === me;
      const still = prefersReducedMotion();
      state.tapped = Date.now() + after;
      state.hurried = false;
      setAsked(true);
      setFailed(false);
      setSlow(false);
      const answer = new Promise<string | null>((got) => {
        claim(gift).then(got, () => got(null));
        later(after + PATIENCE_MS, () => got(null));
      });
      later(after + UNTIE_MS + SLOW_MS, () => here() && setSlow(true));
      if (!still) {
        if (after) await new Promise<void>((go) => later(after, go));
        if (!here()) return;
        setPhase("untied");
        later(KNOT_GIVES_MS, () => here() && !state.hurried && softTick());
        await new Promise<void>((go) => {
          state.hurry = go;
          later(UNTIE_MS, go);
        });
      }
      const day = await answer;
      if (!here()) return;
      // Nothing more is waited for, so "Opening your gift" is not said late.
      timers.current.forEach((n) => window.clearTimeout(n));
      timers.current = [];
      if (!day) {
        setPhase("sealed");
        setAsked(false);
        setSlow(false);
        setFailed(true);
        return;
      }
      setUntil(day);
      setPhase(still || state.hurried ? "open" : "lifting");
    },
    [gift, later],
  );

  const itself = useRef(false);
  useEffect(() => {
    if (!onPage || itself.current) return;
    itself.current = true;
    void start(ITSELF_MS);
  }, [onPage, start]);

  // The lift. Every side is given the same moments (lib/gifts/opening.ts), so they move as one thing.
  useLayoutEffect(() => {
    if (phase !== "lifting" || !scene.current || !fit) return;
    const moves = [...scene.current.querySelectorAll<HTMLElement>("[data-part]")].map((el) =>
      el.animate(liftFrames(fit.pose, el.dataset.part as Side["part"] | "card", el.dataset.at), { duration: LIFT_MS, fill: "both" }),
    );
    let gone = false;
    Promise.all(moves.map((m) => m.finished)).then(
      () => !gone && setPhase("open"),
      () => {},
    );
    return () => {
      gone = true;
      moves.forEach((m) => m.cancel());
    };
    // From where it stands as it begins: a window turned on its side mid-way lands in its new place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Theirs, and in front of them: read out, and Plus is asked for again on the page behind it.
  useEffect(() => {
    if (phase !== "open") return;
    run.current.opened = Date.now();
    card.current?.focus({ preventScroll: true });
    emitEntitlementsChanged();
  }, [phase]);

  const hurry = () => {
    const state = run.current;
    if (!asked || Date.now() - state.tapped < DOUBLE_TAP_MS) return;
    if (phase === "untied") {
      state.hurried = true;
      state.hurry();
    } else if (phase === "lifting") setPhase("open");
  };

  const open = () => {
    if (phase === "sealed" && !asked) void start(0);
  };
  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    if (onPage || prefersReducedMotion()) onDone();
    else later(LEAVE_MS, onDone);
  };
  /** Continue stands where "Open your gift" stood. A hasty tap as it comes brings the card, and never puts it away unread. */
  const goOn = () => {
    if (phase === "open" && Date.now() - run.current.opened >= DOUBLE_TAP_MS) leave();
  };
  /** Escape, and the phone's Back: out of the closed box, on from the open one, and nothing on the way. */
  const back = () => {
    if (phase === "open" || (phase === "sealed" && !asked)) leave();
  };
  useEscape(true, back);
  useAndroidBack(true, back);

  const keepIn = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !root.current) return;
    e.preventDefault();
    const stops = focusablesIn(root.current);
    stops[nextIndex(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey)]?.focus();
  };

  const keep = (words: string) => (tight ? words : whole(words));
  // A name with a hyphen in it, Anna-Maria, stays whole while it can. When it cannot, that is where it parts.
  const who = gift.from_name ? t("cardGift.eyebrow", { name: tight ? gift.from_name : endings(gift.from_name) }) : endings(t("giftBox.fromUs"));
  const plan = endings(t("orderGift.planLine", { duration: keep(giftLength(gift.days, locale)) }).replace("Purify Plus", keep(gift.tier === "pro" ? "Purify Pro" : "Purify Plus")));
  const day = until ? new Date(until) : guess;
  const lasts = day.getFullYear() >= 2090 ? t("yourPlan.noExpiry") : giftUntil(day, locale, (date) => t("yourPlan.until", { date }), keep);
  const said = gift.message?.trim() ?? "";
  const lines = sentences(said);
  const shown = phase === "lifting" || phase === "open";

  if (typeof document === "undefined") return null;
  return createPortal(
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Tab is kept inside it, and a tap on the way only hurries what the button began
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby={id}
      tabIndex={-1}
      data-sans-headings=""
      data-phase={phase}
      data-asked={asked ? "" : undefined}
      data-again={failed ? "" : undefined}
      data-tight={tight ? "" : undefined}
      data-leaving={leaving && !onPage ? "" : undefined}
      className="giftbox dark-island fixed inset-0 z-[100] bg-night font-sans text-paper"
      onClick={hurry}
      onKeyDown={keepIn}
    >
      <div className="giftbox-in">
        <div ref={room} className="giftbox-room">
          {/* The box itself opens it too: it is what a hand goes to. */}
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the button does the same, for a keyboard and a screen reader */}
          <div
            ref={scene}
            className="giftbox-scene"
            style={{ visibility: fit ? undefined : "hidden" }}
            onClick={open}
            data-mock-allow="mirror"
            data-mock-why="the box is a thing, and stands the same in every language"
          >
            <TiedBox card={fit?.card ?? null} pose={fit?.pose ?? { x: 0, y: 0, s: 1 }} phase={phase} cardRef={card}>
              <p className="relative text-ui font-semibold text-paper/68" dir="auto">
                {who}
              </p>
              <p className="relative mt-2 text-title font-semibold leading-[34px] tracking-[-0.015em]">{plan}</p>
              <p className="relative mt-2 text-body leading-6 text-paper/72" style={{ visibility: until ? undefined : "hidden" }}>
                {lasts}
              </p>
              {said ? (
                <p dir="auto" className={`relative mt-7 whitespace-pre-line text-lede leading-7 [overflow-wrap:anywhere]${said.length > LONG_LINE ? " text-pretty" : ""}`}>
                  {lines.length > 1
                    ? lines.map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))
                    : said}
                </p>
              ) : null}
              <p className="relative mt-7 text-ui text-paper/68">{t("giftBox.free")}</p>
            </TiedBox>
          </div>
          <div className="giftbox-name" style={{ top: fit?.name }}>
            <h2 ref={name} id={id} dir="auto" className="text-title leading-[34px] tracking-[-0.015em]">
              {who}
            </h2>
            {/* Always laid out, unseen until it is needed. A new element then, so a screen reader is told. */}
            <p key={String(failed)} ref={sorry} role={failed ? "alert" : undefined} className="giftbox-sorry text-ui text-paper/75">
              {t("cardGift.errGeneric")}
            </p>
          </div>
        </div>
        <div ref={foot} className="giftbox-foot">
          {shown ? (
            <button type="button" className={`giftbox-next ${PILL}`} onClick={goOn}>
              {t("common.continue")}
            </button>
          ) : (
            // Never `disabled`: a keyboard and a screen reader stay on it, inside the box, and are on it still if it did not open.
            <button type="button" aria-disabled={asked || undefined} className={`giftbox-open ${PILL}`} onClick={open}>
              {t("cardGift.open")}
            </button>
          )}
          <p role="status" className="giftbox-wait text-ui text-paper/75">
            {slow && phase !== "open" ? <span>{t("orderGift.opening")}</span> : null}
          </p>
        </div>
      </div>
      {shown ? null : (
        <button type="button" aria-label={t("common.close")} disabled={asked} onClick={leave} className="giftbox-x inline-flex h-11 w-11 items-center justify-center rounded-full text-paper/70">
          <Close size={20} />
        </button>
      )}
    </div>,
    document.body,
  );
}

"use client";

import { startTransition, useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChantMark } from "@/components/player/ChantMark";
import { ScreenEnd, type ScreenEndProps } from "@/components/prayers/screen/ScreenEnd";
import { bandOf, groundStyle } from "@/components/prayers/screen/ground";
import { useOverThis, usePrayerAsked } from "@/components/prayers/screen/over";
import { useScreenMove } from "@/components/prayers/screen/useScreenMove";
import { useLitLine } from "@/components/prayers/service/useLitLine";
import { usePassedSteps } from "@/components/prayers/service/usePassedSteps";
import { useSpaceKey, useSpaceOpens } from "@/components/prayers/service/useSpaceKey";
import { cn } from "@/lib/cn";
import { isNativeClient } from "@/lib/platform/native";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { lineAt } from "@/lib/prayers/easyScroll";
import { headSize, type HeadIcon } from "@/lib/prayers/headIcon";
import { askedBy } from "@/lib/prayers/screenDoors";
import { openHere, prayerAt, prayerCame, prayerClosed, prayerOpened, type Place } from "@/lib/prayers/screenHistory";
import { AT_START_PX, beginsAt } from "@/lib/prayers/screenMove";
import { prayerGone } from "@/lib/prayers/screenOver";
import { useEscape } from "@/lib/ui/escape";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { useReducedMotion } from "@/lib/ui/motion";
import { lockBodyScroll, setOverlayOpen, sheetLeaves, sheetRises, unlockBodyScroll } from "@/lib/ui/overlay";
import { HAIR_PX, LIT_AT, goToReadingPlace, placeIn, screenScroll, type Scroll } from "@/lib/ui/readingPlace";
import { handTicks } from "@/lib/ui/scrollTicks";
import { useIsoLayoutEffect } from "@/lib/ui/useIsoLayoutEffect";

import "@/components/prayers/prayer-pages.css";

/**
 * The prayer that was open as its reader was drawn anew: a rule is drawn again when its words in the reader's language, or
 * its modern English, arrive (RuleInReadersLanguage.tsx), and it must stand open still. Taken by the very next one drawn.
 */
let handedOver: { rule: string; at: number } | null = null;
const HAND_OVER_MS = 1500;

/**
 * Over Today only its first prayers are drawn before the tap, as many as fill the screen, and the rest once it stands. They
 * come by this many (fill): four fill a phone for the morning and the evening, two for the long ones. And each piece of that
 * work has a moment of its own, so Today never waits long for one: drawn asleep, then laid out, then two more.
 */
const FEW = 2;

/** The words have come to rest when nothing has moved them for so long. */
const REST_MS = 400;

export type PrayerScreenHandle = {
  /** Opens the prayer at its beginning. */
  open: () => void;
};

/**
 * THE PRAYER, IN A SCREEN OF ITS OWN (2.1, his note 83 of 2026-12-28, on build 121: "rather then making begin do a small
 * scroll down. make a nice smooth animation when you click begin and it makes a dedicated pop up to start the prayer rather
 * then a all in one page scroll screen"; the design C, "only the words", his pick of the same day). The plan, its pictures
 * and the reasons: docs/plans/v2.1/prayer-screen/.
 *
 * It stands over whatever page is there, as the player does: a state, not an address. In a prayer's own page it is part of
 * the page, so the words are in the page's HTML, closed and unseen; it is never drawn through a portal, which would write
 * nothing there. The words are laid out before the tap, their first line lit and in its place, so the tap only moves them.
 *
 * Inside there is nothing but the prayer: a way out, its name, the chant's mark. The line over the middle is lit and the rest
 * stands back, as on the page (service/useLitLine.ts), read here from this screen's own scroll. No count, no place kept:
 * Begin always begins, and only the way back from another page finds the line (keepPlace). The end is ScreenEnd.tsx.
 *
 * Over Today or Prayers it is drawn apart from any page (OverPage.tsx), its first screen laid out before the tap (FEW).
 *
 * It closes by the arrow, a pull down from the top of the words, the phone's Back, Escape, or Done at the end: one movement,
 * the opening's own the other way, back to the page as it was left.
 */
export function PrayerScreen({
  ref,
  ruleId,
  href,
  first,
  title,
  ready,
  onPassed,
  icon,
  end,
  before,
  prayers,
}: {
  ref?: Ref<PrayerScreenHandle>;
  ruleId: string;
  /** The address of the prayer's own page. */
  href: string;
  /** The prayer it begins with. */
  first: string | undefined;
  title: string;
  /** The day's marks are known. */
  ready: boolean;
  onPassed: (id: string) => void;
  /** The icon at the head of the prayer's page. */
  icon: HeadIcon;
  end: Omit<ScreenEndProps, "scroll" | "onDone">;
  /** What stands over the first prayer (the Hours' line on bowing). */
  before?: ReactNode;
  /** Its prayers, each with its key: made by the reader, so drawing the screen anew draws none of them again. */
  prayers: ReactNode[];
}) {
  const { t } = useTranslate();
  const over = useOverThis();
  const asking = usePrayerAsked();
  const reduced = useReducedMotion();
  const [up, setUp] = useState(false);
  const [drawn, setDrawn] = useState(false);
  /** The movement has ended and the prayer stands. */
  const [settled, setSettled] = useState(false);
  /** The end stands before the reader: the icon comes back, and the bar goes. */
  const [atEnd, setAtEnd] = useState(false);
  /** Over another page it is drawn asleep, neither styled nor laid out (app/globals.css), until the device has a moment. */
  const [awake, setAwake] = useState(!over);
  /** How many of its prayers are drawn, over another page, until it stands (FEW). Null: every one. */
  const [some, setSome] = useState<number | null>(over && prayers.length > FEW ? FEW : null);
  // One that opens further down needs the words above it too.
  const few = asking?.at.step ? null : some;
  const many = prayers.length;
  /** The screen's own scroll, made anew at each opening: the marks and the clicks of the last prayer are not this one's. */
  const [scroll, setScroll] = useState<Scroll | null>(null);

  const screen = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const edges = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const lead = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLElement>(null);

  const from = useRef<HTMLElement | null>(null);
  const startsUp = useRef(false);
  const startAt = useRef<Place>({});
  const isUp = useRef(false);
  const stands = useRef(false);
  /** How far down its scroll the beginning is: on a short screen the first line stands under a long name and its rubric. */
  const home = useRef(0);
  const answered = useRef(0);
  /** Begin's own click has yet to come. */
  const arrives = useRef(false);

  const band = useCallback((height: number) => {
    const el = bar.current;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    // The phone's own room at the foot, as the stylesheet has it.
    const footRoom = body.current ? parseFloat(getComputedStyle(body.current).scrollPaddingBottom) || 0 : 0;
    return bandOf(height, { barFoot: el ? el.offsetTop + el.offsetHeight : 0, rem, footRoom });
  }, []);

  /**
   * The words set at their beginning: the first line over the middle, with nothing above it to scroll to; lower, where what
   * stands before the first prayer needs the room (beginsAt). Or at the prayer the address names, or with the line the
   * reader was at where it stood.
   */
  const toStart = useCallback(() => {
    const el = body.current;
    const all = article.current;
    if (!el || !all || !lead.current) return;
    const own = screenScroll(el, band);
    const line = (id: string | undefined, n = 0) => {
      const step = id ? all.querySelector(`[data-step]#${CSS.escape(id)}`) : null;
      return step?.querySelectorAll("[data-line]")[n] ?? step;
    };
    const opening = line(first) ?? all.querySelector("[data-line]");
    const height = el.clientHeight;
    const seen = band(height);
    const above = opening ? opening.getBoundingClientRect().top - lead.current.getBoundingClientRect().bottom : 0;
    const room = placeIn(seen, LIT_AT) - HAIR_PX - above;
    const begins = beginsAt(seen.top, room);
    lead.current.style.height = `${begins.lead}px`;
    home.current = begins.home;
    const at = startAt.current;
    const to = line(at.step, at.line);
    if (to && at.top !== undefined) own.go(own.y() + own.spanOf(to).top - at.top, "auto");
    else if (to) goToReadingPlace(to, { align: "top", smooth: false, scroll: own });
    else own.go(begins.home, "auto");
  }, [band, first]);

  // Closed, the words wait at their beginning. After the last opening's own listeners have gone (the effects below run
  // first as they leave), so nothing is marked and nothing clicks as they go back.
  const open = useCallback(
    (at: Place = {}) => {
      const { step } = at;
      // Before anything moves.
      prayerOpened(href, step);
      const had = document.activeElement;
      if (!screen.current?.contains(had)) from.current = had instanceof HTMLElement ? had : null;
      startAt.current = at;
      arrives.current = !startsUp.current;
      // The icon comes back at the end where it stands on the page under this screen, to the pixel, so closing moves nothing:
      // a prayer's page, Your rule, the middle of the day's three. Where it stands at one side there, or is partly out of
      // sight, or there is none, it has the screen's own place (components/prayers/prayer-pages.css).
      const there = [...document.querySelectorAll("img[data-prayer-icon]")].find((img) => img.getAttribute("src") === icon.src)?.getBoundingClientRect();
      const same = there && there.top >= 0 && there.height > 120 && Math.abs(there.left + there.width / 2 - document.documentElement.clientWidth / 2) < 2;
      for (const [name, px] of [["--icon-h", there?.height], ["--icon-foot", there?.bottom]] as const) {
        if (same) screen.current?.style.setProperty(name, `${px}px`);
        else screen.current?.style.removeProperty(name);
      }
      if (step) setScroll(null);
      // Not laid out yet, where the tap came before the prayer (OverPage.tsx).
      screen.current?.removeAttribute("data-asleep");
      setAwake(true);
      if (step || !lead.current?.style.height) toStart();
      setAtEnd(false);
      setDrawn(true);
      setUp(true);
    },
    [href, icon.src, toStart],
  );
  const close = useCallback(() => setUp(false), []);
  useImperativeHandle(ref, () => ({ open: () => open() }), [open]);

  // Opened by the address (a Begin tapped before Today had woken, a prayer kept in Saved, one of Your rule), open still as the
  // reader comes back to it, or drawn anew while it was open: it stands there from the first frame. The address forgets
  // what it asked for, so going back to this page later opens the page.
  useIsoLayoutEffect(() => {
    const again = handedOver?.rule === ruleId && performance.now() - handedOver.at < HAND_OVER_MS;
    handedOver = null;
    if (over) {
      stands.current = again;
      return;
    }
    const mine = () => {
      const here = openHere();
      return here?.href === href ? here : null;
    };
    /** The prayer the address names, or the one that holds what it names. */
    const asked = () =>
      askedBy(window.location.hash, (id) => article.current?.querySelector(`#${CSS.escape(id)}`)?.closest("[data-step]")?.id);
    const openAsked = (tapped: boolean) => {
      const step = asked();
      if (step === undefined) return false;
      prayerCame(href, step ?? undefined, tapped);
      startsUp.current = !tapped;
      // A page opened at a # is not put at its top by the app, and this one asks for no place on the page.
      if (!tapped) window.scrollTo(0, 0);
      open({ step: step ?? undefined });
      return true;
    };
    if (!openAsked(false)) {
      const still = mine();
      if (still || again) {
        startsUp.current = true;
        open(still ?? undefined);
      }
    }
    // A row tapped on this very page, whose entry is the open prayer's and goes as it closes.
    const changed = () => openAsked(true);
    // Forward, to a prayer Back has closed.
    const stepped = () => {
      const still = mine();
      if (!isUp.current && still) open(still);
    };
    window.addEventListener("hashchange", changed);
    window.addEventListener("popstate", stepped);
    return () => {
      window.removeEventListener("hashchange", changed);
      window.removeEventListener("popstate", stepped);
    };
    // Once, as it is drawn: the rule and its prayers are its key.
  }, []);

  // Over another page it waits until that page's Begin asks, once for each asking.
  useIsoLayoutEffect(() => {
    if (!asking || answered.current === asking.n) return;
    answered.current = asking.n;
    startsUp.current = stands.current || asking.still;
    stands.current = false;
    open(asking.at);
  }, [asking, open]);

  useEffect(() => {
    if (awake) return;
    const wake = () => setAwake(true);
    if (typeof window.requestIdleCallback !== "function") {
      const id = window.setTimeout(wake, 200);
      return () => window.clearTimeout(id);
    }
    const id = window.requestIdleCallback(wake, { timeout: 1000 });
    return () => window.cancelIdleCallback(id);
  }, [awake]);

  useIsoLayoutEffect(() => {
    isUp.current = up;
  }, [up]);
  useIsoLayoutEffect(
    () => () => {
      if (isUp.current) handedOver = { rule: ruleId, at: performance.now() };
    },
    [ruleId],
  );

  const way = useCallback(() => {
    const el = body.current;
    const height = el?.clientHeight ?? 1;
    const rest = lead.current ? lead.current.offsetHeight - (el?.scrollTop ?? 0) : 0;
    const top = Math.max(height * 0.1, Math.min(height * 0.5, rest));
    const soft = height * 0.2;
    const veiled = veil.current ? getComputedStyle(veil.current).display !== "none" : false;
    if (veil.current) veil.current.style.top = `${Math.round(top - soft)}px`;
    // Down the prayer a line or more, or at its end: no pull starts there, and the words need not leave the screen to be gone.
    if ((el?.scrollTop ?? 0) > home.current + AT_START_PX) return { travel: Math.round(height * 0.3), veiled, amid: true };
    // From wholly under the screen: the soft edge of the dark first, or on a look the words' own first line.
    return { travel: Math.round(height - (veiled ? top - soft : top)), veiled, amid: false };
  }, []);

  useScreenMove({
    up,
    drawn,
    reduced,
    screenRef: screen,
    groundRef: ground,
    wordsRef: words,
    edgesRef: edges,
    barRef: bar,
    scrollerRef: body,
    homeRef: home,
    startsUpRef: startsUp,
    way,
    onClose: close,
    onStay: () => setUp(true),
    onUp: () => {
      setSettled(true);
      startTransition(() => setSome(null));
      // The first line has come to its place: the click it always had, as Begin scrolled it there (useLitLine.ts).
      if (!arrives.current) return;
      arrives.current = false;
      const click = handTicks();
      click.tick();
      click.end();
    },
    onGone: () => {
      setDrawn(false);
      setScroll(null);
      startAt.current = {};
      prayerClosed();
      if (asking) prayerGone(asking.n);
    },
  });

  useLitLine(article, scroll);
  usePassedSteps(article, onPassed, { ready, scroll: up ? scroll : null });
  useSpaceKey(article, up ? scroll : null);
  useSpaceOpens(() => open(), !drawn && !over);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (scroll || !awake || !body.current) return;
    // Also as it opens at one of its prayers: the router has just brought that prayer to the top, for its #.
    toStart();
    setScroll(screenScroll(body.current, band));
  }, [scroll, drawn, awake, band, toStart]);
  useEffect(() => {
    if (!up) setSettled(false);
  }, [up]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // As many more as the words need to reach the screen's foot from where they begin. Asked once those before are laid out.
  const fill = useCallback(() => {
    if ((lead.current?.offsetHeight ?? 0) + (article.current?.offsetHeight ?? 0) >= (body.current?.clientHeight ?? 0)) return;
    setSome((n) => (n === null || n + FEW >= many ? null : n + FEW));
  }, [many]);

  // Its letters made larger, its names come from the device, the screen turned: closed, it is set at its beginning again;
  // open, only the room above the words follows, and the line being prayed stays under the eye.
  useEffect(() => {
    const el = body.current;
    const all = article.current;
    if (!awake || !el || !all || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => {
      if (isUp.current) return;
      toStart();
      fill();
    });
    watch.observe(all);
    watch.observe(el);
    return () => watch.disconnect();
  }, [awake, toStart, fill]);

  // The end is reached when the last words have gone up out of sight.
  useEffect(() => {
    const el = body.current;
    if (!drawn || !scroll || !el) return;
    const check = () => {
      const last = el.querySelector<HTMLElement>("[data-screen-end]");
      if (!last) return;
      const top = scroll.spanOf(last).top / Math.max(1, el.clientHeight);
      setAtEnd(top <= 0.1 && top > -0.12);
    };
    check();
    return scroll.onScroll(check);
  }, [drawn, scroll]);

  // Where the reader is, for the way back from another page (lib/prayers/screenHistory.ts): the line being prayed, and
  // where it stands on the screen. Asked as the words come to rest, never while they move.
  const keepPlace = useCallback(() => {
    const el = body.current;
    const all = article.current;
    if (!isUp.current || !el || !all) return;
    if (Math.abs(el.scrollTop - home.current) <= 1) return prayerAt(href, {});
    const own = screenScroll(el, band);
    const lines = [...all.querySelectorAll("[data-step] [data-line]")];
    const tops = lines.map((line) => own.spanOf(line).top);
    const at = Math.max(0, lineAt(tops, placeIn(own.band(), LIT_AT)));
    const step = lines[at]?.closest("[data-step]");
    if (step) prayerAt(href, { step: step.id, line: at - lines.findIndex((line) => step.contains(line)), top: Math.round(tops[at]) });
  }, [href, band]);
  useEffect(() => {
    if (!up || !scroll) return;
    let rest = window.setTimeout(keepPlace, REST_MS);
    const stop = scroll.onScroll(() => {
      window.clearTimeout(rest);
      rest = window.setTimeout(keepPlace, REST_MS);
    });
    return () => {
      stop();
      window.clearTimeout(rest);
    };
  }, [up, scroll, keepPlace]);

  // What stands behind goes as it rises, and comes back as it leaves, as behind a sheet (lib/ui/overlay.ts).
  useIsoLayoutEffect(() => {
    if (!drawn) return;
    lockBodyScroll();
    setOverlayOpen(true);
    return () => {
      unlockBodyScroll();
      setOverlayOpen(false);
    };
  }, [drawn]);
  useIsoLayoutEffect(() => {
    if (!drawn) return;
    return up ? sheetRises() : sheetLeaves();
  }, [up, drawn]);

  useEscape(up, close);
  useAndroidBack(up, close);

  // On the website Back closes it (lib/prayers/screenHistory.ts).
  useEffect(() => {
    if (!up || isNativeClient()) return;
    const stepped = () => {
      if (!openHere()) close();
    };
    window.addEventListener("popstate", stepped);
    return () => window.removeEventListener("popstate", stepped);
  }, [up, close]);

  // The way in is where the focus goes: the name of the prayer it opens at. And back to what opened it.
  useEffect(() => {
    if (!up) return;
    const id = startAt.current.step ?? first;
    if (id) article.current?.querySelector<HTMLElement>(`#${CSS.escape(`${id}-title`)}`)?.focus({ preventScroll: true });
    return () => from.current?.focus({ preventScroll: true });
  }, [up, first]);

  const keepFocus = (e: React.KeyboardEvent) => {
    const root = screen.current;
    if (e.key !== "Tab" || !root) return;
    const stops = focusablesIn(root).filter((el) => getComputedStyle(el).visibility !== "hidden");
    if (!stops.length) return;
    const here = stops.indexOf(document.activeElement as HTMLElement);
    // Between the stops the browser's own order holds; only the two ends turn back.
    const last = e.shiftKey ? 0 : stops.length - 1;
    if (here !== last) return;
    e.preventDefault();
    stops[nextIndex(stops.length, here, e.shiftKey)]?.focus();
  };

  // The guide on bowing, from an Hour: tapped before the words had come to rest.
  const leaving = (e: React.MouseEvent) => {
    if (e.target instanceof Element && e.target.closest("a[href]")) keepPlace();
  };

  return (
    <div
      ref={screen}
      data-prayer-screen=""
      data-cite={!over || drawn ? title : undefined}
      data-open={drawn ? "" : undefined}
      data-asleep={awake ? undefined : ""}
      data-at-end={atEnd ? "" : undefined}
      role={up ? "dialog" : undefined}
      aria-modal={up ? true : undefined}
      aria-label={up ? title : undefined}
      onKeyDown={keepFocus}
      onClickCapture={leaving}
      style={{ ...groundStyle(), "--h": headSize(icon).h } as CSSProperties}
      className="prayer-screen"
    >
      <div ref={ground} aria-hidden className="prayer-screen-ground" />
      <div ref={words} className="prayer-screen-words">
        {/* The soft dark that rises with the words on the plain palettes, so they never cross the page's own. */}
        <div ref={veil} aria-hidden className="prayer-screen-veil pointer-events-none" />
        <div ref={body} data-prayer-screen-body="" className="prayer-screen-body">
          <div ref={lead} aria-hidden className="h-[34svh]" />
          <article ref={article} data-prayer-reader className="relative mx-auto w-full max-w-[640px] px-5 md:px-8">
            {before}
            <div className="mt-1">{few === null ? prayers : prayers.slice(0, few)}</div>
            {few === null ? <ScreenEnd {...end} scroll={up ? scroll : null} onDone={close} /> : null}
          </article>
          {/* Where the rest of the words will stand. */}
          {few === null ? null : <div aria-hidden className="h-[100svh]" />}
        </div>
      </div>
      {/* Over the words, never a mask on what scrolls: the ground itself, where they come out of nothing and go again. */}
      <div ref={edges} aria-hidden className="prayer-screen-edges">
        <div className="prayer-screen-edge-top" />
        <div className="prayer-screen-edge-foot" />
        {/* The prayer's icon, which went into the dark as it opened, comes back at the end over the candle. Never behind a
            word: it comes once the last of them has gone. Brought in once the screen stands still. */}
        {drawn && (settled || atEnd) ? (
          // eslint-disable-next-line @next/next/no-img-element -- the app's own file, as the page's head draws it
          <img src={icon.src} alt="" width={icon.width} height={icon.height} decoding="async" className="prayer-screen-icon" />
        ) : null}
      </div>
      <div ref={bar} className="prayer-screen-bar">
        <div className="prayer-screen-bar-row">
          <button type="button" onClick={close} aria-label={t("common.close")} className={BAR_BUTTON}>
            <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <p className="min-w-0 flex-1 truncate text-center font-sans text-detail font-semibold text-paper/70">{title}</p>
          <ChantMark ready={settled} className={BAR_BUTTON} />
        </div>
      </div>
    </div>
  );
}

/** The player's own way out, in its own place (components/player/NowPlayingSheet.tsx). */
const BAR_BUTTON = cn(
  "tap-press grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper hover:bg-paper/[0.06]",
  "focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2",
);

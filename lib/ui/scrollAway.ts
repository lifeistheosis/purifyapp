import { useEffect } from "react";

import { prefersReducedMotion } from "@/lib/ui/motion";

/**
 * A page's own controls step away while the reader reads on, and come back
 * when they scroll up (1.8, the Bible reader as the owner's pick B of
 * round 2, "The page": "No bar at all, only two round buttons over the page
 * ... The floating pill comes back when you scroll up, with Listen";
 * Homebase/boards/purify-master/variants/02-bible).
 *
 * One attribute on <body> says the controls are away, and app/globals.css
 * does the rest ("The page: the Bible reader with no bar"): the round
 * buttons over the top of the page, the pill at its foot and, in the apps,
 * the tab bar leave together and come back together. Nothing renders while
 * the page scrolls: the attribute is written only when the answer changes.
 * On <body> and not on <html>, because the motion switch is on <html>, and
 * each reduced-motion escape needs it as an ancestor of the rule it quiets.
 *
 * The tab bar is every screen's, and steps away on the reader's alone (the
 * owner's "add everything we left out" of 2026-10-28, with his pick B of the
 * reader's buttons, r18/choose/4-bible-buttons): a second attribute on
 * <body>, SCREEN_ATTR, says the screen that watches is open, and the tab
 * bar's rules in globals.css are keyed on the two. Only that screen mounts
 * this hook (ChapterScreen), and both attributes go with it, so on any other
 * screen the tab bar is as it always was.
 *
 * The rule, and why:
 *  - Down, the reader is reading: after a run of AWAY_AFTER_PX one way, the
 *    controls go. A nudge of a few pixels is not reading on.
 *  - Up, they want something: after BACK_AFTER_PX the controls are back,
 *    sooner than they left, because the wish is felt at once.
 *  - At the top of the chapter they always show: the title and the buttons
 *    are one opening, as the design draws them. Not at its foot: the pill and
 *    its fade would lie over the last lines just as they are read, and the
 *    pager there offers the next chapter already.
 *  - Only the reader's own hand decides. A scroll the page makes by itself
 *    (a verse landed on from a link, a place given back on the way back, the
 *    reading kept in view while it is read aloud, the page moved back to its
 *    new end when the room at its foot shrinks) leaves the controls as they
 *    were, except at the top. A hand counts only when it moved after the
 *    page last moved itself (notePageMoved), so the tap on Listen does not
 *    lend the page's glide to the reading the reader's hand.
 *
 * The mini player steps aside by the same rule, on every page (1.8, the
 * owner's pick B of r3-05, "the small pill": components/prayers/
 * NowPlayingBar.tsx). It runs a watcher of its own, which answers as the
 * reader's does, so on the reader's screen the two leave and come back
 * together.
 */

/**
 * Down this far, one way, and the controls go: a few lines, so a small
 * scroll leaves them where they are (his word, 2026-11-09: "make it so that
 * you need to scroll just a little bit more"; it was 24, about one line).
 * Their pace, leaving and coming back, is app/globals.css's
 * --reader-away-duration and --reader-back-duration.
 */
export const AWAY_AFTER_PX = 80;
/**
 * Up this far and they are back. A thumb rolls back as it lifts, and by up to 8 px of roll the page went back 27: at 10
 * the bars rose after a drag though the reader read on (2026-12-28). A finger drawn down on purpose passes 32 at once.
 */
export const BACK_AFTER_PX = 32;
/** The top of the page, where they always show. */
export const TOP_PX = 64;
/** A scroll this long after the reader's hand last moved is the page's own. */
export const HAND_MS = 1200;
/** A scroll this soon after the page's foot moved is the page's own. */
export const FOOT_SETTLE_MS = 300;

/** Away or not, how far the reader has gone the one way, and from where. */
export type Away = { away: boolean; run: number; y: number };

/**
 * The next answer, from the last one and where the page is now. `byHand` is
 * whether the reader's hand moved it.
 */
export function stepAway(prev: Away, y: number, byHand: boolean): Away {
  if (y <= TOP_PX) return { away: false, run: 0, y };
  if (!byHand) return { away: prev.away, run: 0, y };
  const dy = y - prev.y;
  if (dy === 0) return prev;
  // The run is how far the reader has gone one way; a turn starts it again.
  const run = prev.run !== 0 && Math.sign(dy) === Math.sign(prev.run) ? prev.run + dy : dy;
  const away = run >= AWAY_AFTER_PX ? true : run <= -BACK_AFTER_PX ? false : prev.away;
  return { away, run, y };
}

/** What a reader's own hand on the page sends: a finger, a wheel, a press, a key. */
const HANDS = ["touchstart", "touchmove", "wheel", "pointerdown", "keydown"] as const;

/** Until when every scroll is the page's own, whoever's hand is on the glass. */
let footSettlesAt = -Infinity;

/** When the page last moved itself (notePageMoved). */
let pageMovedAt = -Infinity;

/**
 * Says the page is moving itself (lib/ui/readingPlace.ts, goToReadingPlace):
 * to the paragraph being read aloud, a verse a link landed on, a place given
 * back. A scroll counts as the reader's only when their hand moved after it.
 * Listen's tap is a hand on the glass, and the page's glide to the paragraph
 * being read, inside HAND_MS of it, read as the reader reading on: on an
 * event the dock drew in the moment Listen was tapped (build 98 note 2,
 * Updates 98g's walk). Now it stays at rest until the reader reads on.
 */
export function notePageMoved(): void {
  pageMovedAt = performance.now();
}

/**
 * Says the room the page keeps at its foot has just changed: the mini player
 * came, went, drew in or came back (app/globals.css, --now-playing-h). Where
 * the room shrinks at the very end of a page, the browser moves the page back
 * to its new end, and that move reads as the reader scrolling up: the mini
 * player would come straight back each time it drew in there, and on the
 * Bible's page the reader's own controls with it. For FOOT_SETTLE_MS from
 * now, every watcher counts a scroll as the page's own.
 */
export function noteFootMoved(): void {
  footSettlesAt = performance.now() + FOOT_SETTLE_MS;
}

/** Watches the window's scroll and says when the answer changes. Answers the way to stop. */
export function watchScrollAway(onChange: (away: boolean) => void): () => void {
  let state: Away = { away: false, run: 0, y: window.scrollY };
  let hand = -Infinity;
  let raf = 0;
  const check = () => {
    raf = 0;
    const now = performance.now();
    const byHand = now - hand <= HAND_MS && hand > pageMovedAt && now >= footSettlesAt;
    const next = stepAway(state, window.scrollY, byHand);
    if (next.away !== state.away) onChange(next.away);
    state = next;
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(check);
  };
  const touched = () => {
    hand = performance.now();
  };
  const passive = { passive: true } as const;
  window.addEventListener("scroll", onScroll, passive);
  for (const type of HANDS) window.addEventListener(type, touched, passive);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", onScroll);
    for (const type of HANDS) window.removeEventListener(type, touched);
  };
}

/** The attribute on <body> that says the page's controls are away. */
export const AWAY_ATTR = "data-reader-away";

/**
 * The attribute on <body> that says the screen whose controls step away is
 * open: the tab bar, which is every screen's, takes its way of leaving and
 * coming back from it, there and nowhere else.
 */
export const SCREEN_ATTR = "data-reader-screen";

/**
 * Mounted once by the screen whose controls step away. The attributes go
 * with the screen, so the next screen opens with its controls, and the tab
 * bar, in sight.
 */
export function useScrollAway(): void {
  useEffect(() => {
    const body = document.body;
    body.setAttribute(SCREEN_ATTR, "");
    const stop = watchScrollAway((away) => {
      if (away) body.setAttribute(AWAY_ATTR, "");
      else body.removeAttribute(AWAY_ATTR);
    });
    return () => {
      stop();
      body.removeAttribute(AWAY_ATTR);
      body.removeAttribute(SCREEN_ATTR);
    };
  }, []);
}

/**
 * The bars step aside on every long page in the apps (2.1, round 12, 20, his yes of 2026-12-20, "as
 * recommended"): on a long page the tab bar and the top bar slide away as the reader scrolls down, in the house
 * motion; they come back at the first scroll up, a tap at the top of the screen and the end of the page; a short
 * page never hides them; reduced motion keeps them still. Round 6's yes did it for the reader alone, whose screens
 * keep their own rule (useScrollAway, above): this one stands down while such a screen is open.
 *
 * Its own attributes on <body>, BARS_SCREEN_ATTR while it watches and BARS_AWAY_ATTR while the bars are away, and
 * its own rules in app/globals.css ("The bars step aside on every long page"): the tab bar sinks and fades as the
 * reader's does, and the top bar rises under the strip that stays over the status bar. What stands on the tab bar
 * goes down to the foot with it and comes back up with it (his note 52): the same rules say what that is.
 *
 * A page that pins a row of its own under the top bar (a saint's doors, an era's name, a step of a walk) keeps that
 * bar, and only the foot steps aside: without it the row hung under nothing, the page passing above it (found with his
 * note 51, 2026-12-25). Each such row says so, UNDER_BAR_ATTR, and BARS_AWAY_ATTR says which: "all", or "foot".
 */
export const BARS_SCREEN_ATTR = "data-bars-screen";
export const BARS_AWAY_ATTR = "data-bars-away";
/** On a row its page pins right under the top bar. */
export const UNDER_BAR_ATTR = "data-under-bar";
/** A page that scrolls less than one more screen is short: its bars never leave. */
export const LONG_PAGE_SCREENS = 1;
/** This near the page's end the bars are back: the reader has come to its foot, where its last doors are. */
export const END_PX = 24;
/** A tap this near the top of the screen brings the bars back. */
export const TOP_TAP_PX = 72;

/** The next answer for the bars: as the reader's controls, but never on a short page, and back at the end. */
export function stepBars(prev: Away, y: number, byHand: boolean, room: number, screen: number): Away {
  if (room < screen * LONG_PAGE_SCREENS) return { away: false, run: 0, y };
  if (y >= room - END_PX) return { away: false, run: 0, y };
  return stepAway(prev, y, byHand);
}

/** Which bars go: all of them, or the foot's alone where a row this device draws is pinned under the top one. */
export function barsThatGo(): "all" | "foot" {
  return [...document.querySelectorAll(`[${UNDER_BAR_ATTR}]`)].some((row) => row.getClientRects().length > 0) ? "foot" : "all";
}

/** Is a keyboard's focus in the tab bar? It stays in sight then (app/globals.css), and so must what stands on it. */
function keyedTabBar(): boolean {
  const at = document.activeElement;
  try {
    return !!at?.closest("[data-tab-bar]") && at.matches(":focus-visible");
  } catch {
    // A web view that cannot read :focus-visible draws no such focus either.
    return false;
  }
}

/**
 * Mounted once, by the apps' tab bar (components/nav/MobileTabBar.tsx), with the page's address: each page opens
 * with its bars in sight.
 */
export function useBarsAway(path: string): void {
  useEffect(() => {
    const body = document.body;
    body.setAttribute(BARS_SCREEN_ATTR, "");
    let state: Away = { away: false, run: 0, y: window.scrollY };
    let hand = -Infinity;
    let raf = 0;
    const show = (away: boolean) => {
      if (away) body.setAttribute(BARS_AWAY_ATTR, barsThatGo());
      else body.removeAttribute(BARS_AWAY_ATTR);
    };
    const back = () => {
      if (state.away) show(false);
      state = { away: false, run: 0, y: window.scrollY };
    };
    const check = () => {
      raf = 0;
      // A reader's screen keeps its own rule, and with motion reduced the bars stay still.
      if (body.hasAttribute(SCREEN_ATTR) || prefersReducedMotion()) return back();
      const now = performance.now();
      const byHand = now - hand <= HAND_MS && hand > pageMovedAt && now >= footSettlesAt;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const next = stepBars(state, window.scrollY, byHand, room, window.innerHeight);
      if (next.away && !state.away && keyedTabBar()) return back();
      if (next.away !== state.away) show(next.away);
      state = next;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const touched = () => {
      hand = performance.now();
    };
    // A tap at the top of the screen, where the top bar stood, brings them back.
    const tapped = (event: PointerEvent) => {
      touched();
      if (state.away && event.clientY <= TOP_TAP_PX) back();
    };
    const passive = { passive: true } as const;
    window.addEventListener("scroll", onScroll, passive);
    for (const type of HANDS) if (type !== "pointerdown") window.addEventListener(type, touched, passive);
    window.addEventListener("pointerdown", tapped, passive);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      for (const type of HANDS) if (type !== "pointerdown") window.removeEventListener(type, touched);
      window.removeEventListener("pointerdown", tapped);
      body.removeAttribute(BARS_AWAY_ATTR);
      body.removeAttribute(BARS_SCREEN_ATTR);
    };
  }, [path]);
}

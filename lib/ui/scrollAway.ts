import { useEffect } from "react";

import { followDraw, nearerEnd, REST_MS, stepFollow, type Follow } from "@/lib/ui/followFinger";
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
 *  - Down and up, they go with the finger, at one pace both ways, and finish
 *    at the nearer end when it lets go (2.1, N22; lib/ui/followFinger.ts, and
 *    how far, how fast). A nudge of a few pixels is not reading on, and a
 *    thumb's roll as it lifts is not a wish.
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
 * With motion reduced nothing follows a finger: the controls are there or not.
 * Down this far, one way, and they go: a few lines, so a small scroll leaves
 * them where they are.
 */
export const AWAY_AFTER_PX = 80;
/**
 * And up this far they are back. A thumb rolls back as it lifts, and by up to 8 px of roll the page went back 27: at 10
 * the bars rose after a drag though the reader read on (2026-12-28). A finger drawn down on purpose passes 32 at once.
 */
export const BACK_AFTER_PX = 32;
/** The top of the page, where they always show. */
export const TOP_PX = 24;
/** A scroll this long after the reader's hand last moved is the page's own. */
export const HAND_MS = 1200;
/** A scroll this soon after the page's foot moved is the page's own. */
export const FOOT_SETTLE_MS = 300;

/** Away or not, how far the reader has gone the one way, and from where. */
export type Away = { away: boolean; run: number; y: number };

/**
 * With motion reduced: the next answer, from the last one and where the page
 * is now. `byHand` is whether the reader's hand moved it.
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

/** What a watcher is told beside the turn itself (lib/ui/followFinger.ts): past the middle of the way, and at either end. */
type Told = { rest?: (away: boolean) => void; half?: (past: boolean) => void };

/** What a watcher may say of this moment: the controls stand in sight, whatever the finger does; or nothing. */
type Say = "show" | null;

/**
 * Watches the window's scroll, and takes what steps aside with the finger.
 * `turn` draws it in sight or away, `half` is told when it is past the middle
 * of the way and `rest` when it has come to either end, `say` may hold it in sight. Answers the way to stop, the way to
 * bring everything back, and the way to have it there at once.
 */
function watch(
  turn: ((away: boolean) => void) | null,
  { rest, half, say }: Told & { say?: (y: number, setsOut: boolean) => Say } = {},
): { stop: () => void; back: () => void; stand: () => void } {
  const drawn = followDraw(turn, { rest, half });
  let want: Follow = { p: 0, run: 0, y: window.scrollY };
  // With motion reduced: there or not, and nothing between.
  let still: Away = { away: false, run: 0, y: window.scrollY };
  let hand = -Infinity;
  let fingers = 0;
  let moved = false;
  let movedAt = -Infinity;
  let last = 0;
  let raf = 0;
  const next = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const frame = () => {
    raf = 0;
    const now = performance.now();
    const y = window.scrollY;
    const byHand = now - hand <= HAND_MS && hand > pageMovedAt && now >= footSettlesAt;
    const said = say?.(y, want.p <= 0 && !drawn.away()) ?? null;
    if (prefersReducedMotion()) {
      moved = false;
      const was = drawn.away();
      still = said ? { away: false, run: 0, y } : stepAway({ ...still, away: was }, y, byHand);
      want = { p: still.away ? 1 : 0, run: 0, y };
      // At once: the stylesheet moves nothing, and no frame is drawn between.
      if (still.away !== was) drawn.jump(still.away ? 1 : 0);
      return;
    }
    if (said) want = { p: 0, run: 0, y };
    else if (moved) want = stepFollow(want, y, byHand, TOP_PX);
    // Let go half way, they finish at the nearer end.
    if (!fingers && now - movedAt > REST_MS && want.p > 0 && want.p < 1) want = { ...want, p: nearerEnd(want.p), run: 0 };
    moved = false;
    const more = drawn.step(want.p, last ? now - last : 16);
    last = now;
    if (more || (want.p > 0 && want.p < 1)) next();
    else last = 0;
  };
  const onScroll = () => {
    moved = true;
    movedAt = performance.now();
    next();
  };
  const touched = () => {
    hand = performance.now();
  };
  const count = (event?: Event) => {
    fingers = (event as TouchEvent | undefined)?.touches?.length ?? 0;
  };
  const down = (event?: Event) => {
    touched();
    count(event);
  };
  // A page at rest under a finger that lifts has been still already: half the wait is enough.
  const up = (event?: Event) => {
    count(event);
    movedAt = Math.max(movedAt, performance.now() - REST_MS / 2);
  };
  const passive = { passive: true } as const;
  window.addEventListener("scroll", onScroll, passive);
  for (const type of HANDS) window.addEventListener(type, type === "touchstart" ? down : touched, passive);
  window.addEventListener("touchend", up, passive);
  window.addEventListener("touchcancel", up, passive);
  return {
    stop: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      for (const type of HANDS) window.removeEventListener(type, type === "touchstart" ? down : touched);
      window.removeEventListener("touchend", up);
      window.removeEventListener("touchcancel", up);
      drawn.drop();
    },
    back: () => {
      want = { p: 0, run: 0, y: window.scrollY };
      next();
    },
    stand: () => {
      want = { p: 0, run: 0, y: window.scrollY };
      still = { away: false, run: 0, y: window.scrollY };
      moved = false;
      drawn.jump(0);
    },
  };
}

/**
 * Watches the window's scroll and says when what steps aside turns: `onTurn`
 * as it sets out, either way (lib/ui/followFinger.ts holds the movements the
 * turn starts, and moves them with the finger), `half` past the middle of the
 * way, for what goes by itself, and `rest` at the end of it. Null where
 * nothing follows. Answers the way to stop.
 */
export function watchScrollAway(onTurn: ((away: boolean) => void) | null, told?: Told): () => void {
  return watch(onTurn, told).stop;
}

/** The attribute on <body> that says the page's controls are away: they turn once the bars are past half way. */
export const AWAY_ATTR = "data-reader-away";

/** The attribute on <body> that says the bars have set out: what follows the finger there, the tab bar and what stands on it. */
export const GOING_ATTR = "data-reader-going";

/**
 * The attribute on <body> that says the screen whose controls step away is
 * open: the tab bar, which is every screen's, takes its way of leaving and
 * coming back from it, there and nowhere else.
 */
export const SCREEN_ATTR = "data-reader-screen";

/** How the open screen's controls are brought back (useScrollAway); nothing where no such screen is open. */
let bringBack: (() => void) | null = null;
/** And how they are had there at once. */
let standBack: (() => void) | null = null;

/**
 * Brings the controls back where the page has moved itself to a beginning: a chapter that stands inside a long part (N24)
 * opens with its controls in sight, as the top of a page does, though the reader had gone down the page before.
 */
export function showControls(): void {
  bringBack?.();
}

/**
 * Says the reader has left Focus (components/reader/ReaderPrefs.tsx): every bar stands in sight at once, the screen's own
 * and the apps'. They had read on in Focus, so the bars were away as it ended, and nothing stood on the page until it was
 * pulled down. The text that shifts as the bars take their room is the page's doing, not the reader's hand.
 */
export function focusLeft(): void {
  barsInSight();
  standBack?.();
}

/**
 * Mounted once by the screen whose controls step away. The attributes go
 * with the screen, so the next screen opens with its controls, and the tab
 * bar, in sight.
 */
export function useScrollAway(): void {
  useEffect(() => {
    const body = document.body;
    body.setAttribute(SCREEN_ATTR, "");
    const { stop, back, stand } = watch((away) => void body.toggleAttribute(GOING_ATTR, away), { half: (past) => void body.toggleAttribute(AWAY_ATTR, past) });
    bringBack = back;
    standBack = stand;
    return () => {
      stop();
      if (bringBack === back) bringBack = null;
      if (standBack === stand) standBack = null;
      body.removeAttribute(GOING_ATTR);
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

/** Where the bars stand in sight whatever the finger does: on a short page, and at a long one's end. */
export function barsStay(y: number, room: number, screen: number): boolean {
  return room < screen * LONG_PAGE_SCREENS || y >= room - END_PX;
}

/**
 * The screens his word names as the ones whose bars always stay (2.1, N22: "always stay on short pages, like Settings
 * and Profile"). They are short on his phone; on one of 360 by 640, or with the phone's largest letters, Settings
 * scrolls more than a screen. So they say it by name: Settings and each part of it, You, and Profile.
 */
export function keepsBars(path: string): boolean {
  return /^\/settings(?:\/|$)/.test(path) || /^\/account(?:\/profile)?\/?$/.test(path);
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

/** The bars' own watcher while it runs, for a page that opens inside one address (barsInSight). */
let standBars: (() => void) | null = null;

/**
 * Says a page has opened, or come back, inside one address: a post over Community's feed (2.1, his note 44). Its bars
 * stand in sight at once, as on every page that opens, for the watcher starts anew with the address alone. And where the
 * page then goes, to its top or to the reader's place, is its own doing: the tap that opened it lends it no hand, or the
 * bars left by themselves as the feed came back.
 */
export function barsInSight(): void {
  notePageMoved();
  standBars?.();
}

/**
 * Mounted once, by the apps' tab bar (components/nav/MobileTabBar.tsx), with the page's address: each page opens
 * with its bars in sight.
 */
export function useBarsAway(path: string): void {
  useEffect(() => {
    const body = document.body;
    body.setAttribute(BARS_SCREEN_ATTR, "");
    const keeps = keepsBars(path);
    const { stop, back, stand } = watch(
      (away) => {
        if (away) body.setAttribute(BARS_AWAY_ATTR, barsThatGo());
        else body.removeAttribute(BARS_AWAY_ATTR);
      },
      {
        say: (y, setsOut) => {
          // A reader's screen keeps its own rule, and with motion reduced the bars stay still.
          if (body.hasAttribute(SCREEN_ATTR) || prefersReducedMotion()) return "show";
          if (keeps || barsStay(y, document.documentElement.scrollHeight - window.innerHeight, window.innerHeight)) return "show";
          return setsOut && keyedTabBar() ? "show" : null;
        },
      },
    );
    // A tap at the top of the screen, where the top bar stood, brings them back.
    const tapped = (event: PointerEvent) => {
      if (body.hasAttribute(BARS_AWAY_ATTR) && event.clientY <= TOP_TAP_PX) back();
    };
    window.addEventListener("pointerdown", tapped, { passive: true });
    standBars = stand;
    return () => {
      if (standBars === stand) standBars = null;
      stop();
      window.removeEventListener("pointerdown", tapped);
      body.removeAttribute(BARS_AWAY_ATTR);
      body.removeAttribute(BARS_SCREEN_ATTR);
    };
  }, [path]);
}

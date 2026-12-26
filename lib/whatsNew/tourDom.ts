// The tour on the page (1.8; the engine mended for the owner's note 51 of
// build 85, "laggy and buggy ... certain parts where it doesn't even show";
// made smaller for 2.1, with nothing darkened and nothing lit): finding a
// stop's element, when to give up on it, how far the page moves, and where the
// red outline stands on it. The geometry and the rules are pure and tested
// (lib/whatsNew/__tests__/tourDom.test.ts); the measuring is apart from them,
// and called from effects, observers and handlers only, never while rendering.
//
//   - THE STAGE. What is outlined stays between the page's top bar
//     (lib/ui/readingPlace.ts, the band; a bar that holds the element itself
//     is left out) and the tour's own bar at the foot, which never covers what
//     it speaks of.
//   - THE MOVE. The page brings the element to the stage's reading place, the
//     house standard, and only when it is not in its middle already; one too
//     tall for the stage starts near its top.
//   - THE WAIT. A stop waits for its page, not for a clock: while the page is
//     still arriving (a skeleton, its parts drawn one after another) it waits;
//     only a page that has settled without the element, or one that never
//     settles, passes the stop over.
//   - THE OUTLINE. It stands on a card's or a tile's own edge, and a breath
//     inside a row of a card, as the app's own lists wear it.

import { bandOf, readScreen, shiftToReadingPlace, type Span } from "@/lib/ui/readingPlace";
import { isRouteExiting } from "@/lib/ui/routeTransition";

import { TOUR_ATTR } from "./tour";

/** A box on the screen, in CSS pixels from the window's top left. */
export type Box = { top: number; left: number; width: number; height: number };

/** The stage: where the element of a stop may show. */
export type Stage = { top: number; bottom: number; left: number; right: number };

/** Between the stage and the tour's bar, and the stage's sides from the window's. */
export const STAGE_GAP = 12;
export const STAGE_EDGE = 4;
/** Less than this of an element on the stage, and it cannot be shown. */
export const MIN_SHOWN_PX = 8;

/** "/theology/" and "/theology" are one page; the app's export writes the first. */
export function normalizePath(path: string): string {
  const bare = path.split(/[?#]/)[0] || "/";
  return bare.length > 1 ? bare.replace(/\/+$/, "") || "/" : bare;
}

export function samePage(pathname: string | null | undefined, route: string): boolean {
  return normalizePath(pathname ?? "/") === normalizePath(route);
}

// ---------------------------------------------------------------------------
// The stage.

/** The room between the bars (`band`), clear of the tour's bar at the foot (`bar`, all of it, from the screen's edge). */
export function stageOf(band: Span, bar: number, view: { width: number; height: number }): Stage {
  const top = Math.max(0, band.top);
  const bottom = Math.min(view.height, band.bottom, view.height - Math.max(0, bar) - STAGE_GAP);
  return { top, bottom: Math.max(top, bottom), left: STAGE_EDGE, right: view.width - STAGE_EDGE };
}

/** The part of a box on the stage: what is outlined. Null when too little of it is there. */
export function shownBox(box: Box, stage: Stage): Box | null {
  const top = Math.max(box.top, stage.top);
  const bottom = Math.min(box.top + box.height, stage.bottom);
  const left = Math.max(box.left, stage.left);
  const right = Math.min(box.left + box.width, stage.right);
  if (bottom - top < MIN_SHOWN_PX || right - left < MIN_SHOWN_PX) return null;
  return { top, left, width: right - left, height: bottom - top };
}

/** Whether two boxes are the same to the eye (half a pixel). */
export function sameBox(a: Box | null, b: Box | null): boolean {
  if (!a || !b) return a === b;
  return (
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

export type PlanInput = {
  /** The element, as it stands now. */
  box: Box;
  /** Held in place (fixed or sticky): the page's scroll does not move it. */
  pinned: boolean;
  view: { width: number; height: number };
  /** Between the bars, the element's own bar left out. */
  band: Span;
  /** The phone's own edges: nothing is outlined under them. */
  insets: { top: number; bottom: number };
  /** The tour's bar: its height from the screen's edge, the phone's own edge inside it. */
  bar: number;
  scrollY: number;
  /** How far the page can scroll. */
  maxScrollY: number;
};

export type Plan = {
  /** Where the page goes (the window's scrollY). */
  scrollTo: number;
  /** What is outlined once it is there: the element held to the stage, or null when none of it can be shown. */
  shown: Box | null;
  stage: Stage;
};

/** The room an element has over it and under it on the stage before its page is left as it came. */
export const STILL_AIR = 12;

/**
 * A stop, planned before anything moves: where the page goes, and what is
 * outlined there. A page is shown as it came whenever the element stands whole
 * on it; only one that is out of sight, or cut, brings its page to it, to the
 * stage's reading place (lib/ui/readingPlace.ts), a tall one starting near its
 * top so that as much of it shows as can.
 */
export function planStop(p: PlanInput): Plan {
  // The band never reaches under the phone's own edges.
  const band = {
    top: Math.max(p.band.top, Math.max(0, p.insets.top)),
    bottom: Math.min(p.band.bottom, p.view.height - Math.max(0, p.insets.bottom)),
  };
  const stage = stageOf(band, p.bar, p.view);
  const block = { top: p.box.top, bottom: p.box.top + p.box.height };
  let scrollTo = p.scrollY;
  const whole = block.top >= stage.top + STILL_AIR && block.bottom <= stage.bottom - STILL_AIR;
  if (!p.pinned && !whole) {
    const shift = shiftToReadingPlace(stage, block);
    scrollTo = Math.min(Math.max(0, p.scrollY + shift), Math.max(0, p.maxScrollY));
  }
  return { scrollTo, shown: shownBox({ ...p.box, top: p.box.top - (scrollTo - p.scrollY) }, stage), stage };
}

/** An element that moved further than this from its outline is planned again, not just followed. */
export const REPLAN_PX = 24;

// ---------------------------------------------------------------------------
// The outline.

/** The outline: the box it stands on, and its corners' radius, in px. */
export type Ring = { box: Box; radius: number };

/** A row of a card wears it this far inside its own edge, with these corners (Settings' own rows: SettingsClient.tsx). */
export const ROW_INSET = 3;
export const ROW_RADIUS = 15;
/** Bare words, with no edge of their own, wear it this far outside, with these corners. */
export const BARE_OUTSET = 8;
export const BARE_RADIUS = 14;

/**
 * Where the outline stands on an element. A card, a tile or a button has four round corners of its own: it stands on
 * its edge, as in the app's lists. A row of a card has the card's corners or none: a breath inside it. Words with no
 * room beside them (`pad`, the element's own padding at its sides) have no edge at all: a little outside them, never
 * past the screen's.
 */
export function ringOf(p: { shown: Box; corners: readonly [number, number, number, number]; pad: number; view: { width: number } }): Ring {
  const { shown, corners, pad, view } = p;
  if (corners[0] > 0 && corners.every((c) => Math.abs(c - corners[0]) < 0.5)) return { box: shown, radius: corners[0] };
  if (pad >= BARE_OUTSET) {
    return {
      box: { top: shown.top + ROW_INSET, left: shown.left + ROW_INSET, width: Math.max(0, shown.width - 2 * ROW_INSET), height: Math.max(0, shown.height - 2 * ROW_INSET) },
      radius: ROW_RADIUS,
    };
  }
  const left = Math.max(STAGE_EDGE, shown.left - BARE_OUTSET);
  const right = Math.min(view.width - STAGE_EDGE, shown.left + shown.width + BARE_OUTSET);
  return { box: { top: shown.top - BARE_OUTSET, left, width: right - left, height: shown.height + 2 * BARE_OUTSET }, radius: BARE_RADIUS };
}

/** The outline for the part of `el` on the stage, by its own corners and its own room. */
export function ringOn(el: Element, shown: Box): Ring {
  const style = window.getComputedStyle(el);
  const px = (value: string) => (value.trim().endsWith("%") ? (parseFloat(value) / 100) * Math.min(shown.width, shown.height) : parseFloat(value)) || 0;
  return ringOf({
    shown,
    corners: [px(style.borderTopLeftRadius), px(style.borderTopRightRadius), px(style.borderBottomRightRadius), px(style.borderBottomLeftRadius)],
    pad: Math.min(parseFloat(style.paddingInlineStart) || 0, parseFloat(style.paddingInlineEnd) || 0),
    view: { width: window.innerWidth },
  });
}

// ---------------------------------------------------------------------------
// The wait.

/**
 * Away to a stop's page: this long for the page to come at all. Long, on
 * purpose: on the export slowed four times on a busy computer, /history took
 * 18 s to draw the atlas, and only a page that never comes should be passed
 * over. The reader can Skip at any moment meanwhile.
 */
export const ROUTE_WAIT_MS = 15_000;
/** On the page, this long at most, settled or not: a page that never settles. */
export const PAGE_WAIT_MS = 12_000;
/**
 * Settled: no change to the page for this long ... A page that fetches its
 * parts is quiet while it waits for them: 700 ms passed the Bible's Listen
 * over on the export slowed four times, its pill drawn 1.7 s after the page.
 */
export const QUIET_MS = 1200;
/** ... and this many frames drawn since, so one long task is not read as quiet. */
export const QUIET_FRAMES = 12;

export type Looking = {
  /** The stop's page is the one showing (always, for a stop with no page of its own). */
  onPage: boolean;
  /** Since the stop began. */
  sinceStart: number;
  /** Since its page showed; null while away. */
  sinceArrived: number | null;
  /** Since the page last changed (an element added, taken away or marked). */
  sinceChange: number;
  /** Frames drawn since that change. */
  framesSinceChange: number;
  /** Still arriving: the route's way out, a skeleton on screen, or the stop's element still fading in. */
  arriving: boolean;
};

/**
 * Whether to keep waiting for a stop's element, or pass the stop over. The
 * element being there is checked first, every time, and always wins: this
 * only says when to give up on one that is not.
 */
export function lookVerdict(l: Looking): "wait" | "missing" {
  if (!l.onPage || l.sinceArrived === null) return l.sinceStart >= ROUTE_WAIT_MS ? "missing" : "wait";
  if (l.sinceArrived >= PAGE_WAIT_MS) return "missing";
  if (l.arriving) return "wait";
  return l.sinceChange >= QUIET_MS && l.framesSinceChange >= QUIET_FRAMES ? "missing" : "wait";
}

// ---------------------------------------------------------------------------
// Still.
//
// The page moves, and the outline comes, only once the page has gone still: a
// move made while a page is still laying itself out stops and starts (John 1,
// its whole chapter laid out at once, filmed for build 108 note 5).

/** Frames drawn with no change to the page, in a row, before it is still. */
export const STILL_FRAMES = 3;
/** The longest a frame may take and the page still be counted still: two frames of a phone's 60. */
export const STILL_FRAME_MS = 34;
/** Found this long ago, the outline comes whether or not the page has gone still. */
export const STILL_CAP_MS = 700;

export type Stillness = {
  /** Frames drawn since the page last changed. */
  framesSinceChange: number;
  /** How long the frame just drawn took. */
  frameMs: number;
  /** Since the stop's element was first found on the page. */
  sinceFound: number;
};

/**
 * Whether a page has gone still enough for the outline to come: no change for a few frames and the last frame drawn in
 * time, or found long enough ago that it should come anyway.
 */
export function pageStill(s: Stillness): boolean {
  if (s.sinceFound >= STILL_CAP_MS) return true;
  return s.framesSinceChange >= STILL_FRAMES && s.frameMs <= STILL_FRAME_MS;
}

// ---------------------------------------------------------------------------
// The glide: the page to the new thing, on the house curve.

/** The page's move to a stop that stands further down it. */
export const GLIDE_MS = 560;

/** A cubic Bezier timing curve, as CSS draws one: x is time, y is progress. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sy = (s: number) => ((ay * s + by) * s + cy) * s;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let s = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(s);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return sy(s);
  };
}

/** The house curve, --ease-house in app/globals.css. */
export const houseEase = cubicBezier(0.22, 1, 0.36, 1);

export function mixNumber(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

// ---------------------------------------------------------------------------
// Measuring.

/** On screen: a box of its own, and not hidden or faded out. */
function drawn(el: Element): boolean {
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  const style = window.getComputedStyle(el);
  return style.visibility !== "hidden" && style.display !== "none" && parseFloat(style.opacity) > 0;
}

/** The element a stop shows, when it is on screen: the first drawn one. */
export function findTarget(target: string): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const all = document.querySelectorAll<HTMLElement>(`[${TOUR_ATTR}="${CSS.escape(target)}"]`);
  for (const el of all) if (drawn(el)) return el;
  return null;
}

/** Held in place on the screen (fixed or sticky, itself or a box it is in): scrolling does not bring it nearer. */
export function isPinned(el: HTMLElement): boolean {
  for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
    const position = window.getComputedStyle(node).position;
    if (position === "fixed" || position === "sticky") return true;
  }
  return false;
}

/** The element's box, now. */
export function boxOf(el: Element): Box {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

/** The band between the bars for this element, its own bar left out (lib/ui/readingPlace.ts). */
export function bandFor(el: Element): Span {
  return bandOf(readScreen(el));
}

/** The page is still arriving: the route's way out, or a skeleton drawn (components/ui/Skeleton.tsx). */
export function pageArriving(): boolean {
  if (typeof document === "undefined") return false;
  if (isRouteExiting()) return true;
  // A skeleton bar is `.sk` since 1.9 (components/ui/Skeleton.tsx); the old mark is kept for any drawn with it.
  const shapes = document.querySelectorAll(".sk, [data-skeleton]");
  for (let i = 0; i < shapes.length && i < 6; i++) if (drawn(shapes[i])) return true;
  return false;
}

/**
 * The stop's element is on the page but still coming in: an animation or a
 * transition runs on it, so it is not drawn yet (1.9: a chapter's first
 * verses fade in half a second after the page, page-open-fade in
 * app/globals.css, and the tour passed John 1:1 over while it was clear). A
 * fade changes nothing a MutationObserver sees, so while this holds the layer
 * looks for the element every frame and counts the page as still arriving;
 * the page's own limit (PAGE_WAIT_MS) still holds.
 */
export function targetComing(target: string): boolean {
  if (typeof document === "undefined") return false;
  const all = document.querySelectorAll<HTMLElement>(`[${TOUR_ATTR}="${CSS.escape(target)}"]`);
  for (const el of all) {
    // Not in every WebView the apps can run in; without it, the rule before.
    if (typeof el.getAnimations !== "function") continue;
    if (el.getAnimations().some((a) => a.playState === "running")) return true;
  }
  return false;
}

/** How far the page can scroll now. */
export function maxScroll(): number {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

let insetsFor: { width: number; insets: { top: number; bottom: number } } | null = null;

/** The phone's own edges, read once for each width of the window. */
export function phoneEdges(): { top: number; bottom: number } {
  if (typeof document === "undefined") return { top: 0, bottom: 0 };
  const width = window.innerWidth;
  if (insetsFor && insetsFor.width === width) return insetsFor.insets;
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
    "padding-top:var(--inset-top, env(safe-area-inset-top, 0px));" +
    "padding-bottom:var(--inset-bottom, env(safe-area-inset-bottom, 0px));";
  document.body.appendChild(probe);
  const style = window.getComputedStyle(probe);
  const insets = { top: parseFloat(style.paddingTop) || 0, bottom: parseFloat(style.paddingBottom) || 0 };
  probe.remove();
  insetsFor = { width, insets };
  return insets;
}

/**
 * Whether the apps' opening cover is still up (lib/platform/launchFrame.ts):
 * it leaves once the page carries both data-launch="ready" and
 * data-intro="played". A page that never had one (the website) has neither
 * the cover nor the marks; the apps' document has the cover from its first
 * paint, before its own lines have marked anything.
 */
export function launchCoverUp(): boolean {
  if (typeof document === "undefined") return false;
  const d = document.documentElement;
  const launch = d.getAttribute("data-launch");
  if (!launch && !document.querySelector("[data-launch-frame]")) return false;
  return !(launch === "ready" && d.getAttribute("data-intro") === "played");
}

// ---------------------------------------------------------------------------
// The intro held for the release's title page (the owner's pick B: "the
// intro the reader has just watched does not lift away"). TourHost holds it
// on an open that will offer the tour; the title page, once drawn over it,
// takes it, and the cover goes at once under the title page, unseen
// (app/globals.css, html[data-intro-hold]).

export const INTRO_HOLD_ATTR = "data-intro-hold";

export function holdIntro(): void {
  document.documentElement.setAttribute(INTRO_HOLD_ATTR, "on");
}

/** The title page is over the cover: it may go, at once. */
export function takeIntro(): void {
  if (document.documentElement.getAttribute(INTRO_HOLD_ATTR) === "on") {
    document.documentElement.setAttribute(INTRO_HOLD_ATTR, "taken");
  }
}

/** Let the cover lift as it always does (nothing took it), or forget the hold once the title page is gone. */
export function releaseIntro(): void {
  document.documentElement.removeAttribute(INTRO_HOLD_ATTR);
}

export function introHeld(): boolean {
  return typeof document !== "undefined" && document.documentElement.getAttribute(INTRO_HOLD_ATTR) === "on";
}

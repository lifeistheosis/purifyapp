"use client";

// A bottom sheet that follows the finger.
//
// WHY THIS EXISTS. The owner, 2026-09-29, on the reader's commentary sheet:
// "these cards are clunky and not movable (make it movable). also the
// background doesn't gradually blur it just pops up". The old sheet could be
// dragged only by a 16px strip around its handle, only downwards, and its
// backdrop blur arrived all at once.
//
// What this gives a sheet:
//   - Two resting heights when its content is long: it opens to `half` of the
//     screen, and pulling up takes it to its full height. Short content has a
//     single resting height, its own.
//   - The whole header drags, in both directions, with resistance above the
//     top. The body drags too: pulling down when it is scrolled to the top,
//     and pulling up while the sheet rests at half (so the first swipe opens
//     it rather than scrolling text hidden below the edge of the screen).
//     A gesture begun in a window that scrolls inside the body stays that
//     window's while it has room to scroll that way (lib/ui/sheetGesture.ts,
//     build 97 note 8).
//   - Release settles by position and speed: a flick down closes it, a flick
//     up opens it fully.
//   - The scrim dims and blurs in step with the sheet: gradually on open and
//     close, and continuously while the finger moves. The blur itself is set
//     once at full strength and faded in with the scrim's opacity: animating
//     a blur RADIUS makes the browser recompute the blurred page on every
//     frame, which was most of what stuttered when a card opened on a phone.
//     A fixed blur behind a fading layer reads the same and costs one blur.
//
// Everything per frame is written straight to the DOM through refs, not
// through React state, so a drag re-renders nothing.
//
// Motion. Under the data-motion switch (lib/ui/motion.ts) nothing slides: the
// sheet and scrim dissolve in 160ms instead. A dissolve moves nothing, which
// is the usual reduced-motion substitute; a drag still follows the finger,
// because that is the reader's own hand and not an animation.
//
// No requestAnimationFrame to start a transition: reading offsetHeight forces
// the style flush instead, which works where rAF never fires (lib/ui/flip.ts
// explains the failure).

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { sheetLeaves, sheetRises } from "@/lib/ui/overlay";
import { NO_ROOM, roomUnder, sheetTakes, type Room } from "@/lib/ui/sheetGesture";
import { takesTyping } from "@/lib/ui/keyboardFlag";
import { heldHeight, holdFieldOnKeyboard, wordsHeightOf } from "@/lib/ui/sheetKeyboard";

type Snap = "full" | "half";

/** Timings, in ms. Opening is a large surface arriving (--duration-slow is
 *  480); closing gets out of the way faster. */
const OPEN_MS = 440;
const CLOSE_MS = 300;
/** How long a sheet takes to rise: what waits for it to have risen waits this long. */
export const SHEET_RISE_MS = OPEN_MS;
const SNAP_MS = 380;
const DISSOLVE_MS = 160;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"; // --ease-house
const EASE_OUT = "cubic-bezier(0.4, 0, 1, 1)";

/** The scrim at rest: how dark, and how blurred. */
const SCRIM_BLUR_PX = 10;

/** How far the scrim reaches under a bottom sheet's top edge, past its
 *  rounded corners (rounded-t-3xl is 24px), so they still show it. */
const CORNER_PX = 32;

/**
 * The scrim's strip behind a full-width sheet: from the screen's top to just
 * under the sheet's top edge, where the panel stands (`panelTop`, its layout
 * top with no slide) moved by the slide `y`.
 *
 * Measured from the panel's own top, not from the window's height less the
 * panel's: when the window shrinks for the keyboard, the window's resize is
 * heard before React has sized the box a `fill` or `keyboard` sheet stands in,
 * so the panel is still as tall as before in a window 300px shorter, and that
 * difference read below zero: the strip was set to 0px and back in the same
 * frame (Updates 52, item 4). Since build 98 the window follows the keyboard
 * frame by frame on Android, so that happens on every frame of the slide.
 */
export function scrimStrip(panelTop: number, y: number, viewport: number): number {
  return Math.min(viewport, Math.max(0, Math.round(panelTop + y + CORNER_PX)));
}

/** Pulled past its top the sheet goes this share of the finger's way: it can be
 *  tugged, not lifted. What shows under it is its own ground (measure, and
 *  app/globals.css, "A sheet stands on the screen's foot"). */
const TUG = 0.3;

/** A half rest only exists when it would hide at least this much. */
const MIN_HALF_GAIN = 64;

/** Movement before the body hands a gesture to the sheet. */
const SLOP_PX = 6;
/** A thumb rolls back by up to this as it lifts: the speed it leaves with is the one it had before (2026-12-28). */
const ROLL_PX = 8;

/**
 * Where a finger was, and when it was there by the event's own clock (`timeStamp`), never when we heard of it: an app that is
 * busy as the thumb lifts hears the last moves all at once, and a thumb's roll of 4px read as a flick that closed a sheet
 * just pulled up. Held only against each other, so no other clock comes near them.
 */
export type Mark = { t: number; y: number };
/** The marks of a finger's last 100 ms, two at the least, and the last one older than those. */
export type Finger = { samples: Mark[]; before: Mark | null };

/** One mark more: the finger is at `y`, and was there at `now`, the event's own time. */
export function addMark(d: Finger, y: number, now: number): void {
  d.samples.push({ t: now, y });
  while (d.samples.length > 2 && now - d.samples[0].t > 100) d.before = d.samples.shift() ?? null;
}

/** The speed over some marks, in px per ms, down being more than 0. A last roll back of up to ROLL_PX is not a turn. */
function speedOver(marks: readonly Mark[]): number {
  const first = marks[0];
  const last = marks[marks.length - 1];
  const far = marks.reduce((a, s) => ((s.y - a.y) * (last.y - first.y) > 0 ? s : a), first);
  const turn = Math.abs(far.y - last.y) <= ROLL_PX ? far : last;
  return (turn.y - first.y) / Math.max(1, turn.t - first.t);
}

/**
 * The finger's speed as it lifts, for every sheet and for the prayer's own screen (lib/prayers/screenMove.ts).
 *
 * An app that is busy as the thumb lands hears nothing of a quick flick but its end ("0 ms: 0 px, 73: 80, 87: 78, 102: 76"),
 * and by then the landing is too old to count: only the roll back was left, and the sheet stayed (the checker's find 19,
 * 2026-12-28). So the way is read a second time from where the finger was 100 ms ago, worked out between the marks on either
 * side. Where the two go opposite ways, that whole way is the finger's; where they agree, the greater is, so that a thumb
 * that rested and then flicked is read by its flick and not by its rest.
 */
export function liftSpeed({ samples, before }: Finger): number {
  const heard = speedOver(samples);
  const next = samples[0];
  const from = samples[samples.length - 1].t - 100;
  if (!before || next.t <= from) return heard;
  const y = before.y + ((next.y - before.y) * (from - before.t)) / (next.t - before.t);
  const whole = speedOver([{ t: from, y }, ...samples]);
  return whole * heard < 0 || Math.abs(whole) > Math.abs(heard) ? whole : heard;
}

/** A release faster than this (px per ms) is a flick: the sheet leaves at the
 *  finger's own speed rather than starting again from a stop. */
const FLICK_PX_MS = 0.5;
/** A flicked sheet leaves in this long at least (a very fast flick) and at
 *  most CLOSE_MS. */
const THROW_MIN_MS = 120;
/** A thrown sheet starts one frame along its way. A transition's first frame
 *  is where it starts from, so a flick let go stood still for that frame under
 *  the lifted finger; begun a frame in, it carries on in the very next one. */
const THROW_HEAD_START_MS = 16;

/**
 * How long a sheet let go at `v` px per ms (down) takes to travel `distance`
 * px off the screen at that speed, or null for a release that is no flick,
 * which closes on the ordinary curve from a stop.
 */
export function throwMs(distance: number, v: number): number | null {
  if (!(v > FLICK_PX_MS) || !(distance > 0)) return null;
  return Math.round(Math.min(CLOSE_MS, Math.max(THROW_MIN_MS, distance / v)));
}

/**
 * What keeps its own gestures in a sheet. A surface that is itself dragged, like a photo being cropped: a pull down there
 * moves the photo, not the sheet. And every slider: a thumb sinks as it draws one, and past 6 px down the sheet took the
 * finger, so the centuries' slider stopped at the 8th on its way to the 14th (the checker of 122, 2026-12-28).
 */
export const OWN_PULL = '[data-sheet-nodrag], input[type="range"], [role="slider"]';

export type DraggableSheet = {
  /** Keep rendering until the close animation has finished. */
  mounted: boolean;
  panelRef: React.RefObject<HTMLDivElement | null>;
  scrimRef: React.RefObject<HTMLButtonElement | null>;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  /** Spread on the handle and header: they drag in both directions. */
  grab: {
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: (e: React.PointerEvent) => void;
    onPointerCancel: (e: React.PointerEvent) => void;
  };
  /** Rise to full height, if the sheet is resting at half. */
  expand: () => void;
};

export function useDraggableSheet({
  open,
  onClose,
  reduced,
  half = 0.6,
  locked = false,
  smoothHeight = false,
  keyboardFoot = null,
}: {
  open: boolean;
  onClose: () => void;
  reduced: boolean;
  /** Share of the viewport a long sheet opens to. 1 opens every sheet at its
   *  own height, for one whose last line is its action. */
  half?: number;
  /** While true a drag cannot close the sheet: it springs back instead (a
   *  confirmation that is already working). */
  locked?: boolean;
  /** When what the sheet holds grows or shrinks while it rests open, its
   *  height follows in the house's motion instead of snapping (build 95
   *  note 13, the profile: "make the profile system even smoother"). A sheet
   *  pinned to the foot of a phone moves its top edge by the whole change, so
   *  a profile arriving under its loading lines lifted the card 432px in one
   *  frame. With motion off it changes at once, as before. */
  smoothHeight?: boolean;
  /** For a sheet that stands on the keyboard (Sheet `keyboard`): the foot of
   *  what the keyboard leaves, in px from the top of the window. */
  keyboardFoot?: number | null;
}): DraggableSheet {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrimRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const [mounted, setMounted] = useState(open);

  // Geometry and position, all in px of translateY from the fully open place.
  const height = useRef(0);
  /** The same, to the fraction of a pixel (offsetHeight rounds it). */
  const exactHeight = useRef(0);
  /** Gap between the panel's resting bottom and the screen's: a sheet lifted
   *  off the edge (a desktop card) has that much further to travel to leave. */
  const below = useRef(0);
  /** Where the panel's top edge stands with no slide (scrimStrip). */
  const topAt = useRef<number | null>(null);
  const halfAt = useRef<number | null>(null);
  /** A sheet that spans the screen's width and rests on its bottom edge. */
  const fullBleed = useRef(false);
  /** The scrim's height behind such a sheet, and the transition running now. */
  const scrimH = useRef(Number.POSITIVE_INFINITY);
  const motion = useRef<{ ms: number; ease: string } | null>(null);
  const offset = useRef(0);
  const snap = useRef<Snap>("full");
  const closing = useRef(false);
  /** When the running open or settle transition ends (performance.now()). */
  const busyUntil = useRef(0);
  const drag = useRef<(Finger & {
    startY: number;
    startOffset: number;
    /** Where it was going, when the finger caught it on its way there. */
    goal: number | null;
  }) | null>(null);
  /** The finger's speed down (px per ms) when a drag let the sheet go, until it has left. */
  const flick = useRef(0);

  const onCloseRef = useRef(onClose);
  const lockedRef = useRef(locked);
  const reducedRef = useRef(reduced);
  const smoothRef = useRef(smoothHeight);
  useEffect(() => {
    onCloseRef.current = onClose;
    lockedRef.current = locked;
    reducedRef.current = reduced;
    smoothRef.current = smoothHeight;
  }, [onClose, locked, reduced, smoothHeight]);

  /** Where the sheet rests lowest while open: half if it has one. */
  const restAt = useCallback(() => halfAt.current ?? 0, []);
  /** Wholly below the screen. */
  const goneAt = useCallback(() => height.current + below.current + 24, []);

  const measure = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return;
    height.current = panel.offsetHeight;
    const rect = panel.getBoundingClientRect();
    exactHeight.current = rect.height;
    below.current = Math.max(0, window.innerHeight - (rect.bottom - offset.current));
    topAt.current = rect.top - offset.current;
    fullBleed.current = rect.width >= window.innerWidth - 2 && below.current < 2;
    // On the screen's foot, or on the keyboard across it: its ground goes on under it.
    panel.toggleAttribute("data-sheet-grounded", below.current < 2 || rect.width >= window.innerWidth - 2);
    const visibleHalf = Math.round(window.innerHeight * half);
    const gain = height.current - visibleHalf;
    halfAt.current = gain >= MIN_HALF_GAIN ? gain : null;
  }, [half]);

  /** Paint a position. The scrim follows: full strength at the lowest rest,
   *  nothing when the sheet is gone.
   *
   *  Behind a bottom sheet the scrim covers only what the sheet leaves in view:
   *  its height ends just under the sheet's top. The blur is computed for
   *  everything the scrim covers, on every frame anything on screen moves, and
   *  a profile card with gold dust falling moves forever. Full-screen, under a
   *  sheet that hides nine tenths of it, that blur held the card to about 20
   *  frames a second on a phone-sized screen (2026-10-02, measured with the
   *  blur off at 60). Sized to the strip that shows, it costs about nothing.
   *  Height, not a transform: Chrome drops a backdrop-filter from a translated
   *  element, so a scrim moved with translate3d dimmed the strip but never
   *  blurred it. Growing never waits on a transition, because the scrim grows
   *  as the sheet uncovers the page; shrinking happens under the sheet, where
   *  a frame late is a frame nobody sees. A centred card (a desktop dialog)
   *  keeps the whole screen: the page shows all around it. */
  const paint = useCallback((y: number) => {
    offset.current = y;
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    if (panel) panel.style.transform = y === 0 ? "none" : `translate3d(0, ${y}px, 0)`;
    if (scrim) {
      const range = Math.max(1, height.current - restAt());
      const p = Math.min(1, Math.max(0, (height.current - y) / range));
      scrim.style.opacity = String(p);
      if (fullBleed.current) {
        const next = scrimStrip(topAt.current ?? window.innerHeight - height.current, y, window.innerHeight);
        const m = motion.current;
        scrim.style.transition = !m
          ? "none"
          : next < scrimH.current
            ? `opacity ${m.ms}ms ${m.ease}, height ${m.ms}ms ${m.ease}`
            : `opacity ${m.ms}ms ${m.ease}`;
        scrim.style.bottom = "auto";
        scrim.style.height = `${next}px`;
        scrimH.current = next;
      } else if (scrim.style.height) {
        scrim.style.bottom = "";
        scrim.style.height = "";
        scrimH.current = Number.POSITIVE_INFINITY;
      }
      // Full strength, once; the opacity above fades it in and out. Only behind
      // a sheet across the screen's width, where the scrim is the strip that
      // shows: a centred card on a computer has the whole screen behind it,
      // and a blur of all of it stuttered as the card opened (his word,
      // 2026-11-29: "everytime something like this window pops up its laggy";
      // measured on the campaign's menu at 1556 by 934: ten frames in 0.9s
      // past 25ms and the worst 67, with the blur). The page dims there, unblurred.
      if (fullBleed.current && !scrim.style.backdropFilter) {
        const blur = `blur(${SCRIM_BLUR_PX}px)`;
        scrim.style.backdropFilter = blur;
        scrim.style.setProperty("-webkit-backdrop-filter", blur);
      } else if (!fullBleed.current && scrim.style.backdropFilter) {
        scrim.style.backdropFilter = "";
        scrim.style.removeProperty("-webkit-backdrop-filter");
      }
    }
  }, [restAt]);

  /**
   * "resize" hands the sheet's height over (smoothHeight), on the snap's time
   * and the house curve. "throw" is a flicked sheet leaving: linear, so it
   * goes on at the finger's own speed, in `thrownMs` (throwMs, above). A close from a stop (a
   * tap on the scrim, Close, Back) starts slow and speeds away (EASE_OUT); after
   * a flick that curve stood the sheet still for a frame or two and then
   * pulled it away again (build 95 note 13, measured on the export: 395, 399,
   * 408px after a release at 2.4px a millisecond).
   */
  const transitions = useCallback(
    (kind: "none" | "open" | "close" | "snap" | "resize" | "throw", thrownMs: number = CLOSE_MS) => {
      const panel = panelRef.current;
      const scrim = scrimRef.current;
      if (!panel || !scrim) return;
      if (kind === "none") {
        motion.current = null;
        panel.style.transition = "none";
        scrim.style.transition = "none";
        return;
      }
      const ms = kind === "open" ? OPEN_MS : kind === "close" ? CLOSE_MS : kind === "throw" ? thrownMs : SNAP_MS;
      const ease = kind === "close" ? EASE_OUT : kind === "throw" ? "linear" : EASE;
      motion.current = { ms, ease };
      busyUntil.current = performance.now() + ms;
      panel.style.transition =
        kind === "resize"
          ? `height ${ms}ms ${ease}`
          : kind === "throw"
            ? `transform ${ms}ms ${ease} -${THROW_HEAD_START_MS}ms`
            : `transform ${ms}ms ${ease}`;
      // A full-width sheet's scrim also follows its edge (paint sets that).
      scrim.style.transition = `opacity ${ms}ms ${ease}`;
    },
    [],
  );

  const setSnap = useCallback((s: Snap) => {
    snap.current = s;
    // At half, the lower part of the body is below the screen, so scrolling it
    // would move text nobody can see. The first swipe opens the sheet instead.
    const body = bodyRef.current;
    if (body) body.style.overflowY = s === "half" ? "hidden" : "auto";
  }, []);

  const settle = useCallback(
    (y: number) => {
      setSnap(y === 0 ? "full" : "half");
      if (reduced) {
        transitions("none");
        paint(y);
        return;
      }
      transitions("snap");
      paint(y);
    },
    [paint, reduced, setSnap, transitions],
  );

  const expand = useCallback(() => {
    if (snap.current === "half" && !closing.current) settle(0);
  }, [settle]);

  // A layout effect, so a close begins in the frame it was asked for: as a
  // passive effect it began after the next frame was drawn, and a flicked
  // sheet stood still for that frame under the lifted finger (build 95 note 13,
  // measured on the export: 0, then 40px a frame, every time).
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    if (open) {
      closing.current = false;
      setMounted(true);
      return;
    }
    if (!mounted) return;
    // Close: from wherever the sheet is, including mid-drag.
    closing.current = true;
    drag.current = null;
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    if (panel && scrim) {
      if (reduced) {
        panel.style.transition = `opacity ${DISSOLVE_MS}ms ease`;
        scrim.style.transition = `opacity ${DISSOLVE_MS}ms ease`;
        panel.style.opacity = "0";
        scrim.style.opacity = "0";
      } else {
        // Flicked away: on at the finger's speed, as far as the screen's edge.
        const thrown = throwMs(goneAt() - offset.current, flick.current);
        if (thrown !== null) transitions("throw", thrown);
        else transitions("close");
        paint(goneAt());
      }
    }
    flick.current = 0;
    const t = setTimeout(() => setMounted(false), reduced ? DISSOLVE_MS : CLOSE_MS);
    return () => clearTimeout(t);
  }, [open, mounted, goneAt, paint, reduced, transitions]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Open: measure, park the sheet below the screen, flush, then send it to
  // its resting height. Runs before paint, so the parked frame is never seen.
  useLayoutEffect(() => {
    if (!open || !mounted) return;
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    if (!panel || !scrim) return;
    // Measure from the resting place, not from wherever a last close left it.
    transitions("none");
    offset.current = 0;
    panel.style.transform = "none";
    panel.style.height = "";
    measure();
    const rest = restAt();
    if (reduced) {
      transitions("none");
      paint(rest);
      panel.style.opacity = "0";
      scrim.style.opacity = "0";
      void panel.offsetHeight;
      panel.style.transition = `opacity ${DISSOLVE_MS}ms ease`;
      scrim.style.transition = `opacity ${DISSOLVE_MS}ms ease`;
      panel.style.opacity = "1";
      scrim.style.opacity = "1";
    } else {
      panel.style.opacity = "1";
      transitions("none");
      paint(goneAt());
      void panel.offsetHeight;
      transitions("open");
      paint(rest);
    }
    setSnap(rest === 0 ? "full" : "half");
  }, [open, mounted, goneAt, measure, paint, reduced, restAt, setSnap, transitions]);

  // What stands behind the sheet (the tab bar, the players, the reader's pill,
  // dock and plates) goes as it rises and comes back as it leaves, on its time
  // and curve: lib/ui/overlay.ts writes the flags on <body>, app/globals.css
  // times them ("What stands behind a sheet", build 89 note 16). Every sheet
  // is built on this hook, so every sheet does it. One layout effect for both
  // moments, so the rise ends and the leaving begins in one step, and the
  // rise begins in the frame the sheet's own does (the effect above).
  useLayoutEffect(() => {
    if (!mounted) return;
    return open ? sheetRises() : sheetLeaves();
  }, [open, mounted]);

  // Content or screen size changed: keep the sheet where it was resting.
  // With smoothHeight, the height is handed over: the panel is held at the
  // height on the screen, then eased to its new one while the scrim follows
  // its edge; the hold is let go once it has arrived (the reflow after it).
  // Nothing is measured while a hand-over runs: a held height read mid-way
  // would cut the transition short.
  useEffect(() => {
    if (!mounted) return;
    const panel = panelRef.current;
    if (!panel || typeof ResizeObserver === "undefined") return;
    let later: ReturnType<typeof setTimeout> | undefined;
    const reflow = () => {
      if (drag.current || closing.current) return;
      const wait = busyUntil.current - performance.now();
      if (wait > 0) {
        // Still rising or settling: what it holds changing now is held at the
        // height its motion began with (this runs before the frame is drawn,
        // so the jump is never seen) and handed over once the motion ends.
        if (smoothRef.current && !reducedRef.current && !panel.style.height && height.current > 0 && panel.offsetHeight !== height.current && !(snap.current === "half" && halfAt.current !== null)) {
          panel.style.height = `${height.current}px`;
        }
        clearTimeout(later);
        later = setTimeout(reflow, wait + 16);
        return;
      }
      // What is on the screen now, and its own height with any hold let go.
      // This runs after the new layout and before it is drawn: with no hold,
      // the screen still shows the height last measured, not offsetHeight.
      const held = panel.style.height !== "";
      const shown = held ? panel.offsetHeight : height.current;
      if (held) {
        panel.style.transition = "none";
        panel.style.height = "";
      }
      const was = { h: height.current, half: halfAt.current };
      measure();
      if (!held && height.current === was.h && halfAt.current === was.half) return;
      const atHalf = snap.current === "half" && halfAt.current !== null;
      if (smoothRef.current && !reducedRef.current && !atHalf && Math.abs(height.current - shown) >= 1) {
        panel.style.height = `${shown}px`;
        void panel.offsetHeight;
        transitions("resize");
        panel.style.height = `${height.current}px`;
        setSnap("full");
        paint(0);
        clearTimeout(later);
        later = setTimeout(reflow, SNAP_MS + 32);
        return;
      }
      transitions("none");
      if (atHalf) paint(halfAt.current as number);
      else {
        setSnap("full");
        paint(0);
      }
    };
    const ro = new ResizeObserver(reflow);
    ro.observe(panel);
    window.addEventListener("resize", reflow);
    return () => {
      clearTimeout(later);
      ro.disconnect();
      window.removeEventListener("resize", reflow);
    };
  }, [mounted, measure, paint, setSnap, transitions]);

  // A field in the body while the keyboard comes: the body keeps its scroll,
  // moved only as far as the line being written needs, and the WebView's own
  // scroll of the field into view is put back (build 97 note 2,
  // lib/ui/sheetKeyboard.ts).
  useEffect(() => {
    const body = bodyRef.current;
    if (!mounted || !body) return;
    return holdFieldOnKeyboard(body);
  }, [mounted]);

  // A sheet that stands on the keyboard and is taller than what it leaves:
  // as the keyboard comes, its edge stays where it stood while the field
  // being written in still shows under it (the panel ends at the keyboard and
  // its body scrolls), and it rises to its cap only when the field would be
  // covered (lib/ui/sheetKeyboard.ts, heldHeight). Before the frame is drawn,
  // and before the ResizeObserver above measures what it holds. From the
  // first step of the rise: a keyboard that comes in steps (a phone's
  // browser) moved the edge with each one.
  const footWas = useRef<number | null>(null);
  const holdFrom = useRef<{ foot: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const was = footWas.current;
    footWas.current = keyboardFoot;
    if (!panel) return;
    const letGo = () => {
      holdFrom.current = null;
      panel.style.maxHeight = "";
    };
    if (!mounted || keyboardFoot === null || was === null) return letGo();
    const from = holdFrom.current ?? (was - keyboardFoot > 0.5 ? { foot: was, height: exactHeight.current } : null);
    if (!from) return;
    const rise = from.foot - keyboardFoot;
    const el = document.activeElement;
    if (rise <= 0.5 || !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) || !takesTyping(el) || !panel.contains(el)) return letGo();
    const p = panel.getBoundingClientRect();
    const f = el.getBoundingClientRect();
    const b = bodyRef.current?.getBoundingClientRect() ?? p;
    const held = heldHeight({
      height: from.height,
      rise,
      fieldTop: f.top - p.top,
      fieldBottom: f.bottom - p.top,
      wordsHeight: el instanceof HTMLTextAreaElement ? wordsHeightOf(el, el.selectionEnd) : f.height,
      under: p.bottom - b.bottom,
    });
    if (held === null) return letGo();
    holdFrom.current = from;
    panel.style.maxHeight = `${held}px`;
  }, [keyboardFoot, mounted]);

  // ── The gesture ───────────────────────────────────────────────────────────
  const begin = useCallback(
    /** `landed` is where the finger touched, when the sheet has it only from a later move. */
    (y: number, at: number, landed?: Mark) => {
      if (closing.current) return;
      // Where it is drawn at this moment: while it moves, `offset` is only where it is going. The motion ends here and
      // the sheet stays under the finger, its scrim with it (his word, 2026-12-28: "pulling this up and down is buggy":
      // laid on a moving sheet, a finger sent it on by some 50px in one frame).
      const panel = panelRef.current;
      const goal = offset.current;
      const drawn = panel?.getBoundingClientRect().top;
      flick.current = 0;
      transitions("none");
      // A height being handed over goes to its new height under the finger.
      if (panel?.style.height) panel.style.height = "";
      measure();
      let from = drawn === undefined || topAt.current === null ? goal : drawn - topAt.current;
      const caught = Math.abs(from - goal) >= 1;
      if (caught) paint(from);
      else from = goal;
      drag.current = { startY: y, startOffset: from < 0 ? from / TUG : from, goal: caught ? goal : null, samples: landed ? [landed, { t: at, y }] : [{ t: at, y }], before: null };
    },
    [measure, paint, transitions],
  );

  const move = useCallback(
    /** `now` is the finger's: when it was at `y`, by the event's own clock. */
    (y: number, now: number) => {
      const d = drag.current;
      if (!d) return;
      const raw = d.startOffset + (y - d.startY);
      // Above the top the sheet resists, so it can be tugged but not lifted.
      paint(raw < 0 ? raw * TUG : raw);
      addMark(d, y, now);
    },
    [paint],
  );

  const end = useCallback(() => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const last = d.samples[d.samples.length - 1];
    const v = liftSpeed(d); // px per ms, positive is down
    const y = offset.current;
    const low = restAt();
    // Caught on its way and let go where it was caught, it goes on; caught and pulled up, it is not asked to leave,
    // however low it still was.
    const went = last.y - d.startY;
    if (d.goal !== null && Math.abs(went) < SLOP_PX) {
      settle(d.goal === 0 ? 0 : low);
      return;
    }
    const stays = lockedRef.current || (d.goal !== null && went < 0);
    const projected = y + v * 180;
    const closeLine = low + Math.min(140, (height.current - low) * 0.4);
    if (!stays && (projected > closeLine || (v > 1 && y > low - 8))) {
      flick.current = Math.max(0, v);
      onCloseRef.current();
      return;
    }
    const rests = halfAt.current === null ? [0] : [0, halfAt.current];
    let target = rests[0];
    for (const r of rests) if (Math.abs(r - projected) < Math.abs(target - projected)) target = r;
    settle(target);
  }, [restAt, settle]);

  // Header: pointer events, both directions. Not from a button, or the close
  // button's click would land on the header instead.
  const grab = {
    onPointerDown: (e: React.PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      begin(e.clientY, e.timeStamp);
    },
    onPointerMove: (e: React.PointerEvent) => move(e.clientY, e.timeStamp),
    onPointerUp: () => end(),
    onPointerCancel: () => end(),
  };

  // Body: touch events, because only a non-passive touchmove can take a
  // gesture away from native scrolling once it is under way.
  useEffect(() => {
    if (!mounted) return;
    const body = bodyRef.current;
    if (!body) return;
    let startY = 0;
    let landedAt = 0;
    let tracking = false;
    let taken = false;
    /** What the windows under the finger could scroll when it landed. */
    let room: Room = NO_ROOM;
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || closing.current) return;
      if ((e.target as Element | null)?.closest?.(OWN_PULL)) return;
      startY = e.touches[0].clientY;
      landedAt = e.timeStamp;
      tracking = true;
      taken = false;
      // Read as the finger lands, before anything has scrolled under it, so
      // the choice below is made on the window as the reader found it.
      room = e.target instanceof Element ? roomUnder<Element>(e.target, body, (el) => getComputedStyle(el).overflowY) : NO_ROOM;
    };
    const onMove = (e: TouchEvent) => {
      if (!tracking) return;
      const y = e.touches[0].clientY;
      const dy = y - startY;
      if (!taken) {
        if (Math.abs(dy) < SLOP_PX) return;
        // Decided once: a gesture left to scrolling stays scrolling to its
        // end, wherever the thumb goes (build 97 note 8).
        if (!sheetTakes({ dy, room, bodyTop: body.scrollTop, atHalf: snap.current === "half" })) {
          tracking = false;
          return;
        }
        taken = true;
        begin(y, e.timeStamp, { t: landedAt, y: startY });
      }
      e.preventDefault();
      move(y, e.timeStamp);
    };
    const onEnd = () => {
      if (taken) end();
      tracking = false;
      taken = false;
    };
    body.addEventListener("touchstart", onStart, { passive: true });
    body.addEventListener("touchmove", onMove, { passive: false });
    body.addEventListener("touchend", onEnd);
    body.addEventListener("touchcancel", onEnd);
    return () => {
      body.removeEventListener("touchstart", onStart);
      body.removeEventListener("touchmove", onMove);
      body.removeEventListener("touchend", onEnd);
      body.removeEventListener("touchcancel", onEnd);
    };
  }, [mounted, begin, move, end]);

  return { mounted, panelRef, scrimRef, bodyRef, grab, expand };
}

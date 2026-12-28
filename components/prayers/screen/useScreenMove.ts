"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

import { AT_START_PX, SLOP_PX, layersAt, letGo, numberAt, sharedBy, thrownMs, timeOf, wayOf, type Way } from "@/lib/prayers/screenMove";
import { NO_ROOM, roomUnder, type Room } from "@/lib/ui/sheetGesture";
import { useIsoLayoutEffect } from "@/lib/ui/useIsoLayoutEffect";
import { OWN_PULL, addMark, liftSpeed, type Finger, type Mark } from "@/lib/ui/useDraggableSheet";

/**
 * Moves the prayer's own screen (the sums: lib/prayers/screenMove.ts).
 *
 * The phone runs the movement by itself: it is written down once, as transforms and opacities, and nothing of the page's
 * own work can hold a frame of it back. A finger that lands on it on its way finds it where it is drawn.
 *
 * A pull down closes it, and only when the words stand at their beginning, give or take a thumb's roll: anywhere else a
 * finger scrolls the prayer.
 */
export function useScreenMove({
  up,
  drawn,
  reduced,
  screenRef,
  groundRef,
  wordsRef,
  edgesRef,
  barRef,
  scrollerRef,
  homeRef,
  startsUpRef,
  way: wayNow,
  onClose,
  onStay,
  onUp,
  onGone,
}: {
  /** Where it is going, or stands: open. */
  up: boolean;
  /** It is on the screen, also while it leaves. */
  drawn: boolean;
  reduced: boolean;
  /** What moves: the screen itself (less motion alone), and its four layers. */
  screenRef: RefObject<HTMLElement | null>;
  groundRef: RefObject<HTMLElement | null>;
  wordsRef: RefObject<HTMLElement | null>;
  edgesRef: RefObject<HTMLElement | null>;
  barRef: RefObject<HTMLElement | null>;
  /** What the words scroll in. */
  scrollerRef: RefObject<HTMLElement | null>;
  /** How far down that scroll the prayer's beginning is, in px. */
  homeRef: RefObject<number>;
  /** It opens with no movement: the page came with its screen already up. */
  startsUpRef: RefObject<boolean>;
  /** How far the words travel, and whether a dark rises with them: asked each time it leaves a place it rests in. */
  way: () => Omit<Way, "still">;
  onClose: () => void;
  /** Caught as it left, and kept. */
  onStay: () => void;
  onUp: () => void;
  onGone: () => void;
}) {
  /** Where it rests, when nothing runs. */
  const at = useRef(0);
  const run = useRef<{ clock: Animation; all: Animation[]; ms: number; from: number; to: 0 | 1; thrown: boolean } | null>(null);
  const way = useRef<Way>({ travel: 1, veiled: true, amid: false, still: false });
  /** The finger's speed as it let the screen go, until it leaves. */
  const flick = useRef(0);
  const latest = useRef({ onClose, onStay, onUp, onGone, wayNow, up, reduced });
  useIsoLayoutEffect(() => {
    latest.current = { onClose, onStay, onUp, onGone, wayNow, up, reduced };
  });

  const paint = useCallback(
    (p: number) => {
      at.current = p;
      const l = layersAt(p, way.current);
      const set = (el: HTMLElement | null, opacity: number) => {
        if (el) el.style.opacity = String(opacity);
      };
      set(screenRef.current, l.screen);
      set(groundRef.current, l.ground);
      set(edgesRef.current, l.ground);
      set(barRef.current, l.bar);
      const words = wordsRef.current;
      if (words) {
        words.style.opacity = String(l.ink);
        words.style.transform = l.words === 0 ? "none" : `translate3d(0, ${l.words}px, 0)`;
      }
    },
    [screenRef, groundRef, wordsRef, edgesRef, barRef],
  );

  /** Where it is drawn at this moment. */
  const drawnAt = useCallback((): number => {
    const r = run.current;
    if (!r) return at.current;
    return numberAt(Number(r.clock.currentTime ?? 0) / Math.max(1, r.ms), r.from, r.to, r.thrown);
  }, []);

  /** Stops it where it is drawn. Answers where it was going, or null when it stood still. */
  const hold = useCallback((): 0 | 1 | null => {
    const r = run.current;
    if (!r) return null;
    const p = drawnAt();
    run.current = null;
    paint(p);
    for (const a of r.all) a.cancel();
    return r.to;
  }, [drawnAt, paint]);

  const go = useCallback(
    (to: 0 | 1, v = 0) => {
      hold();
      const from = at.current;
      if (from === 0 || from === 1) way.current = { ...latest.current.wayNow(), still: latest.current.reduced };
      const arrive = () => {
        run.current = null;
        paint(to);
        if (to === 1) latest.current.onUp();
        else latest.current.onGone();
      };
      const w = way.current;
      const thrown = to === 0 && !w.still ? thrownMs(w.travel * from, v) : null;
      const ms = thrown ?? timeOf(from, to, w.still);
      const words = wordsRef.current;
      if (from === to || ms <= 0 || !words || typeof words.animate !== "function") return arrive();

      const steps = wayOf(from, to, thrown !== null).map((p) => layersAt(p, w));
      const timing: KeyframeAnimationOptions = { duration: ms, easing: "linear", fill: "both" };
      const all: Animation[] = [];
      const play = (el: HTMLElement | null, frames: Keyframe[]) => {
        if (el) all.push(el.animate(frames, timing));
      };
      paint(from);
      if (w.still) play(screenRef.current, steps.map((l) => ({ opacity: l.screen })));
      else {
        play(groundRef.current, steps.map((l) => ({ opacity: l.ground })));
        play(edgesRef.current, steps.map((l) => ({ opacity: l.ground })));
        play(words, steps.map((l) => ({ opacity: l.ink, transform: `translate3d(0, ${l.words}px, 0)` })));
        play(barRef.current, steps.map((l) => ({ opacity: l.bar })));
      }
      const clock = all[0];
      if (!clock) return arrive();
      run.current = { clock, all, ms, from, to, thrown: thrown !== null };
      clock.onfinish = () => {
        if (run.current?.clock !== clock) return;
        arrive();
        for (const a of all) a.cancel();
      };
    },
    [hold, paint, screenRef, groundRef, wordsRef, edgesRef, barRef],
  );

  // In the frame of the tap: what is asked for is on its way before the next one is drawn.
  const was = useRef(false);
  useIsoLayoutEffect(() => {
    if (was.current === up) return;
    was.current = up;
    if (up && startsUpRef.current) {
      startsUpRef.current = false;
      way.current = { ...latest.current.wayNow(), still: latest.current.reduced };
      paint(1);
      latest.current.onUp();
      return;
    }
    const v = flick.current;
    flick.current = 0;
    go(up ? 1 : 0, v);
  }, [up, go, paint, startsUpRef]);

  // Gone with its page: nothing is left running.
  useEffect(
    () => () => {
      for (const a of run.current?.all ?? []) a.cancel();
      run.current = null;
    },
    [],
  );

  useEffect(() => {
    const root = screenRef.current;
    const body = scrollerRef.current;
    if (!drawn || !root || !body) return;

    let start: (Mark & { x: number }) | null = null;
    let room: Room = NO_ROOM;
    let pull: (Finger & { y: number; from: number; goal: 0 | 1 | null; left: number }) | null = null;

    // Where the finger was and when, by the events' own clock, is the sheets' own sum (addMark, liftSpeed). `landed` is where
    // it touched, when the screen has it only from a later move.
    const take = (y: number, t: number, landed?: Mark) => {
      const goal = hold();
      if (at.current === 1) way.current = { ...latest.current.wayNow(), still: latest.current.reduced };
      pull = { y, from: (1 - at.current) * way.current.travel, goal, samples: landed ? [landed, { t, y }] : [{ t, y }], before: null, left: goal === null ? Math.max(0, body.scrollTop - homeRef.current) : 0 };
    };
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const { clientX: x, clientY: y } = e.touches[0];
      const target = e.target instanceof Element ? e.target : null;
      start = null;
      // On its way: the finger has it at once, wherever it lands but on a button.
      if (run.current) {
        if (!target?.closest("button")) take(y, e.timeStamp);
        return;
      }
      if (!latest.current.up || !target || !body.contains(target) || target.closest(OWN_PULL)) return;
      start = { x, y, t: e.timeStamp };
      room = roomUnder<Element>(target, body, (el) => getComputedStyle(el).overflowY);
    };
    const onMove = (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0];
      if (!pull) {
        if (!start) return;
        const dx = Math.abs(x - start.x);
        const dy = y - start.y;
        if (Math.abs(dy) < SLOP_PX && dx < SLOP_PX) return;
        // Decided once, as in a sheet: a finger left to scrolling scrolls to its end.
        const pulls = dy > dx && !room.above && body.scrollTop <= homeRef.current + AT_START_PX;
        const landed = { t: start.t, y: start.y };
        start = null;
        if (!pulls) return;
        take(y, e.timeStamp, landed);
      }
      if (!pull) return;
      const { scroll, pulled } = sharedBy(y - pull.y, pull.left);
      // Where the browser is scrolling already it takes its own share, and the same one.
      if (e.cancelable) {
        e.preventDefault();
        if (pull.left > 0) body.scrollTop = homeRef.current + scroll;
      }
      const travel = Math.max(1, way.current.travel);
      paint(Math.min(1, Math.max(0, 1 - (pull.from + pulled) / travel)));
      addMark(pull, y, e.timeStamp);
    };
    const onEnd = () => {
      start = null;
      const p = pull;
      pull = null;
      if (!p) return;
      const v = liftSpeed(p);
      const went = sharedBy(p.samples[p.samples.length - 1].y - p.y, p.left).pulled;
      // It has only scrolled the words back to their beginning: that asks for nothing, however quick it was.
      if (p.left > 0 && went <= 0) return;
      const to = letGo({ y: (1 - at.current) * way.current.travel, went, v, travel: way.current.travel, goal: p.goal });
      if (to === (latest.current.up ? 1 : 0)) return go(to, v);
      flick.current = Math.max(0, v);
      if (to === 0) latest.current.onClose();
      else latest.current.onStay();
    };
    root.addEventListener("touchstart", onStart, { passive: true });
    root.addEventListener("touchmove", onMove, { passive: false });
    root.addEventListener("touchend", onEnd);
    root.addEventListener("touchcancel", onEnd);
    return () => {
      root.removeEventListener("touchstart", onStart);
      root.removeEventListener("touchmove", onMove);
      root.removeEventListener("touchend", onEnd);
      root.removeEventListener("touchcancel", onEnd);
    };
  }, [drawn, go, hold, paint, screenRef, scrollerRef, homeRef]);
}

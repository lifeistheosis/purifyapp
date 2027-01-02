"use client";

/**
 * A whole screen pulled away by a finger (2.2, N49): the full player from its top row and its picture, as a music player's
 * is. It follows the finger from its first pixels, and let go it leaves, past a quarter of its height or at a flick, or
 * springs back. Read as a sheet reads a finger (lib/ui/useDraggableSheet.ts: the same slop, the same speed, the same flick).
 *
 * The screen is moved by its own inline transform. Where it is pulled away that stays on it: whoever closes it measures
 * from there and takes it off (components/player/NowPlayingSheet.tsx), so it goes on from under the finger.
 *
 * With motion off it still follows, since that is the reader's own hand; what it does by itself then, it does at once.
 */

import { useEffect, useRef, type RefObject } from "react";

import { GLIDE_EASE, GLIDE_MS, canGlide } from "./glide";
import { addMark, liftSpeed, type Finger } from "./useDraggableSheet";

const SLOP_PX = 6;
const FLICK_PX_MS = 0.5;
/** Past this share of its height it goes. */
const GOES_AT = 0.25;

/** Whether a screen pulled down by `far`, of `height`, and let go at `speed` (px a ms, down) leaves. */
export function pulledAway(far: number, height: number, speed: number): boolean {
  if (speed < -FLICK_PX_MS) return false;
  return speed > FLICK_PX_MS ? far > SLOP_PX : far > height * GOES_AT;
}

/** Take the finger's hold off the screen: its own place, and its own movement, are the stylesheet's again. */
export function letGoOfPull(panel: HTMLElement | null): void {
  panel?.style.removeProperty("transform");
  panel?.style.removeProperty("transition");
}

export function usePullDown({
  on,
  notWhere,
  panel,
  holds,
  onPull,
  onAway,
}: {
  /** Whether a finger may take it now. */
  on: boolean;
  /** Where it is no whole screen, and stays: a media query. */
  notWhere: string;
  panel: RefObject<HTMLElement | null>;
  /** What a finger takes it by: any of these, and what is in them. */
  holds: string;
  /** It has left its place, and is back in it. */
  onPull: (pulled: boolean) => void;
  onAway: () => void;
}): void {
  const calls = useRef({ onPull, onAway });
  useEffect(() => {
    calls.current = { onPull, onAway };
  }, [onPull, onAway]);

  useEffect(() => {
    const el = panel.current;
    if (!on || !el) return;
    let drag: (Finger & { id: number; x: number; y: number; pulled: boolean }) | null = null;
    let back = 0;

    const down = (e: PointerEvent) => {
      if (drag || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
      if (!(e.target as Element).closest(holds) || window.matchMedia(notWhere).matches) return;
      // Taller than the screen, its own words are what a finger moves.
      if (el.scrollHeight > el.clientHeight + 1) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pulled: false, samples: [{ t: e.timeStamp, y: e.clientY }], before: null };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      addMark(drag, e.clientY, e.timeStamp);
      const far = e.clientY - drag.y;
      if (!drag.pulled) {
        if (Math.hypot(far, e.clientX - drag.x) < SLOP_PX) return;
        // Across, or up: not this screen's.
        if (far < Math.abs(e.clientX - drag.x)) {
          drag = null;
          return;
        }
        drag.pulled = true;
        window.clearTimeout(back);
        el.setPointerCapture(e.pointerId);
        el.style.transition = "none";
        calls.current.onPull(true);
      }
      el.style.transform = `translateY(${Math.max(0, far)}px)`;
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { pulled, y } = drag;
      const speed = liftSpeed(drag);
      drag = null;
      if (!pulled) return;
      // What the finger let go of was pulled, never pressed.
      const swallow = (c: Event) => (c.preventDefault(), c.stopPropagation());
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 60);
      if (e.type === "pointerup" && pulledAway(e.clientY - y, el.offsetHeight, speed)) {
        calls.current.onAway();
        return;
      }
      const ms = canGlide() ? GLIDE_MS : 0;
      el.style.transition = ms ? `transform ${ms}ms ${GLIDE_EASE}` : "none";
      el.style.transform = "translateY(0)";
      back = window.setTimeout(() => {
        letGoOfPull(el);
        calls.current.onPull(false);
      }, ms);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      window.clearTimeout(back);
    };
  }, [on, notWhere, panel, holds]);
}

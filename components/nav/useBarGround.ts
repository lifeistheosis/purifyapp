"use client";

import { useEffect, useRef, type RefObject } from "react";

import { groundAt, nextGround } from "@/lib/nav/barGround";
import { prefersReducedMotion } from "@/lib/ui/motion";

/**
 * Brings the website's top bar in with the page (lib/nav/barGround.ts says how, and why).
 *
 * How far it has come, 0 to 1, is written on the bar itself as --bar-in, with data-bar-in, "part" on the way and
 * "whole" at 1, none at the top (app/globals.css, "The website's bar comes in"). Never through React: the bar is not
 * drawn again for a scroll. A frame is asked for only while the ground is on its way.
 *
 * At once in three places: where the bar first stands (a reload half way down a page, a way back), under the phone's
 * menu, which opens at once as well, and for a reader who asks for less motion.
 */
export function useBarGround(barRef: RefObject<HTMLElement | null>, menuOpen: boolean): void {
  /** Where the ground stands now. Null until it has stood anywhere. */
  const ground = useRef<number | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame = 0;
    let last = 0;

    const goal = () => (menuOpen ? 1 : groundAt(window.scrollY));
    const put = (value: number) => {
      ground.current = value;
      bar.style.setProperty("--bar-in", value.toFixed(3));
      if (value > 0) bar.setAttribute("data-bar-in", value === 1 ? "whole" : "part");
      else bar.removeAttribute("data-bar-in");
    };
    const step = (time: number) => {
      put(nextGround(ground.current ?? 0, goal(), last ? time - last : 1000 / 60));
      last = time;
      frame = ground.current === goal() ? 0 : requestAnimationFrame(step);
    };
    const follow = () => {
      if (frame || ground.current === goal()) return;
      if (prefersReducedMotion()) {
        put(goal());
        return;
      }
      last = 0;
      frame = requestAnimationFrame(step);
    };

    if (ground.current === null || menuOpen) put(goal());
    else follow();
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      window.removeEventListener("scroll", follow);
      cancelAnimationFrame(frame);
    };
  }, [barRef, menuOpen]);
}

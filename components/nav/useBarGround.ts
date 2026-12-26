"use client";

import { useEffect, useRef, type RefObject } from "react";

import { barDriver } from "@/lib/nav/barGround";
import { prefersReducedMotion } from "@/lib/ui/motion";

/**
 * Brings the website's top bar in with the page (lib/nav/barGround.ts says how, and why).
 *
 * What it wears is written on the bar itself: --bar-in, the fade, and --bar-cover, the ground that covers, each 0 to 1,
 * with data-bar-whole and data-bar-covers while each stands at 1 (app/globals.css, "The website's bar comes in"). Never
 * through React: the bar is not drawn again for a scroll.
 */
export function useBarGround(barRef: RefObject<HTMLElement | null>, menuOpen: boolean): void {
  const driver = useRef<ReturnType<typeof barDriver> | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const drive = barDriver({
      scrollY: () => window.scrollY,
      still: prefersReducedMotion,
      frame: (step) => requestAnimationFrame(step),
      cancel: (id) => cancelAnimationFrame(id),
      wear: (fade, cover) => {
        bar.style.setProperty("--bar-in", fade.toFixed(3));
        bar.style.setProperty("--bar-cover", cover.toFixed(3));
        bar.toggleAttribute("data-bar-whole", fade === 1);
        bar.toggleAttribute("data-bar-covers", cover === 1);
      },
    });
    driver.current = drive;
    drive.follow();
    window.addEventListener("scroll", drive.follow, { passive: true });
    return () => {
      window.removeEventListener("scroll", drive.follow);
      drive.stop();
      driver.current = null;
    };
  }, [barRef]);

  useEffect(() => {
    driver.current?.menu(menuOpen);
  }, [menuOpen]);
}

"use client";

import { useEffect, useRef, type RefObject } from "react";

import { barDriver } from "@/lib/nav/barGround";
import { prefersReducedMotion } from "@/lib/ui/motion";

/**
 * Brings the website's top bar in with the page (lib/nav/barGround.ts says how, and why).
 *
 * What it wears is written where it is worn (app/globals.css, "The website's bar comes in"): on its ground and its line
 * --bar-in, the fade, and --bar-cover, the ground that covers; on the bar itself --bar-blur, and data-bar-covers once the
 * ground covers. Never through React, and never on the bar for all that stands in it: a scroll draws none of it again.
 */
export function useBarGround(barRef: RefObject<HTMLElement | null>, menuOpen: boolean): void {
  const driver = useRef<ReturnType<typeof barDriver> | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const layers = bar.querySelectorAll<HTMLElement>("[data-bar-ground], [data-bar-line]");
    const drive = barDriver({
      scrollY: () => window.scrollY,
      still: prefersReducedMotion,
      frame: (step) => requestAnimationFrame(step),
      cancel: (id) => cancelAnimationFrame(id),
      wear: ({ fade, cover, blur }) => {
        for (const layer of layers) {
          layer.style.setProperty("--bar-in", fade.toFixed(3));
          layer.style.setProperty("--bar-cover", cover.toFixed(3));
        }
        bar.style.setProperty("--bar-blur", blur.toFixed(3));
        bar.toggleAttribute("data-bar-covers", cover === 1);
      },
    });
    driver.current = drive;
    window.addEventListener("scroll", drive.follow, { passive: true });
    return () => {
      window.removeEventListener("scroll", drive.follow);
      drive.stop();
      driver.current = null;
    };
  }, [barRef]);

  // Told at the start as well, and that dresses the bar where it first stands: a reload half way down a page.
  useEffect(() => {
    driver.current?.menu(menuOpen);
  }, [menuOpen]);
}

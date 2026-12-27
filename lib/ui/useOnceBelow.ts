"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True once `place` has stood below the screen while `asked`, and from then on: what comes or goes there is not seen to
 * move anything. Read in a frame, at once and after every scroll (an IntersectionObserver misses a jump that carries the
 * place from above the screen to below it). A bare place takes no margin: after a glide to a chapter's last verses it can
 * stand just below the screen.
 */
export function useOnceBelow(place: RefObject<HTMLElement | null>, asked: boolean): boolean {
  const [below, setBelow] = useState(false);
  const waiting = asked && !below;
  useEffect(() => {
    if (!waiting) return;
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (place.current && place.current.getBoundingClientRect().top >= window.innerHeight) setBelow(true);
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [waiting, place]);
  return below;
}

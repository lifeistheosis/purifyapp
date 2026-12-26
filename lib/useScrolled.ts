"use client";

import { useEffect, useState } from "react";

/**
 * Returns true once the window has been scrolled past `threshold` pixels
 * (the round arrow back to the top, components/nav/ScrollToTop.tsx).
 */
export function useScrolled(threshold: number) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > threshold);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}

"use client";

import { useEffect, useState, type RefObject } from "react";

/** How long a visitor is at the opening, once the page is awake, before what comes next is fetched for them. */
const REST_MS = 2000;

/**
 * True once `ref` is within a window's height of being seen, and from then on: when to fetch what it needs. Looked for
 * from the visitor's first move, or once they have stayed a little. The opening fills the window, so until then nothing
 * under it is seen, and whoever leaves at once has fetched none of it.
 */
export function useNear(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: "100% 0px" },
    );
    const begin = () => watch.observe(el);
    const rest = setTimeout(begin, window.scrollY > 0 ? 0 : REST_MS);
    window.addEventListener("scroll", begin, { once: true, passive: true });
    return () => {
      clearTimeout(rest);
      window.removeEventListener("scroll", begin);
      watch.disconnect();
    };
  }, [near, ref]);
  return near;
}

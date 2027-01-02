"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Whether the words of `line` are wider than it is: one line of them, in their own letters, with no height of its own. Asked
 * again when its width changes, or the size of the letters beside it. "No" until it has been measured, and on the server.
 */
export function useNoRoom(line: RefObject<HTMLElement | null>, words: string | undefined): boolean {
  const [none, setNone] = useState(false);
  useEffect(() => {
    const el = line.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // It speaks first before the screen is drawn.
    const watch = new ResizeObserver(() => setNone(el.scrollWidth > el.clientWidth));
    watch.observe(el);
    if (el.parentElement) watch.observe(el.parentElement);
    return () => watch.disconnect();
  }, [line, words]);
  return none;
}

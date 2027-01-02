"use client";

import { useEffect, useState } from "react";

import { WORK_HEAD_ID } from "./WorkHead";

/**
 * True while the chapter's head is still below the lower third of the screen, on a page that begins with the book's own
 * (components/reading/BookFront.tsx). The pill waits for the words: the book's page has its own way in, and its own contents.
 */
export function useBeforeTheWords(on: boolean): boolean {
  const [before, setBefore] = useState(on);
  const [was, setWas] = useState(on);
  if (was !== on) {
    setWas(on);
    setBefore(on);
  }
  useEffect(() => {
    const head = on ? document.getElementById(WORK_HEAD_ID) : null;
    if (!head || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(([e]) => setBefore(!e.isIntersecting && e.boundingClientRect.top > 0), { rootMargin: "0px 0px -34% 0px" });
    watch.observe(head);
    return () => watch.disconnect();
  }, [on]);
  return before;
}

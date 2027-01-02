"use client";

import { useCallback, useRef } from "react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useScrollFill } from "@/lib/ui/useScrollFill";

/**
 * Where the chapter begins under its book's own page (components/reading/BookFront.tsx): its head has come up to the middle
 * of the screen. The whole page is the chapter where no such page stands over it.
 */
function chapterBegins(): number {
  const chapter = document.querySelector("[data-book-front]") ? document.querySelector("[data-chapter]") : null;
  return chapter ? chapter.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2 : 0;
}

/**
 * The reading line of a work's page: a slim white fill along the top of the
 * screen, under the status bar, as the Bible's runs (1.8, the owner's pick
 * A of r3-29; components/bible/ReadingProgressBar.tsx, globals.css
 * .reader-progress): the page has no bar for it to sit under, and on a
 * computer it runs under the header. It fills as the chapter scrolls. Until
 * 1.8 it was a gold line pinned under the work's top bar; what is lit glows
 * white.
 *
 * It comes once the reader has begun and not before (January 2027): over a
 * book's own page, with nothing read, its empty track stood across the top
 * as a stray line.
 *
 * The scroll moves the fill directly (lib/ui/useScrollFill.ts): no React
 * render and no easing on each frame, which is what made a long work stutter
 * on Android phones.
 */
export function MobileWorkProgressBar() {
  const line = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const onFrame = useCallback((p: number) => {
    line.current?.toggleAttribute("data-begun", p > 0);
  }, []);
  useScrollFill(fill, onFrame, chapterBegins);

  return (
    <div ref={line} aria-hidden data-work-progress="" className="reader-progress fixed left-0 right-0 z-50 opacity-0 duration-200 data-[begun]:opacity-100 motion-safe:transition-opacity">
      <ProgressBar value={0} height={2} durationMs={0} fillRef={fill} tone="paper" />
    </div>
  );
}

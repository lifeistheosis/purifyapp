"use client";

import { useEffect, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useReadingFlow } from "@/lib/reader/readingFlow";
import { newPullState, noteEnd, noteKey, noteTouchMove, noteTouchStart, noteWheel, pullingOnward } from "@/lib/reader/pullOnward";
import { panelsOpen, scrollsOn, takenByPanel } from "@/lib/reader/pullFrom";
import type { SectionHead } from "@/lib/saints/parts";

import { usePartWords } from "./partWords";
import { textDir } from "@/lib/i18n/textDir";

/** How long the reader rests at the end before the next chapter opens. */
const HOLD_MS = 450;

/**
 * The next chapter of a work, waiting under the last line (1.8, the owner's
 * pick A of r3-29), as the Bible's next chapter waited until 2026-12-27
 * (components/bible/ChapterEnd.tsx has its new end): its name, its own title in italic, and, for a reader
 * who keeps scrolling past the end, the turn of the page with no tap, in the
 * same page (its address, #sN). The Bible's setting turns it off for both
 * (lib/reader/readingFlow.ts); the pill's arrow and the contents still turn
 * the page. It moves only on the reader's own scroll, and the end has to be
 * held a moment, so a bounce off the bottom does not turn the page. Since 2.0
 * it moves only for a pull begun with the page already at its end: a swipe
 * that ran out there had turned it, and a reader took the turn for the page
 * jumping to its top (lib/reader/pullOnward.ts).
 */
export function KeepReading({ next, onGo }: { next: SectionHead | null; onGo: (n: number) => void }) {
  const { t } = useTranslate();
  const { pill } = usePartWords();
  const flow = useReadingFlow();
  const zone = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const [going, setGoing] = useState<number | null>(null);
  const on = flow.keepScrolling && Boolean(next);
  const to = next?.n ?? null;

  useEffect(() => {
    if (!on || to === null) return;
    // A pull the reader means: begun with the page at its end (lib/reader/pullOnward.ts).
    const pull = newPullState();
    let raf = 0;
    let hold = 0;
    let done = false;
    const atEnd = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const check = () => {
      raf = 0;
      const el = zone.current;
      if (!el || done) return;
      const r = el.getBoundingClientRect();
      const seen = Math.max(0, Math.min(1, (window.innerHeight - r.top) / Math.max(1, r.height)));
      if (fill.current) fill.current.style.transform = `scaleX(${seen})`;
      const now = performance.now();
      noteEnd(pull, atEnd(), now);
      if (pullingOnward(pull, now)) {
        if (!hold) {
          const panels = panelsOpen();
          hold = window.setTimeout(() => {
            hold = 0;
            if (panelsOpen() > panels) {
              // A sheet opened meanwhile: the page stays, and waits for a new pull.
              pull.gestureStart = -Infinity;
              return;
            }
            if (done || !atEnd()) return;
            done = true;
            setGoing(to);
            onGo(to);
          }, HOLD_MS);
        }
      } else if (hold && !atEnd()) {
        window.clearTimeout(hold);
        hold = 0;
      }
    };
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(check);
    }
    // A pull at the very end moves nothing, so it fires no scroll event: the
    // gesture itself asks for a look as well.
    // One that begins in a sheet or a menu is not the page's (lib/reader/pullFrom.ts).
    let taken = false;
    const touchStart = (e: TouchEvent) => {
      taken = takenByPanel(e.target);
      if (!taken) noteTouchStart(pull, performance.now());
    };
    const touchMove = () => {
      if (taken) return;
      noteTouchMove(pull, performance.now());
      onScroll();
    };
    const wheel = (e: WheelEvent) => {
      if (takenByPanel(e.target)) {
        // Its glide may outlive the sheet: still the same gesture.
        pull.lastWheel = performance.now();
        return;
      }
      noteWheel(pull, performance.now());
      onScroll();
    };
    const key = (e: KeyboardEvent) => {
      if (!scrollsOn(e)) return;
      noteKey(pull, performance.now());
      onScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: true });
    window.addEventListener("keydown", key);
    raf = requestAnimationFrame(check);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hold);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("keydown", key);
    };
  }, [on, to, onGo]);

  if (!on || !next) return null;
  // A name of the work's own is English; one from the catalog is the reader's.
  const nextLang = "text" in next.pill.name ? "en" : undefined;
  return (
    <div ref={zone} data-keep-reading="" className="mt-12 flex min-h-[62dvh] flex-col items-center pt-10 text-center" data-reader-chrome>
      <span aria-hidden className="relative block h-[2px] w-24 overflow-hidden rounded-full bg-paper/10">
        {/* Filled from the start: from the right where the page reads right to left (lib/ui/__tests__/fillsFromStart.test.ts). */}
        <span ref={fill} className="absolute inset-0 origin-left [[dir=rtl]_&]:origin-right rounded-full bg-paper/70" style={{ transform: "scaleX(0)" }} />
      </span>
      <p lang={nextLang} dir={textDir(nextLang)} className="mt-6 font-serif text-title text-paper/90">
        {pill(next)}
      </p>
      {next.caption ? (
        <p lang="en" dir="ltr" className="mt-2.5 max-w-[31ch] text-balance font-serif text-[16px] italic leading-[1.45] text-paper/65">
          {next.caption}
        </p>
      ) : null}
      <p className="mt-3 max-w-[30ch] font-sans text-caption text-paper/50">
        {going === next.n ? t("bible.keepScrolling.going") : t("bible.keepScrolling.hint")}
      </p>
      <svg aria-hidden width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="mt-5 text-paper/40 motion-safe:animate-[scroller-nudge_2.4s_ease-in-out_infinite]">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  );
}

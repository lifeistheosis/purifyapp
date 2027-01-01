"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { useReadingFlow } from "@/lib/reader/readingFlow";
import { usePullOnward } from "@/lib/reader/usePullOnward";
import type { SectionHead } from "@/lib/saints/parts";

import { usePartWords } from "./partWords";
import { textDir } from "@/lib/i18n/textDir";

const nothing = () => {};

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
 *
 * Its words can be tapped too (2026-12-28): by the time they stand on the
 * screen the pill with its arrow has stepped away, and a pull was the only
 * way on.
 *
 * A Father's page ends here, and the words keep most of a screen for the
 * pull. Where the page goes on under them (a council's source and the way to
 * its page), they keep no such room: half a screen of nothing stood between,
 * and by the page's end, where the pull is made, the name was off the screen
 * (the checker of 122, 2026-12-28).
 */
export function KeepReading({ next, onGo, followed = false }: { next: SectionHead | null; onGo: (n: number) => void; followed?: boolean }) {
  const { t } = useTranslate();
  const { pill } = usePartWords();
  const flow = useReadingFlow();
  const zone = useRef<HTMLDivElement>(null);
  const way = useRef<HTMLButtonElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const id = useId();
  const [going, setGoing] = useState<number | null>(null);
  const on = flow.keepScrolling && Boolean(next);
  const to = next?.n ?? null;
  const go = useCallback(() => {
    if (to === null) return;
    setGoing(to);
    onGo(to);
  }, [to, onGo]);
  usePullOnward(way, { on: on && to !== null, onSeen: nothing, onGo: go });

  // The line over it fills as it comes into view.
  useEffect(() => {
    if (!on || to === null) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = zone.current?.getBoundingClientRect();
      if (r && fill.current) fill.current.style.transform = `scaleX(${Math.max(0, Math.min(1, (window.innerHeight - r.top) / Math.max(1, r.height)))})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [on, to]);

  if (!on || !next) return null;
  // A name of the work's own is English; one from the catalog is the reader's.
  const nextLang = "text" in next.pill.name ? "en" : undefined;
  return (
    <div ref={zone} data-keep-reading="" className={cn("mt-12 flex flex-col items-center text-center", followed ? "pt-2" : "min-h-[62dvh] pt-10")} data-reader-chrome>
      <span aria-hidden className="relative block h-[2px] w-24 overflow-hidden rounded-full bg-paper/10">
        {/* Filled from the start: from the right where the page reads right to left (lib/ui/__tests__/fillsFromStart.test.ts). */}
        <span ref={fill} className="absolute inset-0 origin-left [[dir=rtl]_&]:origin-right rounded-full bg-paper/70" style={{ transform: "scaleX(0)" }} />
      </span>
      <button
        ref={way}
        type="button"
        onClick={go}
        data-keep-on=""
        aria-labelledby={next.caption ? `${id}-name ${id}-title` : `${id}-name`}
        aria-describedby={`${id}-hint`}
        className="mt-6 flex min-h-11 cursor-pointer flex-col items-center"
      >
        <span id={`${id}-name`} lang={nextLang} dir={textDir(nextLang)} className="block font-heading font-semibold text-title text-paper/90">
          {pill(next)}
        </span>
        {next.caption ? (
          <span id={`${id}-title`} lang="en" dir="ltr" className="mt-2.5 block max-w-[31ch] text-balance font-serif text-[16px] italic leading-[1.45] text-paper/65">
            {next.caption}
          </span>
        ) : null}
        <span id={`${id}-hint`} className="mt-3 block max-w-[30ch] font-sans text-caption text-paper/50">
          {going === next.n ? t("bible.keepScrolling.going") : t("bible.keepScrolling.hint")}
        </span>
        <svg aria-hidden width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="mt-5 text-paper/40 motion-safe:animate-[scroller-nudge_2.4s_ease-in-out_infinite]">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>
  );
}

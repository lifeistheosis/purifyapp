"use client";

// The page under the reader's settings is their preview (note 23): the sheet
// is low, and what is read stands over it in full light. This is the part that
// keeps it so, drawn in the sheet and seen by nobody:
//
//  - As the sheet rises it makes room. Where the reader stands at a chapter's
//    name, or past its last verse, little of the text is over the sheet, so the
//    page goes to the words, and as the sheet leaves it goes back.
//  - While the sheet is up, the first verse in sight keeps its place. A larger
//    size makes every verse over it taller, and the words being looked at would
//    run off the screen; an iPhone holds nothing by itself.
//  - Each change is settled: the words come up in 200 ms at their new size, so
//    the eye sees one page change and not two.
//
// The sums are lib/reader/textInSight.ts.

import { useEffect, useRef, type RefObject } from "react";

import { heldAt, openBeside, wayBack, wayIntoSight, type Held, type Span } from "@/lib/reader/textInSight";
import { prefersReducedMotion, scrollBehavior } from "@/lib/ui/motion";

/** What is read, piece by piece: a chapter's verses, a work's paragraphs. */
const PIECES = "[data-verse], [data-own-press]";
/** The air left over the first line, under the phone's clock. */
const AIR = 12;

const span = (el: Element, by = 0): Span => {
  const box = el.getBoundingClientRect();
  return { top: box.top - by, foot: box.bottom - by };
};

/** The top of what can be read: under the phone's clock, where the page's own round buttons have gone with the sheet's rise. */
const clock = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--inset-top")) || 0) + AIR;

export function PageInSight({
  open,
  rest,
  stay,
}: {
  /** The sheet is up. The page goes back as it begins to leave. */
  open: boolean;
  /** How high the sheet stands over the page (./rest.ts). */
  rest: (panel: HTMLElement) => number;
  /** True once the reader chose Focus: the page then stays at the words. */
  stay: RefObject<boolean>;
}) {
  const here = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const panel = here.current?.closest<HTMLElement>(".ui-sheet");
    const pieces = [...document.querySelectorAll<HTMLElement>(PIECES)].filter((el) => !panel?.contains(el) && !el.parentElement?.closest("[data-verse]"));
    if (!open || !panel || !pieces.length) return;
    const root = document.documentElement;
    const top = clock();
    /** The first piece in sight once the page has gone `by`, and where it stands then. */
    const place = (by: number): { el: HTMLElement; held: Held } => {
      const el = pieces.find((p) => span(p, by).foot > top) ?? pieces[pieces.length - 1];
      return { el, held: heldAt(span(el, by), top) };
    };

    const anchor = root.style.overflowAnchor;
    root.style.overflowAnchor = "none";
    const own = place(0);
    let now = own;
    const first = span(pieces[0]);
    const last = span(pieces[pieces.length - 1]);
    const way = wayIntoSight({ top: first.top, foot: last.foot }, openBeside(top, rest(panel), window.innerHeight));
    // No further than the page goes.
    const by = Math.max(-window.scrollY, Math.min(way, root.scrollHeight - window.innerHeight - window.scrollY));
    const moved = Math.abs(by) > 1;
    if (moved) {
      now = place(by);
      window.scrollBy({ top: by, behavior: scrollBehavior() });
    }

    const words = own.el.closest<HTMLElement>("article") ?? own.el.parentElement;
    let tall = words?.offsetHeight ?? 0;
    const watch =
      words && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            // Told once as it begins to watch, and again for each change.
            if (words.offsetHeight === tall) return;
            tall = words.offsetHeight;
            if (!now.el.isConnected) return;
            const off = wayBack(now.held, span(now.el), top);
            if (Math.abs(off) >= 1) window.scrollBy({ top: off, behavior: "instant" });
            if (!prefersReducedMotion()) words.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
          })
        : null;
    if (words) watch?.observe(words);

    return () => {
      watch?.disconnect();
      root.style.overflowAnchor = anchor;
      if (!moved || stay.current || !own.el.isConnected) return;
      window.scrollBy({ top: wayBack(own.held, span(own.el), top), behavior: scrollBehavior() });
    };
  }, [open, rest, stay]);

  return <span ref={here} hidden />;
}

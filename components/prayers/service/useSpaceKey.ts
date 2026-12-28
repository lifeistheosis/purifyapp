"use client";

import { useEffect, useRef, type RefObject } from "react";

import { goToPrayer } from "@/components/prayers/service/useLitLine";
import { spaceIsThePages, spaceMove } from "@/lib/prayers/spaceKey";
import { scrollBehavior } from "@/lib/ui/motion";
import { scrollsPage } from "@/lib/ui/ownScroll";
import { PAGE_SCROLL, gliding, goToReadingPlace, type Scroll } from "@/lib/ui/readingPlace";

/**
 * Space begins a prayer, and each press glides to the next part; Shift and Space goes back (2.1, his note 2 of
 * 2026-12-23, on a computer). What a press does is worked out in lib/prayers/spaceKey.ts; here the page is measured, at
 * the press and not before, and moved the way Begin moves it: the line set over the middle, lit there, a new prayer's
 * name given the focus, and no glide where Purify's motion is off.
 *
 * Space in a field, on a button or in an open window does its own job, and so it does with Control, Alt or the Command
 * key. Held down it goes one part on and stops there: a rule never runs past its reader. Past the end of the rule Space
 * is the browser's again.
 *
 * `scroll` is what the words scroll in, as in useLitLine. The prayer's own screen is an open window too, and Space is
 * its own there: only a window that does not hold the words takes the press away from them.
 */
export function useSpaceKey(ref: RefObject<HTMLElement | null>, scroll: Scroll | null = PAGE_SCROLL) {
  useEffect(() => {
    if (!scroll) return;
    // Where the last press is taking the page, while it is still on its way there: a second press goes on from there.
    let goal: number | null = null;
    const letGo = () => {
      goal = null;
    };

    const press = (e: KeyboardEvent) => {
      const root = ref.current;
      // Home, an arrow, Page Down: the reader's own hand too.
      if (e.key !== " " && scrollsPage(e.key, e.target as HTMLElement | null)) letGo();
      if (e.key !== " " || !root || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!spaceIsThePages(e.target instanceof Element ? e.target : null, root.closest('[role="dialog"]')) || windowOver(root)) return;

      const here = scroll.y();
      const found = [...root.querySelectorAll<HTMLElement>("[data-step] [data-line]")];
      const end = root.querySelector("[data-rule-end]");
      const move = spaceMove({
        lines: found.map((line) => {
          const box = scroll.spanOf(line);
          return { top: box.top + here, bottom: box.bottom + here, step: line.closest("[data-step]")?.id ?? "" };
        }),
        end: end ? scroll.spanOf(end).top + here : null,
        band: scroll.band(),
        y: goal !== null && gliding() ? goal : here,
        foot: scroll.foot(),
        back: e.shiftKey,
      });
      if (!move) return;
      e.preventDefault();
      if (e.repeat) return;

      switch (move.to) {
        case "part":
          goal = goToPrayer(move.step, { scroll });
          break;
        case "line":
          goal = goToReadingPlace(found[move.line], { align: "top", scroll });
          break;
        case "within":
          goal = goToReadingPlace(found[move.line], { align: "top", into: move.into, scroll });
          break;
        case "end":
          if (end) goal = goToReadingPlace(end, { align: "place", scroll });
          break;
        case "head":
          goal = null;
          scroll.go(0, scrollBehavior());
          break;
      }
    };

    window.addEventListener("keydown", press);
    // The reader's own hand on the page: the next press goes on from where they left it.
    window.addEventListener("wheel", letGo, { passive: true });
    window.addEventListener("pointerdown", letGo, { passive: true });
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("wheel", letGo);
      window.removeEventListener("pointerdown", letGo);
    };
  }, [ref, scroll]);
}

/**
 * Space on a prayer's still page opens its screen, as Begin does (2.1): the words are not on the page, so there is
 * nothing under it to move down to.
 */
export function useSpaceOpens(open: () => void, active: boolean) {
  const latest = useRef(open);
  useEffect(() => {
    latest.current = open;
  }, [open]);
  useEffect(() => {
    if (!active) return;
    const press = (e: KeyboardEvent) => {
      if (e.key !== " " || e.shiftKey || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!spaceIsThePages(e.target instanceof Element ? e.target : null) || windowOver(null)) return;
      e.preventDefault();
      if (!e.repeat) latest.current();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [active]);
}

/** Whether a window is open that does not hold the words: the press is its own. */
function windowOver(words: HTMLElement | null): boolean {
  return [...document.querySelectorAll('[aria-modal="true"]')].some((open) => !words || !open.contains(words));
}

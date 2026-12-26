"use client";

import { useEffect, type RefObject } from "react";

import { goToPrayer } from "@/components/prayers/service/useLitLine";
import { spaceIsThePages, spaceMove } from "@/lib/prayers/spaceKey";
import { scrollBehavior } from "@/lib/ui/motion";
import { scrollsPage } from "@/lib/ui/ownScroll";
import { gliding, goToReadingPlace, visibleBand } from "@/lib/ui/readingPlace";
import { notePageMoved } from "@/lib/ui/scrollAway";

/**
 * Space begins a prayer, and each press glides to the next part; Shift and Space goes back (2.1, his note 2 of
 * 2026-12-23, on a computer). What a press does is worked out in lib/prayers/spaceKey.ts; here the page is measured, at
 * the press and not before, and moved the way Begin moves it: the line set over the middle, lit there, a new prayer's
 * name given the focus, and no glide where Purify's motion is off.
 *
 * Space in a field, on a button or in an open window does its own job, and so it does with Control, Alt or the Command
 * key. Held down it goes one part on and stops there: a rule never runs past its reader. Past the end of the rule Space
 * is the browser's again.
 */
export function useSpaceKey(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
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
      if (!spaceIsThePages(e.target instanceof Element ? e.target : null) || document.querySelector('[aria-modal="true"]')) return;

      const here = window.scrollY;
      const found = [...root.querySelectorAll<HTMLElement>("[data-step] [data-line]")];
      const end = root.querySelector("[data-rule-end]");
      const move = spaceMove({
        lines: found.map((line) => {
          const box = line.getBoundingClientRect();
          return { top: box.top + here, bottom: box.bottom + here, step: line.closest("[data-step]")?.id ?? "" };
        }),
        end: end ? end.getBoundingClientRect().top + here : null,
        band: visibleBand(),
        y: goal !== null && gliding() ? goal : here,
        foot: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        back: e.shiftKey,
      });
      if (!move) return;
      e.preventDefault();
      if (e.repeat) return;

      switch (move.to) {
        case "part":
          goal = goToPrayer(move.step);
          break;
        case "line":
          goal = goToReadingPlace(found[move.line], { align: "top" });
          break;
        case "within":
          goal = goToReadingPlace(found[move.line], { align: "top", into: move.into });
          break;
        case "end":
          if (end) goal = goToReadingPlace(end, { align: "place" });
          break;
        case "head":
          goal = null;
          notePageMoved();
          window.scrollTo({ top: 0, behavior: scrollBehavior() });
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
  }, [ref]);
}

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { NO_NEED, nextNavFit, rowNeed, type NavFit, type NavNeed } from "@/lib/nav/navFit";

/**
 * How the header's row fits at lg and above: "full", "snug" or "menu"
 * (lib/nav/navFit.ts says what each is and why the middle step came in, 2.1).
 *
 * The row used to switch to the menu at a fixed 1024px, on the belief that
 * it needs about 900px. It needs more than that, and how much more depends
 * on the language and on who is signed in: in English it ran 68 to 83px off
 * the right edge of every page between 1024 and about 1090px wide (found
 * 2026-09-27), and Greek, Filipino or German labels need far more. No fixed
 * breakpoint is right for all of them, so the row measures itself.
 *
 * A change in the row's own contents (a font arriving, the account link
 * becoming an avatar, the bell coming in, the Plus pill turning into "Plus
 * Activated") resizes its children, which the observer sees, so a row that
 * stops fitting is caught however it happened.
 *
 * The row's links must not wrap (whitespace-nowrap), or a two-word label
 * folds onto a second line instead of overflowing, and nothing gets caught.
 */
export function useNavFit(rowRef: RefObject<HTMLElement | null>): NavFit {
  const [fit, setFit] = useState<NavFit>("full");
  const fitRef = useRef<NavFit>("full");
  const needRef = useRef<NavNeed>(NO_NEED);

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const lg = window.matchMedia("(min-width: 1024px)");

    // What the row's parts need, its side padding included. Not its scrollWidth: that counts a row
    // as fitting while its parts run into the padding, and the Plus pill stood 2px from the edge.
    const measure = () => {
      const style = getComputedStyle(row);
      const rtl = style.direction === "rtl";
      const pad = (side: "Left" | "Right") => parseFloat(style[`padding${side}`]) || 0;
      return rowNeed(
        row.getBoundingClientRect(),
        Array.from(row.children, (c) => c.getBoundingClientRect()),
        pad(rtl ? "Right" : "Left"),
        pad(rtl ? "Left" : "Right"),
        rtl,
      );
    };

    const check = () => {
      const next = nextNavFit(fitRef.current, { lg: lg.matches, need: measure(), width: row.clientWidth }, needRef.current);
      needRef.current = next.need;
      if (next.fit === fitRef.current) return;
      fitRef.current = next.fit;
      setFit(next.fit);
    };

    check();
    const observer = new ResizeObserver(check);
    observer.observe(row);
    for (const child of Array.from(row.children)) observer.observe(child);
    lg.addEventListener("change", check);
    return () => {
      observer.disconnect();
      lg.removeEventListener("change", check);
    };
  }, [rowRef]);

  return fit;
}

/** Close an open menu when the row comes back, so its panel does not stay
 *  open, hidden, holding the header's background on. */
export function useCloseMenuWhenRowReturns(compact: boolean, setOpen: (open: boolean) => void) {
  const was = useRef(compact);
  useEffect(() => {
    if (was.current && !compact) setOpen(false);
    was.current = compact;
  }, [compact, setOpen]);
}

"use client";

// The keys stay in what is open.
//
// A sheet says `aria-modal`, which promises a reader who goes by keys or by a
// screen reader that the page under it is out of reach. It was not: the focus
// stayed on the button that opened the sheet, Tab walked on through the page
// behind the scrim, and once the sheet had closed the reader was nowhere
// (found by two sections, January 2, 2027; note N57). Wrapped, the writing
// layer and a saint's story had each mended it for themselves. This is the
// same for the house's sheet and its confirm dialog, in one place.
//
//  - It goes in: the sheet itself takes the focus as it rises, so its name is
//    read out. A field in it that took the focus first keeps it, and a field
//    on the page that is being typed in keeps its keyboard (the first Tab
//    brings the reader in).
//  - It stays: Tab goes round inside. Between the ends the browser's own order
//    holds. Only the one that rose last holds the keys.
//  - It comes back: to what opened it, if that still stands. A sheet opened
//    from a sheet that has gone since goes back to what opened the first one.

import { useEffect, type RefObject } from "react";

import { focusablesIn, nextIndex } from "./focusTrap";

/** What an open overlay holds: itself, where the reader was, and the overlay they were in. */
type Hold = { root: HTMLElement; from: HTMLElement | null; under: Hold | null };

const holds: Hold[] = [];

/** What the focus last left, for a sheet whose own field takes it before the sheet can look (`autoFocus`). */
let left: HTMLElement | null = null;
if (typeof document !== "undefined") document.addEventListener("focusin", (e) => void (left = e.relatedTarget as HTMLElement | null));

/** A field being typed in, whose keyboard a phone would take away with the focus. */
const isTyped = (el: HTMLElement | null) =>
  el !== null && (el.isContentEditable || el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !/^(checkbox|radio|button|submit|range|file)$/.test((el as HTMLInputElement).type)));

/** What Tab stops at inside `root`. A roving group's other buttons (tabindex -1) and the scrim are no stops. */
const stopsIn = (root: HTMLElement) =>
  focusablesIn(root).filter((el) => el.tabIndex >= 0 && getComputedStyle(el).visibility !== "hidden");

/** Where the reader goes as `hold` closes: what opened it, or the nearest that still stands. */
export function wayBack(hold: { from: HTMLElement | null; under: Hold | null }): HTMLElement | null {
  if (hold.from?.isConnected) return hold.from;
  for (let under = hold.under; under; under = under.under) {
    if (under.root.isConnected) return under.root;
    if (under.from?.isConnected) return under.from;
  }
  return null;
}

function onTab(e: KeyboardEvent) {
  const top = holds[holds.length - 1];
  if (e.key !== "Tab" || !top) return;
  const on = document.activeElement as HTMLElement | null;
  // A dialog of another kind that stands over the sheet keeps its own keys.
  const other = on?.closest<HTMLElement>('[aria-modal="true"]');
  if (other && other !== top.root && !(top.from && other.contains(top.from))) return;
  const stops = stopsIn(top.root);
  const here = on ? stops.indexOf(on) : -1;
  const inside = on !== null && on !== top.root && top.root.contains(on);
  if (inside && here !== (e.shiftKey ? 0 : stops.length - 1)) return;
  e.preventDefault();
  // A layer under it that goes round for itself must not hear this one.
  e.stopPropagation();
  (stops[nextIndex(stops.length, here, e.shiftKey)] ?? top.root).focus();
}

/** While `active`, the keys stay in `root`, an element that can take the focus itself (`tabIndex={-1}`). */
export function useKeepFocus(active: boolean, root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = root.current;
    if (!active || !el) return;
    const on = document.activeElement as HTMLElement | null;
    const within = on !== null && el.contains(on);
    const before = within ? left : on;
    const from = before === document.body || el.contains(before) ? null : before;
    const hold: Hold = { root: el, from, under: [...holds].reverse().find((h) => h.root.contains(from)) ?? null };
    holds.push(hold);
    if (holds.length === 1) window.addEventListener("keydown", onTab, true);
    if (!within && !isTyped(from)) el.focus({ preventScroll: true });
    return () => {
      holds.splice(holds.indexOf(hold), 1);
      if (holds.length === 0) window.removeEventListener("keydown", onTab, true);
      // Gone elsewhere since (the next sheet, a field on the page): they stay there.
      const now = document.activeElement;
      if (now && now !== document.body && !el.contains(now)) return;
      wayBack(hold)?.focus({ preventScroll: true });
    };
  }, [active, root]);
}

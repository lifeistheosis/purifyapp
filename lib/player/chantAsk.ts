import { useSyncExternalStore } from "react";

/**
 * When a prayer asks "Pray with chant?" (1.7). Once a day at most, only when
 * nothing is playing, and never again once the reader turns the question off
 * in the chant picker. A reader who opens three prayers in a morning is
 * asked at the first.
 */
const OFF_KEY = "purify:chant.ask";
const ASKED_KEY = "purify:chant.asked";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* a private window keeps nothing: the question just comes back */
  }
}

/** The reader's own calendar day, as YYYY-MM-DD. */
export function localDay(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function askBeforePrayers(): boolean {
  return read(OFF_KEY) !== "off";
}

export function setAskBeforePrayers(on: boolean): void {
  write(OFF_KEY, on ? "on" : "off");
  emit();
}

/** Whether to ask now: the question is on, it has not been asked today, and
 *  nothing is playing already. */
export function shouldAsk(playing: boolean, now: Date = new Date()): boolean {
  if (playing) return false;
  if (!askBeforePrayers()) return false;
  return read(ASKED_KEY) !== localDay(now);
}

/** Asked, once it has come to stand: not again until tomorrow, whatever the answer. */
export function markAsked(now: Date = new Date()): void {
  write(ASKED_KEY, localDay(now));
}

/**
 * The question's moment on one prayer screen: `afterMs` after the screen
 * opens, if it should be asked then (shouldAsk, with what plays at that
 * moment). The function it returns calls the question off: the screen has
 * gone, or the reader answered first by opening the picker themselves. Until
 * 2026-10-17 the picker did not call it off, so a reader who tapped Chant in
 * the first moment had the question rise over the picker they had just
 * opened (the export walk, section 39). The question that comes says so
 * itself (markAsked): one that has no room does not come, and is not spent.
 */
export function chantAskLater(afterMs: number, playing: () => boolean, ask: () => void): () => void {
  const id = setTimeout(() => {
    if (shouldAsk(playing())) ask();
  }, afterMs);
  return () => clearTimeout(id);
}

/** The air between the question's card and a button: nearer than this, and it counts as lying over it. */
const AIR_PX = 8;

type Box = Pick<DOMRect, "left" | "top" | "right" | "bottom">;
export const liesOver = (card: Box, button: Box): boolean =>
  Math.max(card.left, button.left) - Math.min(card.right, button.right) < AIR_PX &&
  Math.max(card.top, button.top) - Math.min(card.bottom, button.bottom) < AIR_PX;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The picker's "Ask before my prayers" switch. */
export function useAskBeforePrayers(): boolean {
  return useSyncExternalStore(subscribe, askBeforePrayers, () => true);
}

"use client";

/**
 * What of the screen is really there to draw on.
 *
 * `useVisibleFrame` is the part the on-screen keyboard has not covered. A
 * phone lays its keyboard over the bottom of the page without shrinking the
 * page (Chrome on Android since 108, Safari always), so `position: fixed;
 * bottom: 0` and `dvh` both sit under it. A surface that takes typing sizes
 * its box to this frame instead, and its last row ends above the keyboard.
 * Inside the Android app it is the other way: the safe-area plugin pads the
 * window for a keyboard one of the page's fields asked for, so the web view
 * itself is as tall as what the keyboard leaves, and the frame is the whole
 * window; a box sized to the frame is right either way. What is fixed at the
 * foot rides up with the window there, which is why it steps away while the
 * keyboard is up (lib/ui/keyboardFlag.ts).
 * A headless browser has no keyboard, so a check for this has to stand one in
 * by replacing `window.visualViewport` before the page's code runs.
 *
 * `useIsPhoneWidth` is the `md` breakpoint read live, for the few places
 * where a phone and a computer are different components rather than
 * different classes.
 *
 * Both are read through useSyncExternalStore, so the server and the first
 * client render agree (null, false) and nothing is set from an effect.
 */

import { useSyncExternalStore } from "react";

export type VisibleFrame = {
  /** How far the visible part starts below the top of the layout, in px. */
  top: number;
  /** Its height, in px. */
  height: number;
};

let frameCache: VisibleFrame | null = null;
let keyboardCache = false;
/**
 * Whether each may have changed since it was last read. Reading the visual viewport makes the browser lay the page
 * out first, there and then, and React reads a store again at every change it makes: with a page switch under way
 * each reading styled and laid out the page being put in, half done (61 of the 938 ms from a tap on You to You, on
 * build 116 with the processor slowed four times). So it is read once, and again only when the screen says it moved.
 */
const stale = { frame: true, keyboard: true };
let watched: VisualViewport | null = null;

/** Listens before any reader of the store does, so theirs find it said. */
function watch(vv: VisualViewport): void {
  if (watched === vv) return;
  watched = vv;
  stale.frame = stale.keyboard = true;
  const moved = () => {
    stale.frame = stale.keyboard = true;
  };
  vv.addEventListener("resize", moved);
  vv.addEventListener("scroll", moved);
  window.addEventListener("resize", moved);
}

function readFrame(): VisibleFrame | null {
  if (typeof window === "undefined") return null;
  const vv = window.visualViewport;
  if (!vv) return null;
  watch(vv);
  if (!stale.frame) return frameCache;
  stale.frame = false;
  // A pinch zoom moves the visual viewport too. A zoomed page is the reader's
  // own doing: keep the last unzoomed frame rather than chase their fingers.
  if (Math.abs(vv.scale - 1) > 0.01) return frameCache;
  const top = Math.round(vv.offsetTop);
  const height = Math.round(vv.height);
  if (!frameCache || frameCache.top !== top || frameCache.height !== height) {
    frameCache = { top, height };
  }
  return frameCache;
}

function subscribeFrame(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const vv = window.visualViewport;
  if (!vv) return () => {};
  vv.addEventListener("resize", onChange);
  vv.addEventListener("scroll", onChange);
  return () => {
    vv.removeEventListener("resize", onChange);
    vv.removeEventListener("scroll", onChange);
  };
}

const noFrame = () => null;

/** The visible part of the screen, or null where the browser cannot say. */
export function useVisibleFrame(): VisibleFrame | null {
  return useSyncExternalStore(subscribeFrame, readFrame, noFrame);
}

/**
 * The tallest the visible part has been at this width: the screen with no
 * keyboard. A phone that lays its keyboard over the page leaves the window
 * as it was and shortens the visible part; one that resizes the page for it
 * (an Android app's window) shortens the window too. Measured against the
 * tallest the visible part has been, the keyboard shows either way. A turn
 * of the phone changes the width and starts the measure again.
 */
let tallest = { width: 0, height: 0 };

/** Whether a keyboard covers the foot of the screen. Pure but for the measure above. */
export function keyboardCovers(width: number, height: number, top: number, windowHeight: number): boolean {
  if (width !== tallest.width) tallest = { width, height };
  else if (height > tallest.height) tallest = { width, height };
  return tallest.height - height > 120 || windowHeight - (top + height) > 120;
}

function readKeyboard(): boolean {
  if (typeof window === "undefined") return false;
  const vv = window.visualViewport;
  if (!vv) return false;
  watch(vv);
  if (!stale.keyboard) return keyboardCache;
  stale.keyboard = false;
  keyboardCache =
    Math.abs(vv.scale - 1) <= 0.01 && keyboardCovers(Math.round(vv.width), Math.round(vv.height), Math.round(vv.offsetTop), window.innerHeight);
  return keyboardCache;
}

/**
 * How tall the screen is where a keyboard covers part of it: the tallest the visible part has been at this width. Asked
 * once before a keyboard comes, or it is the height the keyboard left.
 */
export function screenHeight(): number {
  readKeyboard();
  return Math.max(tallest.height, window.innerHeight);
}

/**
 * A phone on its side: as wide as a tablet, with no height to spare (under 561px, as the player's own rule says). By the
 * height with no keyboard, or a tablet on its side would be taken for one while the keys are up.
 */
export function onItsSide(): boolean {
  return window.innerWidth >= 640 && screenHeight() < 561;
}

const notAside = () => false;

/** The same, read live. False on the server and before hydration. */
export function useOnItsSide(): boolean {
  return useSyncExternalStore(subscribeFrame, onItsSide, notAside);
}

const noKeyboard = () => false;

/**
 * Whether the on-screen keyboard is up (1.8, the one search: its field sits
 * over the keyboard, and what it shows changes when the keyboard steps
 * away). False where the browser cannot tell, and on the server.
 */
export function useKeyboardUp(): boolean {
  return useSyncExternalStore(subscribeFrame, readKeyboard, noKeyboard);
}

const PHONE = "(max-width: 767.98px)";

function subscribePhone(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function readPhone(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.(PHONE).matches);
}

const notPhone = () => false;

/** True below the `md` breakpoint. False on the server and before hydration. */
export function useIsPhoneWidth(): boolean {
  return useSyncExternalStore(subscribePhone, readPhone, notPhone);
}

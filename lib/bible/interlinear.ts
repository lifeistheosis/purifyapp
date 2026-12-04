"use client";

import { startTransition, useCallback, useEffect, useState, useSyncExternalStore } from "react";

/**
 * App-wide Interlinear toggle. When ON, the chapter reader shows the
 * original Greek alongside the English.
 *
 * Stored as a single boolean in localStorage so the choice persists across
 * chapters and reloads. All consumers share one source of truth via
 * useSyncExternalStore, so multiple instances on the same page stay in sync
 * without per-instance effect setState.
 */

const KEY = "purify:interlinear";
const EVT = "purify:interlinear:change";

function read(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Turn the switch over: every reader of it hears, the chapters a moment after the switch itself (useInterlinearDrawn). */
export function toggleInterlinear(): void {
  const next = !read();
  try {
    if (next) window.localStorage.setItem(KEY, "1");
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage may be unavailable */
  }
  window.dispatchEvent(new CustomEvent(EVT, { detail: { on: next } }));
}

/** The switch as the switch shows it: changed in the frame it is tapped. */
export function useInterlinear() {
  const on = useSyncExternalStore(subscribe, read, () => false);
  const toggle = useCallback(() => toggleInterlinear(), []);
  return { on, toggle };
}

// Every chapter's way of hearing the switch: one listener for them all, which
// hands the change to each in one transition.
const drawers = new Set<(on: boolean) => void>();
function drawAll(): void {
  const on = read();
  startTransition(() => {
    for (const draw of drawers) draw(on);
  });
}
const nothingToHear = () => () => {};

/**
 * The switch as a chapter draws it (build 102 note 7, the owner, 2026-12-04:
 * "Turning on the interlinear Greek is a little buggy and it's a little low
 * FPS"). A chapter turning to its Greek is the whole chapter drawn again, each
 * verse with its Greek beside it, and while that was drawn the switch that was
 * tapped stood still. A change read through useSyncExternalStore is drawn at
 * once, whatever wraps it, so the chapter does not read the switch that way:
 * it is told of each change inside a transition, which React draws after the
 * switch has moved and pauses for each frame. Where the page was drawn on the
 * server it starts as the server drew it (off) and turns once it is live, as
 * useInterlinear does.
 */
export function useInterlinearDrawn(): boolean {
  const live = useSyncExternalStore(nothingToHear, () => true, () => false);
  const [on, setOn] = useState(read);
  useEffect(() => {
    if (drawers.size === 0) {
      window.addEventListener(EVT, drawAll);
      window.addEventListener("storage", drawAll);
    }
    drawers.add(setOn);
    // A change between the first drawing and now, heard as any other is.
    queueMicrotask(() => {
      if (drawers.has(setOn)) startTransition(() => setOn(read()));
    });
    return () => {
      drawers.delete(setOn);
      if (drawers.size === 0) {
        window.removeEventListener(EVT, drawAll);
        window.removeEventListener("storage", drawAll);
      }
    };
  }, []);
  return live && on;
}

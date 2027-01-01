"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/lib/ui/motion";

/** How long what was there takes to go (path.css, .path-said). */
const GOES_MS = 180;

/** A thing on show whose place the next one takes: what is shown now, and whether it is going. */
export type Turn<T> = { shown: T; going: boolean; turned: boolean };

/**
 * Words that take turns in one place, in the title's own motion: what was there goes, and only then is it changed for the
 * next, which comes up from below. So one alone is ever on the page, and whatever moves under it moves while nothing is
 * seen. Turned faster than it can go, it goes once and comes back as the last one asked for.
 */
export function useTurn<T>(value: T): Turn<T> {
  const less = useReducedMotion();
  const [now, setNow] = useState({ shown: value, turned: false });
  const next = useRef(value);
  const going = now.shown !== value;
  useEffect(() => {
    next.current = value;
  }, [value]);
  useEffect(() => {
    if (!going) return;
    const change = window.setTimeout(() => setNow({ shown: next.current, turned: true }), less ? 0 : GOES_MS);
    return () => window.clearTimeout(change);
  }, [going, less]);
  return { shown: now.shown, going, turned: now.turned };
}

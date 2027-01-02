"use client";

import { useEffect, useRef } from "react";

/**
 * How often what is open in Community reads itself again, in ms.
 *
 * Polling rather than Supabase realtime, deliberately. Realtime has no
 * precedent in this repo: no channel is opened anywhere, no migration adds a
 * table to the `supabase_realtime` publication, and the native shell would
 * need a new WebSocket egress path that neither `build:android` nor
 * `build:ios` exercises. The admin console already polls at 5s and 10s
 * (LiveTab, OverviewTab), so this is the pattern the codebase supports today.
 *
 * It was eight seconds until 2026-11-21. Every ask is a read of the whole
 * feed, and at eight seconds a reader with Community open for an hour moved
 * about 28 MB out of the database, which helped take the project past its
 * free quota. Twenty is still quick for a feed of prayers and questions, and
 * the server now holds the public feed for a moment too
 * (lib/community/feedMemo.ts).
 */
export const POLL_MS = 20_000;

/**
 * Asks again every POLL_MS while the page is being looked at, and at once on
 * the way back to it: from a locked screen or another app, and when a dropped
 * connection returns. Paused while the document is hidden, so a phone in a
 * pocket is not calling the API for a screen nobody is looking at; and while
 * `on` is false. The feed's read and an open post's replies are never asked
 * for together: one of the two is on the screen (2.1, note 44).
 */
export function useWhileSeen(again: () => void, on: boolean): void {
  const ask = useRef(again);
  useEffect(() => {
    ask.current = again;
  });
  useEffect(() => {
    if (!on) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      timer ??= setInterval(() => ask.current(), POLL_MS);
    };
    const stop = () => {
      if (timer !== null) clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        ask.current();
        start();
      } else stop();
    };
    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);
    // A native app resuming from background fires focus but not always
    // visibilitychange, and a dropped connection coming back fires online.
    window.addEventListener("focus", onVisibility);
    window.addEventListener("online", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
      window.removeEventListener("online", onVisibility);
    };
  }, [on]);
}

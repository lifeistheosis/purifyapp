"use client";

import { useEffect } from "react";

import { isNoise } from "@/lib/errors/noise";
import { reportError } from "@/lib/errors/report";
import { reloadForStalePart, reloadMendsInPlace } from "@/lib/errors/staleReload";

/**
 * The errors list's ears on every screen (admin item A10, lib/errors/report.ts):
 * a script that fails, or a promise that fails with nobody waiting on it, is
 * reported once, the same way the error boundaries and the API calls report
 * theirs. Mounted once, in the root frame.
 *
 * Left out, because they say nothing a reader met: the kinds lib/errors/noise.ts
 * names (an aborted View Transition, a wallet extension, a link scanner, a
 * dropped connection, the browser's "ResizeObserver loop" notice, a
 * cross-origin script's bare "Script error.", a cancelled request). A part of
 * the website's code that a tap asked for and that did not come, after a
 * silent drop, loads the page again, as the error screen does
 * (lib/errors/staleReload.ts); it is reported only when the reload is held
 * back: twice in a minute, with no signal, while a field on the page holds
 * words, or when the page asked for the part by itself.
 */
export function noise(message: string | undefined, name?: string): boolean {
  return isNoise({ message, name });
}

function heard(error: Error | null, message: string | undefined): void {
  if (noise(error?.message ?? message, error?.name)) return;
  const stale = error ?? (message ? new Error(message) : null);
  if (stale && reloadMendsInPlace(stale)) {
    reloadForStalePart();
    return;
  }
  reportError({ source: "screen", message: error ?? message });
}

export function ErrorReportBridge() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      heard(e.error instanceof Error ? e.error : null, e.message);
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      const reason: unknown = e.reason;
      const error = reason instanceof Error ? reason : null;
      heard(error, error ? error.message : typeof reason === "string" ? reason : undefined);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}

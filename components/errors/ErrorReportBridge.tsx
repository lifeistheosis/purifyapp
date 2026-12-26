"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { isNoise } from "@/lib/errors/noise";
import { reportError } from "@/lib/errors/report";
import { forgetWriting, mendByReload, noteWriting, reloadMendsInPlace, whatOfThePart } from "@/lib/errors/staleReload";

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
 * the website's code that a tap asked for and that the website no longer has,
 * after a silent drop, loads the page again, as the error screen does
 * (lib/errors/staleReload.ts); it is reported only when the reload is held
 * back: twice in a minute, with no answer from the website, once the reader
 * has written something on the page, on their way to another page, or when
 * the page asked for the part by itself. One the website still has did not
 * come for a weak signal: it is reported, and the page is left alone.
 *
 * Its eyes too, on whether the reader has written something on the page that
 * is open: only that they have, never what.
 */
export function noise(message: string | undefined, name?: string): boolean {
  return isNoise({ message, name });
}

function heard(error: Error | null, message: string | undefined): void {
  if (noise(error?.message ?? message, error?.name)) return;
  const stale = error ?? (message ? new Error(message) : null);
  const say = () => reportError({ source: "screen", message: error ?? message });
  if (!stale || !reloadMendsInPlace(stale)) return say();
  void whatOfThePart(stale)
    .then((part) => part === "gone" && mendByReload(stale))
    .then((going) => {
      if (!going) say();
    });
}

export function ErrorReportBridge() {
  // Another page: nothing is written on it yet.
  const pathname = usePathname();
  useEffect(() => forgetWriting(), [pathname]);
  useEffect(() => {
    const onWriting = (e: Event) => noteWriting(e.target);
    document.addEventListener("input", onWriting, { capture: true, passive: true });
    return () => document.removeEventListener("input", onWriting, { capture: true });
  }, []);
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

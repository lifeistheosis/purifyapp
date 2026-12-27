"use client";

// The one bar that offers Undo after a removal (1.7: Saved, the journal). At
// the foot, over the tab bar and the mini player, in the flow bar's place
// (components/flow/FlowBarShell.tsx), for five seconds (lib/ui/useUndo.ts).
// It says so politely to a screen reader (role=status) and takes no focus:
// the reader's hand stays where it was.
//
// What floats in its band steps aside while it shows: the reader's pill and
// dock, a work's pill, the day's readings bar, a verse's tools
// (lib/ui/overlay.ts, toastRises; app/globals.css, "What steps aside for a
// toast"). Build 95 note 7: the Highlighted toast stood over the chapter
// pill, whose top showed above it. It comes 40ms after they begin to go, so
// the two never read through each other.

import Link from "next/link";
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/ui/motion";
import { useMounted } from "@/lib/useMounted";
import { toastRises } from "@/lib/ui/overlay";
import type { UndoEntry } from "@/lib/ui/useUndo";

/**
 * How long the bar takes to go (his word, 2026-11-29: "the highlight removed
 * notification doesnt fade out smoothly"): it left in one frame. It sinks a
 * little and fades on the house's way out, and what stepped aside for it
 * comes back only once it has gone, so the two never stand over each other.
 */
export const UNDO_LEAVE_MS = 200;

export function UndoBar({
  entry,
  onUndo,
  onGo,
  overSheet = false,
}: {
  entry: UndoEntry | null;
  onUndo: () => void;
  onGo?: () => void;
  /** Over a sheet (z-[60]) rather than the page: the bell's removals (2.1). */
  overSheet?: boolean;
}) {
  const { t } = useTranslate();
  // The bar drawn: the live entry, or the last one while it goes.
  const [drawn, setDrawn] = useState<UndoEntry | null>(entry);
  const [leaving, setLeaving] = useState(false);
  const [was, setWas] = useState<UndoEntry | null>(entry);
  if (entry !== was) {
    setWas(entry);
    if (entry) {
      setDrawn(entry);
      setLeaving(false);
    } else if (drawn) {
      // Under the motion switch it goes at once.
      if (prefersReducedMotion()) setDrawn(null);
      else setLeaving(true);
    }
  }
  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(() => {
      setDrawn(null);
      setLeaving(false);
    }, UNDO_LEAVE_MS);
    return () => window.clearTimeout(id);
  }, [leaving]);
  const showing = drawn !== null;
  // Before the frame the bar is first drawn in, so what it would meet begins
  // to go in that same frame; and held until the bar has gone.
  useLayoutEffect(() => {
    if (!showing) return;
    return toastRises();
  }, [showing]);
  // Over a sheet it is put at the page's root, beside the sheet's own layer: drawn where the sheet was opened (the
  // tab bar's layer), it would stand under it. Only once the page is the reader's (useMounted).
  const mounted = useMounted();
  const root = overSheet && mounted ? document.body : null;
  if (overSheet && !root) return null;
  const bar = (
    <div
      className={cn(
        "now-playing-lift over-player pointer-events-none fixed inset-x-0 bottom-0 px-3 pb-[calc(env(safe-area-inset-bottom)+0.375rem)] md:pb-6",
        overSheet ? "z-[65]" : "z-[55]",
      )}
      style={{ transform: "translateY(calc(-1 * var(--now-playing-h, 0px)))" }}
    >
      <div role="status" aria-live="polite" className="mx-auto max-w-md">
        {drawn ? (
          <div
            data-undo-bar=""
            data-leaving={leaving ? "" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[18px] bg-night-soft py-1.5 pe-1.5 ps-4 shadow-[0_14px_34px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-paper/10",
              leaving
                ? "pointer-events-none motion-safe:animate-[undo-out_200ms_cubic-bezier(0.4,0,1,1)_forwards]"
                : "pointer-events-auto motion-safe:animate-[undo-in_220ms_cubic-bezier(0.22,1,0.36,1)_40ms_backwards]",
            )}
          >
            <p className={cn("min-w-0 flex-1 font-sans text-ui text-paper", drawn.only ? "py-2.5 pe-2.5" : "truncate")}>{drawn.label}</p>
            {drawn.only ? null : drawn.go ? (
              // The way to where the thing now is, in the action's own place and look.
              <Link
                href={drawn.go.href}
                tabIndex={leaving ? -1 : undefined}
                onClick={onGo}
                className="tap-press inline-flex min-h-11 shrink-0 items-center rounded-pill px-4 font-sans text-ui font-semibold text-paper hover:bg-paper/10"
              >
                {drawn.go.label}
              </Link>
            ) : (
              <button
                type="button"
                tabIndex={leaving ? -1 : undefined}
                onClick={onUndo}
                className="tap-press inline-flex min-h-11 shrink-0 items-center rounded-pill px-4 font-sans text-ui font-semibold text-paper hover:bg-paper/10"
              >
                {t("common.undo")}
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
  return overSheet && root ? createPortal(bar, root) : bar;
}

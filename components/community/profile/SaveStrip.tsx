"use client";

// The profile form's save strip: that something is unsaved, with Reset and Save beside it; then "Saved.", for a
// moment; then nothing (his note 52, 2026-12-25, on build 118: "the saved at the bottom is just floating").
//
// In the apps it stands on the tab bar in the form of what else stands there, the toast's and the day's readings'
// (components/ui/UndoBar.tsx, components/flow/FlowBarShell.tsx): the bar's own width, ground and round corners. It
// was drawn before the tab bar was rounded, as a square band the whole width of the screen, with the page showing
// between the two and under them. It goes down to the foot as the tab bar goes and comes back up with it, steps
// aside for a sheet and for a toast, and leaves as the toast does (app/globals.css, .now-playing-lift).
//
// The website has no tab bar: there it is the band at the window's foot it always was.

import { useEffect, useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { UNDO_LEAVE_MS } from "@/components/ui/UndoBar";
import { cn } from "@/lib/cn";
import { useIsNative } from "@/lib/platform/native";
import { prefersReducedMotion } from "@/lib/ui/motion";

/** What it says, and which of the three it is. */
export type StripLine = { text: string; tone: "unsaved" | "ok" | "error" };

const TONE = { unsaved: "text-paper/70", ok: "text-paper/80", error: "text-rose-300" } as const;

export function SaveStrip({
  line,
  children,
}: {
  /** What it says, or null when there is nothing to say: then it leaves. */
  line: StripLine | null;
  /** Reset and Save, while there is something to save. */
  children?: ReactNode;
}) {
  const { t } = useTranslate();
  const native = useIsNative();
  const said = line?.text ?? null;
  // The words drawn: the live ones, or the last while the strip goes.
  const [drawn, setDrawn] = useState<StripLine | null>(line);
  const [leaving, setLeaving] = useState(false);
  const [was, setWas] = useState<string | null>(said);
  if (said !== was) {
    setWas(said);
    if (line) {
      setDrawn(line);
      setLeaving(false);
    } else if (prefersReducedMotion()) setDrawn(null);
    else setLeaving(true);
  }
  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(() => {
      setDrawn(null);
      setLeaving(false);
    }, UNDO_LEAVE_MS);
    return () => window.clearTimeout(id);
  }, [leaving]);
  if (!drawn) return null;

  const motion = leaving
    ? "pointer-events-none motion-safe:animate-[undo-out_200ms_cubic-bezier(0.4,0,1,1)_forwards]"
    : "pointer-events-auto motion-safe:animate-[undo-in_220ms_cubic-bezier(0.22,1,0.36,1)_backwards]";
  const words = (
    <p role="status" className={cn("min-w-0 flex-1 whitespace-pre-line font-sans text-detail", TONE[drawn.tone])}>
      {drawn.text}
    </p>
  );
  const actions = <div className="flex shrink-0 items-center gap-2">{children}</div>;

  if (native) {
    return (
      <div
        role="region"
        aria-label={t("profile.saveBar")}
        data-foot-bar=""
        // What stands at the foot of the screen (lib/ui/readingPlace.ts).
        data-screen-edge="bottom"
        className="now-playing-lift over-player pointer-events-none fixed inset-x-0 bottom-0 z-[54] px-3"
        style={{ transform: "translateY(calc(-1 * var(--now-playing-h, 0px)))" }}
      >
        <div
          className={cn(
            "mx-auto flex min-h-14 max-w-md items-center gap-3 rounded-[18px] bg-night-soft py-1.5 pe-1.5 ps-4 shadow-[0_14px_34px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-paper/10",
            motion,
          )}
        >
          {words}
          {actions}
        </div>
      </div>
    );
  }
  return (
    <div
      role="region"
      aria-label={t("profile.saveBar")}
      data-foot-bar=""
      className={cn(
        "fixed inset-x-0 bottom-[calc(var(--now-playing-h)+env(safe-area-inset-bottom,0px))] z-40 border-t border-paper/10 bg-night px-5 py-2 md:bottom-0",
        motion,
      )}
    >
      <div className="mx-auto flex w-full max-w-[640px] items-center justify-between gap-3">
        {words}
        {actions}
      </div>
    </div>
  );
}

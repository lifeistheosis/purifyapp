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

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { UNDO_LEAVE_MS } from "@/components/ui/UndoBar";
import { cn } from "@/lib/cn";
import { useIsNative } from "@/lib/platform/native";
import { prefersReducedMotion } from "@/lib/ui/motion";

/**
 * What it says, and which of the three it is. `brief`: the buttons say it alone, and the words are for a screen reader:
 * a strip of one row, so the choices over it keep their room. `plain`: so too where its words find no room beside the
 * buttons in two lines. In French they stood four lines tall in a column of their own at 390.
 */
export type StripLine = { text: string; tone: "unsaved" | "ok" | "error"; brief?: boolean; plain?: boolean };

const TONE = { unsaved: "text-quiet", ok: "text-ink", error: "text-red" } as const;

export function SaveStrip({
  line,
  atEnd = false,
  children,
}: {
  /** What it says, or null when there is nothing to say: then it leaves. */
  line: StripLine | null;
  /** In the apps, at the side where the choices are, off the card that stands beside them. */
  atEnd?: boolean;
  /** Reset and Save, while there is something to save. */
  children?: ReactNode;
}) {
  const { t } = useTranslate();
  const native = useIsNative();
  const said = line?.text ?? null;
  // What is drawn: the live words and buttons, or the last ones while the strip goes, so that it leaves whole.
  const [drawn, setDrawn] = useState<(StripLine & { buttons?: ReactNode }) | null>(line && { ...line, buttons: children });
  const [leaving, setLeaving] = useState(false);
  const [was, setWas] = useState<string | null>(said);
  if (said !== was) {
    setWas(said);
    if (line) {
      setDrawn({ ...line, buttons: children });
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
  const sentence = useRef<HTMLParagraphElement>(null);
  const [crowded, setCrowded] = useState<string | null>(null);
  const plain = (line ?? drawn)?.plain ? said : null;
  useLayoutEffect(() => {
    const p = sentence.current;
    const buttons = p?.nextElementSibling;
    if (!p || !buttons || !plain) return;
    const box = p.getBoundingClientRect();
    if (box.height > 2.5 * parseFloat(getComputedStyle(p).lineHeight) || box.bottom <= buttons.getBoundingClientRect().top + 1) setCrowded(plain);
  }, [plain]);
  if (!drawn) return null;

  const motion = leaving
    ? "pointer-events-none motion-safe:animate-[undo-out_200ms_cubic-bezier(0.4,0,1,1)_forwards]"
    : "pointer-events-auto motion-safe:animate-[undo-in_220ms_cubic-bezier(0.22,1,0.36,1)_backwards]";
  const { tone, text, ...how } = line ?? drawn;
  const brief = how.brief || (how.plain && crowded === text);
  const words = (
    // Beside the buttons, and over them where the phone's letters leave no room for both.
    <p ref={sentence} role="status" className={brief ? "sr-only" : cn("min-w-[min(100%,calc(84px*var(--letters,1)))] flex-1 whitespace-pre-line font-sans text-detail", TONE[tone])}>
      {text}
    </p>
  );
  // No wider than the strip: with the largest letters the buttons stand one over the other, and ran out of it in German.
  const actions = <div className={cn("flex min-w-0 max-w-full flex-wrap items-center gap-x-2", brief ? cn("flex-1 justify-between", !native && "-ms-2.5") : "ms-auto justify-end")}>{line ? children : drawn.buttons}</div>;

  if (native) {
    return (
      <div
        role="region"
        aria-label={t("profile.saveBar")}
        data-foot-bar=""
        // What stands at the foot of the screen (lib/ui/readingPlace.ts).
        data-screen-edge="bottom"
        // Under the tab bar (z-50), so the ground behind it can go on beneath that bar's line.
        className="now-playing-lift over-player pointer-events-none fixed inset-x-0 bottom-0 z-[49] px-3"
        style={{ transform: "translateY(calc(-1 * var(--now-playing-h, 0px)))" }}
      >
        {/* The page's own ground goes on from behind the strip to under the tab bar's line, 8px below it: the names of the choices
            that pass there stood cut in half between the two. Past the line, or a phone whose pixels are not whole ones of the
            page's shows their tops along it. The strip's own box goes as far, so a tap between the two takes none of them. */}
        <div className={cn("relative -mb-3 max-w-md pb-3", atEnd ? "me-0 ms-auto" : "mx-auto", motion)}>
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-1/2 bg-page" />
          <div className={cn("relative flex min-h-14 flex-wrap items-center gap-x-3 rounded-[18px] bg-card py-1.5 pe-1.5 shadow-float ring-1 ring-inset ring-line", brief ? "ps-1.5" : "ps-4")}>
            {words}
            {actions}
          </div>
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
        "fixed inset-x-0 bottom-[calc(var(--now-playing-h)+env(safe-area-inset-bottom,0px))] z-40 border-t border-line bg-page px-5 py-2 md:bottom-0",
        motion,
      )}
    >
      <div className="mx-auto flex w-full max-w-[640px] flex-wrap items-center justify-between gap-x-3">
        {words}
        {actions}
      </div>
    </div>
  );
}

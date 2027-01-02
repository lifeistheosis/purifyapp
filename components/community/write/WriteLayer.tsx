"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { prefersReducedMotion } from "@/lib/ui/motion";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { useVisibleFrame } from "@/lib/ui/viewport";

import "./write.css";

/** How long the page takes to go back down off the screen: a sheet's own way out (lib/ui/useDraggableSheet.ts). */
export const WRITE_OUT_MS = 300;

/**
 * The page a reader writes on, over Community (2.1): one bar with the way out,
 * what is being written and the one button that sends it, and under it nothing
 * but the words, on the page's own ground.
 *
 * It comes up from the foot whole, as a sheet does, and goes down the same
 * way. It is as tall as what the keyboard leaves of the screen (lib/ui/
 * viewport.ts), so as the keyboard comes nothing on it moves. The page behind
 * is held still, and the bars at the foot step aside (lib/ui/overlay.ts).
 * Escape and Android's Back close it; Tab goes round it and never out to what
 * is behind.
 */
export function WriteLayer({
  open,
  title,
  send,
  canSend,
  onSend,
  onClose,
  asking = false,
  first,
  error,
  children,
}: {
  open: boolean;
  /** What is being written, in the bar. */
  title: string;
  /** What the one button says. */
  send: string;
  canSend: boolean;
  onSend: () => void;
  onClose: () => void;
  /** A question stands over the page, and answers Escape and Back itself. */
  asking?: boolean;
  /** What takes the focus as it opens, inside the tap, where a phone raises its keyboard for it. */
  first: RefObject<HTMLElement | null>;
  /** Why it was not sent: under the bar, over the words. */
  error?: string | null;
  children: ReactNode;
}) {
  const { t } = useTranslate();
  const root = useRef<HTMLDivElement>(null);
  const frame = useVisibleFrame();

  // Drawn from the opening until it has gone back down off the screen. Adjusted while rendering, so the first frame of
  // either way is right; with Purify's motion off it goes at once.
  const [drawn, setDrawn] = useState(open);
  const [leaving, setLeaving] = useState(false);
  if (open && (!drawn || leaving)) {
    setDrawn(true);
    setLeaving(false);
  } else if (!open && drawn && !leaving) {
    if (prefersReducedMotion()) setDrawn(false);
    else setLeaving(true);
  }
  useEffect(() => {
    if (!leaving) return;
    // The keyboard goes down with the page, not after it.
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && root.current?.contains(focused)) focused.blur();
    const timer = window.setTimeout(() => {
      setDrawn(false);
      setLeaving(false);
    }, WRITE_OUT_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    setOverlayOpen(true);
    return () => {
      unlockBodyScroll();
      setOverlayOpen(false);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const el = first.current;
    el?.focus({ preventScroll: true });
    if (el instanceof HTMLTextAreaElement) el.setSelectionRange(el.value.length, el.value.length);
  }, [open, first]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (asking || e.defaultPrevented) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !root.current) return;
      const stops = focusablesIn(root.current);
      if (!stops.length) return;
      e.preventDefault();
      stops[nextIndex(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey)]?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, asking, onClose]);
  useAndroidBack(open && !asking, onClose);

  if (!drawn || typeof document === "undefined") return null;
  return createPortal(
    <div ref={root} role="dialog" aria-modal="true" aria-label={title} data-write-page="" data-leaving={leaving ? "" : undefined} className="write-page">
      <div className="write-frame" style={frame ? { top: frame.top, height: frame.height } : undefined}>
        <div className="write-bar">
          <button type="button" onClick={onClose} aria-label={t("common.close")} className="ui-icon tap-press">
            <Close size={20} />
          </button>
          <p className="min-w-0 flex-1 truncate text-center font-sans text-body font-semibold text-ink">{title}</p>
          <button type="button" data-compose-send="" disabled={!canSend} onClick={onSend} className="ui-quiet ui-small ui-on hit-44 tap-press">
            {send}
          </button>
        </div>
        <div className="write-scroll">
          <div className="mx-auto w-full max-w-[640px] px-5 pb-10 pt-4">
            {error ? (
              <p role="alert" className="ui-line mb-4 !text-red">
                {error}
              </p>
            ) : null}
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

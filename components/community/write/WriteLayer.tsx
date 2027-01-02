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
 * The page a reader writes on, over Community (2.1): one bar with the way out
 * and the one button that sends it, and under it nothing but the words, on the
 * page's own ground.
 *
 * It comes up from the foot whole, as a sheet does, and goes down the same
 * way. It is as tall as what the keyboard leaves of the screen (lib/ui/
 * viewport.ts), so as the keyboard comes nothing on it moves. The page behind
 * is held still, and the bars at the foot step aside (lib/ui/overlay.ts).
 * Escape and Android's Back close it; Tab goes round it and never out to what
 * is behind; and the button it was opened from has the focus again when it goes.
 */
export function WriteLayer({
  open,
  label,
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
  /** What is being written, to a screen reader. */
  label: string;
  /** The same in the bar, where the page does not say it itself. */
  title?: string;
  /** What the one button says. */
  send: string;
  canSend: boolean;
  onSend: () => void;
  onClose: () => void;
  /** A question stands over the page, and answers Escape and Back itself. */
  asking?: boolean;
  /** What takes the focus as it opens, inside the tap, where a phone raises its keyboard for it. Null where something is chosen first: the way out has it. */
  first: RefObject<HTMLElement | null> | null;
  /** Why it was not sent: under the bar, over the words. */
  error?: string | null;
  children: ReactNode;
}) {
  const { t } = useTranslate();
  const root = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const from = useRef<Element | null>(null);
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

  // As it opens, and not as what is written changes under it: which one is first is the opening's.
  const opens = useRef(first);
  useLayoutEffect(() => {
    opens.current = first;
  });
  useLayoutEffect(() => {
    if (!open) return;
    from.current = document.activeElement;
    const el = opens.current?.current ?? close.current;
    el?.focus({ preventScroll: true });
    if (el instanceof HTMLTextAreaElement) el.setSelectionRange(el.value.length, el.value.length);
  }, [open]);
  // And as it closes, the button it was opened from has the focus again, so the keyboard goes down with the page. Where
  // no button had it (an iPhone gives a tapped one none), the words only let go of it. In a plain effect: React puts the
  // focus back where it was at the end of the commit that a layout effect is put away in.
  useEffect(() => {
    if (!open) return;
    const page = root.current;
    return () => {
      const writing = document.activeElement;
      const back = from.current;
      if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
      if (writing instanceof HTMLElement && writing === document.activeElement && page?.contains(writing)) writing.blur();
    };
  }, [open]);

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
    <div ref={root} role="dialog" aria-modal="true" aria-label={label} data-write-page="" data-leaving={leaving ? "" : undefined} className="write-page">
      <div className="write-frame" style={frame ? { top: frame.top, height: frame.height } : undefined}>
        <div className="write-bar">
          <button ref={close} type="button" data-compose-close="" onClick={onClose} aria-label={t("common.close")} className="ui-icon tap-press">
            <Close size={20} />
          </button>
          <p className="min-w-0 flex-1 text-balance text-center font-sans text-body font-semibold leading-tight text-ink">{title}</p>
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

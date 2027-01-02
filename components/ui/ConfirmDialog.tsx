"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useEscape } from "@/lib/ui/escape";
import { useKeepFocus } from "@/lib/ui/keepFocus";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { useReducedMotion } from "@/lib/ui/motion";
import { useDraggableSheet } from "@/lib/ui/useDraggableSheet";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";

/**
 * Purify-styled confirmation dialog. Replaces `window.confirm()` for
 * any destructive action so the site stops surfacing the browser's
 * generic Chrome / Safari modal (which reads as a system-level alert,
 * not part of the app's visual world).
 *
 * Design register matches the rest of the app:
 *   - A surface of the palette's own night with a thin hairline border.
 *   - Rubric-red treatment on the destructive button (matches the
 *     existing Unlink and SignOutEverywhere pill colors).
 *   - Backdrop tap, Escape, Android back, and Cancel all dismiss.
 *   - Focus lands on Cancel, and Enter presses the button it is on, so an
 *     absent-minded keypress doesn't commit.
 *
 * It moves like every pop-up card (lib/ui/useDraggableSheet): a bottom sheet
 * on a phone and a centred card above `md`, either way following the finger,
 * closing on a flick down, with the backdrop dimming in step.
 * While `pending` it cannot be dismissed: a drag springs back.
 *
 * Its two buttons are 44 to the touch (`min-h-11`). They stood at 39 until
 * 2026-11-11, their height coming from their words and padding alone, which
 * the touch count (lib/ui/__tests__/touchTargets.test.ts) cannot see; a
 * drawing of the care note's question measured it.
 * lib/ui/__tests__/confirmDialogTargets.test.ts holds them.
 *
 * Its card follows the reader's palette (`.ui-sheet`, app/pieces.css). Until 2026-11-11
 * the card's gradient was Dark's two night colours typed out, so on Light the
 * card stayed near-black under words that had turned dark: the question stood
 * at 1.42:1 and Cancel at 1.07:1, measured on a drawing of a campaign's
 * take-down question (scripts/mock-campaigns.mjs, still 48).
 * lib/ui/__tests__/confirmDialogPalette.test.ts holds it on all five palettes.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  pending = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  /** When true, the confirm button is disabled and shows "Working…". */
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const reduced = useReducedMotion();
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const dismiss = () => {
    if (!pending) onCancel();
  };
  const { mounted, panelRef, scrimRef, bodyRef, grab } = useDraggableSheet({
    open,
    onClose: dismiss,
    reduced,
    half: 1,
    locked: pending,
  });

  useEffect(() => {
    if (!mounted) return;
    lockBodyScroll();
    setOverlayOpen(true);
    return () => {
      unlockBodyScroll();
      setOverlayOpen(false);
    };
  }, [mounted]);

  // Tab goes round inside it, and its going brings the reader back to what
  // asked (lib/ui/keepFocus.ts).
  const root = useRef<HTMLDivElement>(null);
  useKeepFocus(mounted, root);

  // Land focus on Cancel by default so an Enter keypress doesn't fire the
  // destructive action by accident.
  useEffect(() => {
    if (open) cancelBtnRef.current?.focus({ preventScroll: true });
  }, [open, mounted]);

  // Esc closes; Enter confirms (only when not pending). Escape is answered by
  // the overlay that rose last, so a press here does not also close a sheet
  // this dialog stands over (lib/ui/escape.ts).
  useEscape(open, (e) => {
    e.preventDefault();
    if (!pending) onCancel();
  });
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Enter") return;
      // On a button, Enter is that button's: until January 2, 2027 it confirmed from Cancel too.
      if ((e.target as Element | null)?.closest?.("button")) return;
      e.preventDefault();
      if (!pending) onConfirm();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pending, onConfirm]);

  useAndroidBack(mounted, dismiss);

  if (!mounted || typeof document === "undefined") return null;

  const confirmAccent = destructive
    ? "text-red"
    : "ui-on";

  return createPortal(
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:px-4"
    >
      {/* The scrim. Its opacity follows the card. */}
      <button
        ref={scrimRef}
        type="button"
        tabIndex={-1}
        aria-label={cancelLabel}
        onClick={dismiss}
        className="absolute inset-0 bg-[var(--scrim)]"
        style={{ opacity: 0 }}
      />

      {/* A sheet with a handle on a phone, a window in the middle above md. */}
      <div
        ref={panelRef}
        data-confirm-card=""
        className="ui-sheet relative w-full will-change-transform md:max-w-[420px] md:rounded-[28px] md:border md:border-line md:shadow-float"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >

        <div className="cursor-grab touch-none select-none active:cursor-grabbing md:hidden" {...grab}>
          <div className="flex justify-center pb-1 pt-2.5">
            <span aria-hidden className="ui-handle" />
          </div>
        </div>

        {/* On a phone the whole card pulls down from here too (the body's
            touch handling in useDraggableSheet). */}
        <div ref={bodyRef} className="px-5 pb-5 pt-3 md:pt-5">
          <h2
            id="confirm-dialog-title"
            className="ui-heading"
          >
            {title}
          </h2>
          <p className="ui-text mt-2 text-quiet">
            {description}
          </p>

          <div className="mt-7 flex items-center justify-end gap-3">
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={onCancel}
              disabled={pending}
              className="ui-quiet"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={pending}
              className={`ui-quiet ${confirmAccent}`}
            >
              {pending ? "Working…" : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

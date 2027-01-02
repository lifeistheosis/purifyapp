"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useEscape } from "@/lib/ui/escape";
import { useKeepFocus } from "@/lib/ui/keepFocus";
import { isNativeClient } from "@/lib/platform/native";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { longestWord } from "@/lib/onboarding/longestWord";
import { Close } from "@/components/ui/icons/Close";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { useReducedMotion } from "@/lib/ui/motion";
import { useDraggableSheet } from "@/lib/ui/useDraggableSheet";
import { useOnItsSide, useVisibleFrame } from "@/lib/ui/viewport";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * Shared bottom sheet, used by the saint-works reader (TOC), the Bible reader
 * (chapter picker, reader settings, cross-references, word study), Plus,
 * the shop filters, the Today verse card, the history timeline and the
 * update prompt. A phone's by design; on a computer a dropdown, a popover or a
 * sidebar is usually the better place, and a caller that has one opens that
 * and not this.
 *
 * WHATEVER OPENS IS SEEN (his note, 2026-12-23: "on desktop, when you click
 * about, nothing pops up"). Above `md` the website drew no sheet whose caller
 * had not asked for it with `desktop`, but it still opened: the page behind
 * stopped scrolling and nothing was there to close. The prayers' About and the
 * rope's Your rope did that on a computer, and a Plus mark's sheet in
 * Community and a chapter's discussions could. On the website a sheet that is
 * open is now drawn at every width, as the card `desktop` gives.
 *
 * It follows the finger, like the commentary sheet (lib/ui/useDraggableSheet):
 * the whole header drags both ways, the body pulls down from its top, a flick
 * closes it, and the backdrop dims in step with the sheet rather
 * than arriving at once. Long content opens to 60% of the screen and pulls up
 * to full, unless the sheet ends in its own action (`openFull`). The owner
 * asked for this on every pop-up card on 2026-10-01, after it shipped on the
 * commentary (2a1a80a8).
 *
 *  - `max-h-[85dvh]`, rounded top corners, a 44pt close button.
 *  - Backdrop tap, Escape, Android back and the close button all dismiss.
 *  - Body scroll is locked while open.
 *  - Registers with the shared overlay flag so floating UI (the PWA install
 *    banner) steps aside.
 *  - Reduced motion: the sheet and backdrop dissolve; a drag still follows
 *    the finger, because that is the reader's hand and not an animation.
 *  - On a tablet in the apps it is a centred panel 560px wide, not a bar
 *    across the whole screen (data-sheet-panel, globals.css, 1.7): the
 *    reader's translation, book and settings sheets open there now.
 *  - `layer="over-player"` stands it over Now Playing (z-[70]) at z-[80]:
 *    the sleep timer, the ambience sheet and the upgrade sheet opened from
 *    the player (1.7). Every other sheet stays at z-[60], under the player,
 *    as before.
 *  - `layer="over-all"` (build 90 note 1, the Terms and the Privacy Policy)
 *    stands it at z-[110], over whatever opened it: the onboarding's layer
 *    (z-[100]) and a purchase sheet.
 *  - `fill` (1.7, the journal's writing): the sheet takes the whole height
 *    of what the on-screen keyboard leaves (lib/ui/viewport.ts,
 *    useVisibleFrame), so a field in it is never under the keyboard. The box
 *    it sits in ignores the pointer, so the scrim behind still closes it.
 *  - `header` replaces the title row (a sheet with its own Cancel and Done);
 *    the handle above it still drags. `panelClassName` sizes the panel on a
 *    computer (a wider writing panel).
 *  - `lead` and `foot` (1.8, the Bible's books sheet, r3-20 A) stand still
 *    over and under the part that scrolls: a field the list scrolls under,
 *    and a row of doors at the sheet's foot.
 *  - `rest` and `clear` (N23, the reader's settings): a sheet whose page is what
 *    it changes. It opens only as high as `rest` says, and nothing darkens the
 *    page over it, so each change is seen there as it is made. A tap on the page
 *    still closes it.
 *  - `keyboard` (1.7.1, the highlight colours' names): a short sheet with a
 *    field in it. It keeps its own height, as any sheet does, and stands on
 *    the on-screen keyboard while one is up, in the same box `fill` uses, so
 *    the field and the button under it are never under the keys. One taller
 *    than what the keyboard leaves keeps its edge while its field still shows
 *    (build 97), and its body scrolls.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  /**
   * Optional class applied to the inner scrolling container. Pass
   * `space-y-3` etc. to control the children layout.
   */
  bodyClassName,
  /**
   * On a tablet in the apps, the computer's card in place of the tablet's own
   * panel. For a sheet a computer shows as well.
   *
   * On the website it changes nothing any more: every sheet there is the card
   * above `md` (WHATEVER OPENS IS SEEN, above). The card is capped and centred
   * because a 1920px-wide bar holding three menu items reads as a mistake.
   */
  desktop = false,
  /**
   * Open at full height even when the content is long. For a sheet whose
   * last line is its action (subscribe, update, apply filters), which a 60%
   * opening would hide below the screen.
   */
  openFull = false,
  /** Over Now Playing, for a sheet opened from inside it; or over everything. */
  layer,
  /** Beside the title, before the close button: a small mark (the Plus mark). */
  titleExtra,
  /** As tall as what the keyboard leaves, for a sheet that takes typing. */
  fill = false,
  /** Its own height, standing on the keyboard: a short sheet with a field. */
  keyboard = false,
  /** How high it stands when it opens, in px, in place of 60% of the screen. */
  rest,
  /** The page over it stays in full light. */
  clear = false,
  /** In place of the title row and its close button. */
  header,
  /** Added to the panel's classes, after the defaults (a computer's width). */
  panelClassName,
  /** Under the title, over the part that scrolls, and still while it does. */
  lead,
  /** At the sheet's foot, under the part that scrolls, and still while it does. */
  foot,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  bodyClassName?: string;
  desktop?: boolean;
  openFull?: boolean;
  layer?: "over-player" | "over-all";
  titleExtra?: React.ReactNode;
  fill?: boolean;
  keyboard?: boolean;
  rest?: (panel: HTMLElement) => number;
  clear?: boolean;
  header?: React.ReactNode;
  panelClassName?: string;
  lead?: React.ReactNode;
  foot?: React.ReactNode;
}) {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  // Read as it is drawn: a sheet is only ever drawn on the device, once opened, so no server's guess is in the way.
  const card = desktop || !isNativeClient();
  // A phone on its side is as wide as a tablet: there a sheet stands on the phone's foot, as it does upright.
  const aside = useOnItsSide();
  // The part of the screen the keyboard has not covered (fill and keyboard).
  const framed = fill || keyboard;
  const frame = useVisibleFrame();
  // half: 1 means a long sheet has no lower rest: it opens at its own height.
  // keyboardFoot: a `keyboard` sheet keeps its edge as the keyboard comes
  // while its field still shows (lib/ui/sheetKeyboard.ts, heldHeight).
  const { mounted, panelRef, scrimRef, bodyRef, grab } = useDraggableSheet({
    open,
    onClose,
    reduced,
    half: openFull || fill || keyboard ? 1 : undefined,
    rest,
    keyboardFoot: keyboard && frame ? frame.top + frame.height : null,
  });
  const keyboardUp =
    framed && frame !== null && typeof window !== "undefined" && window.innerHeight - (frame.top + frame.height) > 80;

  useEffect(() => {
    if (!mounted) return;
    lockBodyScroll();
    setOverlayOpen(true);
    return () => {
      unlockBodyScroll();
      setOverlayOpen(false);
    };
  }, [mounted]);

  // Escape closes the sheet that rose last, and it alone: one press, one
  // thing, as the phone's Back below (lib/ui/escape.ts).
  useEscape(mounted, onClose);

  // The keys and a screen reader go into it, stay in it, and come back to what
  // opened it (lib/ui/keepFocus.ts).
  const root = useRef<HTMLDivElement>(null);
  useKeepFocus(mounted, root);

  // Android hardware back closes the sheet rather than navigating away. The
  // sheet has no browser history of its own, so without this back feels stuck.
  useAndroidBack(mounted, onClose);

  if (!mounted || typeof document === "undefined") return null;

  // Portaled to <body>, same reasoning as the reader's "Exit focus" pill
  // (components/reader/ReaderPrefs.tsx): rendered inline, this z-[60] is
  // scoped to whatever stacking context the host page happens to create, so
  // the z-50 native tab bar painted OVER the sheet's lower region and buried
  // the chapter grid. At body level the z-index competes at the root, so a
  // modal sheet covers the app chrome the way a modal should.
  return createPortal(
    <div
      ref={root}
      tabIndex={-1}
      className={
        // native-md-block: inside the native shell a sheet is the only picker
        // there is, at every width. Without it a tablet lost the chapter grid,
        // the reader actions, the TOC and the update prompt above 768px.
        (card ? "" : "md:hidden native-md-block ") +
        (layer === "over-all" ? "fixed inset-0 z-[110]" : layer === "over-player" ? "fixed inset-0 z-[80]" : "fixed inset-0 z-[60]")
      }
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop. Its opacity is driven by the sheet's position. */}
      <button
        ref={scrimRef}
        type="button"
        tabIndex={-1}
        aria-label={t("common.close")}
        onClick={onClose}
        className={clear ? "absolute inset-0" : "absolute inset-0 bg-[var(--scrim)]"}
        style={{ opacity: 0 }}
      />
      {/* fill and keyboard: the panel stands in a box the size of what the
          keyboard has left, which lets the pointer through to the scrim. */}
      <div
        className={framed ? "pointer-events-none absolute inset-x-0" : "contents"}
        style={framed ? (frame ? { top: frame.top, height: frame.height } : { top: 0, bottom: 0 }) : undefined}
      >
        <div
          ref={panelRef}
          data-sheet-panel={card ? undefined : ""}
          className={cn(
            "ui-sheet absolute inset-x-0 bottom-0 flex flex-col will-change-transform",
            fill
              ? "pointer-events-auto h-[calc(100%-env(safe-area-inset-top,0px)-0.75rem)] max-h-full"
              : keyboard
                ? "pointer-events-auto max-h-[calc(100%-env(safe-area-inset-top,0px)-0.75rem)]"
                : "max-h-[85dvh]",
            // Desktop: a capped, centred panel lifted off the edge, so it reads
            // as a floating menu rather than a bar across the whole screen.
            card && "md:mx-auto md:max-w-[440px]",
            card && !aside && "ui-lifted",
            card && fill && "md:h-auto md:max-h-[min(720px,calc(100%-3rem))]",
            panelClassName,
          )}
          // Over the keyboard there is no home bar to clear.
          style={{ paddingBottom: keyboardUp ? "0px" : "env(safe-area-inset-bottom, 0px)" }}
        >
          {/* The handle and title bar are one grab area. touch-none stops the
              browser claiming the gesture before the pointer handlers see it. */}
          <div className="cursor-grab touch-none select-none active:cursor-grabbing" {...grab}>
            <div className="flex justify-center pb-1.5 pt-2.5">
              <span aria-hidden className="ui-handle" />
            </div>
            {header ?? (
              <div className="flex items-start justify-between gap-3 ps-5 pe-2 pb-2">
                {/* As the design draws it, and smaller only where one word is longer than the row: with the phone's larger letters
                    "Benachrichtigungen" ran on under the close. 88px: the row's edges, its gap and the close. */}
                <p className="ui-heading min-w-0 py-1.5" style={{ fontSize: `min(22px, (min(100vw, 440px) - ${titleExtra ? 148 : 88}px) / ${longestWord(title) || 1} / var(--letters, 1))` }}>
                  {title}
                </p>
                {titleExtra ? <span className="me-auto shrink-0">{titleExtra}</span> : null}
                <button
                  type="button"
                  aria-label={t("common.close")}
                  onClick={onClose}
                  className="ui-icon shrink-0"
                >
                  <Close size={20} />
                </button>
              </div>
            )}
          </div>
          {lead ? <div className="shrink-0 px-5">{lead}</div> : null}
          <div
            ref={bodyRef}
            className={"flex-1 overflow-y-auto overflow-x-clip overscroll-contain scrollbar-panel px-5 pb-5 " + (bodyClassName ?? "")}
          >
            {children}
          </div>
          {foot ? <div className="shrink-0">{foot}</div> : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}

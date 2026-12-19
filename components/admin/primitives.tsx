"use client";

// Shared primitives used across every admin tab. Kept colocated so a
// styling tweak in one place propagates everywhere.
//
// Every export below keeps the exact signature the 21 tabs already import.
// The visual layer is rebuilt on the operator theme in app/admin/admin-theme.css;
// no tab had to change to receive it.
//
// Two rules this file holds:
//   1. One ink (app/admin/admin-theme.css, v6). A solid fill marks selection
//      and the primary action and nothing else. A state is a shape beside a
//      word (StatusDot below: solid, ring, halo), never a colour, because
//      there is no colour.
//   2. Labels are sentence case. The old panel set every label in tracked
//      uppercase, which flattens hierarchy: when everything is a heading,
//      the eye has nothing to skip to. Size and weight carry rank instead.

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Close } from "@/components/ui/icons/Close";
import { Sparkline } from "./charts";
import { withLeadingMark } from "./Mark";
import { Select } from "./Select";

// The panel's dropdown lives in its own file (it is the size of a small tab)
// and is re-exported here, so a tab reaches it the same way as everything else.
export { Select, optionsFrom, type SelectOption } from "./Select";
// The emoji marker, drawn in the panel's ink. Its own file for the same
// reason, and so the Select can use it without importing this one back.
export { Mark } from "./Mark";
import { larpOn } from "@/lib/admin/larp";

/** Stamped into any file larp mode produces. See handleCsv. */
export const LARP_FILE_NOTE =
  "LARP MODE: every figure in this file is invented. Not real data.";
import { Odometer } from "./Odometer";
import { downloadCsv, toCsv } from "@/lib/admin/csv";
import { SENSITIVE } from "@/lib/admin/streamer";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/ui/overlay";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { measureRows, moveItem, playFlip } from "@/lib/ui/flip";

// ── Skeleton ────────────────────────────────────────────────────────────────
// Loading placeholder shaped like the thing it replaces. Additive export:
// tabs can adopt it to drop their spinners.
export function Skeleton({
  w = "100%",
  h = 12,
  className = "",
}: {
  w?: string | number;
  h?: string | number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={"adm-skeleton block " + className}
      style={{ width: w, height: h }}
    />
  );
}

// ── Card ────────────────────────────────────────────────────────────────────
export function Card({
  title,
  subtitle,
  action,
  children,
  accent,
  className,
}: {
  title?: string;
  /**
   * ReactNode, not string, and the reason is streamer mode. Masking is a CSS
   * class on an element, so a value baked into a template literal cannot be
   * masked at all: the two marketplace thread headers read
   * `Store <-> buyer_email` and put a customer's address on screen with no
   * element of its own to carry .adm-sensitive. A node can hold an <Email>.
   */
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  accent?: boolean;
  /** Layout for the card's own box, e.g. "flex flex-col" to pin a footer. */
  className?: string;
}) {
  return (
    <section
      // ── THE PANEL'S DENSITY LIVES HERE ────────────────────────────────
      //
      // p-3/p-4, down from p-4/p-5, and the same reduction runs through
      // StatCard and KpiCard below and through the type scale in all three.
      // This was 20px of padding around a 28px figure and a 13px label, so a
      // card carrying one number stood 96px tall and a row of four filled a
      // laptop screen. A dashboard is read by comparing things to each other,
      // and it can only do that for as many things as fit at once.
      //
      // Changed in the primitives rather than per tab, deliberately: every
      // card in sixteen tabs is one of these three components, so the scale is
      // consistent by construction instead of by everyone remembering it. The
      // rail is untouched; the owner has it where they want it.
      className={"rounded-[var(--adm-radius)] border p-3 md:p-4" + (className ? ` ${className}` : "")}
      style={{
        // An accent card is the well (--adm-panel-2) inside the firmer of the
        // two outlines. Both are tokens, so the contrast test covers the text
        // on it. It was a 7% mix of the ink into the panel, a grey nothing
        // measured, and the quiet ink on that came out at 4.47:1.
        background: accent
          ? "var(--adm-panel-2)"
          : "var(--adm-panel)",
        borderColor: accent
          ? "var(--adm-line-strong)"
          : "var(--adm-line)",
        // None on dark, where the surface step already separates the card from
        // the ground. Light needs it: a white card on a near-white ground has
        // nothing else to sit on.
        boxShadow: "var(--adm-shadow-card)",
      }}
    >
      {(title || action) && (
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          {title && (
            <h3
              // The SSM board's panel head (2026-12-02): 15px, the panel's name in full ink.
              className="font-sans text-[15px] font-semibold leading-tight"
              // --adm-accent-line, not --adm-accent. An accent card's ground is
              // 93% panel, so it is very nearly the ordinary panel, and the
              // saturated accent as INK on it measured 3.38:1. The -line token
              // is the one each theme defines as legible against its own
              // ground, which is exactly the job a title has.
              style={{ color: accent ? "var(--adm-accent-line)" : "var(--adm-ink)" }}
            >
              {/* A title that opens with an emoji gets it as a marker, in ink.
                  Here so that every card does, without each tab knowing. */}
              {withLeadingMark(title)}
            </h3>
          )}
          {action}
        </div>
      )}
      {subtitle && (
        <p
          className="-mt-1.5 mb-2.5 font-sans text-[13px] leading-snug"
          style={{ color: "var(--adm-ink-3)" }}
        >
          {subtitle}
        </p>
      )}
      {children}
    </section>
  );
}

// ── Modal ───────────────────────────────────────────────────────────────────
// Centered overlay dialog. Closes on Escape, on backdrop click, and from the
// header's Esc button. The panel scrolls internally and the page behind it is
// frozen, so a long form never leaves the admin scrolled somewhere unexpected
// when it closes.
//
// KEYBOARD. This used to set aria-modal="true" and do nothing to earn it, and
// that combination is worse than doing neither: a reader stops announcing the
// page behind the dialog while Tab walks straight out into it, so the operator
// moves through controls their reader has gone silent about. Three things were
// missing and all three are here now.
//
//   1. A trap. Tab and Shift+Tab cycle inside the panel.
//   2. An entry point. Opening moves focus in, so the first keystroke acts on
//      the dialog rather than on whatever was behind it.
//   3. An exit point. Closing puts focus back where it came from. Opened from
//      the seventeenth row of a table and then closed, the operator was
//      landing at the top of the document with no idea where they had been.
//
// The full-bleed backdrop is still a real <button> so a click anywhere closes,
// but it is now aria-hidden and out of tab order. It was the FIRST tab stop in
// the dialog: a viewport-sized control announced only as "Close", ahead of the
// title and every field. Escape and the header's Esc button are the keyboard
// paths, and both are discoverable in a way an invisible one is not.
export function Modal({
  title,
  subtitle,
  onClose,
  header,
  children,
  wide,
  returnFocusTo,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  /** Controls rendered in the header, left of the close button. */
  header?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  /**
   * Where focus goes on close. Defaults to whatever had focus when the dialog
   * opened, which is right when it was opened by keyboard and wrong when it
   * was opened by mouse from a control that has since unmounted. Pass this
   * when the caller knows better, as the calendar's day cells do.
   */
  returnFocusTo?: HTMLElement | null;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  // The effect below is mount-only, so its two mutable inputs are read through
  // refs. They are synced in their OWN effect rather than assigned during
  // render, because react-hooks/refs forbids the latter, and because a
  // separate effect re-running is harmless: it has no cleanup, so it cannot
  // move focus. That separation is the entire point.
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(returnFocusTo);
  useEffect(() => {
    onCloseRef.current = onClose;
    returnFocusRef.current = returnFocusTo;
  }, [onClose, returnFocusTo]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const stops = focusablesIn(panel);
      // No stops at all means a dialog of pure text. Hold focus on the panel
      // rather than letting Tab leave, so aria-modal stays honest.
      if (stops.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const active = document.activeElement as HTMLElement | null;
      const from = active ? stops.indexOf(active) : -1;
      const target = stops[nextIndex(stops.length, from, e.shiftKey)];
      // preventDefault unconditionally, not only at the ends. Focus can sit
      // outside the panel entirely (a control unmounted under the operator,
      // or they clicked the backdrop), and there the browser's own next stop
      // is somewhere in the page this dialog claims is inert.
      e.preventDefault();
      target?.focus();
    }

    // Captured BEFORE the entry focus below moves it, and read off document
    // rather than from a ref so it works however the dialog was opened.
    const opener = document.activeElement as HTMLElement | null;

    window.addEventListener("keydown", onKey);
    lockBodyScroll();

    // Only when focus is not already inside. A child that focuses something
    // specific (DayDetail focuses its heading) mounts and runs its effect
    // AFTER this one, so this cannot fight it, and a re-run must not steal
    // focus back from wherever the operator has since put it.
    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) {
      // The panel, not its first control. Focusing the first button reads it
      // aloud and skips the title, so the operator hears "Save" without being
      // told what they are saving. The panel carries the accessible name.
      panel.focus();
    }

    return () => {
      window.removeEventListener("keydown", onKey);
      unlockBodyScroll();
      // Guarded on isConnected: the opener is routinely gone by now, because
      // the dialog's own save is what re-rendered the list it lived in.
      // Focusing a detached node silently drops focus to <body>, which is the
      // exact outcome this is here to prevent.
      const home = returnFocusRef.current ?? opener;
      if (home && home.isConnected && home !== document.body) home.focus();
    };
    // MOUNT ONLY, and this is a fix rather than an oversight.
    //
    // The list was [onClose, returnFocusTo]. React runs an effect's cleanup on
    // every dependency change, not only on unmount, and the cleanup above
    // returns focus to the opener. onClose is an inline arrow at every call
    // site, so it has a new identity on each render of the parent. The shell's
    // 60s overview poll calls setLastSynced(new Date()), which always changes
    // state, which re-renders the shell, the tab, and the dialog's props.
    //
    // Net effect: an operator typing a product description had focus yanked to
    // the Edit button behind the dialog roughly once a minute, mid-word, with
    // no memo boundary anywhere on the path to stop it.
    //
    // Both mutable inputs are read through refs that are kept current on every
    // render, so behaviour is unchanged and the effect no longer has a reason
    // to re-run.
  }, []);

  // The OVERLAY no longer scrolls: the panel below caps itself and scrolls its
  // own body. Leaving overflow-y-auto here with an auto-margined panel split
  // the overflow evenly above and below it, which pushed the dialog down the
  // screen and cut its bottom off. items-center is what centres it now.
  //
  // Portalled onto <body> so the `fixed` overlay is anchored to the viewport.
  // Any ancestor with a non-none transform becomes the containing block for
  // fixed descendants, which previously trapped this dialog inside the tab
  // content box. Portalling past it fixes every admin dialog, not just this one.
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      // h-dvh is doing real work here, not belt and braces. `inset-0` sets
      // top AND bottom, and on iOS Safari that pair resolves against the LARGE
      // viewport, the one with the toolbar hidden. So the overlay is taller
      // than the screen, `max-h-full` on the panel below inherits that wrong
      // height, and the panel's footer, which is where every Save button
      // lives, sits underneath the browser chrome. Setting a height
      // over-constrains the box, `bottom` is dropped, and the whole thing
      // resolves against the small viewport instead, which is always visible.
      //
      // It is unreachable rather than merely awkward because line 129 calls
      // lockBodyScroll, so the page cannot be scrolled to bring it up and the
      // toolbar never minimises.
      // NO backdrop-blur. It was `backdrop-blur-sm` here, and on a viewport
      // sized overlay that asks the compositor to blur EVERYTHING behind it:
      // the product table with its per-row images, the charts, the hero
      // sparklines. Worse, it is not paid once. Anything that repaints behind
      // the scrim makes the blur recompute, and the admin has live panels doing
      // exactly that, so opening a product dialog over the shop table was
      // reported as "super laggy" and this is the cost.
      //
      // Nothing is lost. --adm-scrim is already rgb(0 0 0 / 0.7) in dark, which
      // separates the dialog on its own; the blur was decoration on top of a
      // scrim that had it covered.
      className="adm fixed inset-0 z-[100] flex h-dvh items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-8 md:pb-8"
      // Was bg-black/70, which is far too heavy over a light panel. The
      // portal target is document.body, which is why the light palette keys
      // off <html> rather than off the shell root: this node carries .adm but
      // sits outside the shell entirely.
      style={{ background: "var(--adm-scrim)" }}
    >
      {/* Click-to-dismiss only. tabIndex -1 and aria-hidden keep it out of the
          trap: as a tab stop it was a viewport-sized control announced as
          "Close" sitting ahead of the dialog's own title. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />
      {/* The panel is capped to the viewport and scrolls INTERNALLY. Letting
          it grow past the viewport pushed the header off screen, so the only
          way back was scrolling the overlay — reported as the dialog being
          unusable on a laptop. */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        // Focusable programmatically, never a tab stop. This is what opening
        // moves focus to, so the dialog announces itself by name.
        tabIndex={-1}
        className={
          "adm-panel-enter relative flex max-h-full w-full flex-col rounded-[var(--adm-radius-lg)] border outline-none " +
          (wide ? "max-w-[1040px]" : "max-w-[760px]")
        }
        style={{
          background: "var(--adm-sheet)",
          borderColor: "var(--adm-line-strong)",
          boxShadow: "var(--adm-shadow-pop)",
        }}
      >
        <div
          className="flex shrink-0 items-start justify-between gap-4 border-b px-5 py-3.5 md:px-6"
          style={{ borderColor: "var(--adm-line)" }}
        >
          <div className="min-w-0">
            <p
              className="truncate font-sans text-[15px] font-semibold"
              style={{ color: "var(--adm-ink)" }}
            >
              {title}
            </p>
            {subtitle ? (
              <p
                className="mt-0.5 truncate font-sans text-[12.5px]"
                style={{ color: "var(--adm-ink-3)" }}
              >
                {subtitle}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {header}
            {/* A finger's size on a touch screen with the house's Close mark, and "Esc" only where there
                is a keyboard to press it (checkMock: 44px targets, no keyboard hint on a phone). */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--adm-radius-sm)] border px-2 py-1 font-sans text-[12px] transition-colors pointer-fine:min-h-0 pointer-fine:min-w-0"
              style={{
                borderColor: "var(--adm-line-strong)",
                color: "var(--adm-ink-2)",
              }}
            >
              <span aria-hidden="true" className="pointer-fine:hidden">
                <Close size={16} />
              </span>
              <span className="hidden pointer-fine:inline">Esc</span>
            </button>
          </div>
        </div>
        {/* min-h-0 is what actually lets a flex child scroll. */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 md:px-6">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ── StatCard ────────────────────────────────────────────────────────────────
// One number and what it counts. The number is the element; the label is
// support, so the label is quiet and small and the number is not.
export function StatCard({
  label,
  value,
  accent,
  hint,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
  hint?: string;
}) {
  return (
    <div
      className="rounded-[var(--adm-radius)] border p-3.5"
      style={{
        background: accent
          ? "var(--adm-panel-2)"
          : "var(--adm-panel)",
        borderColor: accent
          ? "var(--adm-line-strong)"
          : "var(--adm-line)",
        boxShadow: "var(--adm-shadow-card)",
      }}
    >
      <p
        className="font-sans text-[12px] font-medium leading-4"
        style={{ color: "var(--adm-ink-3)" }}
      >
        {label}
      </p>
      <p
        className="mt-2 font-sans text-[23px] font-semibold leading-none tracking-[-0.02em]"
        style={{ color: accent ? "var(--adm-accent)" : "var(--adm-ink)" }}
      >
        <Odometer value={value} />
      </p>
      {hint && (
        <p
          className="mt-1 font-sans text-[11.5px] leading-4"
          style={{ color: "var(--adm-ink-3)" }}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

// ── Delta ───────────────────────────────────────────────────────────────────
// Change against the prior period. Carries a word, not only a colour and an
// arrow, so it survives colour-blindness, greyscale print, and forced colours.
function Delta({ value, positive }: { value: number; positive: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1 font-sans text-[12px] font-medium"
      style={{ color: positive ? "var(--adm-good)" : "var(--adm-critical)" }}
    >
      <span aria-hidden>{positive ? "↑" : "↓"}</span>
      {Math.abs(value)}%
      <span style={{ color: "var(--adm-ink-3)" }}>
        {positive ? "up on" : "down on"} prior
      </span>
    </span>
  );
}

// ── KpiCard ─────────────────────────────────────────────────────────────────
// Big number + trend + delta vs prior period. Used on the Overview hero row.
export function KpiCard({
  label,
  value,
  trend,
  delta,
  accent,
  subtitle,
  hint,
}: {
  label: string;
  value: string | number;
  trend?: number[];
  delta?: { value: number; positive: boolean };
  accent?: boolean;
  /** Small caption above the big number (e.g. "since 2026-05-18"). */
  subtitle?: string;
  /** Small caption below the big number, replaces delta when both set. */
  hint?: ReactNode;
}) {
  return (
    <div
      // overflow-hidden is the backstop, not the fix. The sparkline below is a
      // fixed-width SVG (76px, and 88px when this was written), and on a phone
      // these sit two to a row at about 160px each: it could not shrink, so it
      // drew straight out of the card, across the gap and over the
      // neighbouring card's figure. Reported from the mobile panel. The layout
      // below stops it happening; this makes sure a future child cannot do it
      // again.
      className="flex flex-col overflow-hidden rounded-[var(--adm-radius)] border p-3.5"
      style={{
        background: accent
          ? "var(--adm-panel-2)"
          : "var(--adm-panel)",
        borderColor: accent
          ? "var(--adm-line-strong)"
          : "var(--adm-line)",
        boxShadow: "var(--adm-shadow-card)",
      }}
    >
      {/* Stacked until there is room for a row. Side by side in a 160px card,
          "Revenue · 30 days" and "paid, net of refunds" both wrapped to two
          lines and interleaved into something unreadable. */}
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
        <p
          className="font-sans text-[12px] font-medium leading-4"
          style={{ color: "var(--adm-ink-3)" }}
        >
          {label}
        </p>
        {subtitle && (
          <p
            className="font-sans text-[11px] leading-4"
            style={{ color: "var(--adm-ink-3)" }}
          >
            {subtitle}
          </p>
        )}
      </div>

      <div className="mt-2 flex items-end justify-between gap-2.5">
        {/* min-w-0 so the figure is allowed to shrink. Without it a flex item
            refuses to go below its content width, which is what pushed the
            sparkline out of the card rather than squeezing the number. */}
        <p
          className="min-w-0 font-sans text-[23px] font-semibold leading-none tracking-[-0.02em]"
          style={{ color: accent ? "var(--adm-accent)" : "var(--adm-ink)" }}
        >
          <Odometer value={value} />
        </p>
        {/* The sparkline earns its place only when there is a shape to see.
            Two points is a line segment, not a trend, and 76px beside a 23px
            figure is not a trend either at phone width: hidden below sm, where
            the card is too narrow to read a line in anyway. The number is what
            the card is for; the shape is the bonus that goes first. */}
        {trend && trend.length > 2 && (
          <span className="hidden shrink-0 sm:block">
            <Sparkline data={trend} width={76} height={22} />
          </span>
        )}
      </div>

      <div className="mt-1.5 min-h-[15px]">
        {hint ? (
          <p className="font-sans text-[11.5px] leading-4" style={{ color: "var(--adm-ink-2)" }}>
            {hint}
          </p>
        ) : delta ? (
          <Delta value={delta.value} positive={delta.positive} />
        ) : null}
      </div>
    </div>
  );
}

// ── ChartFrame ──────────────────────────────────────────────────────────────
// Thin wrapper for chart cards: a Card with a built-in slot for a small
// range selector or legend hint and consistent empty-state copy.
export function ChartFrame({
  title,
  subtitle,
  rangeSelector,
  legendHint,
  children,
  empty,
  isEmpty,
  accent,
  sensitive,
}: {
  title?: string;
  subtitle?: string;
  rangeSelector?: ReactNode;
  legendHint?: ReactNode;
  children: ReactNode;
  empty?: string;
  isEmpty?: boolean;
  accent?: boolean;
  /**
   * The PLOT carries money, so streamer mode has to cover it.
   *
   * Odometer marks every money FIGURE in the panel by itself, which is why
   * one line in one file hides all of them. A chart has no such choke point:
   * its numbers are axis ticks and path geometry, and a revenue shape is
   * legible on a stream even with every label blurred, because the reader can
   * see the curve. Marked per chart because only the caller knows whether the
   * series is money or visitors.
   *
   * The title and subtitle stay readable. Hiding those would leave an
   * anonymous blurred rectangle and the operator could not tell which chart
   * they were looking at.
   */
  sensitive?: boolean;
}) {
  return (
    <Card title={title} subtitle={subtitle} accent={accent} action={rangeSelector}>
      {isEmpty ? (
        <p
          className="py-10 text-center font-sans text-[13px]"
          style={{ color: "var(--adm-ink-3)" }}
        >
          {empty ?? "Nothing in this range yet. Widen the dates to see more."}
        </p>
      ) : (
        <div className={sensitive ? SENSITIVE : undefined}>
          {children}
          {legendHint && (
            <p
              className="mt-3 font-sans text-[12px]"
              style={{ color: "var(--adm-ink-3)" }}
            >
              {legendHint}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}

// ── Toolbar ─────────────────────────────────────────────────────────────────
export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="inline-flex flex-wrap items-center gap-1.5">{children}</div>;
}

export function ToolbarButton({
  onClick,
  children,
  loading,
  disabled,
  variant = "default",
  title,
  touch = false,
}: {
  onClick: () => void | Promise<void>;
  children: ReactNode;
  loading?: boolean;
  /** Not yet: drawn dim and not pressable, with `title` to say why. */
  disabled?: boolean;
  variant?: "default" | "danger" | "primary" | "chosen";
  title?: string;
  /** A finger's height on a phone (44px), the toolbar's own 34 from the small breakpoint up: for a page he uses on his phone. */
  touch?: boolean;
}) {
  // Hover is handed down as custom properties rather than set here, because
  // an inline `background` beats any class rule and a hover:bg-* utility
  // could never win. The previous workaround, hover:brightness-125, is
  // theme-blind: it does nothing to a white control and washes out a
  // saturated primary. .adm-control in admin-theme.css resolves these.
  // Four states of the same button, told apart the way the board tells its
  // own apart, since there is no hue to do it:
  //
  //   default  an outline on the ground
  //   chosen   a toggle that is on: the well, an edge in full ink, a heavier
  //            label. The rail's chosen row, as a button. NOT the solid.
  //            Eighteen places in the tabs drew the selected range or filter
  //            as the primary button, so every such row put a second solid
  //            on the page and "selected" could not be told from "do this".
  //   primary  the solid. The one filled thing in a toolbar.
  //   danger   a doubled outline in full ink with a heavier label. A
  //            destructive action is not louder than the primary, it is
  //            firmer than a default, and the label names what it does.
  const style: Record<string, React.CSSProperties> = {
    default: {
      "--_bd": "var(--adm-line-strong)",
      "--_bg": "var(--adm-control)",
      "--_bg-hover": "var(--adm-control)",
      color: "var(--adm-ink)",
    } as React.CSSProperties,
    chosen: {
      "--_bd": "var(--adm-ink)",
      "--_bg": "var(--adm-panel-2)",
      "--_bg-hover": "var(--adm-panel-2)",
      color: "var(--adm-ink)",
      fontWeight: 600,
    } as React.CSSProperties,
    primary: {
      "--_bd": "transparent",
      "--_bd-hover": "transparent",
      "--_bg": "var(--adm-accent)",
      // Toward the ground, not toward white: the solid is near-black in one
      // theme and near-white in the other, and "a little less of it" is the
      // same instruction in both.
      "--_bg-hover": "color-mix(in oklab, var(--adm-accent), var(--adm-bg) 14%)",
      color: "var(--adm-on-accent)",
    } as React.CSSProperties,
    danger: {
      "--_bd": "var(--adm-critical)",
      "--_bg": "var(--adm-control)",
      "--_bg-hover": "color-mix(in oklab, var(--adm-critical), transparent 90%)",
      color: "var(--adm-critical)",
      fontWeight: 600,
      // A second line of ink inside the border: a 2px edge without moving
      // the layout. In a row of Edit, Pause, Delete the three were one grey
      // outline apart, which is not enough for the one that cannot be undone.
      boxShadow: "inset 0 0 0 1px var(--adm-critical)",
    } as React.CSSProperties,
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      title={title}
      aria-busy={loading || undefined}
      // Said to a screen reader as well as drawn. Only when it is on: a
      // plain button must not be announced as an unpressed toggle.
      aria-pressed={variant === "chosen" ? true : undefined}
      className={
        // adm-toolbtn exists purely so admin-theme.css can reach this one
        // control on a touch screen. Every other .adm-control in the panel is
        // already h-11; this one is py-[5px], which measures 31px, and it is
        // the only sub-44 target the ratchet cannot see, because that test
        // matches `h-1` through `h-10` classes and this button sets no height
        // class at all.
        `adm-toolbtn adm-rail-item adm-control adm-outline inline-flex ${touch ? "min-h-11 sm:min-h-[34px]" : "min-h-[34px]"} items-center gap-1.5 rounded-[var(--adm-radius-sm)] border px-2.5 font-sans text-[12.5px] font-medium ` +
        "disabled:cursor-not-allowed disabled:opacity-45"
      }
      style={style[variant]}
    >
      {loading && (
        <span
          aria-hidden
          className="adm-skeleton"
          style={{ width: 10, height: 10, borderRadius: 999 }}
        />
      )}
      {children}
    </button>
  );
}

// ── DataTable ───────────────────────────────────────────────────────────────
// Header row + data rows + built-in CSV + Markdown export.
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = "Nothing here yet.",
  csvFilename,
  reorder,
}: {
  columns: {
    key: string;
    label: string;
    render: (row: T) => ReactNode;
    csv?: (row: T) => string | number | null | undefined;
    align?: "left" | "right";
  }[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: string;
  csvFilename?: string;
  /**
   * Opt in to row reordering. Absent, this table is byte-identical to what it
   * has always rendered, which is why it is a prop rather than a behaviour.
   *
   * Three mechanisms, because one is never enough here. Drag is what the owner
   * asked for and what a mouse expects. Move up / Move down is what a keyboard
   * and a screen reader can actually operate, and it is the only one that works
   * inside a horizontally scrolling table on a phone. Both write through the
   * same onReorder, so there is one code path to be correct.
   */
  reorder?: {
    /** The full new order. Persisting it is the caller's business. */
    onReorder: (next: T[]) => void;
    /** Names the row in "Move Hosting up", for screen readers. */
    name: (row: T) => string;
    /** Rows that cannot move, for example an unsaved fallback row. */
    canMove?: (row: T) => boolean;
  };
}) {
  const [copied, setCopied] = useState(false);
  const bodyRef = useRef<HTMLTableSectionElement | null>(null);
  const [dragKey, setDragKey] = useState<string | null>(null);

  const movable = (r: T) => !reorder?.canMove || reorder.canMove(r);

  /**
   * The single reorder path. Measures, hands the new order up, then animates
   * from the old positions in a layout effect, after React has moved the rows
   * but before the browser paints them.
   */
  function commitMove(from: number, to: number) {
    if (!reorder) return;
    if (from === to || from < 0 || to < 0) return;
    if (!movable(rows[from]) || !movable(rows[to])) return;
    pendingFlip.current = measureRows(bodyRef.current);
    reorder.onReorder(moveItem(rows, from, to));
  }

  const pendingFlip = useRef<ReturnType<typeof measureRows> | null>(null);

  useLayoutEffect(() => {
    if (!pendingFlip.current) return;
    playFlip(bodyRef.current, pendingFlip.current);
    pendingFlip.current = null;
  });

  // LARP MARKER, on both exports. The banner is painted on the PAGE, and a
  // file carries none of it. Without this, larp mode hands you a download
  // literally named orders.csv in which a real $45 order reads $36,675, with
  // nothing in the bytes saying so. That is precisely the artifact the header
  // of lib/admin/larp.ts swears must never leave the machine, so the marker
  // goes in the filename AND in the first row, because either one alone is
  // lost the moment somebody renames the file or pastes only the rows.
  function handleCsv() {
    const headers = columns.map((c) => c.label);
    const data = rows.map((r) => columns.map((c) => (c.csv ? c.csv(r) : "")));
    if (larpOn()) {
      data.unshift(columns.map((_c, i) => (i === 0 ? LARP_FILE_NOTE : "")));
      downloadCsv(`larp-invented-${csvFilename ?? "export.csv"}`, toCsv(headers, data));
      return;
    }
    downloadCsv(csvFilename ?? "export.csv", toCsv(headers, data));
  }

  function handleMarkdown() {
    const head = `| ${columns.map((c) => c.label).join(" | ")} |`;
    const sep = `| ${columns.map(() => "---").join(" | ")} |`;
    const body = rows
      .map(
        (r) =>
          `| ${columns
            .map((c) => (c.csv ? String(c.csv(r) ?? "") : ""))
            .join(" | ")} |`,
      )
      .join("\n");
    // Same marker as handleCsv, and for the same reason: this string is
    // about to sit on the clipboard, ready to paste into an email or an
    // accounting sheet, with the banner nowhere near it.
    const plain = [head, sep, body].join("\n");
    const md = larpOn() ? `**${LARP_FILE_NOTE}**\n\n${plain}` : plain;
    navigator.clipboard.writeText(md).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
          {rows.length} {rows.length === 1 ? "row" : "rows"}
        </p>
        <Toolbar>
          <ToolbarButton onClick={handleCsv} title="Download these rows as CSV">
            CSV
          </ToolbarButton>
          <ToolbarButton onClick={handleMarkdown} title="Copy these rows as a markdown table">
            {copied ? "Copied" : "Markdown"}
          </ToolbarButton>
        </Toolbar>
      </div>
      <div
        // overscroll-x-contain, because a table 258px wider than the phone is
        // a horizontal swipe surface sitting inside a page that treats a
        // horizontal swipe as "go back". Measured on the sample table at
        // 447px: 561 wide in a 303 box. Without this, swiping to reach the
        // Vendor column leaves the panel.
        className="hidden overflow-auto overscroll-x-contain rounded-[var(--adm-radius)] border lg:block"
        // dvh, to match the rail's h-dvh and the Modal overlay. With vh a table
        // on a phone claimed 70% of the LARGE viewport, so its bottom rows sat
        // behind the browser toolbar and the sticky header made it look like
        // the table simply ended there.
        style={{ borderColor: "var(--adm-line)", maxHeight: "70dvh" }}
      >
        <table className="w-full font-sans text-[13px]">
          <thead className="adm-thead">
            <tr>
              {columns.map((c, i) => (
                <th
                  key={c.key}
                  scope="col"
                  className={
                    "border-b px-3 py-2 font-medium " +
                    (i === 0 ? "adm-tbl-1st " : "") +
                    (c.align === "right" ? "text-end" : "text-start")
                  }
                  style={{
                    borderColor: "var(--adm-line)",
                    color: "var(--adm-ink-3)",
                  }}
                >
                  {c.label}
                </th>
              ))}
              {reorder ? (
                <th scope="col" className="border-b px-3 py-2 font-medium text-start" style={{ borderColor: "var(--adm-line)", color: "var(--adm-ink-3)" }}>
                  Order
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody ref={bodyRef}>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (reorder ? 1 : 0)}
                  className="px-3 py-10 text-center font-sans text-[13px]"
                  style={{ color: "var(--adm-ink-3)" }}
                >
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((r, ri) => (
                <tr
                  key={rowKey(r)}
                  data-flip-key={rowKey(r)}
                  className="adm-rail-item border-b hover:bg-[var(--adm-hover)]"
                  style={{
                    borderColor: "var(--adm-line)",
                    // The row being dragged fades rather than moving with the
                    // cursor. A ghost row that follows the pointer needs a
                    // clone positioned outside the table, because a <tr> lifted
                    // out of its <tbody> loses every column width it had.
                    opacity: dragKey === rowKey(r) ? 0.45 : undefined,
                  }}
                  draggable={reorder ? movable(r) : undefined}
                  onDragStart={
                    reorder && movable(r)
                      ? (e) => {
                          setDragKey(rowKey(r));
                          e.dataTransfer.effectAllowed = "move";
                          // Firefox refuses to start a drag without payload.
                          e.dataTransfer.setData("text/plain", rowKey(r));
                        }
                      : undefined
                  }
                  onDragOver={
                    reorder
                      ? (e) => {
                          if (!dragKey || dragKey === rowKey(r)) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                        }
                      : undefined
                  }
                  onDrop={
                    reorder
                      ? (e) => {
                          e.preventDefault();
                          if (!dragKey) return;
                          const from = rows.findIndex((x) => rowKey(x) === dragKey);
                          setDragKey(null);
                          commitMove(from, ri);
                        }
                      : undefined
                  }
                  onDragEnd={reorder ? () => setDragKey(null) : undefined}
                >
                  {columns.map((c, i) => (
                    <td
                      key={c.key}
                      className={
                        "px-3 py-2 " +
                        (i === 0 ? "adm-tbl-1st " : "") +
                        (c.align === "right" ? "text-end" : "")
                      }
                      style={{ color: "var(--adm-ink)" }}
                    >
                      {c.render(r)}
                    </td>
                  ))}
                  {/* TRAILING, not leading. Below 1023px the first column is
                      position: sticky so a scrolled row stays identifiable, and
                      a drag grip inside a sticky cell is a hit-testing hazard:
                      the cell is painted over the scrolling ones, so a gesture
                      starting near its edge lands on the wrong element. */}
                  {reorder ? (
                    <td className="px-3 py-2">
                      {movable(r) ? (
                        <Toolbar>
                          <button
                            type="button"
                            aria-hidden
                            tabIndex={-1}
                            title="Drag to reorder"
                            // Sized by padding, never by a height utility.
                            // The touch-target ratchet scans the lines after a
                            // <button> for a small height class and sits at
                            // exactly its ceiling, so one here turns the suite
                            // red. It also reads comments, which is how this
                            // very note broke it once by naming the classes it
                            // was warning about. admin-theme.css lifts
                            // .adm-toolbtn to 44px on a coarse pointer.
                            className="adm-toolbtn adm-control cursor-grab rounded-[var(--adm-radius-sm)] border px-2 py-[5px]"
                            style={
                              {
                                borderColor: "var(--adm-line)",
                                color: "var(--adm-ink-3)",
                                "--_bg": "var(--adm-control)",
                                "--_bg-hover": "var(--adm-hover)",
                              } as React.CSSProperties
                            }
                          >
                            <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                              <circle cx="7" cy="4" r="1.6" />
                              <circle cx="13" cy="4" r="1.6" />
                              <circle cx="7" cy="10" r="1.6" />
                              <circle cx="13" cy="10" r="1.6" />
                              <circle cx="7" cy="16" r="1.6" />
                              <circle cx="13" cy="16" r="1.6" />
                            </svg>
                          </button>
                          <ToolbarButton
                            onClick={() => commitMove(ri, ri - 1)}
                            title={`Move ${reorder.name(r)} up`}
                          >
                            Up
                          </ToolbarButton>
                          <ToolbarButton
                            onClick={() => commitMove(ri, ri + 1)}
                            title={`Move ${reorder.name(r)} down`}
                          >
                            Down
                          </ToolbarButton>
                        </Toolbar>
                      ) : null}
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* THE PHONE GETS CARDS, NOT A SIDEWAYS TABLE.

          What used to be here was a line reading "Swipe sideways for all N
          columns", which is the tell: a table wide enough to need instructions
          has already failed the screen. Reading one order meant swiping a
          561px grid through a 303px window and holding the row in your head,
          and the reorder controls exist partly because drag cannot work inside
          that scroller at all.

          One row becomes one card. The first column is the heading, because in
          every table here it is the identifying one (the product, the person,
          the order), and the rest become label and value pairs that wrap
          instead of scrolling.

          Both trees render and the breakpoint picks one. That is deliberate
          over a JS media query: this file is used by every tab, and a hook
          would either flash the wrong layout on first paint or force each
          caller to become a client component that already is one for other
          reasons. The card tree is plain divs, and these tables are tens of
          rows, not thousands. */}
      <div className="space-y-2 lg:hidden">
        {rows.length === 0 ? (
          <p
            className="rounded-[var(--adm-radius)] border px-3 py-6 text-center font-sans text-detail"
            style={{ borderColor: "var(--adm-line)", color: "var(--adm-ink-3)" }}
          >
            {empty}
          </p>
        ) : (
          rows.map((r, ri) => {
            // THE HEADING IS THE FIRST COLUMN THAT HAS A LABEL, not simply the
            // first column. AudienceTab's regions table leads with a decorative
            // flag whose label is "", so "first column" titled every card with a
            // bare emoji and demoted the region name into a field below it.
            const headIndex = Math.max(0, columns.findIndex((c) => c.label.trim() !== ""));
            const head = columns[headIndex];
            const rest = columns.filter((_c, i) => i !== headIndex);
            return (
              <div
                key={rowKey(r)}
                className="rounded-[var(--adm-radius)] border p-3"
                style={{ borderColor: "var(--adm-line)" }}
              >
                {head ? (
                  <div className="mb-2 font-sans text-detail text-paper [overflow-wrap:anywhere]">
                    {head.render(r)}
                  </div>
                ) : null}
                <dl className="grid grid-cols-[minmax(0,42%)_minmax(0,1fr)] gap-x-3 gap-y-1.5">
                  {rest.map((c) => {
                    const value = c.render(r);
                    // A column that renders NOTHING is not a label/value pair.
                    // EikonBox carries four CSV-only columns declared as
                    // `render: () => null`, which are invisible empty cells in
                    // the table and became four empty grid rows mid-card here.
                    // An empty string is nothing too: a blank cell in the table (Mailings' "Never got it" for a
                    // send with no known audience) is no row on a card (the overseer's review, 2026-12-19).
                    if (value === null || value === undefined || value === false || value === "") return null;
                    // A column with no LABEL is a value, not a pair. Fifteen
                    // action columns across eleven tabs use `label: ""`, and an
                    // empty <dt> still claimed the whole 42% label track, so the
                    // buttons were squeezed into 161px beside 125px of nothing.
                    // Unlabelled values take the full card width instead.
                    const labelled = c.label.trim() !== "";
                    return (
                      <Fragment key={c.key}>
                        {labelled ? (
                          <dt
                            className="font-sans text-caption"
                            style={{ color: "var(--adm-ink-3)" }}
                          >
                            {c.label}
                          </dt>
                        ) : null}
                        <dd
                          className={
                            "min-w-0 font-sans text-detail text-paper/85 [overflow-wrap:anywhere]" +
                            (labelled ? "" : " col-span-2")
                          }
                        >
                          {value}
                        </dd>
                      </Fragment>
                    );
                  })}
                </dl>
                {/* The touch reorder path, and on this side it is the ONLY one.
                    HTML5 drag-and-drop does not fire on touch at all, so the
                    grip is a desktop affordance and these two buttons are what
                    a phone actually has. Leaving them in the table tree only
                    would have made every reorderable table read-only here,
                    which is worse than the sideways scroll this replaced. */}
                {reorder && movable(r) ? (
                  <div
                    className="mt-2.5 flex justify-end border-t pt-2.5"
                    style={{ borderColor: "var(--adm-line)" }}
                  >
                    <Toolbar>
                      <ToolbarButton
                        onClick={() => commitMove(ri, ri - 1)}
                        title={`Move ${reorder.name(r)} up`}
                      >
                        Up
                      </ToolbarButton>
                      <ToolbarButton
                        onClick={() => commitMove(ri, ri + 1)}
                        title={`Move ${reorder.name(r)} down`}
                      >
                        Down
                      </ToolbarButton>
                    </Toolbar>
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ── SubTabs ─────────────────────────────────────────────────────────────────
export function SubTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: readonly (readonly [T, string])[];
  active: T;
  onChange: (t: T) => void;
}) {
  return (
    // The board's segmented switch: the views are one joined box with a line
    // between them, and the open one is solid. JOINED is the point. A button
    // is a box that stands alone, so a set of views drawn as separate boxes
    // with one filled was indistinguishable from a primary button beside it;
    // a segment of a longer box can only be a choice among its neighbours.
    //
    // Each segment overlaps the one before it by its own border (-ml-px,
    // -mt-px), and the wrapper's 1px padding gives the first row and column
    // that pixel back. That is what lets the set wrap on a phone and still
    // read as one grid of cells, where a single overflow-hidden box would
    // have clipped it. The open segment is lifted so its ink edge sits over
    // its neighbours' grey ones.
    //
    // 34px, to match ToolbarButton beside it.
    <div className="inline-flex flex-wrap pl-px pt-px">
      {tabs.map(([id, label]) => {
        const on = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={on}
            className="adm-control relative -ml-px -mt-px inline-flex min-h-11 min-w-11 items-center justify-center border px-3 font-sans text-[12.5px] font-medium first:rounded-l-[var(--adm-radius-sm)] last:rounded-r-[var(--adm-radius-sm)]"
            style={
              on
                ? ({
                    "--_bg": "var(--adm-accent)",
                    "--_bg-hover": "var(--adm-accent)",
                    borderColor: "var(--adm-accent)",
                    color: "var(--adm-on-accent)",
                    zIndex: 1,
                  } as React.CSSProperties)
                : ({
                    "--_bg": "var(--adm-control)",
                    "--_bg-hover": "var(--adm-panel-2)",
                    borderColor: "var(--adm-line-strong)",
                    color: "var(--adm-ink-2)",
                  } as React.CSSProperties)
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ── Filter toolbar ──────────────────────────────────────────────────────────

export function SearchInput({
  value,
  onChange,
  placeholder = "Search",
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={"relative " + className}>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
        style={{ color: "var(--adm-ink-3)" }}
      >
        <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="m13.2 13.2 3.8 3.8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-11 w-full rounded-[var(--adm-radius-sm)] border py-1.5 ps-8 pe-11 font-sans text-[13px] outline-none pointer-fine:min-h-0 pointer-fine:pe-8"
        style={{
          borderColor: "var(--adm-line-strong)",
          background: "var(--adm-control)",
          color: "var(--adm-ink)",
        }}
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute end-0 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-[var(--adm-radius-sm)] pointer-fine:end-1.5 pointer-fine:min-h-0 pointer-fine:min-w-0 pointer-fine:p-1"
          style={{ color: "var(--adm-ink-3)" }}
        >
          <Close size={14} />
        </button>
      ) : null}
    </div>
  );
}

export function FilterChips<T extends string>({
  options,
  active,
  onChange,
}: {
  options: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    // The board's filters: quiet words in a row, the chosen one solid. A
    // filter narrows what is already on screen, which is a lighter act than
    // SubTabs changing the view, so it gets the lighter shape: a pill with no
    // outline, where SubTabs is a box.
    <div className="flex flex-wrap items-center gap-1">
      {options.map((o) => {
        const on = o.id === active;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={on}
            className="adm-rail-item adm-control inline-flex items-center gap-1.5 rounded-[var(--adm-radius-pill)] px-3 py-1 font-sans text-[12.5px] font-medium capitalize min-h-11 pointer-fine:min-h-0"
            style={
              on
                ? ({
                    "--_bg": "var(--adm-accent)",
                    "--_bg-hover": "var(--adm-accent)",
                    color: "var(--adm-on-accent)",
                  } as React.CSSProperties)
                : ({
                    "--_bg": "transparent",
                    "--_bg-hover": "var(--adm-panel-2)",
                    color: "var(--adm-ink-2)",
                  } as React.CSSProperties)
            }
          >
            {o.label}
            {o.count != null ? (
              // A plain figure, lighter than its label. It was a capsule
              // inside the chip, which is a badge inside a button.
              //
              // --adm-ink-3 when the chip is off, not an opacity: 65% of the
              // label ink lands at 3.6:1 on white, under the floor for a
              // figure this small. On the solid, 72% of its own ink still
              // clears 7:1 in both themes.
              <span
                className="font-sans text-[11.5px] font-normal"
                style={on ? { opacity: 0.72 } : { color: "var(--adm-ink-3)" }}
              >
                {o.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  // A <span> and aria-labelledby, not a wrapping <label>: the trigger is a
  // button, and a label around a button forwards clicks to it twice.
  const labelId = useId();
  return (
    <span className="inline-flex items-center gap-1.5">
      <span id={labelId} className="font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
        {label}
      </span>
      <Select
        size="sm"
        ariaLabelledBy={labelId}
        value={value}
        onChange={onChange}
        options={options.map(([v, l]) => ({ value: v, label: l }))}
        menuMinWidth={180}
      />
    </span>
  );
}

export function FilterBar({
  children,
  matched,
  total,
  noun,
  onClear,
}: {
  children: ReactNode;
  matched: number;
  total: number;
  /** Plural noun for the count line ("products", "reviews"). */
  noun: string;
  /** Rendered as a "Clear filters" action; pass null when nothing is active. */
  onClear?: (() => void) | null;
}) {
  const narrowed = matched !== total;
  const label = (n: number) => `${n} ${n === 1 ? noun.replace(/s$/, "") : noun}`;
  return (
    // No box. The filters sit on the ground above the list they narrow, with
    // a hairline closing the row, so the list under them is the only framed
    // thing in view.
    <div className="mb-3 border-b pb-2.5" style={{ borderColor: "var(--adm-line)" }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">{children}</div>
      <p className="mt-2 font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
        {narrowed ? `${matched} of ${label(total)} shown` : label(total)}
        {onClear ? (
          <button
            type="button"
            onClick={onClear}
            // Underlined, because the accent is the ink now and colour can no
            // longer say "this one is a link".
            className="ml-3 font-medium underline decoration-1 underline-offset-[3px]"
            style={{ color: "var(--adm-ink)" }}
          >
            Clear filters
          </button>
        ) : null}
      </p>
    </div>
  );
}

// ── StatusDot ───────────────────────────────────────────────────────────────
// The mark beside a status word. The panel is one ink, so a state is a SHAPE:
// solid for good, a ring for waiting, a solid dot in a halo for bad, and a
// quiet dot when there is nothing to say. The shapes are drawn once, in
// admin-theme.css (.adm-dot), which is also where the vocabulary is explained.
//
// Always decorative. The word next to it is what a screen reader gets, so
// this never carries a label of its own.
export type StatusTone = "good" | "wait" | "bad" | "idle";

export function StatusDot({
  tone = "idle",
  className,
}: {
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={"adm-dot" + (className ? ` ${className}` : "")}
      data-tone={tone === "idle" ? undefined : tone}
    />
  );
}

// ── Pill ────────────────────────────────────────────────────────────────────
// Status marker, in the SSM board's form: a dot and a word, with no box
// around them. Thirty tinted capsules in a table read as thirty things to
// look at; a column of dots reads as a column, and the one ring or halo in it
// is found at a glance.
//
// Tone names are kept for compatibility with the tabs that already pass
// them. They resolve to the shapes above:
//
//   emerald  good   a solid dot
//   gold     wait   a ring: pending, in progress, flagged for a look
//   rose     bad    the word in a box of full ink, at weight 700. The one
//                   status that is outlined, so in a column of dots it is
//                   the row that stops the eye. A failure is a solid ink
//                   line everywhere else in the panel too.
//   neutral  a label, not a state. It gets a quiet chip and no dot, because
//            a dot there would claim a status the word does not have.
export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "rose" | "emerald";
}) {
  if (tone === "neutral") {
    return (
      <span
        className="inline-flex items-center rounded-[var(--adm-radius-xs)] px-1.5 py-px font-sans text-[11.5px] font-medium"
        style={{ color: "var(--adm-ink-2)", background: "var(--adm-panel-2)" }}
      >
        {children}
      </span>
    );
  }
  if (tone === "rose") {
    return (
      <span
        className="inline-flex items-center rounded-[var(--adm-radius-xs)] border px-1.5 font-sans text-[11.5px] font-bold"
        style={{ color: "var(--adm-ink)", borderColor: "var(--adm-ink)" }}
      >
        {children}
      </span>
    );
  }
  const dot: Record<string, StatusTone> = { emerald: "good", gold: "wait" };
  return (
    <span
      // pr-2 because nothing frames it any more. Call sites set pills a few
      // pixels apart, which was enough between two capsules and is not enough
      // between a word and the next pill's dot. On the right only, so the dot
      // still lines up with the column head above it.
      className="inline-flex items-center gap-[7px] pe-2 font-sans text-[12px] font-semibold"
      style={{ color: "var(--adm-ink)" }}
    >
      <StatusDot tone={dot[tone]} />
      {children}
    </span>
  );
}

/**
 * Somebody's email address, on a screen that might be on a stream.
 *
 * A COMPONENT RATHER THAN A CLASS ON TWELVE CARDS. lib/admin/streamer.ts opens
 * by saying the elements that need hiding are scattered across sixteen tabs
 * and that threading a prop to each is sixteen chances to miss one. Money
 * solved that by marking itself inside Odometer, so every revenue figure in
 * the panel is covered by one line in one file. Emails had no such choke
 * point: they were rendered as bare interpolations in a dozen places, so
 * streamer mode blurred every number on screen and left a customer's address
 * legible beside it. This is that choke point.
 *
 * Anything that renders a real person's address goes through here. The name is
 * the instruction: if you are writing {user.email} into JSX, you want <Email>.
 */
// ── Disclosure ──────────────────────────────────────────────────────────────
// A section that starts folded. Native details/summary, so it works with no
// JS, is keyboard-operable for free, and remembers nothing: a phone opening
// Overview should see the same first screen every time, which is the short
// one. The summary row is a Card header in shape, 44px tall so it is a real
// target, with a caret that turns rather than swaps.
//
// Used where a phone is given the desktop's tier-4 material folded rather than
// hidden: the 30-day figures and the revenue chart on Overview. Desktop renders
// the same content open and un-wrapped; DataTable set the both-trees-render
// precedent and the reason for it.
export function Disclosure({
  title,
  hint,
  defaultOpen = false,
  className,
  children,
}: {
  title: string;
  hint?: string;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className={["group rounded-[var(--adm-radius)] border", className].filter(Boolean).join(" ")}
      style={{
        background: "var(--adm-panel)",
        borderColor: "var(--adm-line)",
        boxShadow: "var(--adm-shadow-card)",
      }}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-3 py-2 md:px-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-sans text-[13px] font-semibold leading-tight" style={{ color: "var(--adm-ink)" }}>
            {title}
          </span>
          {hint ? (
            <span className="block font-sans text-[12px] leading-snug" style={{ color: "var(--adm-ink-3)" }}>
              {hint}
            </span>
          ) : null}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="shrink-0 transition-transform duration-200 group-open:rotate-180"
          style={{ color: "var(--adm-ink-3)" }}
        >
          <path d="M5 8l5 5 5-5" />
        </svg>
      </summary>
      <div className="border-t p-3 md:p-4" style={{ borderColor: "var(--adm-line)" }}>
        {children}
      </div>
    </details>
  );
}

/**
 * Anything the audience must not read that is not an email address.
 *
 * Streamer mode's own header names two things it covers: money, and addresses.
 * The money side is wired through the figure components and <Email> covers one
 * kind of address, which left the other kind, a customer's postal address and
 * the name it is addressed to, rendering in the clear on the EIKON claim list
 * and the order drawer. Those are a real person's home.
 *
 * Same placeholder rule as <Email>, and for the same reason: a blurred "no
 * address on file" reads as a withheld address rather than an absent one, so
 * the mask goes on only when there is something to mask.
 */
export function Sensitive({
  value,
  fallback = "—",
  className,
}: {
  value: string | null | undefined;
  fallback?: string;
  className?: string;
}) {
  if (!value) return <>{fallback}</>;
  return (
    <span className={[SENSITIVE, className].filter(Boolean).join(" ")}>
      {value}
    </span>
  );
}

export function Email({
  value,
  fallback = "—",
  className,
}: {
  value: string | null | undefined;
  fallback?: string;
  className?: string;
}) {
  // A missing address is not sensitive and must not be blurred: a blurred
  // "Guest" reads as a hidden address that is not there.
  if (!value) return <>{fallback}</>;
  return (
    <span className={[SENSITIVE, className].filter(Boolean).join(" ")}>
      {value}
    </span>
  );
}

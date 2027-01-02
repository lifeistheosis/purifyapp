"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NightReadingRow } from "@/components/reader/NightReadingRow";
import { useReaderPrefs, type ReaderSize } from "@/components/reader/ReaderPrefs";
import { Letters } from "@/components/reader/settings/Letters";
import { Looks } from "@/components/reader/settings/Looks";
import { PageInSight } from "@/components/reader/settings/PageInSight";
import { restOf } from "@/components/reader/settings/rest";
import { VoiceRow } from "@/components/reader/voices/VoiceRow";
import { useLive } from "@/components/reader/settings/useLive";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Sliders } from "@/components/ui/icons/Sliders";
import { Sheet } from "@/components/ui/Sheet";
import type { VoicesAt } from "@/lib/voices/sheet";

import { ReaderPill } from "./ReaderPill";

import "@/components/reader/settings/settings.css";

/**
 * A full-width on/off row: paragraphs, the Greek, and in a work's ••• sheet
 * the bookmark (components/saints/MobileWorkActions.tsx). Its switch says
 * whether it is on.
 */
export function ToggleRow({
  on,
  onClick,
  label,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className="ui-row w-full text-start"
    >
      <span className="ui-words">{label}</span>
      <span aria-hidden data-on={on || undefined} className="ui-switch" />
    </button>
  );
}

/** The way to the app's own Settings, where what is not about the page before the reader is chosen: Candlelight at night, the Greek for every chapter. */
export function SettingsRow({ onLeave }: { onLeave?: () => void }) {
  const { t } = useTranslate();
  return (
    <Link href="/settings/" onClick={onLeave} className="ui-row w-full text-start">
      <span className="ui-words">{t("nav.settings")}</span>
      <ChevronRight size={16} className="shrink-0 text-quiet rtl:-scale-x-100" />
    </Link>
  );
}

/**
 * How a work is read, on the phone and the tablet: the same low sheet as the
 * Bible's (./ReaderSheet.tsx), with the page over it in full light as its
 * preview, and the same controls. A saint's work and every book of the Library
 * open it from their own ••• sheet (components/saints/MobileWorkActions.tsx),
 * which keeps the bookmark, Share and the book's own rows; so here stand the
 * letters, the looks, Focus and Night reading.
 */
export function ReaderSettingsSheet({
  open,
  onClose,
  showInterlinear,
  startSize,
}: {
  open: boolean;
  onClose: () => void;
  showInterlinear: boolean;
  /** The opening reader's size for a reader who has never chosen one. */
  startSize?: ReaderSize;
}) {
  const { t } = useTranslate();
  const { focus, toggleFocus } = useReaderPrefs(startSize);
  const live = useLive();
  // Focus was chosen here: the page stays at the words, where the sheet brought it.
  const stay = useRef(false);
  useEffect(() => {
    if (open) stay.current = false;
  }, [open]);
  const leave = () => {
    stay.current = true;
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("bible.readerSettings")} rest={restOf} clear panelClassName="rs-sheet" bodyClassName="rs-body">
      <div data-rs="" data-live={live ? "" : undefined} data-greek={showInterlinear ? "" : undefined}>
        <PageInSight open={open} rest={restOf} stay={stay} />
        <Letters startSize={startSize} />
        <Looks />
        <div className="ui-group">
          <div data-rs-rest="">
            <ToggleRow
              on={focus}
              label={t("bible.focusReading")}
              onClick={() => {
                leave();
                toggleFocus();
              }}
            />
          </div>
          <NightReadingRow startSize={startSize} onFocused={leave} />
          <SettingsRow onLeave={onClose} />
        </div>
        <p className="ui-caption">{t("bible.readerPrefsNote")}</p>
      </div>
    </Sheet>
  );
}

/**
 * The computer's Reader pill: a panel under the pill, right-aligned because
 * the pill sits at the right of the toolbar, and the chapter beside it is its
 * preview. The same letters and looks as the phone's sheet, who reads aloud
 * (`at`: the chapter and the words the page shows), and Night reading.
 * Focus, the Greek, the version and the sound have pills of their own beside
 * it. Phones and tablets have no pill: their sheet is ./ReaderSheet.tsx.
 */
export function ReaderSettingsMenu({ startSize, at }: { startSize?: ReaderSize; at: VoicesAt }) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The room under the button, so the panel scrolls in itself and never runs past the window's foot.
  const [maxHeight, setMaxHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const fit = () => {
      const top = panelRef.current?.getBoundingClientRect().top;
      if (top !== undefined) setMaxHeight(Math.max(240, Math.floor(window.innerHeight - top - 16)));
    };
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", fit, { passive: true });
    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", fit);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (panelRef.current?.contains(t)) return;
      if (buttonRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    const tm = setTimeout(
      () => document.addEventListener("mousedown", onDoc),
      50,
    );
    return () => {
      clearTimeout(tm);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDoc);
    };
  }, [open]);

  return (
    <div className="relative">
      <ReaderPill
        ref={buttonRef}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("bible.readerSettings")}
      >
        <Sliders aria-hidden className="h-4 w-4 shrink-0" />
        <span>{t("bible.reader")}</span>
      </ReaderPill>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={t("bible.readerSettings")}
          // It scrolls in itself (2.0; his word, 2026-11-29: "make the reader
          // scrollable"), held to the room under its button (maxHeight, set as
          // it opens), never to the page.
          className="ui-window rounded-[22px] absolute right-0 z-50 mt-2 w-[360px] overflow-y-auto overscroll-contain scrollbar-panel px-5 py-5"
          style={maxHeight ? { maxHeight } : undefined}
          data-reader-menu-panel=""
        >
          <div data-rs="" data-live="">
            <Letters startSize={startSize} />
            <Looks grid />
            <div className="ui-group">
              <VoiceRow at={at} onLeave={() => setOpen(false)} />
              <NightReadingRow startSize={startSize} onFocused={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

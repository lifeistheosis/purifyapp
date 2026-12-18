"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Sliders } from "@/components/ui/icons/Sliders";
import { Sheet } from "@/components/ui/Sheet";
import { useInterlinear } from "@/lib/bible/interlinear";
import { FONT_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import type {
  ReaderSize,
  ReaderFont,
  ReaderLeading,
} from "@/components/reader/ReaderPrefs";
import { NightReadingRow } from "@/components/reader/NightReadingRow";
import { ReadingModeChips } from "@/components/reader/ReadingModeChips";
import { CandleSeasonToggle } from "@/components/reader/CandleSeasonSwitch";
import { VespersToggle } from "@/components/reader/VespersSwitch";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { setKeepScrolling, setParagraphs, useReadingFlow } from "@/lib/reader/readingFlow";
import { paragraphsIn } from "@/lib/reader/flowDefault";
import { usePathname } from "next/navigation";
import { getAmbienceTrack } from "@/lib/ambience/ambience";
import { useAmbience } from "@/lib/ambience/player";
import { openAmbience } from "@/lib/ambience/sheet";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Sound } from "@/components/ui/icons/Sound";
import { ReaderPill } from "./ReaderPill";

// Each size is shown as the letter A at a growing size rather than as a
// word or its first letter: "S M L X" meant nothing in half the 21
// languages (German gave K M G S), and four full words do not fit a row.
const SIZES: { v: ReaderSize; labelKey: string; glyph: string }[] = [
  { v: "sm", labelKey: "settings.sizeSmall", glyph: "text-[13px]" },
  { v: "md", labelKey: "settings.sizeMedium", glyph: "text-[16px]" },
  { v: "lg", labelKey: "settings.sizeLarge", glyph: "text-[19px]" },
  { v: "xl", labelKey: "bible.sizeXLarge", glyph: "text-[23px]" },
];

const FONTS: { v: ReaderFont; labelKey: string }[] = [
  { v: "serif", labelKey: "bible.fontSerif" },
  { v: "display", labelKey: "settings.fontDisplay" },
  { v: "sans", labelKey: "settings.fontSans" },
];

const LEADINGS: { v: ReaderLeading; labelKey: string }[] = [
  { v: "normal", labelKey: "bible.leadingNormal" },
  { v: "relaxed", labelKey: "bible.leadingRelaxed" },
  { v: "loose", labelKey: "bible.leadingLoose" },
];

const EYEBROW =
  "font-sans text-caption font-semibold text-paper/55 mb-2";

/**
 * One option in a row of choices. Compact in the desktop popover; 44px tall
 * in the phone sheet, which is the smallest a thumb can hit reliably.
 */
function Choice({
  on,
  touch,
  onClick,
  label,
  className,
  children,
}: {
  on: boolean;
  touch: boolean;
  onClick: () => void;
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex min-w-0 items-center justify-center rounded-md border px-1 font-sans font-medium leading-none transition-colors",
        touch ? "min-h-11 text-detail" : "hit-44 min-h-9 text-caption",
        on
          ? "bg-paper/15 border-paper/45 text-paper"
          : "border-paper/12 text-paper/65 hover:bg-paper/8 hover:text-paper",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * Ambience (1.7, Purify Plus), as one row: its name and what plays, and a tap
 * opens the ambience sheet (components/player/AmbienceSheet.tsx), where the
 * sounds, the volume and the sleep timer are. Until the owner's note 25 of
 * 2026-10-16 the sounds were four small buttons here, "hidden as buttons in
 * the reader's settings"; the sheet is their one place now, and the sound
 * button by the chapter pager its way in. Whatever holds the settings goes
 * first, so one sheet does not open over another.
 */
function AmbienceRow({ touch, onLeave }: { touch: boolean; onLeave?: () => void }) {
  const { t } = useTranslate();
  const { playing } = useAmbience();
  const track = getAmbienceTrack(playing);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        onLeave?.();
        openAmbience();
      }}
      className={cn(
        "w-full inline-flex items-center justify-between gap-3 rounded-pill border border-paper/15 bg-paper/[0.04] px-3.5 font-sans text-detail font-medium text-paper/85 hover:bg-paper/10 hover:border-paper/30",
        touch ? "min-h-12" : "min-h-11",
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-2">
        <Sound size={16} className="shrink-0" />
        <span className="truncate">{t("ambience.title")}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
        {track ? t(track.labelKey) : t("common.off")}
        <ChevronRight size={14} className="text-paper/55 rtl:-scale-x-100" />
      </span>
    </button>
  );
}

/**
 * A full-width on/off row: Focus reading, Interlinear Greek, and in the
 * reader's ••• sheet the bookmark (components/bible/ReaderMoreSheet.tsx).
 * On, it is the page's ink with a soft white light about it (1.8, the
 * owner: "just use a glowly white"; app/globals.css, .reader-lit).
 */
export function ToggleRow({
  on,
  touch,
  onClick,
  label,
}: {
  on: boolean;
  touch: boolean;
  onClick: () => void;
  label: string;
}) {
  const { t } = useTranslate();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "w-full inline-flex items-center justify-between gap-3 rounded-pill border px-3.5 font-sans text-detail font-medium transition-colors",
        touch ? "min-h-12" : "min-h-11",
        on
          ? "reader-lit border-paper bg-paper text-night"
          : "border-paper/15 bg-paper/[0.04] text-paper/85 hover:bg-paper/10 hover:border-paper/30",
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className={cn("inline-block h-2 w-2 shrink-0 rounded-full", on ? "bg-night" : "bg-paper/30")}
        />
        <span className="truncate">{label}</span>
      </span>
      <span className="shrink-0 font-semibold">{on ? t("common.on") : t("common.off")}</span>
    </button>
  );
}

/**
 * Every reader preference, in one place: text size, font, line spacing,
 * reading mode, and (where there is no toolbar pill for them) Focus and
 * Interlinear. The desktop popover and the phone sheet render this same
 * block, so the two can no longer disagree about what a reader may change:
 * the phone's top-bar sheet used to offer size and font only, the Reader
 * pill's panel everything.
 */
function ReaderSettingsControls({
  showInterlinear,
  toggles,
  touch,
  onFocusToggled,
  onLeave,
  startSize,
}: {
  showInterlinear: boolean;
  /** Include Focus and Interlinear. Off on desktop, where each has its own pill. */
  toggles: boolean;
  /** Phone sheet sizing. */
  touch: boolean;
  /** Focus hides the reader chrome, so whatever holds these controls closes. */
  onFocusToggled?: () => void;
  /** A row that opens a sheet of its own (ambience) closes these first. */
  onLeave?: () => void;
  /**
   * The size the reader they were opened from reads at for a reader who has
   * never chosen one, so the size lit here is the size on the page: Large in
   * the Bible (BIBLE_START_SIZE).
   */
  startSize?: ReaderSize;
}) {
  const { t } = useTranslate();
  const flow = useReadingFlow();
  // The book open, for its own way where the reader never chose (round 6 item 2): the switch shows what the page shows.
  const book = /^\/bible\/([a-z0-9-]+)\/\d+/.exec(usePathname() ?? "")?.[1] ?? null;
  const paragraphs = paragraphsIn(flow.paragraphs, book);
  const { size, setSize, font, setFont, leading, setLeading, focus, toggleFocus } =
    useReaderPrefs(startSize);
  const { on: interlinearOn, toggle: toggleInterlinear } = useInterlinear();

  return (
    <div className={touch ? "space-y-5" : "space-y-4"}>
      {/* 1.9: Candlelight, Focus, a size larger and a sound, in one tap, and
          everything as it was with the next. Focus hides the chrome, so what
          holds these closes as it turns on. */}
      <NightReadingRow touch={touch} startSize={startSize} onFocused={onFocusToggled ?? onLeave} />

      <div>
        <p className={EYEBROW}>{t("bible.textSize")}</p>
        <div className="grid grid-cols-4 gap-1.5">
          {SIZES.map((s) => (
            <Choice
              key={s.v}
              on={size === s.v}
              touch={touch}
              onClick={() => setSize(s.v)}
              label={t(s.labelKey)}
            >
              <span aria-hidden className={cn("font-serif font-semibold", s.glyph)}>
                A
              </span>
            </Choice>
          ))}
        </div>
      </div>

      <div>
        <p className={EYEBROW}>{t("bible.fontLabel")}</p>
        <div className="grid grid-cols-3 gap-1.5">
          {FONTS.map((f) => (
            <Choice key={f.v} on={font === f.v} touch={touch} onClick={() => setFont(f.v)}>
              {/* Each name set in its own face, so the choice shows itself. */}
              <span className={cn("truncate", FONT_CLASSES[f.v])}>{t(f.labelKey)}</span>
            </Choice>
          ))}
        </div>
      </div>

      <div>
        <p className={EYEBROW}>{t("bible.lineSpacing")}</p>
        <div className="grid grid-cols-3 gap-1.5">
          {LEADINGS.map((l) => (
            <Choice key={l.v} on={leading === l.v} touch={touch} onClick={() => setLeading(l.v)}>
              <span className="truncate">{t(l.labelKey)}</span>
            </Choice>
          ))}
        </div>
      </div>

      {/* Reading mode: the palette half of Premium Reading Modes. Focus, the
          chrome half, is its own toggle; the two compose. */}
      <div className="pt-3 border-t border-paper/10">
        <ReadingModeChips touch={touch} />
        {/* 1.9: Candlelight from sunset to the morning, by itself. */}
        <VespersToggle touch={touch} />
        {/* 1.9: its soft light in the colour of the Church's fasts. */}
        <CandleSeasonToggle touch={touch} />
      </div>

      <div className="pt-3 border-t border-paper/10">
        <AmbienceRow touch={touch} onLeave={onLeave} />
      </div>

      {toggles && (
        <div className="pt-3 border-t border-paper/10 space-y-2.5">
          <ToggleRow
            on={focus}
            touch={touch}
            label={t("bible.focusReading")}
            onClick={() => {
              toggleFocus();
              onFocusToggled?.();
            }}
          />
          {/* 1.7: the verses run as paragraphs, like a printed Bible. */}
          <ToggleRow
            on={paragraphs}
            touch={touch}
            label={t("bible.paragraphs.setting")}
            onClick={() => setParagraphs(!paragraphs)}
          />
          {/* 1.7: the next chapter opens when the reader scrolls past the end. */}
          <ToggleRow
            on={flow.keepScrolling}
            touch={touch}
            label={t("bible.keepScrolling.setting")}
            onClick={() => setKeepScrolling(!flow.keepScrolling)}
          />
          {/* NT only, and only on the public-domain text. */}
          {showInterlinear && (
            <ToggleRow
              on={interlinearOn}
              touch={touch}
              label={t("bible.interlinearGreek")}
              onClick={toggleInterlinear}
            />
          )}
        </div>
      )}
    </div>
  );
}

/**
 * The phone's and the tablet's reader settings: a movable bottom sheet.
 *
 * Opened from the first row of the Bible reader's ••• sheet (1.8,
 * MobileReaderActions; a round Aa button of its own until the owner's pick B
 * of 2026-10-28, "Aa inside •••") and from the settings icon in a saint's
 * work's top bar (MobileWorkActions). The Reader pill under the book picker opened it
 * too until 1.7, when the owner had it removed because it repeated the icon
 * (note 3 of 2026-10-16).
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
  return (
    <Sheet open={open} onClose={onClose} title={t("bible.readerSettings")}>
      <div className="space-y-5 py-2">
        <ReaderSettingsControls
          showInterlinear={showInterlinear}
          toggles
          touch
          onFocusToggled={onClose}
          onLeave={onClose}
          startSize={startSize}
        />
        <p className="font-sans text-caption text-paper/45 leading-[1.55]">
          {t("bible.readerPrefsNote")}
        </p>
      </div>
    </Sheet>
  );
}

/**
 * The computer's Reader pill: a popover under the pill, right-aligned because
 * the pill sits at the right of the toolbar, without Focus and Interlinear,
 * which have their own pills beside it. Phones and tablets have no pill: the
 * first row of the ••• sheet over the page opens ReaderSettingsSheet, with
 * everything in it.
 */
export function ReaderSettingsMenu({ showInterlinear, startSize }: { showInterlinear: boolean; startSize?: ReaderSize }) {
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
          // 288px, not 260: at 260 a reading mode chip had 67px for its
          // name, and Candlelight needs about 70 (2026-09-27).
          // It scrolls in itself (2.0; his word, 2026-11-29: "make the reader
          // scrollable"): it is taller than a computer's window, and the page
          // under it scrolled while Candlelight at night and the rest stood
          // past the window's foot. Held to the room under its button
          // (maxHeight, set as it opens), never to the page.
          className="absolute right-0 mt-2 w-80 z-50 overflow-y-auto overscroll-contain scrollbar-panel rounded-lg border border-paper/20 bg-night-soft shadow-pop p-4"
          style={maxHeight ? { maxHeight } : undefined}
          data-reader-menu-panel=""
        >
          <ReaderSettingsControls
            showInterlinear={showInterlinear}
            toggles={false}
            touch={false}
            onLeave={() => setOpen(false)}
            startSize={startSize}
          />
        </div>
      )}
    </div>
  );
}

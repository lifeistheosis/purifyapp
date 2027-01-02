"use client";

// The reading modes in Settings: each look as a swatch of its own ground over
// its name, so each is shown as it really is (his note 9 of build 80). John 1
// is drawn once on the screen, in the text size's preview (2.1, round 12, 7).
//
// The same palettes and the same Plus gate as the reader's own settings, which
// hold every look on one shelf (components/reader/settings/Looks.tsx): Dark,
// Light and True black for every reader; Candlelight and Monastery with Plus, marked so only
// where the gate has said no. The other looks are chosen on a page of their
// own, which this row's head opens (./ReadingModeGallery.tsx); a look that is
// applied stands here too, so it can be seen and put down from Settings.
//
// A look is drawn in two ways and no more, both exported from here: a tile, a
// piece of its own page with its sign and its name (LookTile), and this row's
// swatch, for a place too narrow for a tile. Both take every color from the
// look's own block (app/looks.css, [data-tile]).
//
// One row, swept sideways (build 95 note 18, the owner: "reading mode chooser
// here should be a clean scroller with haptic feedback rather than stacks").
// The five, a look while it is the one applied, and the two earned by reading
// stand on one row in that order, each with its state (Purify Plus under a
// paid one where the gate has said no, how far the reader is under a goal).
// On a phone the row runs to the panel's edges and the next page is cut off
// at the edge, so a reader sees there is more; it comes to rest on a page,
// never between two (app/globals.css, "The reading modes in Settings, one
// row"). A light click in the hand as each page passes the row's middle, the
// chapter strip's own (lib/ui/scrollTicks.ts): the phone apps only, never
// with Clicks as you scroll off. The page that is on is in sight when the
// screen opens, and a page tapped at the edge comes whole into view; the row
// alone moves, never the screen. On a computer all of them fit on the row.
// Back finds the row where the reader left it (lib/ui/sweepKept.ts).

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FONT_CLASSES, useReaderPrefs, type ReaderFont } from "@/components/reader/ReaderPrefs";
import { EarnMarks } from "@/components/reader/EarnMarks";
import { EarnSheet } from "@/components/reader/EarnSheet";
import { useEarnedPalettes } from "@/components/reader/useEarnedPalettes";
import { usePalettePick } from "@/components/reader/usePalettePick";
import { Check } from "@/components/ui/icons/Check";
import { cn } from "@/lib/cn";
import { longestWord } from "@/lib/onboarding/longestWord";
import type { EarnedPalettes } from "@/lib/reader/earned";
import { READING_THEMES, isCollectionTheme, themeWorn, type ReadingTheme } from "@/lib/reader/readingModes";
import { inSightBy } from "@/lib/settings/modeRow";
import { JOHN_1_OPENING } from "@/lib/settings/preview";
import { useScrollTicks } from "@/lib/ui/scrollTicks";
import { forgetSweep, keepSweep, sweepKept } from "@/lib/ui/sweepKept";

/** Wired to the reader's palette and the Plus gate. */
export function ReadingModePages() {
  const { theme, font } = useReaderPrefs();
  // The tap every picker shares, the palette the app is in (the check stands
  // there) and the app's one Plus answer (components/reader/usePalettePick.ts).
  const { pick, worn, allows, locked } = usePalettePick();
  return <ModePages theme={theme} worn={worn} font={font} allows={allows} locked={locked} onPick={pick} />;
}

export function ModePages({
  theme,
  worn,
  font,
  allows,
  locked,
  onPick,
}: {
  theme: ReadingTheme;
  /** The palette the app is in, where the caller knows it (ModeTile says what it is for). */
  worn?: ReadingTheme;
  font: ReaderFont;
  allows: (theme: ReadingTheme) => boolean;
  /** The gate has answered no: the paid pages say Purify Plus. */
  locked: boolean;
  onPick: (theme: ReadingTheme) => void;
}) {
  const { t } = useTranslate();
  // The two earned by reading (1.9, rec 79, lib/reader/earned.ts): until
  // earned they stand as goals, with how far the reader is, and say how under
  // the row once tapped.
  const earned = useEarnedPalettes();
  const [goal, setGoal] = useState<keyof EarnedPalettes | null>(null);
  // The five, a look only while it is the one applied (1.9: the rest are on
  // their own page), and the two earned by reading, in the registry's order.
  const modes = READING_THEMES.filter((m) => !m.look || m.id === theme);
  const row = useRef<HTMLDivElement>(null);
  useScrollTicks(row);
  useOnInSight(row, worn ?? themeWorn(theme, allows), `${usePathname()} modes`);
  return (
    <>
      <div
        ref={row}
        role="group"
        aria-label={t("ui.readingMode")}
        className="set-mode-row"
        data-count={modes.length}
        // What the release's tour lights for Settings (lib/whatsNew/tour.ts).
        data-tour="settings-panels"
      >
        {modes.map((mode) => {
          const progress = isCollectionTheme(mode.id) ? earned[mode.id as keyof EarnedPalettes] : null;
          // Still to be earned, and not the one applied: a goal. Earned, or
          // already applied (so it can be put down again): a palette like the rest.
          if (progress && !progress.earned && theme !== mode.id) {
            const id = mode.id as keyof EarnedPalettes;
            return (
              <GoalTile key={mode.id} mode={mode} progress={progress} open={goal === id} font={font} inside onToggle={() => setGoal(goal === id ? null : id)} />
            );
          }
          return <ModeTile key={mode.id} mode={mode} theme={theme} worn={worn} font={font} allows={allows} locked={locked} onPick={onPick} />;
        })}
      </div>
      {/* What is left to read, each a door to it (build 95 note 27). */}
      <EarnSheet goal={goal} locked={locked} onClose={() => setGoal(null)} />
    </>
  );
}

/**
 * The page that is on, in sight on the row (build 95 note 18). When the
 * screen opens it is already there: a look or Monastery would otherwise
 * stand past the edge, and a reader could not see what is on. A page tapped
 * where the edge cuts it comes whole into view. The row alone moves, never
 * the screen, and to a place it rests at (a page's own start, where the row
 * comes to rest): the page before the one that is on leads the row, so it
 * stands with a neighbour on each side. Still until the screen is up (a
 * choice read from the device after the first draw must not glide in as the
 * screen opens) and under reduced motion; a glide otherwise.
 *
 * A reader who comes back by Back finds the row where they left it, not
 * where it opens (the pre-build gate's rule; lib/ui/sweepKept.ts): the sweep
 * kept as the row moved is given back at once in place of the move, and it
 * holds until their hand is on the row, so what the screen reads from the
 * device after it opens (the palette, the Plus answer) cannot move it away.
 */
function useOnInSight(row: RefObject<HTMLDivElement | null>, on: string, where: string): void {
  // The sweep given back on Back, until the reader's hand is on the row:
  // undefined until asked, once, as the row opens; null on a fresh visit.
  const back = useRef<number | null | undefined>(undefined);
  useLayoutEffect(() => {
    const box = row.current;
    if (!box) return;
    if (back.current === undefined) {
      back.current = sweepKept(where);
      // A visit that went forward here: what an earlier visit left goes.
      if (back.current === null) forgetSweep(where);
    }
    /** False until the row is laid out. */
    const place = (): boolean => {
      if (!box.clientWidth) return false;
      if (back.current != null) {
        box.scrollTo({ left: back.current, behavior: "instant" });
        return true;
      }
      const pages = [...box.querySelectorAll<HTMLElement>(":scope > .look")];
      const at = pages.findIndex((page) => page.getAttribute("aria-pressed") === "true");
      if (at < 0) return true;
      const style = getComputedStyle(box);
      const by = inSightBy({
        row: box.getBoundingClientRect(),
        page: pages[at].getBoundingClientRect(),
        lead: pages[Math.max(0, at - 1)].getBoundingClientRect(),
        // Where a page rests: the row's own padding in from its start.
        room: parseFloat(style.scrollPaddingInlineStart) || 0,
        rtl: style.direction === "rtl",
      });
      if (by === null) return true;
      const still = !box.closest(".set-root")?.hasAttribute("data-live") || document.documentElement.dataset.motion === "reduce";
      box.scrollBy({ left: by, behavior: still ? "auto" : "smooth" });
      return true;
    };
    if (place() || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => {
      if (place()) watch.disconnect();
    });
    watch.observe(box);
    return () => watch.disconnect();
  }, [row, on, where]);
  // The sweep is kept as the row moves (once a frame), by the reader or by
  // the move above; the reader's hand on the row lets a given-back sweep go.
  useEffect(() => {
    const box = row.current;
    if (!box) return;
    let frame = 0;
    const keep = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        keepSweep(where, box.scrollLeft);
      });
    };
    const hand = () => {
      back.current = null;
    };
    box.addEventListener("scroll", keep, { passive: true });
    for (const type of HAND) box.addEventListener(type, hand, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      box.removeEventListener("scroll", keep);
      for (const type of HAND) box.removeEventListener(type, hand);
    };
  }, [row, where]);
}

/** The first signs of a reader's own hand on the row (lib/ui/scrollReset.ts listens for the same). */
const HAND = ["touchstart", "wheel", "keydown", "pointerdown"] as const;

export type ReadingMode = (typeof READING_THEMES)[number];

/**
 * A look as a reader picks it: its tile, with the check on the one that is worn. `swatch` is its ground alone with its name
 * under it, for a row too narrow for a tile, and there a paid look says Purify Plus under its name where the gate has said
 * no; the gallery says it once for a family, and the title keeps it either way.
 */
export function ModeTile({
  mode,
  theme,
  worn,
  font,
  allows,
  locked,
  onPick,
  mark = true,
  swatch = false,
}: {
  mode: ReadingMode;
  theme: ReadingTheme;
  /**
   * The palette the app is in, read off the page (useThemeWorn): the check
   * stands on it. Without it, what the reader's own palette and the gate
   * make of it (themeWorn), which is all a drawing of this tile off the
   * device can know; on the device the page itself also knows the night
   * (Candlelight at Vespers).
   */
  worn?: ReadingTheme;
  font: ReaderFont;
  allows: (theme: ReadingTheme) => boolean;
  locked: boolean;
  onPick: (theme: ReadingTheme) => void;
  mark?: boolean;
  swatch?: boolean;
}) {
  const { t } = useTranslate();
  const allowed = allows(mode.id);
  // The check stands on the palette the app is wearing: a stored palette the
  // gate does not let this reader wear leaves the app in Dark, and Dark then
  // carries the check.
  const on = (worn ?? themeWorn(theme, allows)) === mode.id;
  const paid = locked && !allowed;
  const name = mode.labelKey ? t(mode.labelKey) : mode.label;
  const blurb = mode.blurbKey ? t(mode.blurbKey) : mode.blurb;
  return (
    <button type="button" aria-pressed={on} title={paid ? `${blurb}. Purify Plus.` : blurb} onClick={() => onPick(mode.id)} data-kept={mode.season ? mode.id : undefined} className={swatch ? "set-mode" : "look tap-press"}>
      {swatch ? (
        <>
          <Swatch id={mode.id} />
          <span className="set-mode-name">{name}</span>
        </>
      ) : (
        <LookTile id={mode.id} name={name} font={font} on={on} />
      )}
      {paid && mark ? <span className="set-mode-plus">Purify Plus</span> : null}
    </button>
  );
}

/**
 * A palette still to be earned by reading (lib/reader/earned.ts): the look
 * itself, lit as it will be, and how far the reader is shown as what it is
 * (./EarnMarks: the councils as marks that fill, the three Fathers as faces
 * that light), build 95 note 27. A tap opens what is left to read
 * (components/reader/EarnSheet.tsx). No dashed edge (build 93 note 4).
 */
export function GoalTile({
  mode,
  progress,
  open,
  font,
  onToggle,
  inside = false,
}: {
  mode: ReadingMode;
  progress: { read: number; of: number };
  open: boolean;
  font: ReaderFont;
  onToggle: () => void;
  /** How far the reader is, in the tile itself: on a row of tiles a line under two of them left the rest over an empty
   *  strip (his note 10: the gap under the reading modes). */
  inside?: boolean;
}) {
  const { t } = useTranslate();
  const name = mode.labelKey ? t(mode.labelKey) : mode.label;
  return (
    <button type="button" data-palette-goal={mode.id} aria-haspopup="dialog" aria-expanded={open} onClick={onToggle} className="look tap-press">
      <LookTile id={mode.id} name={name} font={font} marks={inside ? <EarnMarks goal={mode.id as keyof EarnedPalettes} progress={progress} /> : null} />
      {inside ? null : <EarnMarks goal={mode.id as keyof EarnedPalettes} progress={progress} />}
    </button>
  );
}

/** A look's ground and its sign. It is a picture of a look, so it is hidden from a screen reader, which has the name under it. */
function Swatch({ id }: { id: ReadingTheme }) {
  return (
    <span
      aria-hidden
      className="set-mode-swatch"
      data-tile={id}
      data-mock-allow="contrast palette"
      data-mock-why="a small picture of one palette, whatever palette is on; the palette's name is the words under it"
    />
  );
}

/**
 * A look, as the system shows it. Every color is the look's own block (app/looks.css answers for [data-tile] and for <html>
 * alike), so the tile cannot drift from the look. The words are John 1:1's first, whole. Its width, its height and the size
 * of its words are the row's (--look-w, --look-h, --look-type; app/pieces.css). Its name is told how wide its longest word
 * is (--longest), so it grows with the phone's letters no further than that word stands whole.
 */
export function LookTile({ id, name, font, on = false, marks = null }: { id: ReadingTheme; name: string; font: ReaderFont; on?: boolean; marks?: ReactNode }) {
  return (
    <span className="look-tile" data-tile={id} style={{ "--longest": longestWord(name) } as CSSProperties} data-mock-allow="palette" data-mock-why="a piece of one look's own page, in that look's own colors whatever look is worn">
      <span aria-hidden lang="en" dir="ltr" className={cn("look-words", FONT_CLASSES[font])}>
        {JOHN_1_OPENING[0].text.split(",")[0]}
      </span>
      {marks ? <span className="look-marks">{marks}</span> : <span aria-hidden className="look-sign" />}
      <span className="look-name">
        <span>{name}</span>
        {on ? <Check aria-hidden size={15} strokeWidth={2.4} className="look-check" /> : null}
      </span>
    </span>
  );
}

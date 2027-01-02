"use client";

// Every look, on one shelf (note 23): a small page in the look's own colors
// with its own sign, and its name under it. A tap and the whole app wears it,
// with the chapter over the sheet to see it by. Until 2.1 five stood here and
// the other seventeen were on a page of Settings, six taps from the chapter
// that would have shown them.
//
// On a phone the shelf is swept, and the look that is worn is in sight as the
// sheet opens; on a computer, where nothing sweeps, they stand six to a row
// and the name of the one that is worn, or pointed at, is over them.
//
// The tap is the one every picker shares (components/reader/usePalettePick.ts):
// worn at once, or the Purify Plus sheet for a reader the gate has said no to,
// whose locked looks wear a small lock. The two earned by reading say how far
// the reader has come, and a tap opens what is left to read.
//
// No color is written here or beside it: a page is [data-tile], and the look's
// own block answers for it (app/looks.css).
//
// The sheet rises with the looks it shows, and the rest are drawn once it
// stands (looksAtFirst): all of them were nearly half of what the tap had to
// draw, and an older phone held the finger for it.

import { useLayoutEffect, useRef, useState } from "react";

import { PlusLock } from "@/components/billing/PlusMark";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { EarnSheet } from "@/components/reader/EarnSheet";
import { FONT_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { useEarnedPalettes } from "@/components/reader/useEarnedPalettes";
import { usePalettePick } from "@/components/reader/usePalettePick";
import { cn } from "@/lib/cn";
import type { EarnedPalettes } from "@/lib/reader/earned";
import { LOOK_GROUPS, looksAtFirst, shelfUpTo, type Look } from "@/lib/reader/lookShelf";
import { isCollectionTheme } from "@/lib/reader/readingModes";
import { inSightBy } from "@/lib/settings/modeRow";
import { scrollBehavior } from "@/lib/ui/motion";
import { useScrollTicks } from "@/lib/ui/scrollTicks";

import { SPECIMEN } from "./Letters";
import { useRisen } from "./useRisen";

export function Looks({
  grid = false,
}: {
  /** The computer's panel: six to a row, and nothing is swept. */
  grid?: boolean;
}) {
  const { t } = useTranslate();
  const { theme, font } = useReaderPrefs();
  const { pick, worn, allows, locked } = usePalettePick();
  const earned = useEarnedPalettes();
  const [goal, setGoal] = useState<keyof EarnedPalettes | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const risen = useRisen();
  useScrollTicks(shelf);

  // The look that is worn, whole and in sight, with the one before it beside it: as the sheet opens it is there already,
  // and a look tapped at the edge comes in. The shelf alone moves. It follows what the app wears, never the choice as
  // stored a moment before (build 95 note 26).
  const placed = useRef(false);
  useLayoutEffect(() => {
    const row = shelf.current;
    if (!row || grid) return;
    /** False until the sheet has given the shelf its width. */
    const place = (): boolean => {
      if (!row.clientWidth) return false;
      const all = [...row.querySelectorAll<HTMLElement>(".rs-look")].filter((el) => el.offsetWidth > 0);
      const on = all.findIndex((el) => el.getAttribute("aria-pressed") === "true");
      if (on < 0) return true;
      const style = getComputedStyle(row);
      const by = inSightBy({
        row: row.getBoundingClientRect(),
        page: all[on].getBoundingClientRect(),
        lead: all[Math.max(0, on - 1)].getBoundingClientRect(),
        room: parseFloat(style.scrollPaddingInlineStart) || 0,
        rtl: style.direction === "rtl",
        end: 20,
      });
      if (by !== null) row.scrollBy({ left: by, behavior: placed.current ? scrollBehavior() : "instant" });
      return true;
    };
    if (place() || typeof ResizeObserver === "undefined") {
      placed.current = true;
      return;
    }
    const watch = new ResizeObserver(() => {
      if (!place()) return;
      placed.current = true;
      watch.disconnect();
    });
    watch.observe(row);
    return () => watch.disconnect();
  }, [worn, grid]);

  // What a name says is read from the look itself, whichever of the two places it stands in.
  const nameOf = (look: Look) => (look.labelKey ? t(look.labelKey) : look.label);
  const shown = LOOK_GROUPS.flatMap((g) => g.looks).find((look) => look.id === (pointed ?? worn));

  const page = (look: Look) => {
    const name = nameOf(look);
    const progress = isCollectionTheme(look.id) ? earned[look.id as keyof EarnedPalettes] : null;
    // Earned, or already the reader's own, so that it can be put down again: a look like the rest.
    const left = progress && !progress.earned && theme !== look.id ? progress : null;
    const paid = locked && !allows(look.id);
    const count = left ? t("settings.paletteProgress", { count: left.read, total: left.of }) : null;
    return (
      <button
        key={look.id}
        type="button"
        aria-pressed={left ? undefined : worn === look.id}
        aria-haspopup={left ? "dialog" : undefined}
        aria-label={[name, count, paid && !left ? "Purify Plus" : null].filter(Boolean).join(", ")}
        title={grid ? name : undefined}
        data-season-shelf={look.season ? "" : undefined}
        onClick={() => (left ? setGoal(look.id as keyof EarnedPalettes) : pick(look.id))}
        onPointerEnter={grid ? () => setPointed(look.id) : undefined}
        onPointerLeave={grid ? () => setPointed(null) : undefined}
        className="rs-look tap-press"
      >
        <span
          aria-hidden
          className="rs-page set-mode-swatch"
          data-tile={look.id}
          data-try-look={look.id === "nightsky" ? look.id : undefined}
          data-mock-allow="contrast palette"
          data-mock-why="a small picture of one look's own page, in that look's own colors whatever look is worn; its name is the words under it, and the button says both"
        >
          <span lang="en" dir="ltr" className={cn("rs-letter", FONT_CLASSES[font])}>
            {SPECIMEN}
          </span>
          {count && !grid ? <span className="rs-count">{count}</span> : null}
          {paid && !left ? <PlusLock size={13} className="rs-lock" /> : null}
        </span>
        {grid ? null : <span className="rs-name">{name}</span>}
      </button>
    );
  };

  return (
    <>
      {grid ? (
        <p className="rs-said">
          <span>{t("ui.readingMode")}</span>
          <span>{shown ? nameOf(shown) : null}</span>
        </p>
      ) : null}
      {/* Sideways is the shelf's, up and down the sheet's (lib/ui/sheetGesture.ts, sweepTakes). */}
      <div ref={shelf} role="group" aria-label={t("ui.readingMode")} className="rs-shelf" data-grid={grid ? "" : undefined} data-sheet-sweep="">
        {(grid || risen ? LOOK_GROUPS : shelfUpTo(looksAtFirst(worn))).map((group) => (
          <div key={group.id} role="presentation" className="rs-family" data-season-shelf={group.id === "season" ? "" : undefined}>
            {group.looks.map(page)}
          </div>
        ))}
      </div>
      <EarnSheet goal={goal} locked={locked} onClose={() => setGoal(null)} />
    </>
  );
}

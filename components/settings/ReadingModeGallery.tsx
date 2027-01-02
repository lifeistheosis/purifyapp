"use client";

// Every palette, on a page of its own (1.9). The owner's words of
// 2026-11-10: "make a lot more designs ... and a nice scrollable theme
// system in the settings when picking a theme", and "I want clean and
// unique" (docs/1.9-build/notes/themes-fable.md, "The third set").
//
// Settings' Reading mode row opens it. First the three every reader has,
// under the screen's own line. Then a shelf for each family of Purify Plus
// palettes (lib/reader/readingModes.ts, THEME_FAMILIES): a shelf is Settings'
// own picture row, swept sideways, with the next page cut off at the edge so
// a reader sees there is more. Last the two earned by reading, as goals with
// how far the reader is, exactly as Settings shows them.
//
// Each palette is the same small lit page Settings draws
// (./ReadingModePages.tsx, ModeTile), taller here so the look's sign at the
// foot is in it. A family that needs Plus says so once, by its name, and only
// where the gate has said no, so Plus is never promised to every reader; a
// tap by a reader without it opens the same sheet the row opens. A tap by a
// reader with it applies the palette to the whole app at once, this page
// included, so the page itself is the preview. No haptic is added: the app
// ticks on its bars, not on a choice in Settings.

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ReaderPrefsProvider, useReaderPrefs, type ReaderFont } from "@/components/reader/ReaderPrefs";
import { EarnSheet } from "@/components/reader/EarnSheet";
import { useEarnedPalettes } from "@/components/reader/useEarnedPalettes";
import { usePalettePick } from "@/components/reader/usePalettePick";
import type { EarnedPalettes } from "@/lib/reader/earned";
import { CHRISTMAS } from "@/lib/reader/christmas";
import { MARBLE } from "@/lib/reader/marble";
import { FREE_THEMES, READING_THEMES, THEME_FAMILIES, isCollectionTheme, themesOfFamily, type ReadingTheme } from "@/lib/reader/readingModes";
import { useScrollTicks } from "@/lib/ui/scrollTicks";
import { useKeptSweep } from "@/lib/ui/keptSweep";

import { GoalTile, ModeTile } from "./ReadingModePages";

export function ReadingModeGallery() {
  // The pages' motion waits for the screen to be up, as Settings' does
  // (app/globals.css, "Settings: lit panels"): a choice read from the device
  // after the first draw must not move as the page opens.
  const [live, setLive] = useState(false);
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setLive(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <ReaderPrefsProvider>
      <div className="set-root" data-live={live ? "" : undefined} data-reading-modes="">
        <Shelves />
      </div>
    </ReaderPrefsProvider>
  );
}

/** Wired to the reader's palette and the Plus gate. */
function Shelves() {
  const { theme, font } = useReaderPrefs();
  // The tap every picker shares, the palette the app is in (the check stands
  // there) and the app's one Plus answer (components/reader/usePalettePick.ts).
  const { pick, worn, allows, locked } = usePalettePick();
  return <GalleryShelves theme={theme} worn={worn} font={font} allows={allows} locked={locked} onPick={pick} />;
}

/** The shelves themselves, from what they are handed (lib/settings/__tests__/readingModeGallery.test.ts draws them). */
export function GalleryShelves({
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
  /** The gate has answered no: each Plus family says Purify Plus, once. */
  locked: boolean;
  onPick: (theme: ReadingTheme) => void;
}) {
  const { t } = useTranslate();
  const earned = useEarnedPalettes();
  const [goal, setGoal] = useState<keyof EarnedPalettes | null>(null);
  const tile = (mode: (typeof READING_THEMES)[number]) => (
    <ModeTile key={mode.id} mode={mode} theme={theme} worn={worn} font={font} allows={allows} locked={locked} onPick={onPick} mark={false} />
  );
  // The season's look stands on its own shelf, under the page's own first row (which has no heading:
  // the page's title is its heading): through December 2026 for every reader, with the season's words,
  // and after it for a reader who keeps the look, with the keepsake's. The root's two attributes, set
  // before the first paint, show the shelf and its words (app/globals.css), so the page never moves for
  // it (lib/reader/christmas.ts). A look that is given once stands beside it, for who has it: 2026 Marble, from
  // their Purify 2026 Wrapped (lib/reader/marble.ts).
  const season = READING_THEMES.filter((m) => m.season);
  const free = READING_THEMES.filter((m) => FREE_THEMES.includes(m.id) && !m.season);
  const kept = READING_THEMES.filter((m) => isCollectionTheme(m.id));
  return (
    <>
      <section className="set-fam mt-7 scroll-mt-24 first:mt-0">
        <Shelf label={t("ui.readingMode")}>{free.map(tile)}</Shelf>
      </section>
      {/* The 2.0 tour's last stop through December (lib/whatsNew/tour.ts, `season`): how every reader
          who updates learns the look was added (build 108 note 3). */}
      <section className="set-fam mt-7 scroll-mt-24 first:mt-0" data-season-shelf="" data-tour="season">
        <div data-season-words="">
          <h2 className="set-h">{t("settings.seasonShelf")}</h2>
          <p className="set-hint">{t("settings.seasonShelfLine")}</p>
        </div>
        <div data-kept-words="">
          <h2 className="set-h">{t("settings.keptShelf")}</h2>
          <p className="set-hint" data-kept={CHRISTMAS}>{t("settings.keptShelfLine")}</p>
          <p className="set-hint" data-kept={MARBLE}>{t("wrappedNew.look.kept")}</p>
        </div>
        <Shelf label={t("settings.keptShelf")}>{season.map(tile)}</Shelf>
      </section>
      {THEME_FAMILIES.map((family) => (
        <section key={family.id} className="set-fam mt-7 scroll-mt-24 first:mt-0" data-family={family.id}>
          <div className="set-fam-head">
            <h2 className="set-h">{t(family.labelKey)}</h2>
            {/* Once for the family, and only where the gate has said no. */}
            {locked ? <span className="set-mode-plus">Purify Plus</span> : null}
          </div>
          <p className="set-hint">{t(family.lineKey)}</p>
          <Shelf label={t(family.labelKey)}>{themesOfFamily(family.id).map(tile)}</Shelf>
        </section>
      ))}
      <section className="set-fam mt-7 scroll-mt-24 first:mt-0">
        <h2 className="set-h">{t("settings.paletteEarnedRow")}</h2>
        <Shelf label={t("settings.paletteEarnedRow")}>
          {kept.map((mode) => {
            const id = mode.id as keyof EarnedPalettes;
            const progress = earned[id];
            // Earned, or already applied (so it can be put down again): a palette like the rest.
            if (!progress || progress.earned || theme === mode.id) return tile(mode);
            return <GoalTile key={mode.id} mode={mode} progress={progress} open={goal === id} font={font} onToggle={() => setGoal(goal === id ? null : id)} />;
          })}
        </Shelf>
        {/* What is left to read, each a door to it (build 95 note 27). */}
        <EarnSheet goal={goal} locked={locked} onClose={() => setGoal(null)} />
      </section>
    </>
  );
}

/**
 * A shelf of pages, swept sideways on a phone, that gives the Settings row's
 * click as each page passes the middle (lib/ui/scrollTicks.ts; his "all recs"
 * of 2026-11-13 about 14:29 UTC: this page and the Bible's own sheet click as
 * the Settings row does). A computer wraps the shelf, and nothing clicks.
 */
function Shelf({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  useScrollTicks(row);
  // Back finds the shelf where the reader left it, as Settings' row (lib/ui/keptSweep.ts).
  useKeptSweep(row, label);
  return (
    <div ref={row} role="group" aria-label={label} data-sweep={label} className="set-shelf">
      {children}
    </div>
  );
}

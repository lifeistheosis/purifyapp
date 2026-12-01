// Where a verse's Fathers open (2.0). On the website's wide screen they stand
// in the rail beside the text, and a verse's mark leads there (#rail-vN); on a
// phone, and on a tablet in the apps, which have no rail, they open in the
// sheet (components/bible/MobileCommentarySheet.tsx, lg:hidden).
//
// The verse's window and its menu offered the Fathers through the sheet alone,
// so on a computer, where the sheet is not drawn, the row did nothing. This
// leads to the rail where the rail is on screen and holds the verse, and to the
// sheet everywhere else.

import { isNativeClient } from "@/lib/platform/native";

/** The rail's breakpoint: Tailwind's lg, as components/bible/LazyStudyRail.tsx reads it. */
const WIDE = "(min-width: 1024px)";

/** Whether the rail stands beside the text now: the website, on a screen at least lg wide. */
export function railBeside(): boolean {
  if (typeof window === "undefined" || isNativeClient()) return false;
  return typeof window.matchMedia === "function" && window.matchMedia(WIDE).matches;
}

/** The rail's place for the app's verse, as components/bible/StudyRail.tsx names it. */
export function railAnchor(verse: number): string {
  return `rail-v${verse}`;
}

/** Opens the Fathers on the app's verse: in the rail where it is beside the text and holds the verse, else in the sheet. */
export function openFathers(verse: number, sheet: () => void): void {
  if (railBeside() && document.getElementById(railAnchor(verse))) {
    window.location.hash = railAnchor(verse);
    return;
  }
  sheet();
}

/** Whether the Fathers can be opened on this screen: the rail beside the text, or the sheet where the rail is not. */
export function fathersCanOpen(railShown: boolean): boolean {
  return railShown || !railBeside();
}

/**
 * The app's verse whose Fathers a downloaded Bible's verse carries: the verse
 * the map places it at (lib/bible/compare.ts, appVerseOf), if that is in the
 * page's own chapter and the Fathers comment on it; else none.
 */
export function fathersVerseOf(
  target: { chapter: number; verse: number } | null,
  pageChapter: number,
  verses: ReadonlySet<number>,
): number | null {
  return target && target.chapter === pageChapter && verses.has(target.verse) ? target.verse : null;
}

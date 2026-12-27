// The tour's bar at the phone's larger letters (2.1).
//
// The bar holds Skip, "2 of 3", Back and Next in one row. At ordinary letters they fit in all 21 languages down to a
// phone 320 wide, because its buttons give way at their sides. A phone set to larger letters makes every word larger and
// the bar no wider, and Next ran out past the screen's edge: at half again and 360 wide by 51px in German, and in ten
// languages in all (found by 2.1's last checker, 2026-12-27).
//
// So its words step down together until they fit, as the top bar's name does (lib/ui/titleFit.ts), and never below the
// size they have at ordinary letters, which is known to fit. Where the larger letters fit they stay as the reader asked.
// One size serves the whole tour: "1 of 3" is narrower than "3 of 3", so the bar is fitted to the widest it will say.

import { onPhoneLetters, phoneLetters } from "@/lib/ui/phoneLetters";
import { fitTitle } from "@/lib/ui/titleFit";

/** How much of their size the bar's words keep, from app/globals.css, .tour-bar-card. */
const SHARE = "--tour-letters";
/** One step down, in px, for letters that do not narrow evenly with their size, as Apple's own do not. */
const STEP = 0.25;

/**
 * The size the bar's words are drawn at. `full` is their size at the phone's letters and `least` at ordinary ones, `wide`
 * and `narrow` what the bar needs at each, `room` what it has: what grows between the two is the words, and the rest is
 * the buttons' sides and the gaps, which stay.
 */
export function barSize({ full, least, wide, narrow, room }: { full: number; least: number; wide: number; narrow: number; room: number }): number {
  if (wide <= room || !(full > least)) return full;
  const words = ((wide - narrow) * full) / (full - least);
  return fitTitle(words, room - (wide - words), full, least);
}

/**
 * Fits the row now, and again when its width, its fonts or the phone's letters change; the answer stops it. `counts` is
 * what stands between Skip and Back at each stop.
 */
export function fitTourBar(row: HTMLElement, counts: readonly string[]): () => void {
  let room = -1;
  /** The least width the row can be drawn in. */
  const needs = () => {
    row.style.width = "min-content";
    const { width } = row.getBoundingClientRect();
    row.style.width = "";
    return width;
  };
  /** Steps the words down until the row, `wide` as it stands, has room. */
  const stepDown = (word: HTMLElement, phone: number, wide: number) => {
    const full = parseFloat(getComputedStyle(word).fontSize);
    const least = full / phone;
    const draw = (size: number) => row.style.setProperty(SHARE, String(size / full));
    draw(least);
    let size = barSize({ full, least, wide, narrow: needs(), room });
    draw(size);
    while (size > least && needs() > room) {
      size = Math.max(least, size - STEP);
      draw(size);
    }
  };
  const fit = () => {
    row.style.removeProperty(SHARE);
    room = row.getBoundingClientRect().width;
    const phone = phoneLetters(row);
    const word = row.querySelector<HTMLElement>(".tour-next");
    // At ordinary letters nothing is measured and nothing changes.
    if (phone <= 1 || !word) return;
    // Said in turn for the measuring alone, and put back before anything is painted.
    const said = row.querySelector(".tour-count")?.firstChild;
    const now = said?.nodeValue ?? "";
    const say = (count: string) => {
      if (said) said.nodeValue = count;
      return needs();
    };
    const [wide, widest] = [...counts, now].map((count) => [say(count), count] as const).reduce((a, b) => (b[0] > a[0] ? b : a));
    if (wide > room) {
      say(widest);
      stepDown(word, phone, wide);
    }
    if (said) said.nodeValue = now;
  };
  fit();
  const watch = new ResizeObserver(([entry]) => {
    const width = entry.borderBoxSize?.[0]?.inlineSize ?? row.getBoundingClientRect().width;
    if (Math.abs(width - room) >= 0.5) fit();
  });
  watch.observe(row);
  document.fonts?.addEventListener?.("loadingdone", fit);
  const deaf = onPhoneLetters(fit);
  return () => {
    deaf();
    watch.disconnect();
    document.fonts?.removeEventListener?.("loadingdone", fit);
  };
}

// The paragraph a reader is at in the work on the screen (1.8, round 6, the
// owner's note 79): the place a Father's work keeps (lib/reader/position.ts),
// read the way the Bible reads its verse since note 68 (lib/bible/
// verseInView.ts): the block over the reading line, the middle of what can be
// seen between the bars, which every block a link or a return lands on
// covers (lib/ui/readingPlace.ts, KEPT_AT), so a place left here and come back
// to is read here again as the same paragraph.
//
// Measured from the page, so it is called from effects and handlers only,
// never while rendering.

import { KEPT_AT, blockAt, placeIn, visibleBand } from "@/lib/ui/readingPlace";

/**
 * What the reader draws as a place, in the page's order, each carrying
 * `data-place="<section>:<paragraph>"`: every paragraph (components/saints/
 * ParagraphRow.tsx) and every edition's heading, and a section that stands
 * closed, as its top. The work's last paragraph also carries `data-work-end`.
 */
export const PLACE_ROWS = "[data-place]";

/** "12:3" as a place; null for anything else. */
export function parsePlace(value: string | null | undefined): { sectionN: number; paragraph: number } | null {
  const m = /^(\d+):(\d+)$/.exec(value ?? "");
  if (!m) return null;
  const sectionN = Number(m[1]);
  const paragraph = Number(m[2]);
  return sectionN >= 1 ? { sectionN, paragraph } : null;
}

/** How near the page's foot counts as there: a scroll rounds to a fraction of a pixel. */
export const AT_FOOT_PX = 2;

/**
 * Whether the reader has read past the work's last words, from what the page
 * measures. Pure, for its test.
 *
 * Past the reading line, as from 1.8: the last paragraph's foot above it. Or
 * (2.0) the page gone as far as it goes with that foot on the screen: on a
 * phone a long last paragraph over a short foot can never rise above the line
 * (On the Incarnation's last paragraph is 1,160px tall over a foot of 334px),
 * so the place was never let go and a finished book opened at its end again,
 * not at its start (found on the export with a finger, 2026-12-03).
 */
export function pastTheEnd(m: {
  /** The paragraph over the reading line is the page's last place. */
  atLast: boolean;
  /** That last place is the work's last paragraph (`data-work-end`). */
  isEnd: boolean;
  /** Its foot, from the top of the window. */
  lastBottom: number;
  /** The reading line, from the top of the window. */
  line: number;
  /** The foot of what can be seen between the bars, from the top of the window. */
  bandBottom: number;
  /** How far the page could still go down. */
  belowFold: number;
}): boolean {
  if (!m.isEnd) return false;
  if (m.atLast && m.lastBottom < m.line) return true;
  return m.belowFold <= AT_FOOT_PX && m.lastBottom <= m.bandBottom;
}

/**
 * The place over the reading line, whether it is the work's last paragraph,
 * and whether the reader has read past the end of the work (pastTheEnd). Null
 * when no work is on the page (the reader has left it).
 */
export function paragraphAtReadingPlace(): { sectionN: number; paragraph: number; last: boolean; past: boolean } | null {
  if (typeof document === "undefined") return null;
  const rows = document.querySelectorAll<HTMLElement>(PLACE_ROWS);
  if (rows.length === 0) return null;
  const band = visibleBand();
  const line = placeIn(band, KEPT_AT);
  const at = blockAt(rows.length, (i) => rows[i].getBoundingClientRect().top, line);
  const place = parsePlace(rows[at].getAttribute("data-place"));
  if (!place) return null;
  const end = rows[rows.length - 1];
  const isEnd = end.hasAttribute("data-work-end");
  const atLast = at === rows.length - 1;
  const past = pastTheEnd({
    atLast,
    isEnd,
    lastBottom: end.getBoundingClientRect().bottom,
    line,
    bandBottom: band.bottom,
    belowFold: document.documentElement.scrollHeight - (window.scrollY + window.innerHeight),
  });
  return { ...place, last: atLast && isEnd, past };
}

/**
 * How far through its section a paragraph stands, 0 to under 1, by the
 * paragraphs the page draws for that section (2.0, the reading room's bar): its
 * last paragraph is not the section read past. Null when the section is not on
 * the page.
 */
export function shareOfSection(sectionN: number, paragraph: number): number | null {
  if (typeof document === "undefined") return null;
  const drawn: number[] = [];
  for (const row of document.querySelectorAll<HTMLElement>(`[data-place^="${sectionN}:"]`)) {
    const place = parsePlace(row.getAttribute("data-place"));
    if (place && place.sectionN === sectionN) drawn.push(place.paragraph);
  }
  return shareAmong(drawn, paragraph);
}

/**
 * A paragraph's share, by its turn among those drawn and not by its number: a
 * homily whose lost pages are back goes from paragraph 5 to 78 (2.1,
 * lib/saints/restoredPlaces.ts), and its reader has not read half of it
 * between the two. Null for a section of one paragraph, which says nothing of
 * how far into it a reader is. Pure, for its test.
 */
export function shareAmong(drawn: readonly number[], paragraph: number): number | null {
  const numbers = [...new Set(drawn)].sort((a, b) => a - b);
  if (numbers.length < 2) return null;
  return Math.max(0, numbers.filter((n) => n <= paragraph).length - 1) / numbers.length;
}

/** The element a place lands on: the paragraph, else its section's top. */
export function elementOfPlace(p: { sectionN: number; paragraph: number }): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return (
    (p.paragraph > 0 ? document.getElementById(`p-${p.sectionN}-${p.paragraph}`) : null) ??
    document.querySelector<HTMLElement>(`[data-place="${p.sectionN}:${p.paragraph}"]`) ??
    document.getElementById(`s${p.sectionN}`)
  );
}

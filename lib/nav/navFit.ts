/**
 * How the computer's top bar fits its row (AppNav), from 1024px up:
 *
 *  - "full": the bar's own spacing, as drawn;
 *  - "snug": the same parts, closer together (the links and the right-hand
 *    group at the spacing the bar has between 1024 and 1280px, a step tighter
 *    below 1280, and the section's "i" and the bell side by side as one pair of
 *    icons);
 *  - "menu": the parts give way to the menu button, as on a phone.
 *
 * Why the middle step (2.1; his report of 2026-12-11, "landscape mode on
 * desktop is acting like mobile"): the bar went from its row straight to the
 * menu whenever the row did not fit, and for a reader who holds Plus it no
 * longer did at any width. The bell (added the same day) took the right-hand
 * group to 431px beside "Plus Activated", and the row needed 1263px of a bar
 * that is never wider than 1240 (measured on the export at 1280, 1366, 1440 and
 * 1920). So every Plus and Pro reader saw a phone's menu on a laptop. The row
 * now tightens first, and only a row that does not fit even then takes the menu.
 *
 * What fitting means: the parts end inside the row's own side padding, so the
 * bar keeps the margin it has on the left on its right too. Until 2.1 a row
 * counted as fitting while it ran into that padding, and between 1024 and about
 * 1150px the Plus pill stood 2 to 6px from the screen's edge, with the word
 * Purify all but touching Today (the export, 2026-12-11).
 *
 * The row is measured, not given a breakpoint, because what it needs depends on
 * the language and on who is signed in. Measured at one step: if the row needs
 * more than its width, it moves a step down and remembers what it needed at the
 * step it left; it moves back up once its width reaches that. A step is never
 * taken back at the width that left it, so the bar cannot flicker between two
 * steps.
 *
 * Held by lib/nav/__tests__/navFit.test.ts.
 */
export type NavFit = "full" | "snug" | "menu";

/** The width the row needed at each step it left (0 until it has left one). */
export type NavNeed = { full: number; snug: number };

export const NO_NEED: NavNeed = { full: 0, snug: 0 };

export type RowMeasure = {
  /** At least 1024px wide (the min-width: 1024px query). Below it the menu is the bar's layout already. */
  lg: boolean;
  /** The width the row's parts need, its padding on both sides included (rowNeed). */
  need: number;
  /** The row's own width (its clientWidth). */
  width: number;
};

export function nextNavFit(fit: NavFit, m: RowMeasure, need: NavNeed): { fit: NavFit; need: NavNeed } {
  // Below lg, forget what was measured, so the row is measured afresh on the way back up.
  if (!m.lg) return { fit: "full", need: NO_NEED };
  const over = m.need > m.width + 1;
  if (fit === "full") return over ? { fit: "snug", need: { ...need, full: m.need } } : { fit, need };
  if (fit === "snug") {
    if (over) return { fit: "menu", need: { ...need, snug: m.need } };
    if (need.full > 0 && m.width >= need.full) return { fit: "full", need };
    return { fit, need };
  }
  if (need.snug > 0 && m.width >= need.snug) return { fit: "snug", need };
  return { fit, need };
}

/** A part's edges, as getBoundingClientRect gives them. */
type Edges = { left: number; right: number; width: number };

/**
 * The width a row needs: from its start edge to the far end of its last part,
 * and its own padding after that, in either direction of writing (Arabic lays
 * the bar out from the right, and runs over on the left). Parts not drawn (the
 * menu button at lg, a hidden group) have no width and are left out.
 */
export function rowNeed(row: Edges, parts: Edges[], padStart: number, padEnd: number, rtl: boolean): number {
  let end = padStart;
  for (const p of parts) {
    if (p.width <= 0) continue;
    end = Math.max(end, rtl ? row.right - p.left : p.right - row.left);
  }
  return Math.ceil(end + padEnd - 0.01);
}

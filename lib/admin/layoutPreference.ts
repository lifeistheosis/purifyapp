/**
 * Two looks he liked both of (the owner, 2026-11-04: "I want to have a
 * switcher in the settings to switch between A and B ... just the A-B test on
 * my own, because I like both designs"):
 *
 *   home   A, numbers first: the figures as tiles, then the hour, then the
 *          timeline. B, money leads: what came in today, large, with its
 *          week, and the site's live count as one row (sheet r3-32).
 *   today  How Traffic's chart shows the day still running (sheet r3-36).
 *          A, still counting: the line runs to today, its last stretch
 *          dashed, beside yesterday at this time. B, apart: the line ends
 *          last night and today stands to its right as one bar.
 *
 * The switch in Settings went at his word of 2026-12-04, on a phone
 * screenshot of it: "remove this". Each now stands as his panel had it:
 * money leads on Home, and today still counting on the chart. The other look
 * of each stays in the code, a change to LAYOUT below away (nothing is
 * deleted, docs/plans/admin-levels-rework.md); the switch itself was
 * components/admin/AdminLayoutSwitch.tsx, at commit 071ad428. A choice
 * remembered in a browser before (purify:admin:layout:*) is no longer read,
 * so no phone keeps a look that Settings can no longer change.
 */

export type LayoutKey = "home" | "today";
export type Layout = "a" | "b";

/** Money leads, his opening page; today still counting. */
export const LAYOUT: Record<LayoutKey, Layout> = { home: "b", today: "a" };

/** The look of each, the same on every device and on the server. */
export function useLayout(k: LayoutKey): Layout {
  return LAYOUT[k];
}

import { restHeight } from "@/lib/reader/textInSight";

/** The last thing the sheet shows before it is pulled up. */
export const REST_MARK = "data-rs-rest";

/**
 * How high the reader's settings open: to the foot of what is marked so, with a
 * little air and the phone's own bar under it. Given to the house's sheet
 * (components/ui/Sheet.tsx, `rest`).
 */
export function restOf(panel: HTMLElement): number {
  const marks = panel.querySelectorAll<HTMLElement>(`[${REST_MARK}]`);
  const mark = marks[marks.length - 1];
  const tall = panel.offsetHeight;
  if (!mark) return restHeight(tall, tall, window.innerHeight);
  // Counted from the sheet's own top, wherever it has slid to and however far its body has been scrolled.
  const scrolled = mark.closest<HTMLElement>("[data-rs]")?.parentElement?.scrollTop ?? 0;
  const foot = mark.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + scrolled;
  const bar = parseFloat(getComputedStyle(panel).paddingBottom) || 0;
  return restHeight(Math.round(foot + 14 + bar), tall, window.innerHeight);
}

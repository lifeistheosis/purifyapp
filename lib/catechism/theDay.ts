import type { ClientQuestion, DailyWindow, Reckoning } from "./types";

/**
 * The questions for one day and reckoning, in set order, looked up in the table the page carries.
 *
 * A file of its own, since this is all a browser does with the day's five: working them out (./window.ts, ./select.ts)
 * is done as the page is made, with node's own crypto and the whole calendar, and beside it the page brought both along.
 */
export function questionsFor(window: DailyWindow, key: string, reckoning: Reckoning): ClientQuestion[] {
  const entry = window.days[key];
  if (!entry) return [];
  const idx = reckoning === "new" ? entry[0] : entry[1];
  return idx.map((i) => window.questions[i]).filter((q): q is ClientQuestion => !!q);
}

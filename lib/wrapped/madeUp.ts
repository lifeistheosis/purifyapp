// Made-up readers, for a test build alone (N85): a full year, a first week, somebody who is not Orthodox, and somebody with
// nothing to tell. So Ven sees on his own phone what each of them sees. No reader is behind any of them.

import type { Told } from "./story";
import type { Way } from "./stones/flight";

export const MADE_UP = ["full", "week", "other", "none"] as const;
export type MadeUp = (typeof MADE_UP)[number];

export const madeUp: Record<MadeUp, { told: Told; way: Way }> = {
  full: { told: { firstYear: true }, way: "rise" },
  week: { told: { firstYear: true }, way: "ring" },
  other: { told: { firstYear: true }, way: "turn" },
  none: { told: { firstYear: false }, way: "gather" },
};

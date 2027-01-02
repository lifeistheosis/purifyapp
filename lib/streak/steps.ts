// The steps of a streak, nearer to each other (N21: "7 days to 40 days is impractical"). Between the candle and the lamp
// stand two candles and three; between the lamp and the crown, sixty and eighty days; after a hundred, every fifty.
// The five flames are lib/streak/tiers.ts's own; the two new ones are its candle, twice and three times.

import type { TierLevel } from "./tiers";

/** `name`: what it is called. `the`: its name inside a sentence, "3 days to the Candle". Both are keys of the catalogs. */
export type Flame = { id: string; name: string; the: string; at: number; flame: TierLevel; lights: 1 | 2 | 3 };

export const FLAME_STEPS: readonly Flame[] = [
  { id: "spark", name: "streak.tier.spark", the: "todayNew.step.spark", at: 1, flame: 1, lights: 1 },
  { id: "candle", name: "streak.tier.candle", the: "todayNew.step.candle", at: 7, flame: 2, lights: 1 },
  { id: "twoCandles", name: "todayNew.twoCandles", the: "todayNew.step.twoCandles", at: 14, flame: 2, lights: 2 },
  { id: "threeCandles", name: "todayNew.threeCandles", the: "todayNew.step.threeCandles", at: 21, flame: 2, lights: 3 },
  { id: "lamp", name: "streak.tier.lamp", the: "todayNew.step.lamp", at: 40, flame: 3, lights: 1 },
  { id: "crown", name: "streak.tier.crown", the: "todayNew.step.crown", at: 100, flame: 4, lights: 1 },
  { id: "allFlame", name: "streak.tier.allFlame", the: "todayNew.step.allFlame", at: 365, flame: 5, lights: 1 },
];
const MARKS = [1, 7, 14, 21, 40, 60, 80, 100, 150, 200, 250, 300, 350, 365];

/** The flame a streak of `days` carries; the first one's shape before there is any. */
export const flameOf = (days: number): Flame => [...FLAME_STEPS].reverse().find((f) => days >= f.at) ?? FLAME_STEPS[0];

/** The next step: where it begins and ends, the days left, and the flame it brings, if it brings one. */
export function nextStep(days: number): { from: number; to: number; left: number; flame: Flame | null } | null {
  const to = MARKS.find((m) => m > days);
  if (!to) return null;
  const before = [...MARKS].reverse().find((m) => m <= days) ?? 0;
  const from = before === 1 ? 0 : before;
  return { from, to, left: to - days, flame: FLAME_STEPS.find((f) => f.at === to) ?? null };
}

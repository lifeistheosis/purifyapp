import { readAloudCover } from "@/lib/readAloud/covers";

import type { ReadingPlan } from "./plans";
import { SEASON_PICTURES } from "./season";

/**
 * The picture a plan wears, the same on the plans' list and on its own page, so it travels from the one into the other: its
 * season's, or the saint its books are attributed to (his rule, 2026-11-09), who is the one the plan names or its first
 * book's. Streamed from the website and never carried in the apps (lib/readAloud/covers.ts), but for a season's.
 */
export function planCover(plan: ReadingPlan): { src: string; fallback: string } {
  if (plan.season) return { src: SEASON_PICTURES[plan.season], fallback: SEASON_PICTURES[plan.season] };
  const { src, fallback } = readAloudCover(plan.cover ?? plan.days[0][0].book);
  return { src, fallback };
}

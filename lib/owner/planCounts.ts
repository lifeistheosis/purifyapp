import type { SupabaseClient } from "@supabase/supabase-js";

import { READING_PLANS } from "@/lib/plans/plans";

/** Begun and finished, for each reading plan by its id. */
export type PlanCounts = Record<string, { begun: number; finished: number }>;

/**
 * How many began and how many finished each reading plan, for the owner's digest (note N76, Great Lent: "one number,
 * of those who began, how many finished").
 *
 * The plans' own counts (lib/analytics/featureCounting.ts), from the day they began with 1.9: once for a plan on a
 * device, with no name. Counted in the database by head requests, which move no rows. Only the plans Purify has are
 * asked for, so an id somebody made up never shows, and a new plan is here the day it is in the list. A failed read
 * throws: it is never a zero.
 */
export async function planCounts(admin: SupabaseClient): Promise<PlanCounts> {
  const of = async (name: "plan_begun" | "plan_finished", plan: string) => {
    const { count, error } = await admin
      .from("analytics_events")
      .select("id", { count: "exact", head: true })
      .eq("name", name)
      .eq("props->>plan", plan);
    if (error || count === null) throw new Error(error?.message || `no count of ${name} for ${plan}`);
    return count;
  };
  const rows = await Promise.all(
    READING_PLANS.map(async ({ id }) => {
      const [begun, finished] = await Promise.all([of("plan_begun", id), of("plan_finished", id)]);
      return [id, { begun, finished }] as const;
    }),
  );
  return Object.fromEntries(rows);
}

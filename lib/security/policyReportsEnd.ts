import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

/** How long a report about the site's policy is kept (./policyReport.ts). */
export const POLICY_REPORT_DAYS = 30;

/** Deletes the older ones: once a day, from the heartbeat (lib/ops/maintenance.ts). */
export async function forgetPolicyReports(admin: SupabaseClient, now: Date = new Date()): Promise<number> {
  const before = new Date(now.getTime() - POLICY_REPORT_DAYS * 86_400_000).toISOString();
  const { error, count } = await admin.from("csp_reports").delete({ count: "exact" }).lt("received_at", before);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

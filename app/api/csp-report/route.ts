import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { policyRow } from "@/lib/security/policyReport";
import { cspReportSchema } from "@/lib/security/schemas";
import { rateLimited, ipKey } from "@/lib/security/ratelimit";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Browsers POST CSP violations here (Content-Type:
// application/csp-report or application/reports+json). What is kept in
// public.csp_reports (lib/security/policyReport.ts) says what would break
// before the policy goes from Report-Only to enforcing. It names the kind of
// page and no more, and goes after thirty days (policyReportsEnd.ts beside it).
export async function POST(req: NextRequest) {
  const ip = ipKey(req.headers);

  // Generous limit: a single page load can fire several reports if a
  // policy is broad. Anything past 1000/min/IP is abuse.
  if (await rateLimited(`csp:${ip}`, 60, 1000)) {
    return new NextResponse(null, { status: 429 });
  }

  try {
    const raw = await req.json();
    const parsed = cspReportSchema.safeParse(raw);
    if (!parsed.success) {
      return new NextResponse(null, { status: 204 });
    }
    const row = policyRow(parsed.data["csp-report"], req.headers.get("user-agent"), [req.headers.get("host"), new URL(SITE_URL).host]);
    if (row) await createAdminClient().from("csp_reports").insert(row);
  } catch {
    // Never error on a report write — that would itself become observable.
  }
  // Browsers ignore the response body.
  return new NextResponse(null, { status: 204 });
}

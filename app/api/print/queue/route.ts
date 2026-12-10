import { NextResponse } from "next/server";

import { printGate } from "@/lib/print/auth";
import { QUEUE_DAYS, queueOf } from "@/lib/print/label";
import { createAdminClient } from "@/lib/supabase/admin";

// The print helper's queue (his word, 2026-12-10; docs/shop/print-helper.md): the paid orders that
// have not left yet, from the last QUEUE_DAYS days, oldest first, by id and number alone. The helper
// on his PC prints each one it has not printed before. Its key alone opens it (lib/print/auth.ts);
// it is never called from a browser, so it answers no CORS.

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const gate = printGate(req.headers.get("authorization"));
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status });

  const now = new Date();
  const since = new Date(now.getTime() - QUEUE_DAYS * 86_400_000).toISOString();
  const { data, error } = await createAdminClient()
    .from("shop_orders")
    .select("id, created_at, payment_status, fulfillment_status")
    .eq("payment_status", "paid")
    .gte("created_at", since)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) return NextResponse.json({ error: "The orders did not load." }, { status: 502 });
  return NextResponse.json({ orders: queueOf(data ?? [], now) }, { headers: { "Cache-Control": "no-store" } });
}

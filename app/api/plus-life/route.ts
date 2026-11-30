import { NextResponse } from "next/server";

import { signedInUser } from "@/lib/community/social";
import { quoteFor } from "@/lib/premium/lifetime";
import { lifetimeOpen, readQuote } from "@/lib/premium/lifetimeServer";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Plus for life, as the pricing page shows it: whether it is open, how many
 * founding places are left, and what this reader would pay today (their
 * upgrade credit worked out here, never sent by the page). Signed out, the
 * prices and the places alone. Website only (lib/premium/lifetime.ts).
 */
export async function GET(req: Request) {
  // Closed: said at once, with no sign-in read and no database read. Every
  // visit to the pricing page asks this.
  if (!lifetimeOpen()) {
    return NextResponse.json(quoteFor({ open: false, foundingLeft: 0, credit: null, owned: false, foundingNumber: null }), {
      headers: { "cache-control": "no-store" },
    });
  }
  const user = await signedInUser(req).catch(() => null);
  const quote = await readQuote(createAdminClient(), user?.id ?? null);
  return NextResponse.json(quote, { headers: { "cache-control": "no-store" } });
}

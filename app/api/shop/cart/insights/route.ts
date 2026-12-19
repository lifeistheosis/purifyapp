import { NextResponse } from "next/server";

import { corsPreflight, withCors } from "@/lib/api/cors";
import { ipKey, rateLimited } from "@/lib/security/ratelimit";
import { activeDealsForCart, type ActiveDeal } from "@/lib/shop/cartDealServer";
import { shopEnabled } from "@/lib/shop/flags";
import { readShopSettings } from "@/lib/shop/settings";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Two live numbers for the shopper, in one call:
 *
 *   demand  always empty now: "N other people have this in their cart" is gone
 *           (his yes of 2026-12-18 to suggestions round 7, item 3, the pressure
 *           line of a discount site on pieces that take weeks to come). The
 *           store builds in readers' hands draw that line from this answer's
 *           demand alone, a count above zero (lib/shop/__tests__/
 *           noCartPressure.test.ts), so the field stays, empty, and they show
 *           nothing; the setting that once turned it on is not read.
 *   deals   the cart deals live right now on the caller's own cart
 *           (lib/shop/cartDealServer.ts), keyed by slug
 *
 * GET ?slugs=a,b&token=<cart token>. The token is the device's cart token from
 * lib/shop/cartSync.ts, the same unguessable id the sync route keys the row
 * on, so knowing it is what makes a cart yours. Without it, deals is empty.
 *
 * Per viewer, so never cached by a shared cache. Reachable from the native
 * shell (Bearer), which is why it answers OPTIONS.
 */

const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request) {
  if (!shopEnabled()) {
    return withCors(NextResponse.json({ error: "Not found." }, { status: 404 }), req);
  }
  if (await rateLimited(`cart-insights:${ipKey(req.headers)}`, 60, 120)) {
    return withCors(NextResponse.json({ error: "Slow down." }, { status: 429 }), req);
  }

  const url = new URL(req.url);
  const rawToken = url.searchParams.get("token");
  const token = rawToken && TOKEN.test(rawToken) ? rawToken : null;

  const now = Date.now();
  const admin = createAdminClient();
  const { settings } = await readShopSettings();

  // No one else's cart is counted for a shopper any more (above); `slugs` is still taken and not read.
  const demand: Record<string, number> = {};

  let deals: Record<string, ActiveDeal> = {};
  if (token) {
    deals = await activeDealsForCart(admin, { cartToken: token, cfg: settings.cartDeal, now });
  }

  return withCors(
    NextResponse.json({ demand, deals, now }, { headers: { "Cache-Control": "private, no-store" } }),
    req,
  );
}

export const OPTIONS = corsPreflight;

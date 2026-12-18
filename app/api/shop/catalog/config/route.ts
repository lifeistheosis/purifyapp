import { NextResponse } from "next/server";

import { corsPreflight, withCors } from "@/lib/api/cors";
import { flatShippingCents } from "@/lib/shop/checkout";
import { checkoutEnabled, shopEnabled } from "@/lib/shop/flags";
import { promotionsOf, readShopSettings } from "@/lib/shop/settings";

/**
 * Public shop config the client can't derive on its own: whether checkout is
 * live (server-only STRIPE_SECRET_KEY + flags) and the flat shipping rate. No
 * user data — the per-buyer Plus status is read separately by the client.
 */
export async function GET(req: Request) {
  if (!shopEnabled()) {
    return withCors(NextResponse.json({ error: "Not found." }, { status: 404 }), req);
  }
  // Only the public face of the owner's settings: the threshold a shopper
  // can aim for, whether product pages show the demand line, and the two
  // standing offers, which every shopper is shown anyway and which the cart
  // needs to price exactly as checkout will (lib/shop/promotions.ts). The
  // deal's percentage and timing are not here on purpose (see
  // lib/shop/cartDealServer).
  const { settings } = await readShopSettings();
  return withCors(
    NextResponse.json(
      {
        checkoutEnabled: checkoutEnabled(),
        flatShippingCents: flatShippingCents(),
        freeShippingThresholdCents: settings.freeShippingThresholdCents,
        // "N other people have this in their cart" is gone (his yes of 2026-12-18 to suggestions round 7, item 3:
        // the pressure line of a discount site, on pieces that take weeks to come). The field stays, answered
        // false, because the store builds in readers' hands read it to hide the line (scripts/apps-compat.mjs).
        showCartDemand: false,
        promotions: promotionsOf(settings),
      },
      { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=300" } },
    ),
    req,
  );
}

export const OPTIONS = corsPreflight;

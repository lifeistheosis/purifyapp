import { NextResponse } from "next/server";

import { corsPreflight, withCors } from "@/lib/api/cors";
import { configAnswer } from "@/lib/shop/answers.server";
import { shopEnabled } from "@/lib/shop/flags";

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
  return withCors(
    NextResponse.json(await configAnswer(), { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=300" } }),
    req,
  );
}

export const OPTIONS = corsPreflight;

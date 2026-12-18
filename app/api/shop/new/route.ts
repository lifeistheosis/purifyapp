import { NextResponse } from "next/server";

import { corsPreflight, withCors } from "@/lib/api/cors";
import { HISTORY_DAYS } from "@/lib/notifications/feed";
import { listProducts } from "@/lib/shop/catalog";
import { shopEnabled } from "@/lib/shop/flags";

/**
 * New pieces in the shop, for the bell (2.1, his word of 2026-12-18: "I wanted to show whenever something new gets
 * added to the shop"): the newest published pieces of the last HISTORY_DAYS, as the storefront lists them (live
 * stores only, no supplier pictures; lib/shop/catalog.ts). In the bell on their own; an alert to the phone goes only
 * when the owner sends one (his answer the same day: "You press Send in admin").
 */
export async function GET(req: Request) {
  if (!shopEnabled()) return withCors(NextResponse.json({ pieces: [] }), req);
  const since = Date.now() - HISTORY_DAYS * 86_400_000;
  const pieces = (await listProducts({ limit: 12 }))
    .filter((p) => Date.parse(p.created_at) >= since)
    .map((p) => ({ slug: p.slug, name: p.title, published: p.created_at }));
  return withCors(
    NextResponse.json({ pieces }, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } }),
    req,
  );
}

export const OPTIONS = corsPreflight;

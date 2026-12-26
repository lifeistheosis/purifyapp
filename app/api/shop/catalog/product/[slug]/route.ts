import { NextResponse } from "next/server";

import { corsPreflight, withCors } from "@/lib/api/cors";
import { pieceAnswer } from "@/lib/shop/answers.server";
import { shopEnabled } from "@/lib/shop/flags";

/**
 * Product detail + related icons + resolved subject chips + saint card, in one
 * call. Public + RLS-scoped; a listing still on a supplier's image returns 404
 * (the rights gate in getProduct).
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (!shopEnabled()) {
    return withCors(NextResponse.json({ error: "Not found." }, { status: 404 }), req);
  }

  const { slug } = await params;
  const piece = await pieceAnswer(slug);
  if (!piece) {
    return withCors(NextResponse.json({ error: "Icon not found." }, { status: 404 }), req);
  }
  return withCors(NextResponse.json(piece, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=300" } }), req);
}

export const OPTIONS = corsPreflight;

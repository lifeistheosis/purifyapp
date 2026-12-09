import { NextResponse } from "next/server";

import { ssmBoardHref } from "@/lib/admin/ssmLink";
import { getOwnerUser } from "@/lib/owner/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The SSM board, from the admin's switcher (his word, 2026-12-09: "distinct and shown here but
 * SEPERATE. so it shows up here and acts as a hyperlink, but the data is stored not on purifys public
 * code and website").
 *
 * The board is a site of its own, and its address lives in one place: SSM_BOARD_URL in the server's
 * settings. It is in neither this repository, which is public, nor the admin page's scripts; the owner
 * is sent on from here, and anyone else is refused. Until the board's own site is up, the setting can
 * hold the board's present address.
 *
 * Once SSM_LINK_SECRET is set as well (the same secret on the board's own service), the owner is sent to
 * the board's door with a one-time pass (lib/admin/ssmLink.ts), so the board lets him in and nobody else.
 */
export async function GET() {
  const owner = await getOwnerUser();
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = (process.env.SSM_BOARD_URL ?? "").trim();
  if (!/^https:\/\/[^\s]+$/.test(url)) {
    return new NextResponse("The SSM board's address is not set yet: add SSM_BOARD_URL in the website's settings on Render.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return NextResponse.redirect(ssmBoardHref(url, process.env.SSM_LINK_SECRET), {
    status: 302,
    headers: { "cache-control": "no-store", "referrer-policy": "no-referrer" },
  });
}

import { NextResponse } from "next/server";

import { goPage } from "@/lib/links/go";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * An email's /go/ link on the website (lib/links/go.ts): sent on to the page it names, its query (the tag) kept, so
 * the page's tracker counts the tap and the visit is the email's. The apps from 2.1 claim /go/ and open the page
 * themselves (lib/native/appLinks.ts); every store build before 2.1 claims no /go/ address and comes here. Website
 * only: the native export sets this tree aside (scripts/native-build.mjs). Anything that is not a page of ours goes
 * to the home page, never elsewhere.
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const page = goPage(url.pathname) ?? "/";
  // A dev machine sends on to itself; the website to its own address, whatever host the request came in on.
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url.origin);
  return NextResponse.redirect(new URL(`${page}${url.search}`, local ? url.origin : SITE_URL), {
    status: 302,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

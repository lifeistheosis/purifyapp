import { z } from "zod";

import { cleanTag } from "./tag";

/**
 * A tap on a tagged link of ours (his word, 2026-12-19: "yes to counting taps"; the record is
 * docs/plans/v2.1/release-email-tag/). A visit from an email is counted only once the reader touches the page
 * (components/analytics/AnalyticsTracker.tsx), so a reader who taps the email's button, reads and leaves was never
 * counted. A tap is: the page opened with a link tag on its address (lib/analytics/tag.ts), counted at once, before
 * any input, for an email's links only. It is the tag and the page and nothing else: counted per tag, page and UTC
 * day in public.link_taps, so the admin can say how many taps each email's links had, and never who tapped. No
 * session, account, device or address goes with it, and the privacy page says so.
 */

/** The page a tap opened, as it is counted: the path alone, no query or hash, no trailing slash but the root's. */
export function tapPath(pathname: unknown): string | null {
  if (typeof pathname !== "string" || !pathname.startsWith("/") || pathname.startsWith("//")) return null;
  const path = pathname.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (path.length > 200 || /[\r\n\0\\]/.test(path) || path.includes("..")) return null;
  // Staff pages are never counted, as they are never visits; an /api address is not a page.
  if (/^\/(admin|owner|api)(\/|$)/.test(path)) return null;
  return path;
}

/**
 * Whether a tag is an email's (lib/analytics/tag.ts emailTag: "email", or "email-" and the mailing). Only an email's
 * taps are counted, as his yes was for the emails; a post's link (?via=tiktok-bio) is a visit's source and no more.
 */
export function isEmailTag(tag: string): boolean {
  return tag === "email" || tag.startsWith("email-");
}

/** The body the tracker posts to /api/track/tap. */
export const tapBody = z.object({ tag: z.string().max(64), path: z.string().max(512) });

/** A tap as it may be counted, or null: a tag that is not one, or a page that is not a page, is dropped. */
export function parseTap(raw: unknown): { tag: string; path: string } | null {
  const shape = tapBody.safeParse(raw);
  if (!shape.success) return null;
  const tag = cleanTag(shape.data.tag);
  const path = tapPath(shape.data.path);
  return tag && isEmailTag(tag) && path ? { tag, path } : null;
}

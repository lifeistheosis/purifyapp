/**
 * A listing handed over by the Purify extension (purify-ads, ssm/extension/purify.js; his word, 2026-12-12:
 * "it could realistically be an all-in-one extension that also helps us with our parsing", and his yes).
 *
 * On a listing's tab he presses Send to Purify; the extension reads the page as his browser shows it, signed
 * in, and opens the admin's import, where its script on the admin page hands the page over by a window
 * message. The admin page asks first (HANDOFF_ASK), and takes an answer only from its own window and origin.
 * The page is read here in his browser (lib/shop/importListing.ts) and only the product's fields go on to
 * the server, so the page itself never leaves his computer.
 */

import { shopDomain } from "@/lib/shop/importAuto";

/** What the admin page posts to its own window to ask the extension for a listing waiting for it. */
export const HANDOFF_ASK = { purifyImport: "take" } as const;
/** The extension marks the admin page with this when it is there (its version), so the card can say so. */
export const HANDOFF_MARK = "data-purify-import";
/** A page that size is a whole shop's markup and more; a bigger answer is refused, never read. */
export const HANDOFF_MAX_HTML = 12_000_000;

export type Handoff = { url: string; html: string };

/**
 * The listing in an answer, or null for anything that is not one. The address keeps its origin and path
 * only: a shop's query carries his session and tracking (Temu's _x_sessn_id among them), and the product is
 * in the path on every shop the importer reads.
 */
export function handoffOf(data: unknown): Handoff | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (d.purifyImportExt !== true || d.kind !== "listing") return null;
  if (typeof d.url !== "string" || typeof d.html !== "string") return null;
  if (d.url.length > 2000 || d.html.length < 50 || d.html.length > HANDOFF_MAX_HTML) return null;
  let u: URL;
  try {
    u = new URL(d.url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  return { url: `${u.origin}${u.pathname}`, html: d.html };
}

/**
 * From 1.6.0 the extension also marks the admin page with this: Import on a Temu link asks it to open the link in a
 * tab beside the admin, read it once loaded and close it (his word, 2026-12-12: "i want the extension to
 * automatically do this job seemlessly"). The answer is a hand-over as above, or a readError.
 */
export const HANDOFF_READ_MARK = "data-purify-import-read";

/** What Import posts to its own window to ask the extension to open a link and read it. */
export function readAsk(url: string) {
  return { purifyImport: "read", url } as const;
}

/** The extension's words when it could not read the link, or null for anything that is not that answer. */
export function handoffErrorOf(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (d.purifyImportExt !== true || d.kind !== "readError" || typeof d.error !== "string") return null;
  return d.error.slice(0, 300) || null;
}

/**
 * Whether Import asks his Chrome to read the link: a Temu link (a share link too), and an extension that reads by
 * itself. Temu shows a server its sign-in page, so the server is not asked at all; any other shop is read by the server.
 */
export function readsInChrome(url: string, canRead: boolean): boolean {
  if (!canRead) return false;
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) && shopDomain(u.hostname) === "temu.com";
  } catch {
    return false;
  }
}

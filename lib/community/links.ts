/**
 * Web addresses in the words of Purify's staff, found so they can be drawn as
 * links (his word, 2026-12-08: "allow links from moderators and owner to be
 * clickable in the messages"). A reader's words never come here: whether a post
 * or reply is staff's is the server's boolean (author_staff, or author_verified
 * for the owner's posts), never anything the text says about itself.
 *
 * Only http and https, the shape lib/community/spam.ts counts as a link, so what
 * the spam guard weighs and what is drawn are the same thing. Punctuation that
 * ends a sentence stays out of the link ("see https://purifyapp.net." links
 * https://purifyapp.net). An address on Purify's own site opens inside Purify,
 * by its path, so the app keeps the reader where they are; any other opens
 * outside it.
 *
 * Pure, so vitest holds it (lib/community/__tests__/links.test.ts).
 */
export type TextPiece = { text: string } | { text: string; href: string; inApp: string | null };

const LINK_RE = /\bhttps?:\/\/[^\s<>()"'`]+/gi;
const TRAILING = /[.,;:!?'"\])}]+$/;
const OWN_HOSTS = new Set(["purifyapp.net", "www.purifyapp.net"]);

export function splitLinks(text: string): TextPiece[] {
  const out: TextPiece[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    const start = m.index ?? 0;
    const raw = m[0].replace(TRAILING, "");
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      continue;
    }
    if ((url.protocol !== "https:" && url.protocol !== "http:") || !url.hostname) continue;
    if (start > last) out.push({ text: text.slice(last, start) });
    const own = OWN_HOSTS.has(url.hostname.toLowerCase());
    out.push({ text: raw, href: url.href, inApp: own ? `${url.pathname || "/"}${url.search}${url.hash}` : null });
    last = start + raw.length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.length ? out : [{ text }];
}

/** True when a piece is a link. */
export const isLink = (p: TextPiece): p is { text: string; href: string; inApp: string | null } => "href" in p;

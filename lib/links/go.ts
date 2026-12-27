/**
 * The /go/ address: how an email's link to a page the app shows reaches the app (his yes, 2026-12-19: "yes to
 * counting taps and opening the app"; the form agreed with the Updates chat the same day, recorded in
 * docs/plans/v2.1/release-email-tag/README.md).
 *
 * An email links https://purifyapp.net/go/<page>?via=<tag>, never the page itself:
 *   - on the website (and in every store build before 2.1, which claim no /go/ address) app/go sends it on to
 *     /<page>?via=<tag>, where the tracker counts the tap and keeps the tag for the visit;
 *   - from 2.1 the apps claim the one prefix /go/ (Android App Links; iPhone Universal Links once Associated
 *     Domains are on), so a reader with the app is taken into it, and lib/native/appLinks.ts opens the page there
 *     with the tag kept, or the website in the browser for a page the app does not show.
 *
 * Only the pages the app shows go through /go/ (APP_GO_PAGES): a link to anything else stays a plain link, so a
 * reader is never sent into the app only to be sent out of it again.
 */

/** The prefix every such link starts with, and the one the apps claim. */
export const GO_PREFIX = "/go/";

/** The pages an email's link sends into the app through /go/: the ones the app shows as the website does. */
export const APP_GO_PAGES: readonly string[] = ["/", "/whats-new", "/account/profile"];

/** A path without its trailing slash, the root's kept. */
function plainPath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

/**
 * The page a /go/ address names: "/go/whats-new" is "/whats-new", "/go" and "/go/" are "/". Null for an address
 * that is not a /go/ one. Anything that is not a page of ours ("/go//elsewhere", "/go/api/...", "/go/go/...") is
 * the home page, never somewhere else.
 */
export function goPage(pathname: string): string | null {
  if (typeof pathname !== "string" || (pathname !== "/go" && !pathname.startsWith(GO_PREFIX))) return null;
  const page = plainPath(pathname.slice("/go".length));
  if (!page.startsWith("/") || page.startsWith("//") || /[\\\0\r\n]/.test(page) || page.includes("..")) return "/";
  if (/^\/(go|api)(\/|$)/.test(page)) return "/";
  return page;
}

/**
 * An email's link to one of our pages, through /go/ when the app shows that page; any other link as it was.
 * `https://purifyapp.net/whats-new?via=t` becomes `https://purifyapp.net/go/whats-new?via=t`, and the home page
 * `https://purifyapp.net/go/?via=t` (the slash kept, so the apps' prefix matches it).
 */
export function goHref(href: string, origin: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  if (url.origin !== origin || goPage(url.pathname) !== null) return href;
  const page = plainPath(url.pathname);
  if (!APP_GO_PAGES.includes(page)) return href;
  url.pathname = page === "/" ? GO_PREFIX : `/go${page}`;
  return url.toString();
}

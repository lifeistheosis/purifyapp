import { askAhead } from "./askAhead";

/**
 * The tapped link, held until its page comes (2.1, his word of 2026-12-24: "the app feels clunky in regards to things
 * loading in and pages opening up"). A tap on a tab has dimmed the screen since 1.5.2 (lib/ui/routeTransition.ts), but
 * a tap on a card or a row did nothing to be seen: filmed on build 116, the reader looked at an unchanged Discover for
 * as long as Saints took to be drawn, and could not tell whether the tap was taken. So the link itself answers, in the
 * same tick as the tap, and stays answered until its page is there (`a[data-going]`, app/globals.css).
 *
 * An attribute and not React state, for routeTransition's reason: it has to be there before React begins the switch.
 *
 * And what the page it opens will read from the server is asked now (lib/nav/askAhead.ts).
 */
export const GOING_ATTR = "data-going";

/** A switch that never comes must not leave a link dimmed: longer than any page takes, short enough to be noticed. */
export const GOING_MS = 4000;

/** How long after the tap the reader still counts as on their way, where the page has not come (onTheWay). */
export const ON_THE_WAY_MS = 10_000;

let held: Element | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
/** When a link that leaves this page was last tapped, while its page has not come. */
let tappedAt = Number.NEGATIVE_INFINITY;

/** The link is let go of; its page may still be coming. */
function letGo(): void {
  if (timer) clearTimeout(timer);
  timer = null;
  held?.removeAttribute(GOING_ATTR);
  held = null;
}

/** The page came. */
export function goingDone(): void {
  letGo();
  tappedAt = Number.NEGATIVE_INFINITY;
}

/** Whether a tapped link's page is still on its way: a page loaded again now would bring the reader back (lib/errors/staleReload.ts). */
export function onTheWay(): boolean {
  return Date.now() - tappedAt < ON_THE_WAY_MS;
}

/** Whether this tap on this link leaves the page it stands on, for another page of the app, in this window. */
export function leaves(link: HTMLAnchorElement, event: Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">, here: Pick<Location, "origin" | "pathname" | "search">): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download") || link.origin !== here.origin) return false;
  return link.pathname !== here.pathname || link.search !== here.search;
}

/** Hold a link a reader has just tapped to leave the page, in the page or among the search's answers. The bars answer for themselves. */
export function going(link: HTMLAnchorElement, event: MouseEvent): void {
  goingDone();
  // Taken already by something that asks first (components/marketing/AppNudge.tsx, which lets go of it too when it is second).
  if (event.defaultPrevented || !leaves(link, event, window.location)) return;
  tappedAt = Date.now();
  askAhead(link);
  if (!link.closest("[data-route-content], [data-search-screen]")) return;
  held = link;
  link.setAttribute(GOING_ATTR, "");
  timer = setTimeout(letGo, GOING_MS);
}

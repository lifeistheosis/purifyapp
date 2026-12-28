/**
 * The open prayer, in the browser's own history (2.1; components/prayers/screen/PrayerScreen.tsx).
 *
 * On the website Back closes an open prayer, so it has one entry of its own, as components/marketing/AppNudge.tsx has. A
 * page that came with its prayer already up adds none: Back then leaves for where the reader was, once. In the apps the
 * phone's Back is asked for elsewhere (lib/platform/useAndroidBack.ts), and no entry is ever added.
 *
 * Every open prayer also says on its entry that it is open. So a reader who goes from it to the guide on bowing, and comes
 * back, finds the prayer as it was, and not the page under it with its Begin: as on the page of build 121.
 */

import { isNativeClient } from "@/lib/platform/native";

const KEY = "purifyPrayer";

type Open = {
  /** The prayer's own address. */
  href: string;
  /** The entry was made for it, and goes with it. */
  own: boolean;
  /** The prayer in it that it opened at, or from which the reader went on to another page. */
  step?: string;
};

/** What the entry the reader stands on says of an open prayer. */
export function openHere(): Open | null {
  const state: unknown = typeof window === "undefined" ? null : window.history.state;
  const open: unknown = state && typeof state === "object" ? (state as Record<string, unknown>)[KEY] : null;
  return open && typeof open === "object" && typeof (open as Open).href === "string" ? (open as Open) : null;
}

/** Said as it opens. Before anything moves. */
export function prayerOpened(href: string, step?: string): void {
  if (openHere()) return;
  if (isNativeClient()) say({ href, own: false, step });
  else window.history.pushState({ [KEY]: { href, own: true, step } }, "");
}

/** Said of a page that came with its prayer up. Its address forgets what asked for it. `tapped`: a # tapped on the very page made an entry. */
export function prayerCame(href: string, step: string | undefined, tapped: boolean): void {
  say({ href, own: tapped && !isNativeClient(), step }, window.location.pathname + window.location.search);
}

/** The reader goes on to another page from this prayer. */
export function prayerLeft(step: string | undefined): void {
  const open = openHere();
  if (open) say({ ...open, step });
}

/** It has gone: its entry goes with it, or says it no more. */
export function prayerClosed(): void {
  const open = openHere();
  if (!open) return;
  if (open.own) window.history.back();
  else window.history.replaceState({ ...window.history.state, [KEY]: undefined }, "");
}

function say(open: Open, address?: string) {
  // The router's own part of the entry is written back by it (Next's replaceState).
  window.history.replaceState({ [KEY]: open }, "", address);
}

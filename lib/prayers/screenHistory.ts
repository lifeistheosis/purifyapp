/**
 * The open prayer, in the browser's own history (2.1; components/prayers/screen/PrayerScreen.tsx).
 *
 * On the website Back closes an open prayer, so it has one entry of its own, as components/marketing/AppNudge.tsx has. A
 * page that came with its prayer already up adds none: Back then leaves for where the reader was, once. In the apps the
 * phone's Back is asked for elsewhere (lib/platform/useAndroidBack.ts), and no entry is ever added.
 *
 * Every open prayer also says on its entry that it is open, and where the reader is in it. So a reader who goes from it to
 * another page (the guide on bowing, a chant's own page, a notification) and comes back finds the prayer as it was, at the
 * same line in the same place, as on the page of build 121; and so does a page the browser reads again. It is kept nowhere
 * else: a prayer begun is begun at its beginning.
 */

import { isNativeClient } from "@/lib/platform/native";

const KEY = "purifyPrayer";

/** Where in an open prayer. Nothing of it: at its beginning. */
export type Place = {
  /** The prayer in it. */
  step?: string;
  /** Which of that prayer's lines, and how far down the screen it stands. Not said by an address, only by a reader who was there. */
  line?: number;
  top?: number;
};

type Open = Place & {
  /** The prayer's own address. */
  href: string;
  /** The entry was made for it, and goes with it. */
  own: boolean;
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

/** Where the reader is in it, said as the words come to rest: once they have gone on, the entry is the next page's. */
export function prayerAt(href: string, { step, line, top }: Place): void {
  const open = openHere();
  if (open?.href !== href || (open.step === step && open.line === line && open.top === top)) return;
  say({ href, own: open.own, step, line, top });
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

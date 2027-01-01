"use client";

/**
 * The prayer that stands over another page, Today or Prayers (2.1, his note 83 of 2026-12-28): which one, and whether its
 * words are here. It is drawn by components/prayers/screen/PrayerOverHost.tsx, beside the player.
 *
 * The page under it stays where it is, address and all. What goes by the page's address asks here first, so that a prayer
 * begun from Today is still that prayer: the first week's day (components/onboarding/DayFrame.tsx), our own count of what is
 * opened (components/analytics/AnalyticsTracker.tsx), and a quote held for the journal (components/native/PressToCopy.tsx).
 *
 * Its words are brought in once the page that has a Begin stands still, and are the app's own already: the prayer book a
 * reader's own rule is made from (lib/prayers/library.ts). Then the prayer is laid out there, unseen, so that the tap has
 * nothing to do but move it. Until it is here a Begin is the link it is written as.
 */

import { usePathname } from "next/navigation";
import { useDeferredValue, useSyncExternalStore } from "react";

import type { Asked } from "@/components/prayers/screen/over";
import { PRAYER_SCREEN } from "@/lib/prayers/screen";
import { doorAt, stepAt, type PrayerDoor } from "@/lib/prayers/screenDoors";
import { openHere, type Place } from "@/lib/prayers/screenHistory";

/** A prayer for the page the reader is on: laid out there unseen, or open over it. */
type Placed = { door: PrayerDoor; on: string };
export type Over = Placed & Asked;

const bare = (path: string) => path.replace(/\/+$/, "") || "/";

let over: Over | null = null;
let waiting: Placed | null = null;
let count = 0;
const heard = new Set<() => void>();
const subscribe = (cb: () => void) => {
  heard.add(cb);
  return () => void heard.delete(cb);
};
function tell() {
  for (const cb of [...heard]) cb();
}

/** The prayer over the page the reader is on, or null. A page they go on to has none. */
export function usePrayerOver(): Over | null {
  const pathname = usePathname();
  const now = useSyncExternalStore(subscribe, () => over, () => null);
  return now && now.on === bare(pathname ?? "/") ? now : null;
}

/**
 * What stands over the page the reader is on (PrayerOverHost.tsx): the prayer that is open, or the one that waits. That one is
 * drawn when the device has a moment, and gives way to the reader's hand.
 */
export function useOverThisPage(): { door: PrayerDoor; open: Over | null } | null {
  const pathname = usePathname();
  const here = bare(pathname ?? "/");
  const open = usePrayerOver();
  const now = useSyncExternalStore(subscribe, () => waiting, () => null);
  const laid = useDeferredValue(now);
  const door = open?.door ?? (laid?.on === here && now?.on === here ? laid.door : null);
  return door ? { door, open } : null;
}

type Page = typeof import("@/components/prayers/screen/OverPage");
let page: Page | null = null;
export const overPage = (): Page | null => page;

async function bringIn(door: PrayerDoor): Promise<void> {
  const parts = await import("@/components/prayers/screen/OverPage");
  await parts.readWords(door);
  page = parts;
}

/** Every Begin on the page the reader is on. */
const begins = new Set<Placed & { link: Element }>();

/** One prayer waits on a page: the first Begin the reader meets there, down the page. */
function wait() {
  const here = bare(window.location.pathname);
  if (over?.on === here) return;
  const [first] = [...begins]
    .filter((b) => b.on === here && b.link.getClientRects().length > 0 && page?.hasWords(b.door))
    .sort((a, b) => (a.link.compareDocumentPosition(b.link) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  if (!first || (waiting?.on === here && waiting.door.href === first.door.href)) return;
  waiting = { door: first.door, on: here };
  tell();
}

/** Its words, and the screen itself, brought in once the page has settled, and laid out. Returns the way to let it be. */
export function readyPrayer(address: string, link: Element): () => void {
  const door = PRAYER_SCREEN ? doorAt(address) : null;
  if (!door) return () => {};
  let idle = 0;
  let later = 0;
  const begin = { door, on: bare(window.location.pathname), link };
  begins.add(begin);
  // A device that could not read them goes on by the link.
  const work = () => void bringIn(door).then(wait, () => {});
  const settle = () => {
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(work, { timeout: 2000 });
    else later = window.setTimeout(work, 600);
  };
  if (document.readyState === "complete") settle();
  else window.addEventListener("load", settle, { once: true });
  return () => {
    begins.delete(begin);
    window.removeEventListener("load", settle);
    if (idle) window.cancelIdleCallback(idle);
    window.clearTimeout(later);
  };
}

/** Opens the prayer at an address over the page the reader is on. False when it cannot: the link is then followed. */
export function openPrayer(address: string, still = false, at: Place = { step: stepAt(address) }): boolean {
  const door = PRAYER_SCREEN ? doorAt(address) : null;
  if (!door || !page?.hasWords(door)) return false;
  over = { door, on: bare(window.location.pathname), at, still, n: ++count };
  // Closed, it waits where it stood.
  waiting = over;
  tell();
  return true;
}

/** It has gone. */
export function prayerGone(n: number): void {
  if (over?.n !== n) return;
  over = null;
  tell();
}

/**
 * The reader came back to a page a prayer stood over (lib/prayers/screenHistory.ts): it stands there again, where they
 * were. `arriving`: the page itself is only now coming, so the prayer comes with it.
 */
export function prayerStillOpen(arriving: boolean): void {
  const open = PRAYER_SCREEN ? openHere() : null;
  // The one the reader went on from is closed: the entry they left says how to find it again.
  if (over && over.on !== bare(window.location.pathname)) over = null;
  if (!open || over) return;
  // On its own page the prayer opens itself.
  if (open.href === bare(window.location.pathname)) return;
  if (openPrayer(open.href, arriving, open)) return;
  const door = doorAt(open.href);
  const here = window.location.pathname;
  if (door)
    void bringIn(door).then(
      () => {
        if (window.location.pathname === here && openHere()) openPrayer(open.href, false, open);
      },
      () => {},
    );
}

/**
 * The picture the full player is opened from, and the one it goes back to (build 98 note 8, his word of 2026-11-15: "make
 * the music player opening more smooth"; anew for 2.2, N49). The house's way is that what is opened takes its picture with
 * it: the small player, a chant's page and the Bible's own player note their picture as it is tapped, and it flies from
 * there into its place in the full player as that rises (components/player/NowPlayingSheet.tsx). Closed, it flies back.
 *
 * A note is taken once, and one older than a moment is let go, so a later opening from elsewhere carries nothing.
 */
import { placeOf, type Place } from "@/lib/ui/fly";

export type Carried = { el: Element; place: Place };

const FRESH_MS = 700;
let noted: (Carried & { at: number }) | null = null;

/** Notes the picture tapped and where it stands, or forgets the last one when there is none. */
export function noteCarryFrom(el: Element | null | undefined): void {
  noted = null;
  const place = placeOf(el);
  if (!el || !place || place.width < 4 || place.height < 4) return;
  noted = { el, place, at: Date.now() };
}

/** The picture noted for this opening, once, or null. */
export function takeCarry(): Carried | null {
  const c = noted;
  noted = null;
  return c && Date.now() - c.at <= FRESH_MS ? { el: c.el, place: c.place } : null;
}

/** A small picture of what plays, wherever one stands on the page under the full player. */
export const SMALL_PICTURE = "[data-small-picture]";

/** Whether the reader would see it there: whole on the screen, and neither it nor anything round it unseen. */
function inSight(el: HTMLElement, place: Place): boolean {
  if (place.top < 0 || place.left < 0 || place.top + place.height > window.innerHeight || place.left + place.width > window.innerWidth) return false;
  for (let up: HTMLElement | null = el; up; up = up.parentElement) {
    const look = getComputedStyle(up);
    if (look.visibility === "hidden" || look.display === "none" || look.opacity === "0") return false;
  }
  return true;
}

/** Where the picture goes back to as the full player closes: the one it came from, else another of it; null where none is in sight. */
export function carryBack(opener: Element | null): { el: HTMLElement; place: Place } | null {
  for (const el of [opener, ...document.querySelectorAll(SMALL_PICTURE)]) {
    if (!(el instanceof HTMLElement) || !el.isConnected) continue;
    const place = placeOf(el);
    if (place && inSight(el, place)) return { el, place };
  }
  return null;
}

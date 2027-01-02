// Two small things about where a reader is in Orthodox History.
//
// 1. Where the page goes when a part of an event's account is tapped (partJumpTop).
// 2. The event they opened last, kept on the device for a day, so Today can lead them back into it ("Continue in
//    history", components/prayers/TodayPersonalRail.tsx). Until 2.2 it was the row of the one long timeline they had
//    scrolled to, with the scroll put back on Back; the ages' pages are short, and Back finds its link there by the app's
//    own rule (lib/ui/returnPlace.ts).

/** The name the timeline kept its place under, so a place kept before the ages came is still read. */
const PLACE_KEY = "purify.history.scroll";
const TTL_MS = 24 * 60 * 60 * 1000; // One day: an older place surprises more than it helps.

/** Keeps the event the reader has opened. Silent: a device that keeps nothing loses nothing else. */
export function keepPlace(slug: string): void {
  try {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify({ anchorSlug: slug, savedAt: Date.now() }));
  } catch {
    /* no storage, or it is full */
  }
}

/** The event opened last, if it was within a day; else null. What is kept is checked before it is believed. */
export function keptPlace(): string | null {
  try {
    const kept = JSON.parse(window.localStorage.getItem(PLACE_KEY) ?? "null") as { anchorSlug?: unknown; savedAt?: unknown } | null;
    if (typeof kept?.anchorSlug !== "string" || !/^[a-z0-9-]+$/.test(kept.anchorSlug) || typeof kept.savedAt !== "number") return null;
    return Date.now() - kept.savedAt > TTL_MS ? null : kept.anchorSlug;
  } catch {
    return null;
  }
}

/**
 * Where to scroll so a part of an event's page starts at the foot of the
 * pinned row of parts (components/history/EventPartsNav.tsx, 1.7): the part's
 * place on the page, less the row's pinned top and its height. Worked out
 * here and not left to scrollIntoView, which adds the page's own
 * scroll-padding-top (72px in the apps, globals.css, kept for anchors under
 * the bars) to the part's scroll margin: a tapped Sources landed 74px low,
 * The people still on the row's line, and The people's pill was filled
 * (the export walk, 2026-10-17).
 */
export function partJumpTop({
  scrollY,
  partTop,
  rowTop,
  rowHeight,
}: {
  /** The page's scroll now. */
  scrollY: number;
  /** The part's top on the screen now. */
  partTop: number;
  /** The row's top once pinned: its sticky `top`. */
  rowTop: number;
  rowHeight: number;
}): number {
  return Math.max(0, Math.round(scrollY + partTop - (rowTop + rowHeight)));
}

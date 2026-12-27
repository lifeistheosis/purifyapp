// The bell's one list (2.1, his word of 2026-12-18: "I wanted to show the actual history and I want it to be
// easily swipeable"; docs/plans/v2.1/notifications-revamp/). Every source the bell reads is said as a FeedItem:
// the newest update and the newest video stand pinned, and everything else is one list, newest first, under its
// day. What the reader swiped away is left out by its key, and nothing older than HISTORY_DAYS is kept.
//
// Pure: no React, no storage, no network, so the rules are held by lib/notifications/__tests__/feed.test.ts.

import type { CommunityNotification } from "@/lib/community/inbox";

/** How long the bell keeps what came. */
export const HISTORY_DAYS = 90;

export type FeedKind = "update" | "video" | "community" | "reminder" | "shop" | "order" | "gift" | "clergy";

export type FeedItem = {
  /**
   * One name for the thing on every device, so a removal follows the reader there:
   * "update:2.0", "video:<id>", "community:<id>", "reminder:2026-12-18:morning", "shop:<slug>", "order:<id>", "gift:2026" (a season of the gift of Plus),
   * "clergy:<account>" (verified as clergy, lib/community/clergyNews.ts).
   */
  key: string;
  kind: FeedKind;
  /** When it came, as an ISO time. */
  at: string;
  /** Where a tap opens it, or null when there is nothing left to open. */
  href: string | null;
  /** Came since the reader last looked: written brighter, as the bell always has. No dot and no count. */
  fresh: boolean;
  /** Its own name: the update's, the video's, the product's, the prayer's; on a clergy row, what the seal says (ClergyMark). */
  title?: string | null;
  /** The quiet words after the time: what was said, a version's number. */
  detail?: string | null;
  /** The picture a pinned card stands on. */
  picture?: { src: string; alt: string } | null;
  /** A community row's notice, said in the inbox's own words. */
  notice?: CommunityNotification;
  /** Readers who liked the same post, gathered into one row: the newest name, and how many more. */
  gathered?: { first: string; others: number } | null;
};

export type DayKey = "today" | "yesterday" | "week" | "earlier";

export type Feed = { pinned: FeedItem[]; days: { day: DayKey; items: FeedItem[] }[] };

const DAY_MS = 86_400_000;

/** The reader's own calendar day, as a number of days. */
function localDay(d: Date): number {
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / DAY_MS);
}

/** Which of the list's four headings a time stands under. */
export function dayKey(at: string, now: Date): DayKey {
  const diff = localDay(now) - localDay(new Date(at));
  if (diff <= 0) return "today";
  if (diff === 1) return "yesterday";
  if (diff < 7) return "week";
  return "earlier";
}

/**
 * The bell's list. The pinned are given whole (each leaves the pin when the next one comes, and then stands in
 * the list on its own date). The rest: what was removed and what is older than HISTORY_DAYS left out, anything not
 * yet due (a reminder later today) held back, newest first, gathered under its day.
 */
export function buildFeed({
  pinned,
  items,
  removed,
  now,
}: {
  pinned: readonly (FeedItem | null | undefined)[];
  items: readonly FeedItem[];
  removed: ReadonlySet<string>;
  now: Date;
}): Feed {
  const pins = pinned.filter((p): p is FeedItem => !!p);
  const pinnedKeys = new Set(pins.map((p) => p.key));
  const since = now.getTime() - HISTORY_DAYS * DAY_MS;
  const until = now.getTime() + 60_000;
  const seen = new Set<string>();
  const list = items
    .filter((i) => {
      if (pinnedKeys.has(i.key) || removed.has(i.key) || seen.has(i.key)) return false;
      seen.add(i.key);
      const t = Date.parse(i.at);
      return Number.isFinite(t) && t >= since && t <= until;
    })
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const days: Feed["days"] = [];
  for (const item of list) {
    const day = dayKey(item.at, now);
    const last = days[days.length - 1];
    if (last && last.day === day) last.items.push(item);
    else days.push({ day, items: [item] });
  }
  return { pinned: pins, days };
}

/**
 * Likes on one post, gathered: "Maria and 3 others liked your post" is one row, not four (the plan, "Likes
 * gathered"). The row takes the newest like's time and key, and is fresh while any of them is.
 */
export function gatherLikes(rows: readonly FeedItem[]): FeedItem[] {
  const out: FeedItem[] = [];
  const byPost = new Map<string, FeedItem[]>();
  for (const row of rows) {
    const n = row.notice;
    if (n?.kind === "like" && n.post_id) {
      const list = byPost.get(n.post_id) ?? [];
      list.push(row);
      byPost.set(n.post_id, list);
    } else out.push(row);
  }
  for (const likes of byPost.values()) {
    const sorted = [...likes].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    const newest = sorted[0];
    // By handle, which is one reader's alone: two readers can go by one name.
    const names = new Set(sorted.map((l) => l.notice?.actor_handle ?? l.notice?.actor_name ?? ""));
    out.push({
      ...newest,
      fresh: sorted.some((l) => l.fresh),
      gathered: sorted.length > 1 ? { first: newest.notice?.actor_name ?? "", others: names.size - 1 } : null,
    });
  }
  return out;
}

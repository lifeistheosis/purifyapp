// The bell's one list (2.1, docs/plans/v2.1/notifications-revamp/): pinned apart, removed left out, ninety days
// kept, nothing not yet due, newest first under its day, and likes on one post gathered into one row.
import { describe, expect, it } from "vitest";

import type { CommunityNotification } from "@/lib/community/inbox";
import { buildFeed, dayKey, gatherLikes, HISTORY_DAYS, type FeedItem } from "../feed";

const NOW = new Date(2026, 11, 18, 15, 0); // 18 December 2026, 3 pm, local
const at = (daysAgo: number, hour = 12) => new Date(2026, 11, 18 - daysAgo, hour, 0).toISOString();
const item = (key: string, daysAgo: number, hour = 12): FeedItem => ({ key, kind: "community", at: at(daysAgo, hour), href: null, fresh: false });

describe("the bell's list", () => {
  it("names each day as the reader's calendar does", () => {
    expect(dayKey(at(0, 1), NOW)).toBe("today");
    expect(dayKey(at(1, 23), NOW)).toBe("yesterday");
    expect(dayKey(at(6), NOW)).toBe("week");
    expect(dayKey(at(7), NOW)).toBe("earlier");
  });

  it("keeps the pinned apart, leaves out what was removed, and keeps ninety days", () => {
    const pinned = item("update:2.1", 0);
    const feed = buildFeed({
      pinned: [pinned, null],
      items: [pinned, item("a", 0, 9), item("b", 1), item("gone", 2), item("old", HISTORY_DAYS + 1), item("b", 1)],
      removed: new Set(["gone"]),
      now: NOW,
    });
    expect(feed.pinned.map((p) => p.key)).toEqual(["update:2.1"]);
    expect(feed.days.map((d) => [d.day, d.items.map((i) => i.key)])).toEqual([
      ["today", ["a"]],
      ["yesterday", ["b"]],
    ]);
  });

  it("holds back what is not yet due, as a reminder later today", () => {
    const feed = buildFeed({ pinned: [], items: [item("later", 0, 21), item("earlier", 0, 7)], removed: new Set(), now: NOW });
    expect(feed.days.flatMap((d) => d.items.map((i) => i.key))).toEqual(["earlier"]);
  });

  it("gathers likes on one post into one row, the newest name first", () => {
    const like = (id: string, name: string, hour: number, fresh = false): FeedItem => ({
      ...item(`community:${id}`, 0, hour),
      fresh,
      notice: { id, kind: "like", post_id: "p1", reply_id: null, actor_name: name, excerpt: null, read_at: null, created_at: at(0, hour) } as CommunityNotification,
    });
    const rows = gatherLikes([like("1", "Anna", 9), like("2", "John", 11, true), like("3", "Maria", 13), item("other", 0, 10)]);
    const gathered = rows.find((r) => r.notice?.kind === "like");
    expect(rows).toHaveLength(2);
    expect(gathered?.key).toBe("community:3");
    expect(gathered?.gathered).toEqual({ first: "Maria", others: 2 });
    expect(gathered?.fresh).toBe(true);
  });
});

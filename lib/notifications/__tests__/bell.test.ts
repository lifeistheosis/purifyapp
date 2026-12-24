// One bell for everything (2.0). His word, 2026-11-28: "make the notification
// button on the app a universal notification system (updates/announcements
// from purify, updates about their orders, updates to pray, updates from
// community etc)". The sheet sets each under its own name: the reader's
// orders, Pray together, other readers, and Purify (its announcement, what
// its moderators sent, What's new).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { aboutPrayer, type CommunityNotification } from "@/lib/community/inbox";
import { ORDER_NOTICE_COLS, ORDER_NOTICES_SHOWN, freshOrders, orderNotices, type OrderNoticeRow } from "@/lib/notifications/orders";
import { STATUS_KEY } from "@/lib/shop/orderStory";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const NOW = Date.parse("2026-11-28T12:00:00Z");
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();
const order = (id: string, o: Partial<OrderNoticeRow>): OrderNoticeRow => ({
  id,
  payment_status: "paid",
  fulfillment_status: "supplier_order_placed",
  created_at: daysAgo(10),
  paid_at: daysAgo(10),
  updated_at: daysAgo(2),
  items: [{ title: "The Theotokos of Kazan" }],
  ...o,
});

describe("the reader's orders in the bell", () => {
  it("shows paid orders that changed in the last thirty days, newest change first, five at most", () => {
    const rows = [
      order("old", { updated_at: daysAgo(40) }),
      order("unpaid", { payment_status: "pending", updated_at: daysAgo(0) }),
      order("cancelled", { payment_status: "cancelled", updated_at: daysAgo(0) }),
      order("a", { updated_at: daysAgo(3) }),
      order("b", { updated_at: daysAgo(1), items: [{ title: "Prayer rope" }, { title: "Censer" }, { title: "Charcoal" }] }),
    ];
    const notices = orderNotices(rows, NOW);
    expect(notices.map((n) => n.id)).toEqual(["b", "a"]);
    expect(notices[0]).toMatchObject({ first: "Prayer rope", more: 2, href: "/shop/orders/detail?id=b", statusKey: STATUS_KEY[notices[0].status] });
    const many = Array.from({ length: 9 }, (_, i) => order(`o${i}`, { updated_at: daysAgo(i) }));
    expect(orderNotices(many, NOW)).toHaveLength(ORDER_NOTICES_SHOWN);
    // A state the bell does not know is left out rather than drawn without a word.
    expect(orderNotices([order("odd", { fulfillment_status: "lost_at_sea" as OrderNoticeRow["fulfillment_status"] })], NOW)).toEqual([]);
  });

  it("lights the bell for an order whose word changed, never before the device has seen the orders", () => {
    const notices = orderNotices([order("a", {}), order("b", { updated_at: daysAgo(1) })], NOW);
    expect(freshOrders(notices, null).size).toBe(0);
    const seen = Object.fromEntries(notices.map((n) => [n.id, n.status]));
    expect(freshOrders(notices, seen).size).toBe(0);
    expect([...freshOrders(notices, { ...seen, a: "Order Confirmed" })]).toEqual(["a"]);
    expect([...freshOrders(notices, { a: seen.a })]).toEqual(["b"]);
  });

  it("asks only for what the bell shows: no pictures, no addresses, no money", () => {
    expect(ORDER_NOTICE_COLS).not.toMatch(/media|address|cents|tracking/);
  });
});

describe("Purify's announcement in the bell", () => {
  // His word, 2026-12-05: "Throw away the weekly notes. We're just going to incorporate the release
  // notes and the weekly notes into one." The release's update pinned in the sheet is the one
  // announcement; the weekly board message stands in the bell no more, and lights nothing.
  it("is the release's update alone: no weekly board message, and nothing lights the bell for one", () => {
    const sheet = read("components/nav/NotificationsSheet.tsx");
    expect(sheet).not.toMatch(/board\.headline|BoardMessage|boardFresh/);
    // Pinned: the release's update (and from 2.1 the newest video beside it), nothing else.
    expect(sheet).toContain("<PinnedCards update={update} video={video} onOpen={onClose} />");
    const button = read("components/nav/NotificationsButton.tsx");
    expect(button).not.toMatch(/useBoardMessage|boardFresh|markBoardSeen|seedBoardSeen/);
    expect(button).toContain("hasUnseenEnd(downloads) || ordersNew.size > 0 || sealNew;");
  });
});

describe("Pray together in the bell", () => {
  const n = (kind: CommunityNotification["kind"], target_kind: string | null = null) => ({ kind, target_kind });
  it("holds who prayed, name days and a prayer campaign's news; what Purify sent stays Purify's", () => {
    expect(aboutPrayer(n("prayed"))).toBe(true);
    expect(aboutPrayer(n("name_day"))).toBe(true);
    expect(aboutPrayer(n("reply", "campaign"))).toBe(true);
    expect(aboutPrayer(n("reply", "post"))).toBe(false);
    expect(aboutPrayer(n("mention"))).toBe(false);
    expect(aboutPrayer(n("approved", "campaign"))).toBe(false);
  });
});

describe("the sheet", () => {
  const sheet = read("components/nav/NotificationsSheet.tsx");
  // Since the bell's revamp (2.1, his word of 2026-12-18: "I wanted to show the actual history and I want it to be
  // easily swipeable"), one list under its days, every source in it: the reader's orders, prayer, other readers
  // and what Purify sent, each said once (lib/notifications/feed.ts holds the list's own rules).
  it("is one list under its days, every source in it once, each row swiped away with Undo", () => {
    expect(sheet).toContain("const bought = (signedIn ? orders : []).map<FeedItem>");
    expect(sheet).toContain("inbox.notifications.map<FeedItem>");
    expect(sheet).toContain("...reminderItems(kept, now)");
    expect(sheet).toContain("...pieceItems(pieces, native, null)");
    expect(sheet).toContain("buildFeed({");
    expect(sheet).toContain('data-bell-day={day}');
    expect(sheet).toContain("<FeedRow key={item.key} item={item} onOpen={onClose} onRemove={() => remove(item)} />");
    expect(sheet).toContain("<UndoBar entry={entry} onUndo={undo} overSheet />");
    // No heading per source any more: one list.
    for (const old of ['data-bell="orders"', 'data-bell="prayer"', 'data-bell="readers"', 'data-bell="purify"']) expect(sheet).not.toContain(old);
  });

  it("lights the bell for a release not yet seen, an order's new word or the clergy seal just given too", () => {
    expect(read("components/nav/NotificationsButton.tsx")).toContain(
      "const lit = inbox.unread > 0 || whatsNewUnseen(seen) || hasUnseenEnd(downloads) || ordersNew.size > 0 || sealNew;",
    );
  });
});

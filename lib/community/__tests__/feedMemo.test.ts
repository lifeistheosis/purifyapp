import { describe, expect, it, vi } from "vitest";

import { communityDay } from "../feastText";
import { FEED_MEMO_MAX, FEED_MEMO_MS, dropHeldFeeds, feedMark, feedMemoKey, feedStirred, heldFeed, holdFeed, noFeeds, readBehind } from "../feedMemo";

/**
 * The public feed is held on the server for a moment, so readers who poll are
 * one read of the database between them (2026-11-21, the Supabase project past
 * its free egress). One reader's own view is never held.
 */

const PUBLIC = { scopedGroup: null, following: false, onePost: null, blocked: 0, chapter: null, category: null };
const T0 = 1_795_000_000_000;

describe("which answers may be held", () => {
  it("holds the public feed, a chapter's posts and Ask a Priest, each under its own name", () => {
    const feed = feedMemoKey(PUBLIC);
    const chapter = feedMemoKey({ ...PUBLIC, chapter: "john/3" });
    const questions = feedMemoKey({ ...PUBLIC, category: "question" });
    expect(feed).toBeTruthy();
    expect(new Set([feed, chapter, questions]).size).toBe(3);
    expect(feedMemoKey({ ...PUBLIC, chapter: "john/4" })).not.toBe(chapter);
  });

  it("holds the feed with both calendars' saint of the day apart from the one older builds read", () => {
    // 2.0 asks for both calendars (?feasts=both); every build before it is sent the New
    // Calendar's alone, and must never be handed the other from the memo.
    const older = feedMemoKey(PUBLIC);
    const both = feedMemoKey({ ...PUBLIC, bothCalendars: true });
    expect(both).toBeTruthy();
    expect(both).not.toBe(older);
    expect(older).toBe("feed||");
  });

  it("never holds one reader's own view", () => {
    expect(feedMemoKey({ ...PUBLIC, scopedGroup: "5b0c9f0e-1111-4222-8333-444444444444" })).toBeNull();
    expect(feedMemoKey({ ...PUBLIC, following: true })).toBeNull();
    expect(feedMemoKey({ ...PUBLIC, onePost: "5b0c9f0e-1111-4222-8333-444444444444" })).toBeNull();
    // A reader who has blocked or muted anyone is shown a feed of their own.
    expect(feedMemoKey({ ...PUBLIC, blocked: 1 })).toBeNull();
  });
});

describe("holding an answer", () => {
  const posts = [{ id: "a" }, { id: "b" }];

  it("hands the same answer out while it is fresh", () => {
    const held = noFeeds();
    holdFeed("feed||", posts, T0, feedMark(held), held);
    expect(heldFeed("feed||", T0 + 1, held)).toEqual({ posts, old: false });
    expect(heldFeed("feed||", T0 + FEED_MEMO_MS - 1, held)).toEqual({ posts, old: false });
  });

  it("answers nothing for a name it does not hold", () => {
    const held = noFeeds();
    holdFeed("feed||", [], T0, feedMark(held), held);
    expect(heldFeed("feed|john/3|", T0 + 1, held)).toBeNull();
  });

  it("forgets everything when something is posted or taken down", () => {
    const held = noFeeds();
    holdFeed("feed||", [{ id: "a" }], T0, feedMark(held), held);
    holdFeed("feed|john/3|", [{ id: "b" }], T0, feedMark(held), held);
    dropHeldFeeds(held);
    expect(heldFeed("feed||", T0 + 1, held)).toBeNull();
    expect(heldFeed("feed|john/3|", T0 + 1, held)).toBeNull();
  });

  it("never holds more answers than its cap", () => {
    const held = noFeeds();
    for (let n = 0; n < FEED_MEMO_MAX + 40; n += 1) holdFeed(`feed|book/${n}|`, [], T0 + n, feedMark(held), held);
    expect(held.feeds.size).toBeLessThanOrEqual(FEED_MEMO_MAX);
    expect(heldFeed(`feed|book/${FEED_MEMO_MAX + 39}|`, T0 + FEED_MEMO_MAX + 40, held)?.posts).toEqual([]);
  });

  it("is short enough that a browser's 15 seconds on top still reads as now", () => {
    expect(FEED_MEMO_MS + 15_000).toBeLessThanOrEqual(60_000);
  });
});

/** After a quiet while the last feed is handed out at once, and read anew behind it (2027-01-01). */
describe("after a quiet while", () => {
  const posts = [{ id: "a" }];
  const QUIET = T0 + 20 * 60_000;

  it("hands out the last answer, and says that it is old", () => {
    const held = noFeeds();
    holdFeed("feed||", posts, T0, feedMark(held), held);
    expect(heldFeed("feed||", T0 + FEED_MEMO_MS, held)).toEqual({ posts, old: true });
    expect(heldFeed("feed||", QUIET, held)).toEqual({ posts, old: true });
  });

  it("does not when a like, a count or a picture changed since", () => {
    const held = noFeeds();
    holdFeed("feed||", posts, T0, feedMark(held), held);
    feedStirred(held);
    // For its own time it is handed out as ever.
    expect(heldFeed("feed||", T0 + 1, held)).toEqual({ posts, old: false });
    expect(heldFeed("feed||", QUIET, held)).toBeNull();
  });

  it("does not hand yesterday's out today, fresh or not", () => {
    // Midnight in the community's own zone, whatever hour that is here.
    let midnight = T0 - (T0 % 60_000);
    while (communityDay(new Date(midnight)) === communityDay(new Date(T0))) midnight += 60_000;
    const held = noFeeds();
    holdFeed("feed||", posts, midnight - 1_000, feedMark(held), held);
    expect(heldFeed("feed||", midnight - 1, held)).toEqual({ posts, old: false });
    expect(heldFeed("feed||", midnight, held)).toBeNull();
  });

  it("keeps nothing of a read that was under way when a post went", () => {
    const held = noFeeds();
    const mark = feedMark(held);
    dropHeldFeeds(held);
    holdFeed("feed||", posts, T0, mark, held);
    expect(heldFeed("feed||", T0 + 1, held)).toBeNull();
  });

  it("does not take a read for the present once a like came while it ran", () => {
    const held = noFeeds();
    const mark = feedMark(held);
    feedStirred(held);
    holdFeed("feed||", posts, T0, mark, held);
    expect(heldFeed("feed||", T0 + 1, held)).toEqual({ posts, old: false });
    expect(heldFeed("feed||", QUIET, held)).toBeNull();
  });

  it("reads anew once, however many ask meanwhile, and again after a read that failed", async () => {
    const held = noFeeds();
    let reads = 0;
    let done = () => {};
    const slow = () => {
      reads += 1;
      return new Promise<void>((ok) => (done = ok));
    };
    const first = readBehind("feed||", slow, held);
    await readBehind("feed||", slow, held);
    expect(reads).toBe(1);
    done();
    await first;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await readBehind("feed||", () => Promise.reject(new Error("asleep")), held);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
    const again = readBehind("feed||", slow, held);
    expect(reads).toBe(2);
    done();
    await again;
  });
});

// The feed as it was last seen, kept while the app is open (../feedMemory.ts), so that the way back to Community is at
// once. What would go wrong if this broke: one reader shown what was another's, a parish group's words in the feed of
// everyone, or the grey rows again on each way back.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { feedDown, forgetFeed, keepFeed, keepQueueHere, keptFeed, keptPost, NO_OWN, NO_OWN_STANDING, noteFeedDown, queueHere, readerIs } from "../feedMemory";
import { aPost, ME, uuid } from "./drawn";

const OTHER = uuid(90);
const GROUP = uuid(7);
const own = { ...NO_OWN, posts: new Set([uuid(1)]) };
const feed = { who: ME.id as string | null, group: null as string | null, posts: [aPost()], own, standing: { ...NO_OWN_STANDING, moderator: true } };

beforeEach(() => {
  forgetFeed();
  readerIs(ME.id);
});

describe("the feed that is kept", () => {
  it("is there on the way back, with the reader's own and how far down it they were", () => {
    keepFeed(feed);
    noteFeedDown(1240);
    expect(keptFeed(ME.id, null)).toEqual(feed);
    expect(feedDown()).toBe(1240);
  });

  it("is one reader's and one list's: nobody else is given it, and a group's thread is not the Community's", () => {
    keepFeed(feed);
    for (const [who, group] of [[OTHER, null], [null, null], [ME.id, GROUP]] as const) expect(keptFeed(who, group), `${who} ${group}`).toBeNull();
    keepFeed({ ...feed, group: GROUP });
    expect(keptFeed(ME.id, null)).toBeNull();
  });

  it("is gone with its reader: for the next one, and for the same one signed out", () => {
    for (const next of [OTHER, null]) {
      readerIs(ME.id);
      keepFeed(feed);
      noteFeedDown(1240);
      readerIs(next);
      expect([keptFeed(ME.id, null), keptPost(uuid(1)), feedDown()], String(next)).toEqual([null, null, 0]);
    }
  });

  it("stays while the same reader is told again, and one the new reader's own read brought is not thrown away", () => {
    keepFeed(feed);
    readerIs(ME.id);
    expect(keptFeed(ME.id, null)).not.toBeNull();
    keepFeed({ ...feed, who: OTHER });
    readerIs(OTHER);
    expect(keptFeed(OTHER, null)).not.toBeNull();
  });

  it("lends a post to a page that opens straight at it, and only a post it holds", () => {
    expect(keptPost(uuid(1))).toBeNull();
    keepFeed(feed);
    expect(keptPost(uuid(1))).toBe(feed.posts[0]);
    expect(keptPost(uuid(2))).toBeNull();
  });
});

describe("whether this phone's reader moderates, for the place of the queue's row", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is kept on the phone as a mark, and taken off it when they no longer do", () => {
    const kept = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) } });
    expect(queueHere()).toBe(false);
    keepQueueHere(true);
    expect(queueHere()).toBe(true);
    // The mark says nothing of who they are.
    expect([...kept.values()]).toEqual(["1"]);
    keepQueueHere(false);
    expect([queueHere(), kept.size]).toEqual([false, 0]);
  });

  it("is no where the phone keeps nothing, and that stops nobody", () => {
    const no = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("window", { localStorage: { getItem: no, setItem: no, removeItem: no } });
    keepQueueHere(true);
    expect(queueHere()).toBe(false);
  });
});

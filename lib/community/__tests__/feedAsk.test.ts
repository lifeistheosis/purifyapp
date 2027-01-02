// Community's posts and the reader's own marks, asked at the tap that opens the page (../feedAsk.ts; 2.1, note 44). What
// would go wrong if this broke: one opening asking twice, a page that opens with what an older tap was told, or a reader
// given what was asked for the one before them.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { askAhead } from "@/lib/nav/askAhead";

import { askForFeed, feedSoFar, forgetAsked, takeFeed, takeOwn } from "../feedAsk";
import { readerIs } from "../feedMemory";
import { aPost, uuid } from "./drawn";

const FEED = "/api/community/posts?feasts=both";
const MINE = "/api/community/mine";
let asked: string[] = [];
let down = false;
beforeEach(() => {
  asked = [];
  down = false;
  forgetAsked();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(Date.UTC(2026, 9, 2, 12)) });
  vi.stubGlobal("fetch", async (path: string) => {
    asked.push(path);
    if (down) throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(path === MINE ? { postIds: [uuid(1)] } : path.endsWith("/replies") ? { replies: [] } : { posts: [aPost()] }));
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const answered = () => new Promise((resolve) => setImmediate(resolve));

describe("the feed asked for by the tap", () => {
  it("is asked for once for one opening, and the page takes that answer", async () => {
    askAhead({ pathname: "/community/", search: "" });
    askForFeed();
    const [posts, own] = await Promise.all([takeFeed(), takeOwn()]);
    expect(posts).toMatchObject({ state: "ok", posts: [{ id: aPost().id }] });
    expect(own?.postIds).toEqual([uuid(1)]);
    expect(asked).toEqual([FEED, MINE]);
  });

  it("is there for the page's first frame once it has been answered, and not before", async () => {
    askForFeed();
    expect(feedSoFar()).toEqual({ posts: null, own: null });
    await answered();
    expect(feedSoFar().posts).toMatchObject({ state: "ok" });
    expect(feedSoFar().own?.postIds).toEqual([uuid(1)]);
  });

  it("is a new read every time after that", async () => {
    askForFeed();
    await takeFeed();
    await takeFeed();
    expect(asked.filter((a) => a === FEED)).toHaveLength(2);
    expect(feedSoFar().posts).toBeNull();
  });

  it("is not kept for a page that never came", async () => {
    askForFeed();
    await answered();
    vi.setSystemTime(Date.now() + 10_000);
    expect(feedSoFar()).toEqual({ posts: null, own: null });
    await takeFeed();
    expect(asked.filter((a) => a === FEED)).toHaveLength(2);
  });

  it("says at once that nothing was reached, when nothing was", async () => {
    down = true;
    askForFeed();
    await answered();
    expect(feedSoFar().posts).toEqual({ state: "error", unreached: true });
  });

  it("is never given to another reader", async () => {
    readerIs("one");
    askForFeed();
    await answered();
    readerIs("another");
    expect(feedSoFar()).toEqual({ posts: null, own: null });
  });
});

describe("a tap on a link straight to one post", () => {
  it("asks for its replies as well", () => {
    askAhead({ pathname: "/community/", search: `?post=${uuid(7)}` });
    expect(asked).toEqual([FEED, MINE, `/api/community/posts/${uuid(7)}/replies`]);
  });
});

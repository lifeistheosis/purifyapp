// The feed, used: the real Community page on the stand-in one (./screen.ts), with a post's words saying when they are
// drawn. What a reader feels if one of these breaks is a page that stops under the finger: the fifty cards drawn again
// when one thing came back, or built anew when a choice is left and come back to. What each costs on a slow phone:
// docs/plans/update-notes/community/lag/README.md.

import { createElement, useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pageOpened } from "@/lib/ui/routeMotion";

import type { CommunityPost } from "../types";
import { aPost, aReply, en, uuid } from "./drawn";
import { asked, community, freshServer, hold, mine, server } from "./screen";
import { closePage, control, here, hidden, settle, shows, tap, type El } from "./standIn";

/** Each card drawn, by its post's number, and each one built. */
const at = vi.hoisted(() => ({ drawn: [] as number[], built: [] as number[] }));
vi.mock("@/components/community/feed/PostWords", async (original) => {
  const real = await original<typeof import("@/components/community/feed/PostWords")>();
  return {
    ...real,
    PostWords: function Counted(props: Parameters<typeof real.PostWords>[0]) {
      const card = props.whole ? null : Number(props.post.id.slice(-3));
      if (card !== null) at.drawn.push(card);
      useEffect(() => {
        if (card !== null) at.built.push(card);
      }, [card]);
      return createElement(real.PostWords, props);
    },
  };
});

const post = (n: number, over: Partial<CommunityPost> = {}) => aPost({ id: uuid(n), body: `Words of ${n}.`, ...over });
const many = (n: number, over: (i: number) => Partial<CommunityPost> = () => ({})) => Array.from({ length: n }, (_, i) => post(i + 1, over(i + 1)));
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** The cards in the page, in the order they stand, and the numbers of those a reader sees. */
const cards = () => here.page.querySelectorAll("article[data-post]");
const number = (card: El) => Number(card.dataset.post!.slice(-3));
const seen = () => cards().filter((c) => !hidden(c)).map(number);
const card = (n: number) => cards().find((c) => number(c) === n && !hidden(c))!;
/** From now on: what was drawn and built before this is let go. */
const fromNow = () => Object.assign(at, { drawn: [], built: [] });
const choose = (words: string) => tap(control(en[words], here.page.querySelector("[data-sweep]")!));
/** The next time the page reads. */
const again = () => settle(20_000);

/** What a menu offers, after the writer's profile. */
async function menu(within: El, name = "community.postActions"): Promise<string[]> {
  await tap(control(en[name], within));
  const items = here.doc.querySelectorAll('[role="menuitem"]').map((e) => e.textContent);
  await tap(control(en[name], within));
  expect(items.shift()).toBe(en["community.viewProfile"]);
  return items;
}
const OTHERS = ["community.report", "community.mute", "community.block"].map((k) => en[k]);
const MINE = ["common.edit", "community.delete"].map((k) => en[k]);
const liked = (within: El) => within.querySelector("[data-like]")!.getAttribute("aria-pressed");
const candleLit = (within: El) => within.querySelector("[data-response-candle]")!.getAttribute("class")!.includes("text-ink");

beforeEach(() => {
  freshServer();
  server.posts = many(12);
  fromNow();
});
afterEach(closePage);

describe("a post's card is handed only what is its own", () => {
  it("and is not drawn again when the reader's own read comes back, unless something of it is theirs", async () => {
    const letGo = hold("/api/community/mine");
    server.mine = mine({ postIds: [uuid(3), uuid(40)], replyIds: [uuid(101)], reactions: { posts: { [uuid(5)]: 1 }, replies: { [uuid(101)]: 1 } }, responses: { posts: { [uuid(7)]: ["amen"] }, replies: {} } });
    await community();
    expect(seen()).toEqual(upTo(12));
    fromNow();
    letGo();
    await settle();
    expect([...at.drawn].sort()).toEqual([3, 5, 7]);
    expect(await menu(card(3))).toEqual(MINE);
    expect(await menu(card(4))).toEqual(OTHERS);
    expect([liked(card(4)), liked(card(5))]).toEqual(["false", "true"]);
    expect([candleLit(card(4)), candleLit(card(7))]).toEqual([false, true]);
  });

  it("nor when the reader turns out to be staff: Pin and Tag come into its menu, which asks for itself", async () => {
    server.posts = [post(20, { category: "feast", title: "St Nicholas", feast_slug: "st-nicholas", pinned_at: "2026-10-02T00:00:00Z" }), ...many(12)];
    const letGo = hold("/api/community/mine");
    server.mine = mine({ moderator: true, owner: true, tagged: [uuid(2)] });
    const page = await community();
    const saint = page.querySelector("[data-purify-own]")!;
    expect(shows(saint)).not.toContain(en["settings.churchNewCalendar"]);
    fromNow();
    letGo();
    await settle();
    // The tagged post says that it is, and the saint of the day's row which calendar it keeps.
    expect(at.drawn).toEqual([2]);
    expect(shows(card(2))).toContain(en["community.tagged"]);
    expect(shows(card(4))).not.toContain(en["community.tagged"]);
    expect(shows(saint)).toContain(en["settings.churchNewCalendar"]);
    expect(await menu(card(2))).toEqual([en["community.pin"], en["community.untag"], ...OTHERS]);
    expect(await menu(card(4))).toEqual([en["community.pin"], en["community.tag"], ...OTHERS]);
  });

  it("nor for an Amen on another post", async () => {
    server.mine = mine({ responses: { posts: { [uuid(7)]: ["amen"] }, replies: {} } });
    await community();
    fromNow();
    server.mine = mine({ responses: { posts: { [uuid(7)]: ["amen"], [uuid(2)]: ["glory"] }, replies: {} } });
    await again();
    expect(at.drawn).toEqual([2]);
  });

  it("nor while a post's page is open: its thread has the reader's own among its replies, and the feed rests", async () => {
    server.posts = many(12, (i) => (i === 1 ? { reply_count: 2 } : {}));
    server.replies = { [uuid(1)]: [aReply({ id: uuid(101) }), aReply({ id: uuid(102) })] };
    server.mine = mine({ replyIds: [uuid(101)], reactions: { posts: {}, replies: { [uuid(102)]: 1 } } });
    const page = await community();
    fromNow();
    await tap(card(1).querySelector(".post-open"));
    const replies = () => page.querySelectorAll("[data-reply]");
    expect(await menu(replies()[0], "profile.moreActions")).toEqual(MINE);
    expect(await menu(replies()[1], "profile.moreActions")).not.toContain(MINE[0]);
    expect(replies().map(liked)).toEqual(["false", "true"]);
    const reads = asked("GET /api/community/posts?").length;
    await again();
    expect(asked("GET /api/community/posts?")).toHaveLength(reads);
    expect(at.drawn).toEqual([]);
  });

  it("and keeps what is the reader's when it could not be read again", async () => {
    server.mine = mine({ postIds: [uuid(3)], reactions: { posts: { [uuid(5)]: 1 }, replies: {} } });
    await community();
    expect(liked(card(5))).toBe("true");
    fromNow();
    server.mine = null;
    await again();
    expect(asked("/api/community/mine").length).toBeGreaterThan(1);
    expect(at.drawn).toEqual([]);
    expect(liked(card(5))).toBe("true");
    expect(await menu(card(3))).toEqual(MINE);
  });
});

describe("All's list is put aside, not thrown away", () => {
  const same = (was: El[]) => cards().length === was.length && cards().every((c, i) => c === was[i]);

  it("for Ask a Priest: it stands out of sight as it was, and is there again with no card built or drawn", async () => {
    server.questions = [post(21, { category: "question" }), post(2, { category: "question" })];
    await community();
    const all = cards();
    expect(all).toHaveLength(12);
    fromNow();
    await choose("community.filterQuestions");
    expect(seen()).toEqual([21, 2]);
    expect(at.built).toEqual([21, 2]);
    fromNow();
    await choose("community.filterAll");
    expect(same(all)).toBe(true);
    expect(seen()).toEqual(upTo(12));
    expect(at).toEqual({ drawn: [], built: [] });
  });

  it("for a kind: the others stand out of sight, and All again builds none of them", async () => {
    server.posts = many(12, (i) => ({ kind: i % 2 ? "discussion" : "scripture" }));
    await community();
    const all = cards();
    fromNow();
    await choose("community.kindScripture");
    expect(seen()).toEqual([2, 4, 6, 8, 10, 12]);
    expect(at.built).toEqual([]);
    // Two come onto the first screen, where a post is drawn whole.
    expect(at.drawn).toEqual([10, 12]);
    await choose("community.filterAll");
    expect(same(all)).toBe(true);
    expect(at.built).toEqual([]);
  });

  it("nor for a kind with nothing in it, which says so", async () => {
    await community();
    const all = cards();
    fromNow();
    await choose("community.kindFather");
    expect(seen()).toEqual([]);
    expect(shows()).toContain(en["community.filterEmpty"]);
    await choose("community.filterAll");
    expect(shows()).not.toContain(en["community.filterEmpty"]);
    expect(seen()).toEqual(upTo(12));
    expect(at.built, "a kind with nothing in it throws All's cards away, and All builds them anew").toEqual([]);
    expect(same(all)).toBe(true);
  });

  it("and is not drawn at all for a reader who has come for Ask a Priest, until they look", async () => {
    server.questions = [post(21, { category: "question" })];
    await community("/community/#ask-a-priest");
    expect(seen()).toEqual([21]);
    expect(at.built).toEqual([21]);
    await choose("community.filterAll");
    expect(seen()).toEqual(upTo(12));
  });
});

describe("the posts of the first screens come first", () => {
  /** The page has come by a switch, and its idle moments are the test's to give. */
  const idle: (() => void)[] = [];
  const bySwitch = () => {
    idle.length = 0;
    pageOpened();
    Object.assign(window, { requestIdleCallback: (run: () => void) => idle.push(run), cancelIdleCallback() {} });
  };
  const room = () => here.page.querySelectorAll("[data-posts-rest]");

  it("with the room of the rest held, and the rest in an idle moment, with none of the first drawn again", async () => {
    await community("/community/", bySwitch);
    await settle(1000);
    expect(seen()).toEqual(upTo(8));
    expect(room().map((e) => e.style["--rest"])).toEqual([4]);
    const first = cards();
    fromNow();
    expect(idle).toHaveLength(1);
    idle[0]();
    await settle();
    expect(seen()).toEqual(upTo(12));
    expect(room()).toEqual([]);
    expect(first.every((c, i) => c === cards()[i])).toBe(true);
    expect(at.drawn).toEqual([9, 10, 11, 12]);
  });

  it("but all of them at once for a kind, in which the first may be further down; All after it throws none of them away", async () => {
    server.posts = many(12, (i) => ({ kind: i > 8 ? "scripture" : "discussion" }));
    await community("/community/", bySwitch);
    await choose("community.kindScripture");
    expect(seen()).toEqual([9, 10, 11, 12]);
    fromNow();
    await choose("community.filterAll");
    expect(seen()).toEqual(upTo(12));
    expect(at.built).toEqual([]);
  });

  it("nobody waits to be told that a list is empty, and a short one holds no room", async () => {
    server.posts = many(8);
    await community("/community/", bySwitch);
    expect(seen()).toEqual(upTo(8));
    expect(room()).toEqual([]);
    await choose("community.kindFather");
    expect(shows()).toContain(en["community.filterEmpty"]);
  });
});

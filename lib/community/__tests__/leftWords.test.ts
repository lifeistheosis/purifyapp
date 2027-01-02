// What a reader began to write and has not sent waits on their own device (2.1, his note 45; the check of Android 130,
// finds 2 and 3: a change closed with its X was gone, an answer that did not go was thrown away with its page).
//
// What a reader would notice if this broke: their words gone; another reader's words in their field; a change laid over
// what the post says by now; an answer shown twice, or as "not sent" when everybody can read it.
//
// The rules of lib/community/leftWords.ts are read here on a small made-up phone, and then they are tried on the real
// Community (./screen.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  LEFT_KEY,
  beginPost,
  dropPost,
  dropUnsent,
  firstWords,
  forgetLeft,
  keepAnswer,
  keepEdit,
  keepPost,
  landed,
  leftAnswer,
  leftEdit,
  onUnsent,
  readLeft,
  sendOff,
  setGoing,
  settleUnsent,
  unsentOf,
  waitingPost,
} from "../leftWords";
import type { ComposeOpening } from "../compose";

import { aPost, aReply, en, uuid } from "./drawn";
import { asked, community, freshServer, hold, mine, nothing, server } from "./screen";
import { closePage, control, here, settle, shows, tap, write, type El } from "./standIn";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const NOON = Date.UTC(2027, 0, 2, 12);
const feed: ComposeOpening = { kind: "discussion", chapter: null };

describe("what waits, and for how long", () => {
  /** What the phone holds. */
  let store: Map<string, string>;
  let hear: Map<string, (e: unknown) => void>;
  const wrote = () => JSON.parse(store.get(LEFT_KEY) ?? "null") as Record<string, unknown> | null;
  /** The app is closed and opened again. */
  const again = () => {
    vi.advanceTimersByTime(600);
    forgetLeft();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOON);
    store = new Map();
    hear = new Map();
    const doc = { visibilityState: "visible", addEventListener: (name: string, fn: (e: unknown) => void) => hear.set(name, fn) };
    vi.stubGlobal("document", doc);
    vi.stubGlobal("window", {
      localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
      setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
      addEventListener: (name: string, fn: (e: unknown) => void) => hear.set(name, fn),
    });
    forgetLeft();
  });
  afterEach(() => {
    forgetLeft();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  /** A post being written by u1. */
  const a = (over: Partial<Parameters<typeof keepPost>[1]> = {}) => keepPost("u1", { id: "a", group: null, kind: "discussion", title: "", body: "One.", chapter: null, line: null, ...over });

  it("a post's words, through the app being closed, for its own reader alone", () => {
    a({ title: "A title", body: "One." });
    again();
    expect(waitingPost("u1", null, feed)).toMatchObject({ title: "A title", body: "One.", kind: "discussion" });
    expect(waitingPost("u2", null, feed)).toBeNull();
    // Another reader writes here: what is kept is theirs from then on, and never holds the first one's words.
    keepAnswer("u2", "p", "Two.");
    vi.advanceTimersByTime(600);
    expect(store.get(LEFT_KEY)).not.toContain("One.");
  });

  it("is written down when the typing rests, and at once when the app is put away", () => {
    a({ body: "O" });
    vi.advanceTimersByTime(400);
    a({ body: "On" });
    vi.advanceTimersByTime(400);
    expect(wrote()).toBeNull();
    (document as unknown as { visibilityState: string }).visibilityState = "hidden";
    hear.get("visibilitychange")!({});
    expect(JSON.stringify(wrote())).toContain('"On"');
  });

  it("waits a week, and a clock that was set back takes nothing", () => {
    a();
    vi.advanceTimersByTime(600);
    const raw = store.get(LEFT_KEY)!;
    expect(readLeft(raw, "u1", NOON + 6.9 * DAY).posts).toHaveLength(1);
    expect(readLeft(raw, "u1", NOON + 7.1 * DAY).posts).toHaveLength(0);
    expect(readLeft(raw, "u1", NOON - 2 * DAY).posts).toHaveLength(1);
  });

  it("leaves nothing behind once there is nothing to wait for", () => {
    const draft = { ...beginPost("u1", null, feed), body: "One." };
    keepPost("u1", draft);
    vi.advanceTimersByTime(600);
    expect(store.has(LEFT_KEY)).toBe(true);
    dropPost("u1", draft.id);
    vi.advanceTimersByTime(600);
    expect(store.has(LEFT_KEY)).toBe(false);
    // A kind chosen, or a space, is nothing to come back to.
    keepPost("u1", { ...draft, body: "  \n" });
    vi.advanceTimersByTime(600);
    expect(store.has(LEFT_KEY)).toBe(false);
  });

  it("never writes the prayer that goes with a post down, which is not for a phone to keep", () => {
    a({ attached: { id: "c1", title: "For Anna" } as never });
    expect(waitingPost("u1", null, feed)?.attached).toMatchObject({ id: "c1" });
    again();
    expect(waitingPost("u1", null, feed)).toMatchObject({ body: "One." });
    expect(waitingPost("u1", null, feed)?.attached).toBeUndefined();
  });

  it("opens the one each way in is for: the group's in the group, the chapter's from its chapter, a question from Ask", () => {
    a({ body: "For the whole Community." });
    a({ id: "g", group: "g1", body: "For the group." });
    a({ id: "c", chapter: "john/3", body: "On John 3." });
    a({ id: "q", kind: "question", body: "A question?" });
    expect(waitingPost("u1", "g1", feed)?.id).toBe("g");
    expect(waitingPost("u1", null, { kind: "discussion", chapter: "john/3" })?.id).toBe("c");
    expect(waitingPost("u1", null, { kind: "discussion", chapter: "john/4" })).toBeNull();
    expect(waitingPost("u1", null, { kind: "question", chapter: null })?.id).toBe("q");
    // From the feed's own field, the newest of all that go there.
    expect(waitingPost("u1", null, feed)?.id).toBe("q");
  });

  it("keeps the five newest posts and twenty answers, so a phone is never filled", () => {
    for (let i = 0; i < 8; i++) {
      vi.advanceTimersByTime(1000);
      a({ id: `p${i}`, body: `Post ${i}` });
    }
    for (let i = 0; i < 25; i++) {
      vi.advanceTimersByTime(1000);
      keepAnswer("u1", `t${i}`, `Answer ${i}`);
    }
    vi.advanceTimersByTime(600);
    const held = readLeft(store.get(LEFT_KEY)!, "u1", Date.now());
    expect(held.posts.map((p) => p.id)).toEqual(["p7", "p6", "p5", "p4", "p3"]);
    expect(Object.keys(held.answers)).toHaveLength(20);
    again();
    expect(leftAnswer("u1", "t24")).toBe("Answer 24");
    expect(leftAnswer("u1", "t4")).toBe("");
    // Signed out, nobody's.
    expect(leftAnswer(null, "t24")).toBe("");
  });

  it("makes nothing of what it cannot read, and keeps the rest", () => {
    for (const odd of [null, "", "{", "7", "[]", '{"uid":"u1"}', '{"uid":"u1","posts":7,"edits":[],"answers":"x","unsent":{"p":[7,{}]}}']) expect(readLeft(odd, "u1", NOON)).toEqual({ uid: "u1", posts: [], edits: {}, answers: {}, unsent: {} });
    const mixed = { uid: "u1", posts: [{ id: "a", title: "", body: "One.", at: NOON, kind: "what", group: 4 }, { id: "b" }], answers: { p: { words: "Two.", at: NOON }, q: { words: 5, at: NOON } } };
    const held = readLeft(JSON.stringify(mixed), "u1", NOON);
    expect(held.posts).toEqual([{ id: "a", group: null, kind: "discussion", title: "", body: "One.", chapter: null, line: null, at: NOON }]);
    expect(Object.keys(held.answers)).toEqual(["p"]);
  });

  it("its first words stand in the feed's field on one line", () => {
    expect(firstWords({ title: " A title ", body: "One.\n\nTwo." })).toBe("A title One. Two.");
    expect(firstWords({ title: "", body: "x".repeat(400) })).toHaveLength(160);
  });

  it("a change waits for what the post said, and is not laid over what it says since", () => {
    const post = { id: "p", title: "Old", body: "Words." };
    keepEdit("u1", post, { title: "New", body: "Words." });
    again();
    expect(leftEdit("u1", post)).toMatchObject({ title: "New", body: "Words." });
    expect(leftEdit("u2", post)).toBeNull();
    // Saved from another phone meanwhile.
    expect(leftEdit("u1", { ...post, body: "Other words." })).toBeNull();
    keepEdit("u1", post, null);
    expect(leftEdit("u1", post)).toBeNull();
  });

  it("an answer on its way when the app was put away is not sent, until the thread shows it", () => {
    const id = sendOff("u1", "p", "Peace.");
    expect(unsentOf("u1", "p")).toMatchObject([{ id, words: "Peace.", going: true }]);
    again();
    expect(unsentOf("u1", "p")).toMatchObject([{ id, words: "Peace.", going: false }]);
    const reply = (over: object) => ({ id: "r", body: "Peace.", author_name: "Anna", created_at: new Date(NOON + 1000).toISOString(), ...over });
    // Another's same words, and the reader's own of yesterday, are not it.
    settleUnsent("u1", "p", "Anna", [reply({ author_name: "Maria" }), reply({ created_at: new Date(NOON - DAY).toISOString() })]);
    expect(unsentOf("u1", "p")).toHaveLength(1);
    settleUnsent("u1", "p", "Anna", [reply({})]);
    expect(unsentOf("u1", "p")).toHaveLength(0);
  });

  it("one that came after its page was left goes as the thread shows it, and is never read back as not sent", () => {
    const id = sendOff("u1", "p", "Peace.");
    landed("u1", "p", id, "r9");
    settleUnsent("u1", "p", "Anna", [{ id: "r1", body: "Peace.", author_name: "Anna", created_at: new Date(NOON).toISOString() }]);
    expect(unsentOf("u1", "p")).toHaveLength(1);
    settleUnsent("u1", "p", "Anna", [{ id: "r9", body: "Peace", author_name: "Anna", created_at: new Date(NOON).toISOString() }]);
    expect(unsentOf("u1", "p")).toHaveLength(0);
    landed("u1", "p", sendOff("u1", "p", "Joy."), "r10");
    again();
    expect(unsentOf("u1", "p")).toHaveLength(0);
  });

  it("says to whoever shows them that they changed", () => {
    const heard = vi.fn();
    const stop = onUnsent(heard);
    const id = sendOff("u1", "p", "Peace.");
    setGoing("u1", "p", id, false);
    dropUnsent("u1", "p", id);
    expect(heard).toHaveBeenCalledTimes(3);
    stop();
    sendOff("u1", "p", "Peace.");
    expect(heard).toHaveBeenCalledTimes(3);
  });

  it("where the phone keeps nothing, waits while the app is open", () => {
    const no = () => {
      throw new Error("no storage");
    };
    Object.assign(window.localStorage, { getItem: no, setItem: no, removeItem: no });
    a({ body: "One." });
    vi.advanceTimersByTime(600);
    expect(waitingPost("u1", null, feed)).toMatchObject({ body: "One." });
  });
});

describe("on the page", () => {
  beforeEach(freshServer);
  afterEach(closePage);

  const field = () => here.page.querySelector(".reply-field") as El;
  const reply = async (words: string) => {
    await write(field(), words);
    await tap(here.page.querySelector(".reply-send"));
    await settle();
  };
  const postPage = (n = 1) => community(`/community/?post=${uuid(n)}`);
  const pending = () => here.page.querySelectorAll("[data-pending]").map((e) => [e.getAttribute("data-pending"), shows(e)]);
  /** The app is closed, and what its phone holds stays: the next opening finds it. */
  const closed = async () => {
    await settle(600);
    const held = here.win.localStorage.getItem(LEFT_KEY);
    const { posts, replies } = server;
    await closePage();
    freshServer();
    Object.assign(server, { posts, replies, kept: held ? { [LEFT_KEY]: held } : {} });
  };

  it("an answer being written is there when the post is opened again, and no other post has it", async () => {
    server.posts = [aPost(), aPost({ id: uuid(2) })];
    await postPage();
    await write(field(), "Glory to");
    await closed();
    await postPage(2);
    expect(field().value).toBe("");
    await closed();
    await postPage();
    expect(field().value).toBe("Glory to");
  });

  it("an answer that did not go is still there when the post is opened again, and goes from there", async () => {
    server.posts = [aPost()];
    server.says["POST /api/community/posts/"] = nothing;
    await postPage();
    await reply("Peace to all.");
    expect(pending()).toEqual([["failed", expect.stringContaining("Peace to all.")]]);
    await closed();
    await postPage();
    expect(pending()).toEqual([["failed", expect.stringContaining("Peace to all.")]]);
    await tap(control(en["community.tryAgain"]));
    await settle();
    expect(asked("POST /api/community/posts/")).toHaveLength(1);
    expect(server.replies[uuid(1)].map((r) => r.body)).toEqual(["Peace to all."]);
    expect(pending()).toEqual([]);
    await closed();
    await postPage();
    expect(pending()).toEqual([]);
  });

  it("or is given up there: then it is gone for good, and its words are nowhere", async () => {
    server.posts = [aPost()];
    server.says["POST /api/community/posts/"] = nothing;
    await postPage();
    await reply("Peace to all.");
    await tap(control(en["community.discard"]));
    expect(pending()).toEqual([]);
    await closed();
    await postPage();
    expect(shows()).not.toContain("Peace to all.");
    expect(field().value).toBe("");
  });

  it("one sent before its thread has come stands there all the same, and says it where it does not go (find 3)", async () => {
    server.posts = [aPost({ reply_count: 2 })];
    server.replies = { [uuid(1)]: [aReply({ body: "First." })] };
    const go = hold(`GET /api/community/posts/${uuid(1)}/replies`);
    server.says["POST /api/community/posts/"] = nothing;
    await postPage();
    await reply("Peace to all.");
    expect(pending()).toEqual([["failed", expect.stringContaining("Peace to all.")]]);
    go();
    await settle();
    expect(shows()).toContain("First.");
    expect(pending()).toEqual([["failed", expect.stringContaining("Peace to all.")]]);
  });

  it("one on its way as its page is left and opened again is in the thread as it lands, once", async () => {
    server.posts = [aPost()];
    await community();
    const inAndOut = async () => {
      window.history.back();
      await settle(800);
      await tap(here.page.querySelector(".post-open"));
      await settle(800);
    };
    await tap(here.page.querySelector(".post-open"));
    await settle(800);
    const go = hold("POST /api/community/posts/");
    await reply("Peace to all.");
    expect(pending()).toEqual([["sending", expect.stringContaining("Peace to all.")]]);
    await inAndOut();
    expect(pending()).toEqual([["sending", expect.stringContaining("Peace to all.")]]);
    go();
    await settle(50);
    expect(pending()).toEqual([]);
    expect(shows(here.page.querySelector("[data-replies]")!).match(/Peace to all\./g)).toHaveLength(1);
    expect(server.replies[uuid(1)]).toHaveLength(1);
  });

  it("a change closed with the X says that it is kept, and is there the next time, with the way back (find 2)", async () => {
    server.posts = [aPost({ title: "On fasting", body: "What do you keep on Wednesdays?" })];
    server.mine = mine({ postIds: [uuid(1)] });
    await community();
    const page = () => here.doc.querySelector("[data-write-page]");
    const words = () => page()!.querySelector(".write-words") as El;
    const edit = async () => {
      await tap(here.page.querySelector('[aria-haspopup="menu"]'));
      await tap(control(en["common.edit"]));
      await settle();
    };
    const close = async () => {
      await tap(page()!.querySelector("[data-compose-close]"));
      await settle(600);
    };
    await edit();
    await write(words(), "What do you keep on Fridays?");
    await close();
    expect(shows(here.doc.querySelector("[data-undo-bar]")!)).toBe(en["writeNew.changesKept"]);
    expect(asked("PATCH")).toEqual([]);
    expect(shows()).toContain("Wednesdays");
    await edit();
    expect(words().value).toBe("What do you keep on Fridays?");
    const left = () => page()!.querySelector("[data-edit-left]")!;
    expect(shows(left())).toBe(`${en["writeNew.changesKept"]} ${en["community.discard"]}`);
    await tap(control(en["community.discard"], left()));
    expect(words().value).toBe("What do you keep on Wednesdays?");
    await settle(6000);
    await close();
    // Nothing was changed this time, and nothing is said.
    expect(here.doc.querySelector("[data-undo-bar]")).toBeNull();
    await edit();
    expect(words().value).toBe("What do you keep on Wednesdays?");
  });
});

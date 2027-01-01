// The feed, used: the real Community page and the real react-dom, on a page just wide enough to hold them, with the
// parts a post is made of stood in for by ones that say when they are drawn. What a reader feels if one of these breaks
// is a page that stops under the finger: the fifty cards drawn again when one thing came back, or built anew when a
// tab is left and come back to. What each costs on a slow phone: docs/plans/update-notes/community/lag/README.md.

import { createElement, useEffect, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pageOpened, resetRouteMotionForTests } from "@/lib/ui/routeMotion";

import { ASK_HASH } from "../halves";
import type { CommunityPost, CommunityReply } from "../types";

type Mine = { postIds: string[]; replyIds: string[]; reactions: { posts: Record<string, 1 | -1>; replies: Record<string, 1 | -1> }; responses: { posts: Record<string, string[]>; replies: Record<string, string[]> }; moderator: boolean; owner: boolean; tagged: string[] };

const at = vi.hoisted(() => ({
  user: { id: "u1", user_metadata: {} } as object | null,
  feed: [] as unknown[],
  questions: [] as unknown[],
  following: [] as unknown[],
  replies: [] as unknown[],
  /** The answers of the reader's own read, in turn; the last one stands. */
  mine: [] as (object | null)[],
  /** Until they are let go, the feed and the reader's own read are on their way. */
  feedHeld: null as null | Promise<void>,
  mineHeld: null as null | Promise<void>,
  /** Each card drawn, by its post, and each one built. */
  drawn: [] as string[],
  built: [] as string[],
  choose: (() => {}) as (filter: string) => void,
  again: (() => {}) as () => void,
}));

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: ReactNode }) => createElement("a", { href }, children) }));
vi.mock("@/lib/supabase/localSession", async (real) => ({ ...(await real<object>()), readLocalSessionUser: () => at.user }));
vi.mock("@/lib/supabase/resolveUser", () => ({ resolveUser: async () => (at.user ? { state: "signed-in", user: at.user } : { state: "signed-out" }) }));
vi.mock("@/lib/profile/client", () => ({ fetchMyProfile: async () => ({ ok: false }), syncCalendar: async () => null }));
vi.mock("@/lib/calendar/useCalendarStyleDefault", () => ({ useCalendarStyleDefault: () => ["new", () => {}] }));
vi.mock("@/lib/campaigns/useCampaignsOpen", () => ({ useCampaignsAnswerForSwitch: () => false }));
vi.mock("@/components/community/useClergyActive", () => ({ useClergyActive: () => ({ stands: true, active: 0 }) }));
vi.mock("@/lib/community/client", () => ({
  fetchCommunityPosts: async (_: unknown, asked: { category?: string; following?: boolean } = {}) => {
    await at.feedHeld;
    // New objects with every read, as the server's answer is.
    return { state: "ok", posts: structuredClone(asked.category ? at.questions : asked.following ? at.following : at.feed) };
  },
  fetchMyCommunityIds: async () => {
    await at.mineHeld;
    return structuredClone(at.mine.length > 1 ? at.mine.shift()! : (at.mine[0] ?? null));
  },
  fetchReplies: async () => ({ state: "ok", replies: structuredClone(at.replies) }),
  fetchModWaiting: async () => 0,
  fetchCommunityPost: async () => null,
}));

/** A part that draws nothing but what it was handed, for the test to read. */
const says = (tag: string) =>
  function Says(props: Record<string, unknown>) {
    return createElement(tag, Object.fromEntries(Object.entries(props).flatMap(([k, v]) => (typeof v === "string" || typeof v === "boolean" || typeof v === "number" || v === null ? [[`data-${k.toLowerCase()}`, String(v)]] : []))));
  };
vi.mock("@/components/community/ReactionButtons", () => ({
  ReactionButtons: function Like(props: { postId?: string; replyId?: string; mine: unknown }) {
    const { postId } = props;
    if (postId) at.drawn.push(postId);
    useEffect(() => void (postId && at.built.push(postId)), [postId]);
    return says("like")(props);
  },
}));
vi.mock("@/components/community/ResponseButtons", () => ({ ResponseButtons: ({ postId, mine }: { postId?: string; mine: string[] }) => createElement("amen", { "data-postid": postId, "data-mine": mine.join() }) }));
vi.mock("@/components/community/ActionMenu", () => ({ ActionMenu: ({ items }: { items: { label: string }[] }) => createElement("menu", { "data-items": items.map((i) => i.label).join() }) }));
vi.mock("@/components/community/ReplyMenu", () => ({ ReplyMenu: says("replymenu") }));
vi.mock("@/components/community/FeedTabs", () => ({
  FeedTabs: ({ onFilter }: { onFilter: (filter: string) => void }) => {
    at.choose = onFilter;
    return null;
  },
}));
vi.mock("@/components/community/profile/ProfileViewer", () => ({
  ProfileViewer: ({ onBlocked }: { onBlocked: () => void }) => {
    at.again = onBlocked;
    return null;
  },
}));
vi.mock("@/components/community/profile/ProfileHoverCard", () => ({ ProfileHoverCard: () => null }));
vi.mock("@/components/community/CommunityHead", () => ({ CommunityHead: () => null }));
vi.mock("@/components/community/CommunityBell", () => ({ CommunityBell: () => null }));
vi.mock("@/components/community/CommunitySide", () => ({ MyProfileCard: () => null, PlusProfileNudge: () => null }));
vi.mock("@/components/community/ComposePage", () => ({ ComposePage: () => null }));
vi.mock("@/components/community/CommunityAvatar", () => ({ CommunityAvatar: () => null }));
vi.mock("@/components/community/FeastPlate", () => ({ FeastPlate: says("plate") }));
vi.mock("@/components/community/MentionField", () => ({ REPLY_SIZE: "", MentionField: () => null }));
vi.mock("@/components/community/SupporterMarkButton", () => ({ SupporterMarkButton: () => null }));
vi.mock("@/components/profile/ImageCropSheet", () => ({ ImageCropSheet: () => null }));
vi.mock("@/components/ui/ConfirmDialog", () => ({ ConfirmDialog: () => null }));

// --- A page wide enough ------------------------------------------------------

/** As much of an element as react-dom and the feed touch. */
class El extends EventTarget {
  nodeType = 1;
  parentNode: El | null = null;
  childNodes: (El | Words)[] = [];
  attributes = new Map<string, string>();
  style = { setProperty() {} } as Record<string, unknown>;
  namespaceURI = "http://www.w3.org/1999/xhtml";
  constructor(
    public tagName: string,
    public ownerDocument: unknown,
  ) {
    super();
  }
  get nodeName() {
    return this.tagName;
  }
  get firstChild() {
    return this.childNodes[0] ?? null;
  }
  get isConnected() {
    return true;
  }
  scrollIntoView() {}
  setAttribute(k: string, v: string) {
    this.attributes.set(k, String(v));
  }
  getAttribute(k: string) {
    return this.attributes.get(k) ?? null;
  }
  removeAttribute(k: string) {
    this.attributes.delete(k);
  }
  hasAttribute(k: string) {
    return this.attributes.has(k);
  }
  removeChild(c: El | Words) {
    this.childNodes.splice(this.childNodes.indexOf(c), 1);
    c.parentNode = null;
    return c;
  }
  insertBefore(c: El | Words, before: El | Words | null) {
    c.parentNode?.removeChild(c);
    this.childNodes.splice(before ? this.childNodes.indexOf(before) : this.childNodes.length, 0, c);
    c.parentNode = this;
    return c;
  }
  appendChild(c: El | Words) {
    return this.insertBefore(c, null);
  }
  get textContent(): string {
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v: string) {
    this.childNodes = v ? [new Words(v, this.ownerDocument)] : [];
  }
  all(): El[] {
    return this.childNodes.flatMap((c) => (c instanceof El ? [c, ...c.all()] : []));
  }
}
class Words {
  nodeType = 3;
  parentNode: El | null = null;
  constructor(
    public nodeValue: string,
    public ownerDocument: unknown,
  ) {}
  get textContent() {
    return this.nodeValue;
  }
}

/** Turns of the loop and not a time: on a busy machine one wait is over before React has drawn. */
const settle = async () => {
  for (let turn = 0; turn < 12; turn++) await new Promise((resolve) => setTimeout(resolve, 2));
};

let page: El;
let leave = () => {};

async function open() {
  const { createRoot } = await import("react-dom/client");
  const { CommunityClient } = await import("@/components/community/CommunityClient");
  page = new El("DIV", document);
  const root = createRoot(page as unknown as Element);
  root.render(createElement(CommunityClient));
  leave = () => {
    root.unmount();
    leave = () => {};
  };
  await settle();
}

const NOTHING: Mine = { postIds: [], replyIds: [], reactions: { posts: {}, replies: {} }, responses: { posts: {}, replies: {} }, moderator: false, owner: false, tagged: [] };
const mine = (over: Partial<Mine>): Mine => ({ ...NOTHING, ...over });

function post(id: string, over: Partial<CommunityPost> = {}): CommunityPost {
  return { id, kind: "discussion", title: null, body: `words of ${id}`, quote_text: null, quote_source: null, quote_href: null, author_name: "Reader", author_avatar: null, reply_count: 1, like_count: 0, dislike_count: 0, created_at: "2026-10-01T00:00:00Z", ...over };
}
const reply = (id: string): CommunityReply => ({ id, post_id: "p1", body: `words of ${id}`, author_name: "Reader", author_avatar: null, created_at: "2026-10-01T00:00:00Z" }) as CommunityReply;
const many = (n: number, over: (i: number) => Partial<CommunityPost> = () => ({})) => Array.from({ length: n }, (_, i) => post(`p${i + 1}`, over(i + 1)));

/** The cards in the page, in the order they stand, and those a reader sees. */
const cards = () => page.all().filter((e) => e.getAttribute("id")?.startsWith("post-"));
const hidden = (e: El): boolean => e.hasAttribute("hidden") || (e.parentNode !== null && hidden(e.parentNode));
const seen = () => cards().filter((c) => !hidden(c)).map((c) => c.getAttribute("id")!.slice("post-".length));
const card = (id: string) => cards().find((c) => c.getAttribute("id") === `post-${id}`)!;
const inside = (id: string, tag: string) => card(id).all().filter((e) => e.tagName === tag.toUpperCase());
const says1 = (id: string, tag: string, what: string) => inside(id, tag)[0]?.getAttribute(`data-${what}`);
const wears = (e: El) => (e as unknown as Record<string, { onClick?: (e: object) => void }>)[Object.keys(e).find((k) => k.startsWith("__reactProps$"))!];
/** From now on: what was drawn and built before this is let go. */
const fromNow = () => {
  at.drawn = [];
  at.built = [];
};

beforeEach(() => {
  Object.assign(at, { user: { id: "u1", user_metadata: {} }, feed: many(12), questions: [], following: [], replies: [], mine: [NOTHING], feedHeld: null, mineHeld: null, drawn: [], built: [] });
  const doc = Object.assign(new EventTarget(), {
    nodeType: 9,
    activeElement: null,
    visibilityState: "visible",
    cookie: "",
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag: string) => new El(tag.toUpperCase(), doc),
    createElementNS: (_: string, tag: string) => new El(tag, doc),
    createTextNode: (text: string) => new Words(text, doc),
    createComment: () => new Words("", doc),
  });
  Object.assign(doc, { documentElement: Object.assign(new El("HTML", doc), { dataset: {} }), body: new El("BODY", doc), head: new El("HEAD", doc), defaultView: null });
  const win = Object.assign(new EventTarget(), {
    document: doc,
    navigator: { userAgent: "Chrome/143.0.0.0", language: "en", languages: ["en"] },
    location: { pathname: "/community/", search: "", hash: "", href: "http://localhost/community/", origin: "http://localhost" },
    history: { replaceState() {} },
    HTMLIFrameElement: class {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    setTimeout: (run: () => void, ms?: number) => setTimeout(run, ms),
    clearTimeout,
    scrollTo() {},
    innerHeight: 844,
    innerWidth: 390,
    event: undefined,
  });
  for (const [name, is] of Object.entries({ window: win, document: doc, navigator: win.navigator, HTMLElement: El, getComputedStyle: () => ({ getPropertyValue: () => "" }) })) vi.stubGlobal(name, is);
});
afterEach(async () => {
  leave();
  await settle();
  resetRouteMotionForTests();
  vi.unstubAllGlobals();
});

describe("a post's card is handed only what is its own", () => {
  it("and is not drawn again when the reader's own read comes back, unless something of it is theirs", async () => {
    let letGo = () => {};
    at.mineHeld = new Promise((resolve) => (letGo = resolve));
    at.mine = [mine({ postIds: ["p3", "of another list"], replyIds: ["r1"], reactions: { posts: { p5: 1 }, replies: { r1: 1 } }, responses: { posts: { p7: ["amen"] }, replies: {} } })];
    await open();
    expect(seen()).toHaveLength(12);
    fromNow();
    letGo();
    await settle();
    expect([...at.drawn].sort()).toEqual(["p3", "p5", "p7"]);
    expect(says1("p3", "menu", "items")).toBe("common.edit,community.delete");
    expect(says1("p4", "menu", "items")).toBe("community.report,community.mute,community.block");
    expect(says1("p5", "like", "mine")).toBe("1");
    expect(says1("p7", "amen", "mine")).toBe("amen");
  });

  it("nor when the reader turns out to be staff: Pin and Tag come into its menu, which asks for itself", async () => {
    at.feed = [post("saint", { category: "feast", feast_slug: "st-nicholas" }), ...many(12)];
    let letGo = () => {};
    at.mineHeld = new Promise((resolve) => (letGo = resolve));
    at.mine = [mine({ moderator: true, owner: true, tagged: ["p2"] })];
    await open();
    fromNow();
    letGo();
    await settle();
    // The saint of the day's card says which calendar it keeps, and the tagged post that it is.
    expect([...at.drawn].sort()).toEqual(["p2", "saint"]);
    expect(says1("saint", "plate", "staff")).toBe("true");
    expect(card("p2").textContent).toContain("community.tagged");
    expect(says1("p2", "menu", "items")).toBe("community.pin,community.untag,community.report,community.mute,community.block");
    expect(says1("p4", "menu", "items")).toBe("community.pin,community.tag,community.report,community.mute,community.block");
    expect(card("p4").textContent).not.toContain("community.tagged");
  });

  it("nor for an Amen on another post", async () => {
    at.mine = [mine({ responses: { posts: { p7: ["amen"] }, replies: {} } }), mine({ responses: { posts: { p7: ["amen"], p2: ["glory"] }, replies: {} } })];
    await open();
    fromNow();
    at.again();
    await settle();
    expect(at.drawn).toEqual(["p2"]);
  });

  it("an open thread has the reader's own among its replies, and what comes of them while it is open", async () => {
    at.replies = [reply("r1"), reply("r2")];
    at.mine = [mine({ replyIds: ["r1"], reactions: { posts: {}, replies: { r2: 1 } } }), mine({ replyIds: ["r1", "r2"], reactions: { posts: {}, replies: {} } })];
    await open();
    wears(inside("p1", "button").find((b) => b.getAttribute("aria-controls")?.endsWith("-replies"))!).onClick!({});
    await settle();
    const own = () => inside("p1", "replymenu").map((e) => `${e.getAttribute("data-replyid")} ${e.getAttribute("data-mine")}`);
    const likes = () => inside("p1", "like").flatMap((e) => (e.getAttribute("data-replyid") ? [`${e.getAttribute("data-replyid")} ${e.getAttribute("data-mine")}`] : []));
    expect(own()).toEqual(["r1 true", "r2 false"]);
    expect(likes()).toEqual(["r1 null", "r2 1"]);
    fromNow();
    at.again();
    await settle();
    expect(own()).toEqual(["r1 true", "r2 true"]);
    expect(likes()).toEqual(["r1 null", "r2 null"]);
    expect(at.drawn).toEqual(["p1"]);
  });

  it("and keeps what is the reader's when it could not be read again", async () => {
    at.mine = [mine({ postIds: ["p3"], reactions: { posts: { p5: 1 }, replies: {} } }), null];
    await open();
    expect(says1("p5", "like", "mine")).toBe("1");
    fromNow();
    at.again();
    await settle();
    expect(at.drawn).toEqual([]);
    expect(says1("p5", "like", "mine")).toBe("1");
    expect(says1("p3", "menu", "items")).toBe("common.edit,community.delete");
  });
});

describe("All's list is put aside, not thrown away", () => {
  it("for Ask a Priest: it stands out of sight as it was, and is there again with no card built or drawn", async () => {
    at.questions = [post("q1", { category: "question" }), post("p2", { category: "question" })];
    await open();
    const all = cards();
    expect(all).toHaveLength(12);
    fromNow();
    at.choose("questions");
    await settle();
    expect(seen()).toEqual(["q1", "p2"]);
    expect(at.built).toEqual(["q1", "p2"]);
    // A post that is in both is found where it is seen.
    expect(hidden(card("p2"))).toBe(false);
    fromNow();
    at.choose("all");
    await settle();
    expect(cards().length === all.length && cards().every((c, i) => c === all[i])).toBe(true);
    expect(seen()).toEqual(all.map((c) => c.getAttribute("id")!.slice(5)));
    expect([at.drawn, at.built]).toEqual([[], []]);
  });

  it("for a kind: the others stand out of sight, and the hairlines are between those that are seen", async () => {
    at.feed = many(12, (i) => ({ kind: i % 2 ? "discussion" : "scripture" }));
    await open();
    const all = cards();
    fromNow();
    at.choose("scripture");
    await settle();
    expect(seen()).toEqual(["p2", "p4", "p6", "p8", "p10", "p12"]);
    expect(page.all().filter((e) => e.tagName === "HR" && !hidden(e))).toHaveLength(5);
    expect(at.built).toEqual([]);
    // Two come onto the first screen, where a post is drawn whole.
    expect(at.drawn).toEqual(["p10", "p12"]);
    at.choose("father");
    await settle();
    expect(seen()).toEqual([]);
    expect(page.textContent).toContain("community.filterEmpty");
    at.choose("all");
    await settle();
    expect(cards().length === all.length && cards().every((c, i) => c === all[i])).toBe(true);
    expect(seen()).toHaveLength(12);
    expect(page.textContent).not.toContain("community.filterEmpty");
    expect(at.built).toEqual([]);
  });

  it("and is not drawn at all for a reader who has come for Ask a Priest, until they look", async () => {
    at.questions = [post("q1", { category: "question" })];
    Object.assign(window.location, { hash: ASK_HASH });
    let letGo = () => {};
    at.feedHeld = new Promise((resolve) => (letGo = resolve));
    await open();
    letGo();
    await settle();
    expect(seen()).toEqual(["q1"]);
    expect(cards()).toHaveLength(1);
    at.choose("all");
    await settle();
    expect(seen()).toHaveLength(12);
  });
});

describe("the posts of the first screens come first", () => {
  /** The page has come by a switch, and its idle moments are the test's to give. */
  const busy = () => {
    const idle: (() => void)[] = [];
    pageOpened();
    Object.assign(window, { requestIdleCallback: (run: () => void) => idle.push(run), cancelIdleCallback() {} });
    return idle;
  };
  const room = () => page.all().filter((e) => e.hasAttribute("data-posts-rest"));

  it("with the room of the rest held, and the rest in an idle moment, with none of the first drawn again", async () => {
    const idle = busy();
    await open();
    expect(seen()).toEqual(many(8).map((p) => p.id));
    expect(room()).toHaveLength(1);
    const first = cards();
    fromNow();
    expect(idle).toHaveLength(1);
    idle[0]();
    await settle();
    expect(seen()).toHaveLength(12);
    expect(room()).toEqual([]);
    expect(first.every((c, i) => c === cards()[i])).toBe(true);
    expect(at.drawn).toEqual(["p9", "p10", "p11", "p12"]);
  });

  it("but all of them at once for a link to one further down", async () => {
    const idle = busy();
    const linked = "00000000-0000-4000-8000-000000000011";
    at.feed = many(12, (i) => (i === 11 ? { id: linked } : {}));
    Object.assign(window.location, { hash: `#post-${linked}` });
    await open();
    expect(seen()).toHaveLength(12);
    expect(room()).toEqual([]);
    expect(idle.length).toBeLessThan(2);
  });

  it("and for a kind, in which the first may be further down; All after it throws none of them away", async () => {
    busy();
    at.feed = many(12, (i) => ({ kind: i > 8 ? "scripture" : "discussion" }));
    await open();
    at.choose("scripture");
    await settle();
    expect(seen()).toEqual(["p9", "p10", "p11", "p12"]);
    fromNow();
    at.choose("all");
    await settle();
    expect(seen()).toHaveLength(12);
    expect(at.built).toEqual([]);
  });

  it("nobody waits to be told that a list is empty, and a short one holds no room", async () => {
    busy();
    at.feed = many(8);
    await open();
    expect(seen()).toHaveLength(8);
    expect(room()).toEqual([]);
    at.choose("father");
    await settle();
    expect(page.textContent).toContain("community.filterEmpty");
  });
});

// A post as it is sent, and as it stands in the feed the moment the server has it (2.1, his note 45).
//
// What a reader would notice if this broke: a post that comes into the feed a moment late, or changes as the next read
// arrives; a shared line printed with a source it does not have; or a refusal that says nothing of its reason.

import { describe, expect, it } from "vitest";

import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";
import type { MyProfile } from "@/lib/profile/publicProfile";

import { postInput, postRefusalKey, postWriter, sentPost } from "../newPost";
import type { PostDraft } from "../leftWords";

import { en, uuid } from "./drawn";

const AT = Date.UTC(2027, 0, 2, 12);
const draft = (over: Partial<PostDraft> = {}): PostDraft => ({ id: "d1", group: null, kind: "discussion", title: " A title ", body: " A few words.\n", chapter: null, line: null, at: AT, ...over });
const verse = { id: "l1", addedAt: 1, kind: "scripture", book: "john", chapter: 1, verse: 5, reference: "John 1:5", text: "And the light shineth in darkness; and the darkness comprehended it not." } as FlorilegiumItem;
const prayer = { id: uuid(7), title: "For Anna", for_whom: "Anna", intention: "Her health.", status: "active", banner: null } as never;
const me = postWriter({ name: "The reader", avatar: null }, null, false);

describe("what is sent", () => {
  it("a discussion: its own words, tidied, and where it goes", () => {
    expect(postInput(draft(), null)).toEqual({ kind: "discussion", title: "A title", body: "A few words.", category: null, chapterRef: null, groupId: null, campaignId: null });
    expect(postInput(draft({ title: "  ", group: "g1", chapter: "john/3" }), null)).toMatchObject({ title: null, groupId: "g1", chapterRef: "john/3" });
  });

  it("a question: as a question, and about the chapter it was asked from", () => {
    expect(postInput(draft({ kind: "question" }), null)).toMatchObject({ kind: "discussion", category: "question", chapterRef: null });
    expect(postInput(draft({ kind: "question", chapter: "john/3" }), null)).toMatchObject({ category: "question", chapterRef: "john/3" });
  });

  it("a line: where it is from, and never its words, which the server writes from Purify's own library", () => {
    const sent = postInput(draft({ kind: "share", body: "" }), verse)!;
    expect(sent).toMatchObject({ kind: "scripture", book: "john", chapter: 1, verse: 5, body: null });
    expect(JSON.stringify(sent)).not.toContain("light shineth");
    expect(postInput(draft({ kind: "share" }), null)).toBeNull();
  });

  it("the writer's own prayer request, by its id alone", () => {
    const sent = postInput(draft({ attached: prayer }), null)!;
    expect(sent.campaignId).toBe(uuid(7));
    expect(JSON.stringify(sent)).not.toMatch(/Anna|health/);
  });
});

describe("what the feed shows at once", () => {
  it("is the post as it was written, under its writer's own name, a moment old", () => {
    expect(sentPost(uuid(1), draft(), null, me, null, AT)).toMatchObject({ id: uuid(1), kind: "discussion", title: "A title", body: "A few words.", author_name: "The reader", created_at: "2027-01-02T12:00:00.000Z", reply_count: 0, like_count: 0, amen_count: 0, pinned_at: null, edited_at: null, category: null });
  });

  it("carries the writer's own marks, as every other post of theirs does", () => {
    const profile = { verified: true, tier: "plus", handle: "the.reader", cosmetics: { decoration: "laurel", nameColor: "gold" }, clergy: { rank: "priest" } } as unknown as MyProfile;
    expect(postWriter({ name: "N", avatar: "a.webp" }, profile, true)).toEqual({ author_name: "N", author_avatar: "a.webp", author_verified: true, author_staff: true, author_mark: "plus", author_handle: "the.reader", author_decoration: "laurel", author_name_color: "gold", author_clergy: "priest" });
    // A rank that was never said is still the clergy's mark.
    expect(postWriter({ name: "N", avatar: null }, { ...profile, clergy: {} } as MyProfile, false).author_clergy).toBe("clergy");
  });

  it("shows what the word filter leaves, as everyone else sees it", () => {
    expect(sentPost(uuid(1), draft(), null, me, { title: "A ****", body: "A few ****." }, AT)).toMatchObject({ title: "A ****", body: "A few ****." });
  });

  it("a line with its source and the way to it, and the reader's words beside it", () => {
    expect(sentPost(uuid(1), draft({ kind: "share" }), verse, me, null, AT)).toMatchObject({ kind: "scripture", title: null, body: "A few words.", quote_text: verse.text, quote_href: "/bible/john/1", quote_source: expect.stringContaining("John 1:5") });
  });

  it("the prayer request it carries, but not one that still waits for a moderator", () => {
    expect(sentPost(uuid(1), draft({ attached: prayer }), null, me, null, AT).campaign).toMatchObject({ id: uuid(7), title: "For Anna" });
    expect(sentPost(uuid(1), draft({ attached: { ...(prayer as object), status: "held" } as never }), null, me, null, AT)).not.toHaveProperty("campaign");
  });
});

describe("a post that was refused", () => {
  const CODES = ["unreached", "campaign_not_yours", "campaign_in_circle", "campaign_attach_not_ready", "duplicate", "too_many_links", "too_many_mentions", "slow_down_new", "slow_down"];

  it("says why, each reason in words of its own that every reader can read", () => {
    for (const code of CODES) expect(en[postRefusalKey({ code }, false)], code).toBeTruthy();
    expect(new Set(CODES.map((code) => postRefusalKey({ code }, false))).size).toBe(7);
    // Where the connection is gone, the website never said no.
    expect(en[postRefusalKey({ code: "unreached" }, false)]).not.toBe(en["community.postFailed"]);
  });

  it("and where the website gives no reason, says what its number means", () => {
    expect(postRefusalKey({ status: 401 }, false)).toBe("community.signInToPost");
    expect(postRefusalKey({ status: 429 }, false)).toBe("community.err.slowDown");
    expect(postRefusalKey({ status: 400 }, true)).toBe("community.untraceableLine");
    expect(postRefusalKey({ status: 400 }, false)).toBe("community.postFailed");
    expect(postRefusalKey({}, false)).toBe("community.postFailed");
    for (const key of ["community.signInToPost", "community.untraceableLine", "community.postFailed"]) expect(en[key]).toBeTruthy();
  });
});

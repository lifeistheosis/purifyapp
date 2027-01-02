// What a reader has just changed in a post, held over the feed until the feed says so itself (../patches.ts). What they
// would notice if this broke: an edit saved on the post's page and the old words in its card on the way back, or a count
// that stays at what it was.

import { describe, expect, it } from "vitest";

import { patched, type PostPatch } from "../patches";
import { aPost } from "./drawn";

const AT = "2026-10-02T12:00:00.000Z";
const EDIT: PostPatch = { saved: { title: "New", body: "After.", edited_at: AT } };

describe("a post with what its reader changed", () => {
  it("is the post itself while nobody changed it", () => {
    const post = aPost();
    expect(patched(post, undefined)).toBe(post);
  });

  it("is one new post until it is changed again, so its card is drawn again only for its own change", () => {
    const post = aPost();
    const out = patched(post, EDIT);
    expect(out).not.toBe(post);
    expect(patched(post, EDIT)).toBe(out);
    expect(patched(post, { ...EDIT, pin: AT })).not.toBe(out);
  });

  it("has the words that were saved, until the feed brings that edit or a later one", () => {
    const shown = (edited_at: string | null) => patched(aPost({ title: "Old", body: "As read.", edited_at }), EDIT);
    expect([shown(null).title, shown(null).body, shown(null).edited_at]).toEqual(["New", "After.", AT]);
    expect(shown("2026-10-02T11:00:00+00:00").body).toBe("After.");
    // The same moment, as the database writes it.
    expect(shown("2026-10-02T12:00:00+00:00").body).toBe("As read.");
    expect(shown("2026-10-02T12:05:00+00:00").body).toBe("As read.");
  });

  it("is pinned and unpinned as the moderator just had it", () => {
    expect(patched(aPost(), { pin: AT }).pinned_at).toBe(AT);
    expect(patched(aPost({ pinned_at: AT }), { pin: null }).pinned_at).toBeNull();
  });

  it("has the count of its open thread, until the feed has counted for itself", () => {
    const replies = { n: 4, fed: 3 };
    expect(patched(aPost({ reply_count: 3 }), { replies }).reply_count).toBe(4);
    expect(patched(aPost({ reply_count: 5 }), { replies }).reply_count).toBe(5);
  });

  it("is a placeholder once its writer took it down and others had answered", () => {
    expect(patched(aPost({ reply_count: 2 }), { withdrawn: true }).removed_by_author).toBe(true);
  });
});

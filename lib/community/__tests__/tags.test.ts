import { describe, expect, it } from "vitest";

import { MAX_TAGS, isPostId, readTags, taggedIds, withTag } from "../tags";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const C = "33333333-3333-4333-8333-333333333333";

describe("Community tags (his word, 2026-12-09: Tag a post for Claude)", () => {
  it("knows a post id from anything else", () => {
    expect(isPostId(A)).toBe(true);
    expect(isPostId("not-a-uuid")).toBe(false);
    expect(isPostId(42)).toBe(false);
  });

  it("reads a missing or broken row as no tags, never an error", () => {
    expect(readTags(null)).toEqual([]);
    expect(readTags("nonsense")).toEqual([]);
    expect(readTags({ tags: "no" })).toEqual([]);
  });

  it("keeps tags newest first, drops what is not a tag, and counts a post once", () => {
    const got = readTags({
      tags: [
        { postId: A, taggedAt: "2026-12-09T10:00:00.000Z" },
        { postId: "bad", taggedAt: "2026-12-09T11:00:00.000Z" },
        { postId: B, taggedAt: "not a date" },
        { postId: A.toUpperCase(), taggedAt: "2026-12-08T10:00:00.000Z" },
        { postId: C, taggedAt: "2026-12-09T12:00:00.000Z" },
      ],
    });
    expect(got).toEqual([
      { postId: C, taggedAt: "2026-12-09T12:00:00.000Z" },
      { postId: A, taggedAt: "2026-12-09T10:00:00.000Z" },
    ]);
  });

  it("tags a post first and untags it, leaving the caller's list alone", () => {
    const list = readTags({ tags: [{ postId: A, taggedAt: "2026-12-08T10:00:00.000Z" }] });
    const tagged = withTag(list, B, true, "2026-12-09T10:00:00.000Z");
    expect(taggedIds(tagged)).toEqual([B, A]);
    expect(taggedIds(list)).toEqual([A]);
    expect(taggedIds(withTag(tagged, A, false, "2026-12-09T11:00:00.000Z"))).toEqual([B]);
    // Tagging again moves it to the top rather than counting it twice.
    expect(taggedIds(withTag(tagged, A, true, "2026-12-09T12:00:00.000Z"))).toEqual([A, B]);
  });

  it("holds the list to its size, the oldest falling off", () => {
    let list = readTags(null);
    for (let i = 0; i < MAX_TAGS + 5; i++) {
      const id = `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
      list = withTag(list, id, true, new Date(Date.UTC(2026, 0, 1) + i * 1000).toISOString());
    }
    expect(list).toHaveLength(MAX_TAGS);
    expect(list[0].postId).toBe(`00000000-0000-4000-8000-${String(MAX_TAGS + 4).padStart(12, "0")}`);
  });
});

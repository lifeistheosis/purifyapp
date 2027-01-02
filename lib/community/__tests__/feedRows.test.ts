import { describe, expect, it } from "vitest";

import { feedRows, purifyCard, purifyOwn } from "../feedRows";
import type { CommunityPost } from "../types";

const post = (id: string, kind: CommunityPost["kind"], over: Partial<CommunityPost> = {}) => ({ id, kind, ...over }) as CommunityPost;
const list = [post("news", "discussion", { pinned_at: "2026-12-05T00:00:00Z" }), post("a", "discussion"), post("b", "scripture"), post("c", "father"), post("d", "scripture")];
const rows = (kind: CommunityPost["kind"] | null) => feedRows(list, kind).map((r) => [r.post.id, r.away, r.place]);

describe("the rows of a list of posts", () => {
  it("are all seen when no kind is chosen, in the list's order", () => {
    expect(rows(null)).toEqual([
      ["news", false, 0],
      ["a", false, 1],
      ["b", false, 2],
      ["c", false, 3],
      ["d", false, 4],
    ]);
  });

  it("stay in the list, out of sight, when they are of another kind", () => {
    // A row out of sight keeps its place in the whole list: its card is handed the same as before and is not drawn again.
    expect(rows("scripture")).toEqual([
      ["news", true, 0],
      ["a", true, 1],
      ["b", false, 0],
      ["c", true, 3],
      ["d", false, 1],
    ]);
  });

  it("never show a day's thread as a post of a kind: it is the day's", () => {
    const days = [post("sylvester", "discussion", { category: "feast" }), post("a", "discussion")];
    expect(feedRows(days, "discussion").map((r) => [r.post.id, r.away])).toEqual([
      ["sylvester", true],
      ["a", false],
    ]);
  });
});

describe("what is Purify's own, over the readers' posts", () => {
  const PIN = { pinned_at: "2026-12-05T00:00:00Z" };
  it("is the saint of the day first, then the announcements in the order they are given", () => {
    const own = [post("news-2", "discussion", PIN), post("saint", "discussion", { ...PIN, category: "feast" }), post("news-1", "discussion", PIN), post("a", "discussion")];
    expect(purifyOwn(own).map((p) => p.id)).toEqual(["saint", "news-2", "news-1"]);
  });
  it("is not a day's thread from another day, which stands in the list on its own date, nor what its writer took down", () => {
    const own = [post("yesterday", "discussion", { category: "feast" }), post("gone", "discussion", { ...PIN, removed_by_author: true })];
    expect(purifyOwn(own)).toEqual([]);
    expect(own.map(purifyCard)).toEqual([true, false]);
  });
});

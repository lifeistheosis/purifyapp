import { describe, expect, it } from "vitest";

import { feedRows } from "../feedRows";
import type { CommunityPost } from "../types";

const post = (id: string, kind: CommunityPost["kind"], over: Partial<CommunityPost> = {}) => ({ id, kind, ...over }) as CommunityPost;
const list = [post("news", "discussion", { pinned_at: "2026-12-05T00:00:00Z" }), post("a", "discussion"), post("b", "scripture"), post("c", "father"), post("d", "scripture")];

describe("the rows of a list of posts", () => {
  it("are all seen when no kind is chosen, in the list's order", () => {
    expect(feedRows(list, null).map((r) => [r.post.id, r.away, r.rule, r.place])).toEqual([
      ["news", false, false, 0],
      ["a", false, false, 1],
      ["b", false, true, 2],
      ["c", false, true, 3],
      ["d", false, true, 4],
    ]);
  });

  it("stay in the list out of sight when they are of another kind, with a hairline only between those seen", () => {
    // A row out of sight keeps its place in the whole list: its card is handed the same as before and is not drawn again.
    expect(feedRows(list, "scripture").map((r) => [r.post.id, r.away, r.rule, r.place])).toEqual([
      ["news", true, false, 0],
      ["a", true, false, 1],
      ["b", false, false, 0],
      ["c", true, false, 3],
      ["d", false, true, 1],
    ]);
  });
});

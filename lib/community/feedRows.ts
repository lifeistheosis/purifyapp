// The rows of a list of posts: which are seen, where each stands among them, and where a hairline is drawn.

import type { CommunityPost } from "./types";

/**
 * Purify's own card in the feed (2.0, his word of 2026-12-05): the saint of the day, or a pinned
 * announcement. It stands on its own edge, so no rule is drawn beside it.
 */
export function purifyCard(post: { pinned_at?: string | null; category?: string | null; removed_by_author?: boolean | null }): boolean {
  return (Boolean(post.pinned_at) || post.category === "feast") && post.removed_by_author !== true;
}

export type FeedRow = {
  post: CommunityPost;
  /** Of another kind than the one chosen: its card stays in the page, out of sight. */
  away: boolean;
  /** A hairline over it, between it and the row seen before it. */
  rule: boolean;
  /** Its place among the rows seen; while it is away, its place in the whole list, so that its card is not drawn again. */
  place: number;
};

/**
 * The rows of a list, all of them, with the posts of other kinds marked away when a `kind` is chosen (Discussion,
 * Scripture, the Fathers). They are put out of sight and not left out: fifty cards were thrown away at each choice and
 * built again at the next.
 */
export function feedRows(posts: readonly CommunityPost[], kind: CommunityPost["kind"] | null): FeedRow[] {
  const rows: FeedRow[] = [];
  let before: CommunityPost | null = null;
  let seen = 0;
  for (const [i, post] of posts.entries()) {
    if (kind !== null && post.kind !== kind) {
      rows.push({ post, away: true, rule: false, place: i });
      continue;
    }
    rows.push({ post, away: false, rule: before !== null && !purifyCard(post) && !purifyCard(before), place: seen });
    before = post;
    seen += 1;
  }
  return rows;
}

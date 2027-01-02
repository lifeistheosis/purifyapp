// The rows of a list of posts: what is Purify's own over them, which posts are seen, and where each stands among them.

import type { FeedFilter } from "./halves";
import type { CommunityPost } from "./types";

/**
 * Purify's own in the feed (2.0, his word of 2026-12-05): the saint of the day, or a pinned announcement. It stands in
 * a group of its own over the readers' posts, never among them as one more card.
 */
export function purifyCard(post: { pinned_at?: string | null; category?: string | null; removed_by_author?: boolean | null }): boolean {
  return (Boolean(post.pinned_at) || post.category === "feast") && post.removed_by_author !== true;
}

/** What is Purify's own today, in the order it is shown: the saint of the day, then the announcements, newest pin first. */
export function purifyOwn(posts: readonly CommunityPost[]): CommunityPost[] {
  const pinned = posts.filter((p) => Boolean(p.pinned_at) && !p.removed_by_author);
  return [...pinned.filter((p) => p.category === "feast"), ...pinned.filter((p) => p.category !== "feast")];
}

/** Whether what is shown under this filter has the post in it. A question stands under Discussion too: it is one. */
export function shownUnder(filter: FeedFilter, post: Pick<CommunityPost, "kind" | "category">): boolean {
  if (filter === "following") return false;
  return filter === "questions" ? post.category === "question" : filter === "all" || post.kind === filter;
}

export type FeedRow = {
  post: CommunityPost;
  /** Of another kind than the one chosen, or Purify's own: its card stays in the page, out of sight. */
  away: boolean;
  /** Its place among the rows seen; while it is away, its place in the whole list, so that its card is not drawn again. */
  place: number;
};

/**
 * The rows of a list, all of them, with the posts of other kinds marked away when a `kind` is chosen (Discussion,
 * Scripture, the Fathers). They are put out of sight and not left out: fifty cards were thrown away at each choice and
 * built again at the next. A day's thread is never a post of a kind: it is the day's.
 */
export function feedRows(posts: readonly CommunityPost[], kind: CommunityPost["kind"] | null): FeedRow[] {
  const rows: FeedRow[] = [];
  let seen = 0;
  for (const [i, post] of posts.entries()) {
    const away = kind !== null && (post.kind !== kind || post.category === "feast");
    rows.push({ post, away, place: away ? i : seen });
    if (!away) seen += 1;
  }
  return rows;
}

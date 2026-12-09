// Tag: the owner marks a Community post for Claude to read and act on.
//
// His word, 2026-12-09: "add a button and call it "Tag". this buttons use will be
// for you to actually read and implement the suggestion. so i tag community posts.
// and when we work on purify you tell me which ones you worked on".
//
// So Tag sits in a post's menu for the owner alone (app/api/community/tags says
// who may), the tagged posts are kept as one list in public.site_settings under
// TAGS_KEY (the panel's other settings live there too, so no migration), and a
// chat reads them, words and all, through app/api/owner/community-tags with the
// owner digest's read-only key (`node scripts/community-tags.mjs`). What a chat
// did about each is written in docs/community-tags.json, by post id alone, so the
// public repository never holds a reader's words.
//
// Pure, so vitest holds it; the routes read and write the row.

export const TAGS_KEY = "community_tags";

/** Enough for a long while of tags; the oldest fall off first. */
export const MAX_TAGS = 500;

export type CommunityTag = {
  /** The post's id (community_posts.id, a uuid). */
  postId: string;
  /** When he tagged it, ISO. */
  taggedAt: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isPostId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

/**
 * The tags kept in the row, newest first: anything that is not a tag is left
 * out, a post tagged twice counts once (its newest tag), and the list is held
 * to MAX_TAGS. A row that is missing or unreadable is no tags, never an error.
 */
export function readTags(value: unknown): CommunityTag[] {
  const raw = Array.isArray(value)
    ? value
    : value && typeof value === "object" && Array.isArray((value as { tags?: unknown }).tags)
      ? (value as { tags: unknown[] }).tags
      : [];
  const seen = new Set<string>();
  const out: CommunityTag[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const { postId, taggedAt } = item as { postId?: unknown; taggedAt?: unknown };
    if (!isPostId(postId) || typeof taggedAt !== "string" || Number.isNaN(Date.parse(taggedAt))) continue;
    const id = postId.toLowerCase();
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ postId: id, taggedAt });
  }
  return out
    .sort((a, b) => (a.taggedAt === b.taggedAt ? 0 : a.taggedAt < b.taggedAt ? 1 : -1))
    .slice(0, MAX_TAGS);
}

/** The list with a post tagged (put first, at `now`) or untagged. The caller's list is left alone. */
export function withTag(list: readonly CommunityTag[], postId: string, tag: boolean, now: string): CommunityTag[] {
  const id = postId.toLowerCase();
  const rest = list.filter((t) => t.postId !== id);
  return (tag ? [{ postId: id, taggedAt: now }, ...rest] : rest).slice(0, MAX_TAGS);
}

/** The post ids alone, for the owner's own Community page. */
export function taggedIds(list: readonly CommunityTag[]): string[] {
  return list.map((t) => t.postId);
}

/**
 * What a reader has just changed in a post, until the feed's next read says so
 * itself (2.1, note 44): an edit saved, a deletion that left a placeholder, a
 * moderator's pin, a thread counted.
 *
 * Kept over the feed and not in a post's card, since a post stands in two
 * places: its card, and its own page. What is done on the page is so in the
 * card on the way back.
 *
 * Pure. A post nobody changed is handed back as it is, and one that was is the
 * same new object until it is changed again, so a card is drawn again only for
 * its own change.
 */

import type { SavedPost } from "./client";
import type { CommunityPost } from "./types";

export type PostPatch = {
  /** What the reader's last edit saved. */
  saved?: SavedPost;
  /** Deleted here after others had replied: "Removed by its author" from now on. */
  withdrawn?: true;
  /** A moderator's own pin or unpin. */
  pin?: string | null;
  /** The thread's own count, and what the feed said when it was counted: once the feed says something else, the feed is the newer. */
  replies?: { n: number; fed: number };
};

export type Patches = Readonly<Record<string, PostPatch>>;

/**
 * A post with what the reader's last edit saved, until the feed brings that
 * edit. Compared as times: the database and the route write the same moment in
 * two forms (…+00:00 and …Z).
 */
function withSaved(post: CommunityPost, saved: SavedPost | undefined): CommunityPost {
  if (!saved?.edited_at) return post;
  const fedAt = post.edited_at ? Date.parse(post.edited_at) : Number.NaN;
  if (fedAt >= Date.parse(saved.edited_at)) return post;
  return { ...post, title: saved.title, body: saved.body, edited_at: saved.edited_at };
}

const made = new WeakMap<CommunityPost, { patch: PostPatch; out: CommunityPost }>();

export function patched(post: CommunityPost, patch: PostPatch | undefined): CommunityPost {
  if (!patch) return post;
  const had = made.get(post);
  if (had && had.patch === patch) return had.out;
  let out = withSaved(post, patch.saved);
  if (patch.pin !== undefined && (out.pinned_at ?? null) !== patch.pin) out = { ...out, pinned_at: patch.pin };
  if (patch.replies && patch.replies.fed === post.reply_count && patch.replies.n !== post.reply_count) out = { ...out, reply_count: patch.replies.n };
  if (patch.withdrawn && !out.removed_by_author) out = { ...out, removed_by_author: true };
  made.set(post, { patch, out });
  return out;
}

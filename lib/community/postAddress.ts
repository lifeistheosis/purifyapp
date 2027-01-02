/**
 * Where one post of Community stands: a page of its own, named by its query
 * (2.1, note 44). `/community?post=<id>`, and `&reply=<id>` when a notice is
 * about one reply in it.
 *
 * The query and not a path, because the apps' static export has no page for a
 * post written after the app was built (components/shop/ProductDetailFromQuery
 * says the same of a piece), and because the feed stays in the page under it:
 * it opens in one piece from what the feed already holds, and Back gives the
 * feed as it was.
 *
 * The older address, `/community#post-<id>`, is the one every push and every
 * app in the stores knows (lib/push/copy.ts). It keeps working for ever:
 * Community turns it into the post's page as it arrives.
 */

const ID = /^[0-9a-f-]{36}$/i;

/** A post, and the reply in it to bring forward. */
export type PostAt = { postId: string; replyId: string | null };

const query = (postId: string, replyId?: string | null) => `?post=${postId}${replyId ? `&reply=${replyId}` : ""}`;

/** The address of a post's page, for a link. */
export function postHref(postId: string, replyId?: string | null): string {
  return `/community${query(postId, replyId)}`;
}

/** The post an address's query names, or null. */
export function postOf(search: { get(name: string): string | null }): PostAt | null {
  const postId = search.get("post") ?? "";
  if (!ID.test(postId)) return null;
  const replyId = search.get("reply") ?? "";
  return { postId, replyId: ID.test(replyId) ? replyId : null };
}

/** The post an older address links to (`#post-<id>`), or null. */
export function postIdOfHash(hash: string): string | null {
  if (!hash.startsWith("#post-")) return null;
  const postId = hash.slice("#post-".length);
  return ID.test(postId) ? postId : null;
}

/**
 * The same address with the post in its query, kept on the path the window
 * is on: `/community/` in the apps, `/community` on the website. A group's
 * thread keeps its hash, so Back goes back to it.
 */
export function postOnPath(pathname: string, postId: string, replyId: string | null, hash = ""): string {
  return `${pathname}${query(postId, replyId)}${hash.startsWith("#group-") ? hash : ""}`;
}

/** An address that links to a post the older way, as its page; any other as it is. */
export function asPostPage(url: string): string {
  const at = url.indexOf("#");
  if (at < 0 || !/^\/community\/?(\?|#|$)/.test(url)) return url;
  const postId = postIdOfHash(url.slice(at));
  return postId ? postHref(postId) : url;
}

/** Anchor id for one reply in a thread, so a notice can bring it forward. */
export function replyAnchorId(replyId: string): string {
  return `reply-${replyId}`;
}

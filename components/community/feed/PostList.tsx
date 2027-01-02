"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

import { feedRows } from "@/lib/community/feedRows";
import type { CommunityPost } from "@/lib/community/types";
import { useRowsNow } from "@/lib/ui/useRowsNow";

/**
 * How many posts are drawn with the page, whole: more than two screens of a
 * phone. The rest come a moment after, in the background.
 */
export const FIRST_SCREEN_POSTS = 8;

/**
 * Posts as cards, 3 steps apart. With a `kind` chosen, the posts of the other
 * kinds are put out of sight where they stand, so choosing one, and All again,
 * builds no card.
 *
 * The posts of its first screens come with it, and the rest a moment after, in
 * the background (lib/ui/useRowsNow.ts): fifty built at once held the page for
 * a quarter of a second, for the two or three a phone shows. All of them at
 * once for a reader who chooses a kind in that moment.
 */
export function PostList({
  posts,
  kind = null,
  empty,
  card,
  fresh = null,
}: {
  posts: readonly CommunityPost[];
  kind?: CommunityPost["kind"] | null;
  /** Said when there is nothing to see in it. */
  empty: string;
  card: (post: CommunityPost, place: number) => ReactNode;
  /** The reader's own, just sent: it comes in (feed.css, post-comes). */
  fresh?: string | null;
}) {
  const rows = feedRows(posts, kind);
  const [all, setAll] = useState(false);
  if (!all && kind !== null) setAll(true);
  const opened = useRowsNow(rows.length, FIRST_SCREEN_POSTS);
  const now = all ? rows.length : opened;
  const none = rows.every((r) => r.away);
  return (
    <>
      {/* Said over the list, whose cards stand out of sight as they were: All again builds none of them. */}
      {none ? <p className="ui-card ui-line text-center">{empty}</p> : null}
      <div className="grid gap-3" data-posts="" hidden={none}>
        {rows.slice(0, now).map(({ post, away, place }) => (
          <div key={post.id} hidden={away} data-fresh={post.id === fresh ? "" : undefined} className="min-w-0">
            {card(post, place)}
          </div>
        ))}
        {/* The room of the rest, held: a card waits at the 280px its rule gives it, 3 steps under the one before. */}
        {now < rows.length ? <div aria-hidden data-posts-rest="" style={{ "--rest": rows.length - now } as CSSProperties} className="h-[calc(var(--rest)*(280px_+_var(--spacing)*3))]" /> : null}
      </div>
    </>
  );
}

/**
 * What another choice stands over, kept as it was: out of sight and still in
 * the page, so the way back to it is at once. All's fifty posts were thrown
 * away for Ask a Priest and built again on the way back, the longest stop in
 * Community. Never drawn before it is first seen.
 */
export function PutAside({ aside, children }: { aside: boolean; children: ReactNode }) {
  const [seen, setSeen] = useState(!aside);
  if (!aside && !seen) setSeen(true);
  return seen || !aside ? <div hidden={aside}>{children}</div> : null;
}

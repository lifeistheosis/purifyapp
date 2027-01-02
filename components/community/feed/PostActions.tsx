"use client";

import { ReactionButtons } from "@/components/community/ReactionButtons";
import { ResponseButtons } from "@/components/community/ResponseButtons";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChatBubble } from "@/components/ui/icons/ChatBubble";
import type { ReactionState } from "@/lib/community/reactions";
import { countsOf, type ResponseKind } from "@/lib/community/responses";
import type { CommunityPost } from "@/lib/community/types";

/**
 * A post's three actions, as icons in one row (the one design: "its actions as
 * icon buttons"): the like, the candle that opens Amen, and the replies. Each
 * is 44 to the finger, and the first one's mark stands on the words' own edge.
 */
export function PostActions({
  post,
  signedIn,
  myReaction,
  myResponses,
  onReplies,
}: {
  post: CommunityPost;
  signedIn: boolean;
  myReaction: ReactionState;
  myResponses: readonly ResponseKind[];
  /** Opens the thread: the post's page, or the answer's field when it is open already. */
  onReplies: () => void;
}) {
  const { tn } = useTranslate();
  const n = post.reply_count;
  return (
    <div className="post-actions relative z-[1] mt-2 flex w-fit items-center">
      {post.removed_by_author ? null : (
        <>
          <ReactionButtons postId={post.id} likeCount={post.like_count} dislikeCount={post.dislike_count} mine={myReaction} canReact={signedIn} />
          <ResponseButtons postId={post.id} counts={countsOf(post)} mine={myResponses} canRespond={signedIn} />
        </>
      )}
      <button type="button" onClick={onReplies} aria-label={tn("community.replyCount", n)} className="post-act tap-press">
        <ChatBubble size={22} />
        {n > 0 ? <span className="tabular-nums">{n}</span> : null}
      </button>
    </div>
  );
}

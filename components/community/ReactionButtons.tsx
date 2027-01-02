"use client";

import { useContext, useState } from "react";

import { SayContext, SignInAskContext } from "@/components/community/feed/contexts";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useLike } from "@/lib/community/marks";
import type { ReactionState } from "@/lib/community/reactions";
import { cn } from "@/lib/cn";

/**
 * Like, on a post or a reply.
 *
 * No dislike button since 2.1: a thumbs-down under a prayer request or a grief
 * post read as rejection (the fifty, 33, his yes of 2026-12-14). Report stays
 * in a post's ··· menu. The server still takes a dislike, so the 1.9 and 2.0
 * apps that send one keep working, and a like pressed over one replaces it.
 *
 * What was pressed is held in lib/community/marks.ts, by the post's id and not
 * by this button: a post stands both in the feed and on its own page, and the
 * two say the same. Every tap shows at once and never waits on the network.
 *
 * Held has to look held (a reader, 2026-09-19: "it doesn't really signify that
 * you liked it, the number just goes up"): the thumb is filled, in the page's
 * full ink, so it reads at a glance and without colour. It fills as it is
 * pressed, in the app's own curve, and only then: a like given another day is
 * simply there. The number beside it turns with the press, and with nothing
 * else (2.1, note 45).
 */
export function ReactionButtons({
  postId,
  replyId,
  likeCount,
  dislikeCount,
  mine,
  canReact,
  size = "post",
}: {
  postId?: string;
  replyId?: string;
  likeCount: number;
  dislikeCount: number;
  /** What this reader already holds, from the authenticated read. */
  mine: ReactionState;
  /** False when signed out: the button is there, and says what it takes. */
  canReact: boolean;
  /** One step smaller under a reply. The reach is 44 either way. */
  size?: "post" | "reply";
}) {
  const { t } = useTranslate();
  const say = useContext(SayContext);
  const signIn = useContext(SignInAskContext);
  const { shown, press } = useLike({ postId, replyId }, { mine, counts: { like: likeCount, dislike: dislikeCount } }, () => say(t("community.reactFailed")));
  // Pressed here, in this visit: the thumb fills as it is given, and never on its own.
  const [pressed, setPressed] = useState(false);
  const [turn, setTurn] = useState<"up" | "down" | null>(null);
  const liked = shown.mine === 1;
  const name = t(liked ? "community.likeRemove" : "community.like");
  return (
    <button
      type="button"
      onClick={() => {
        if (!canReact) return signIn?.(postId);
        setPressed(true);
        setTurn(liked ? "down" : "up");
        press(1);
      }}
      disabled={!canReact && !signIn}
      aria-pressed={liked}
      aria-label={name}
      title={canReact ? name : t("community.signInToReact")}
      data-like=""
      className={cn("post-act tap-press", liked && "text-ink")}
    >
      <ThumbIcon filled={liked} size={size === "reply" ? 19 : 22} arriving={pressed && liked} />
      {/* tabular-nums so the row does not shift as the count changes. No nought beside a thumb nobody has pressed. */}
      {shown.counts.like > 0 ? (
        <span key={shown.counts.like} data-turn={turn ?? undefined} onAnimationEnd={() => setTurn(null)} className="post-count tabular-nums">
          {shown.counts.like}
        </span>
      ) : null}
    </button>
  );
}

/** The app's thumb: an outline at rest and solid when held, so the two differ in shape and not only in tone. */
function ThumbIcon({ filled, size, arriving }: { filled: boolean; size: number; arriving: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-given={arriving ? "" : undefined}
    >
      <path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3z" />
      <path d="M7 10l4.2-7.2a1 1 0 0 1 1.8.3l.5 2.1a3 3 0 0 0 .3.8L15 8h4a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 19H7" />
    </svg>
  );
}

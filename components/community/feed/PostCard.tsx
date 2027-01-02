"use client";

import Link from "next/link";
import { memo, useContext, useId, type MouseEvent } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { ClergySeal } from "@/components/community/ClergySeal";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { postHref } from "@/lib/community/postAddress";
import type { ReactionState } from "@/lib/community/reactions";
import { shortTime } from "@/lib/community/relativeTime";
import type { ResponseKind } from "@/lib/community/responses";
import { askForThread } from "@/lib/community/threadAsk";
import type { CommunityPost } from "@/lib/community/types";

import { PostOpenerContext, StandingContext } from "./contexts";
import { PostMenu } from "./doings";
import { Facts } from "./Facts";
import { PostActions } from "./PostActions";
import { PostWords } from "./PostWords";
import { AuthorButton, WriterName, writerSeed } from "./Writer";

/** What the picture that travels into the post's page is known by (lib/ui/routeMotion.ts). */
export const faceKey = (postId: string) => `face:post-${postId}`;

/** A plain tap or click, which opens the page here; one with a key held, or the wheel, is the browser's own. */
export const plainTap = (e: MouseEvent): boolean => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** When it was written, what it is, and what has happened to it: one quiet line, its facts parted by middle dots. */
export function PostFacts({ post, tagged }: { post: CommunityPost; tagged: boolean }) {
  const { t, locale } = useTranslate();
  const { owner } = useContext(StandingContext);
  const question = post.category === "question";
  const answered = question && (post.clergy_reply_count ?? 0) > 0;
  return (
    <p className="ui-line !leading-[1.3]">
      <Facts
        of={[
          shortTime(post.created_at, locale),
          answered ? (
            // On the words' own line: the seal stands by the middle of them.
            <span className="inline-flex items-center gap-1">
              <ClergySeal mark="clergy" size={14} />
              <span className="self-baseline">{t("community.answeredByClergy")}</span>
            </span>
          ) : question ? (
            t("community.askAPriest")
          ) : null,
          post.edited_at ? t("community.edited") : null,
          owner && tagged ? t("community.tagged") : null,
        ]}
      />
    </p>
  );
}

/**
 * A post in the feed (2.1, note 44: "a cleaner, less laggy, minimal design"):
 * a flat card with the writer's face and name, when it was written, its words
 * across the whole card, and its three actions. The whole card opens the
 * post's own page.
 *
 * It holds nothing but its words. The dialogs, the thread, the fields to edit
 * in and the error lines that stood in each of the fifty are held once, by the
 * screen (./doings.tsx, ./PostPage.tsx), so a card is drawn once and is not
 * touched again until something of its own changes.
 *
 * The link lies over the card and has no children, so the card's own controls
 * stand over it (`relative z-[1]`) and no link holds a button. The writer's
 * face travels into the page that opens.
 */
function PostCardInner({
  post,
  signedIn,
  mine,
  tagged,
  myReaction,
  myResponses,
  whole,
}: {
  post: CommunityPost;
  signedIn: boolean;
  /** The reader's own, from GET /api/community/mine: the feed carries no author id. */
  mine: boolean;
  tagged: boolean;
  myReaction: ReactionState;
  myResponses: readonly ResponseKind[];
  /** Drawn from its first frame: one the first screens show. The rest may wait until they come near. */
  whole: boolean;
}) {
  const { t, locale } = useTranslate();
  const open = useContext(PostOpenerContext);
  const seed = writerSeed(post);
  const removed = post.removed_by_author === true;
  const by = useId();
  return (
    <article data-post={post.id} data-wait={whole ? undefined : ""} className="post-card ui-card relative">
      <Link
        href={postHref(post.id)}
        prefetch={false}
        // Named by what stands in the card: who wrote it, and when. Its words follow as they are read.
        aria-labelledby={by}
        className="post-open absolute inset-0 rounded-[inherit]"
        // The replies are asked for as the finger lands, so they are often there when the page is.
        onPointerDown={() => void askForThread(post.id)}
        onClick={(e) => {
          if (!plainTap(e)) return;
          e.preventDefault();
          open(post);
        }}
      />
      {removed ? (
        <p id={by} className="ui-line">
          <Facts of={[t("community.removedByAuthor"), shortTime(post.created_at, locale)]} />
        </p>
      ) : (
        <header className="flex items-start gap-3">
          <AuthorButton seed={seed} decorative className="hit-44 relative z-[1] shrink-0 rounded-full">
            <span data-carry={faceKey(post.id)} className="block rounded-full">
              <CommunityAvatar name={post.author_name} url={post.author_avatar} size={40} decoration={post.author_decoration} now />
            </span>
          </AuthorButton>
          <div id={by} className="min-w-0 flex-1">
            <WriterName of={post} seed={seed} className="text-body !leading-[1.25]" />
            <PostFacts post={post} tagged={tagged} />
          </div>
          <PostMenu post={post} mine={mine} tagged={tagged} className="z-[1] -me-2 -mt-1 shrink-0" />
        </header>
      )}
      <PostWords post={post} />
      <PostActions post={post} signedIn={signedIn} myReaction={myReaction} myResponses={myResponses} onReplies={() => open(post, true)} />
    </article>
  );
}

/**
 * Memoised: with the feed reconciled on every read, a card whose post, and
 * whose reader's own marks on it, did not change is not drawn again.
 */
export const PostCard = memo(PostCardInner);

/** A post's card while its words are on their way: the same box, a face, two lines and the words. */
export function PostCardWaiting({ lines = 2, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("ui-card", className)}>
      <div className="flex items-center gap-3">
        <Skeleton weight="strong" rounded="rounded-full" className="size-10 shrink-0" />
        <div className="grid flex-1 gap-2">
          <Skeleton weight="strong" rounded="rounded-full" className="h-3.5 w-32" />
          <Skeleton rounded="rounded-full" className="h-3 w-16" />
        </div>
      </div>
      <div className="mt-4 grid gap-2.5">
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} weight="faint" rounded="rounded-full" className={cn("h-3.5", i === lines - 1 ? "w-3/5" : "w-full")} />
        ))}
      </div>
    </div>
  );
}

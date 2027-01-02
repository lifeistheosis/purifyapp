"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { READERS_WORDS } from "@/components/community/readersWords";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SaintIcon } from "@/components/saints/SaintIcon";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { cn } from "@/lib/cn";
import { fetchCommunityPost, type OnePostResult } from "@/lib/community/client";
import { feedDown, keptPost, type OwnMarks } from "@/lib/community/feedMemory";
import { feastHeadline } from "@/lib/community/feastText";
import { postHref, postOf, replyAnchorId, type PostAt } from "@/lib/community/postAddress";
import type { ReactionState } from "@/lib/community/reactions";
import { shortTime } from "@/lib/community/relativeTime";
import type { ResponseKind } from "@/lib/community/responses";
import type { CommunityPost } from "@/lib/community/types";
import { useSaintBrief } from "@/lib/saints/useSaintBrief";
import { goToReadingPlace } from "@/lib/ui/readingPlace";
import { keepPlace, returnToPlace } from "@/lib/ui/returnPlace";
import { untilSettled } from "@/lib/ui/routeMotion";
import { barsInSight } from "@/lib/ui/scrollAway";
import { onRouteCommitted } from "@/lib/ui/scrollReset";

import { StandingContext, type Me } from "./contexts";
import { PostMenu } from "./doings";
import { Facts } from "./Facts";
import { PostActions } from "./PostActions";
import { faceKey, PostCardWaiting, PostFacts } from "./PostCard";
import { overTheField, seenOfThePage } from "./place";
import { PostWords } from "./PostWords";
import { FootBar, ReplyBar } from "./ReplyBar";
import { Replies } from "./Thread";
import { useThread } from "./useThread";
import { AuthorButton, WriterName, writerSeed } from "./Writer";

const NO_KINDS: ResponseKind[] = [];

/** How long the light on a reply a notice was about lasts. */
const LIT_MS = 2800;

/** What the post's page is handed by the screen: who reads, and what is theirs. */
export type PostPageGiven = {
  me: Me;
  /** Whether it is known yet who is reading. */
  known: boolean;
  own: OwnMarks;
  tagged: ReadonlySet<string>;
  onCounted: (postId: string, n: number) => void;
  onChanged: () => void;
  /** Back to the feed: the post was deleted, or is not there. */
  onBack: () => void;
};

/**
 * The place of a post's page, over the feed (2.1, note 44). It reads the
 * address, and puts the feed out of sight in the very frame the page comes in:
 * the browser pictures the two as it does any two pages (lib/ui/
 * routeMotion.ts), so a card opens into its page and Back folds it again, with
 * the feed as it was and where it was.
 */
export function PostPlace({
  underRef,
  find,
  answeringRef,
  onOpen,
  ...given
}: {
  /** What stands under the page: the feed, its head and what is beside it. */
  underRef: RefObject<HTMLDivElement | null>;
  /** The post as the lists hold it, with the reader's own changes. */
  find: (postId: string) => CommunityPost | null;
  /** The reader came for the replies: the page opens at them. */
  answeringRef: RefObject<boolean>;
  /** Which post is open, or none. */
  onOpen: (postId: string | null) => void;
} & PostPageGiven) {
  const at = postOf(useSearchParams());
  const postId = at?.postId ?? null;
  const was = useRef<string | null | undefined>(undefined);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = postId;
    // On the element itself and not by a render: a render begun here would be drawn only after the browser has taken its
    // picture of the page arriving, which would be the feed with the post under it.
    if (underRef.current) underRef.current.hidden = postId !== null;
    // The first draw is the page's own arrival, which the app's way of opening pages has already placed
    // (components/nav/ScrollResetBridge.tsx).
    if (before === undefined || before === postId) return;
    barsInSight();
    if (postId) {
      if (!before) keepPlace();
      if (onRouteCommitted() !== "reset") window.scrollTo(0, 0);
    } else {
      onRouteCommitted();
      window.scrollTo(0, feedDown());
      returnToPlace();
    }
  }, [postId, underRef]);
  useEffect(() => onOpen(postId), [postId, onOpen]);

  // A post the feed does not hold: an older one, from a notice, a profile or a shared link. Asked for again when the
  // reader taps Try again, and by itself once the connection is back.
  const held = postId ? (find(postId) ?? keptPost(postId)) : null;
  const [asked, setAsked] = useState<Readonly<Record<string, OnePostResult>>>({});
  const missing = postId !== null && held === null && !(postId in asked);
  useEffect(() => {
    if (!postId || !missing) return;
    let alive = true;
    void fetchCommunityPost(postId).then((found) => {
      if (alive) setAsked((all) => ({ ...all, [postId]: found }));
    });
    return () => {
      alive = false;
    };
  }, [postId, missing]);
  const answer = postId ? asked[postId] : undefined;
  const unreached = held === null && answer?.state === "unreached";
  // Asked again behind its card (Updates 93, 94): the answer stands until another comes.
  const again = useCallback(() => {
    if (postId) void fetchCommunityPost(postId).then((found) => setAsked((all) => ({ ...all, [postId]: found })));
  }, [postId]);
  useEffect(() => {
    if (!unreached) return;
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, [unreached, again]);

  if (!at) return null;
  return (
    <PostPage
      key={at.postId}
      at={at}
      post={held ?? (answer?.state === "ok" ? answer.post : null)}
      missing={held || !answer || answer.state === "ok" ? null : answer.state}
      onAgain={again}
      answeringRef={answeringRef}
      {...given}
    />
  );
}

/** One post, whole, with its replies under it and the field to answer in. */
function PostPage({
  at,
  post,
  missing,
  onAgain,
  answeringRef,
  ...given
}: {
  at: PostAt;
  /** Null while it is asked for, and when it is not there. */
  post: CommunityPost | null;
  /** Why there is none, once that is known: it is gone, or the server was not reached. */
  missing: "gone" | "unreached" | null;
  onAgain: () => void;
  answeringRef: RefObject<boolean>;
} & PostPageGiven) {
  const { t } = useTranslate();
  return (
    <div data-post-page={at.postId} className="post-page mx-auto flex w-full max-w-[680px] flex-col px-5">
      {/* The website's way back: the apps have theirs in the bar at the top. */}
      <button type="button" onClick={given.onBack} className="post-back ui-quiet ui-small hit-44 mb-4 self-start">
        <ChevronLeft size={16} className="-ms-1 rtl:-scale-x-100" />
        {t("community.title")}
      </button>
      {post ? (
        <OnePost at={at} post={post} answeringRef={answeringRef} {...given} />
      ) : missing ? (
        <div className="ui-card text-center" role="status">
          <p className="ui-text">{t(missing === "gone" ? "community.postGone" : "community.loadFailed")}</p>
          {missing === "gone" ? (
            <button type="button" onClick={given.onBack} className="ui-quiet mt-4">
              {t("community.conversations")}
            </button>
          ) : (
            <button type="button" onClick={onAgain} className="ui-quiet ui-on mt-4">
              {t("community.tryAgain")}
            </button>
          )}
        </div>
      ) : (
        <div aria-busy aria-label={t("community.gathering")}>
          <PostCardWaiting lines={4} />
        </div>
      )}
    </div>
  );
}

function OnePost({ at, post, answeringRef, me, known, own, tagged, onCounted, onChanged }: { at: PostAt; post: CommunityPost; answeringRef: RefObject<boolean> } & PostPageGiven) {
  const { t, tn } = useTranslate();
  const page = useRef<HTMLElement>(null);
  const replies = useRef<HTMLElement>(null);
  const question = post.category === "question";
  const removed = post.removed_by_author === true;

  const counted = useCallback((n: number) => onCounted(post.id, n), [onCounted, post.id]);
  // The reader's own words come into sight as they are sent, over the field they were written in.
  const shown = useCallback(() => {
    window.requestAnimationFrame(() => overTheField([...(replies.current?.querySelectorAll("[data-pending]") ?? [])].at(-1)));
  }, []);
  const thread = useThread({ postId: post.id, question, me, onCounted: counted, onSent: shown, onChanged });

  // A reader who pressed the replies came for them: the page opens there when they stand below what the screen shows.
  // After the page's own way in, which lands at the top (PostPlace), and in the same frame.
  useLayoutEffect(() => {
    if (!answeringRef.current) return;
    answeringRef.current = false;
    const el = replies.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight * 0.55) el.scrollIntoView({ block: "start", behavior: "instant" });
  }, [answeringRef]);

  // A screen reader and a keyboard start at the page that opened.
  useEffect(() => {
    if (document.activeElement === document.body || document.activeElement?.closest("[data-post]")) page.current?.focus({ preventScroll: true });
  }, []);

  // ── What a notice was about ──────────────────────────────────────────────
  // The reply is brought to the middle of the screen, once the page has come to rest, and is lit for a moment.
  const [lit, setLit] = useState<string | null>(null);
  const { replyId } = at;
  const there = replyId !== null && thread.replies.some((r) => r.id === replyId);
  useEffect(() => {
    if (!there || !replyId) return;
    let off = 0;
    const on = window.setTimeout(() => {
      const el = document.getElementById(replyAnchorId(replyId));
      if (!el) return;
      setLit(replyId);
      goToReadingPlace(el, { band: seenOfThePage() });
      off = window.setTimeout(() => setLit(null), LIT_MS);
    }, untilSettled() + 60);
    return () => {
      window.clearTimeout(on);
      window.clearTimeout(off);
    };
  }, [there, replyId]);

  const myReaction: ReactionState = own.postReactions[post.id] ?? null;
  return (
    <>
      <article ref={page} tabIndex={-1} className="outline-none">
        <PostHead post={post} mine={own.posts.has(post.id)} tagged={tagged.has(post.id)} />
        <PostWords post={post} whole />
        <PostActions
          post={post}
          signedIn={me !== null}
          myReaction={myReaction}
          myResponses={own.postResponses[post.id] ?? NO_KINDS}
          onReplies={() => (me && !removed ? thread.answer(null) : goToReadingPlace(replies.current ?? [], { band: seenOfThePage() }))}
        />
      </article>
      <section ref={replies} aria-label={tn("community.replyCount", post.reply_count)} className="scroll-mt-20 pb-6 pt-8">
        {post.reply_count > 0 ? <h2 className={cn("ui-heading", question && !removed ? "mb-2" : "mb-5")}>{tn("community.replyCount", post.reply_count)}</h2> : null}
        {question && !removed ? <p className="ui-line mb-5">{t("community.askThreadNote")}</p> : null}
        <Replies thread={thread} waiting={post.reply_count} question={question} me={me} own={own} closed={removed} lit={lit} />
      </section>
      <div className="post-end" />
      {/* No new replies under a post its writer deleted: the thread stays to be read (the replies route refuses one). */}
      {removed ? null : me ? (
        <ReplyBar box={thread.box} />
      ) : known ? (
        <FootBar>
          <div className="flex items-center gap-3">
            <p className="ui-line min-w-0 flex-1">{t("community.signInToPost")}</p>
            <Link href={`/signin?next=${encodeURIComponent(postHref(post.id))}`} className="ui-quiet ui-on shrink-0">
              {t("community.signIn")}
            </Link>
          </div>
        </FootBar>
      ) : null}
    </>
  );
}

/** Who wrote it, or the saint the day's thread is about. */
function PostHead({ post, mine, tagged }: { post: CommunityPost; mine: boolean; tagged: boolean }) {
  const { t, locale } = useTranslate();
  if (post.removed_by_author) {
    return (
      <p className="ui-text text-quiet">
        <Facts of={[t("community.removedByAuthor"), shortTime(post.created_at, locale)]} />
      </p>
    );
  }
  if (post.category === "feast") return <FeastHead post={post} mine={mine} tagged={tagged} />;
  const seed = writerSeed(post);
  return (
    <header className="flex items-center gap-3">
      {post.title ? null : <h1 {...READERS_WORDS} className="sr-only">{post.author_name}</h1>}
      <AuthorButton seed={seed} decorative className="hit-44 shrink-0 rounded-full">
        <span data-carry-into={faceKey(post.id)} className="block rounded-full">
          <CommunityAvatar name={post.author_name} url={post.author_avatar} size={48} decoration={post.author_decoration} now />
        </span>
      </AuthorButton>
      <div className="min-w-0 flex-1">
        <WriterName of={post} seed={seed} seal={16} className="text-body !leading-[1.25]" />
        <PostFacts post={post} tagged={tagged} />
      </div>
      <PostMenu post={post} mine={mine} tagged={tagged} className="-me-2 shrink-0 self-start" />
    </header>
  );
}

function FeastHead({ post, mine, tagged }: { post: CommunityPost; mine: boolean; tagged: boolean }) {
  const { t } = useTranslate();
  const { staff } = useContext(StandingContext);
  const brief = useSaintBrief(post.feast_slug);
  const { name, saint } = feastHeadline(post.title);
  const icon = brief?.iconUrl;
  return (
    <header className="flex items-start gap-4" data-feast-plate="">
      <span data-carry-into={icon} className="block shrink-0 overflow-hidden rounded-[14px]">
        <SaintIcon saint={{ name: brief?.name ?? name, iconUrl: icon }} size="md" className="rounded-[14px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="ui-line" data-feast-calendar={staff ? (post.feast_calendar ?? "new") : undefined}>
          <Facts
            of={[
              t(!post.pinned_at ? "community.feastDay" : saint ? "today.saintEyebrow" : "community.feastToday"),
              staff ? t(post.feast_calendar === "old" ? "settings.churchOldCalendar" : "settings.churchNewCalendar") : null,
            ]}
          />
        </p>
        <h1 dir="auto" className="ui-heading by-picture mt-0.5">
          {name}
        </h1>
        {post.feast_slug ? (
          <Link href={`/saints/${post.feast_slug}`} className="ui-quiet ui-small hit-44 mt-3">
            {t("shop.readTheLife")}
          </Link>
        ) : null}
      </div>
      <PostMenu post={post} mine={mine} tagged={tagged} className="-me-2 shrink-0" />
    </header>
  );
}

"use client";

import Link from "next/link";
import { useMemo } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Skeleton } from "@/components/ui/Skeleton";
import { tabsWithClergy } from "@/lib/community/clergyActive";
import { purifyOwn } from "@/lib/community/feedRows";
import { feedSliders, feedTabs, type FeedFilter } from "@/lib/community/halves";
import type { PostWriter } from "@/lib/community/newPost";
import type { CommunityPost } from "@/lib/community/types";
import type { MyProfile } from "@/lib/profile/publicProfile";

import { Composer } from "./Composer";
import type { Me } from "./contexts";
import { FeedChips } from "./FeedChips";
import { PostCardWaiting } from "./PostCard";
import { PostList, PutAside } from "./PostList";
import { FeastRow, PurifyRows, QueueRow } from "./PurifyRows";
import type { useFeed } from "./useFeed";

/** The hash that leaves a group's thread for everyone's conversations. */
const CONVERSATIONS_HASH = "#conversations";

/**
 * Talk together (2.1, note 44: "full community section revamp. a cleaner, less
 * laggy, minimal design"). Down the page: the field to write from, what is
 * shown, Purify's own in one small group, and the readers' posts, each a card
 * of its own. A post opens on its own page (./PostPage.tsx).
 */
export function TalkTogether({
  me,
  known,
  profile,
  writer,
  onAvatar,
  onProfile,
  groupId,
  feed,
  all,
  other,
  card,
  filter,
  onFilter,
  stands,
  clergyActive,
  about,
  onAboutHeard,
  onPosted,
  fresh,
  giftSent,
}: {
  me: Me;
  /** Whether it is known yet who is reading. */
  known: boolean;
  /** The reader's own profile: null until it is read. */
  profile: MyProfile | null;
  /** The reader as a post of theirs shows them; null while signed out. */
  writer: PostWriter | null;
  onAvatar: (url: string) => void;
  /** Opens the reader's own profile. */
  onProfile: (profile: MyProfile) => void;
  groupId: string | null;
  feed: ReturnType<typeof useFeed>;
  /** The feed's posts as they are shown: pinned first, the reader's own changes in them. */
  all: readonly CommunityPost[];
  /** The same of the list that is on beside All: Following's, or Ask a Priest's. */
  other: readonly CommunityPost[];
  card: (post: CommunityPost, place: number) => React.ReactNode;
  filter: FeedFilter;
  onFilter: (next: FeedFilter) => void;
  /** Ask a Priest has someone to ask. */
  stands: boolean;
  /** How many of the verified clergy answered lately; null when that is not known. */
  clergyActive: number | null;
  /** The chapter a reader came from to start a conversation about it, until the writing page has opened on it. */
  about: string | null;
  onAboutHeard: () => void;
  /** They have posted, and it stands in the feed from now on. */
  onPosted: (post: CommunityPost) => void;
  /** The post they have just sent, while it comes in. */
  fresh: string | null;
  /** They are back from giving Plus. */
  giftSent: boolean;
}) {
  const { t } = useTranslate();
  const inGroup = groupId !== null;
  const signedIn = me !== null;
  const filters = useMemo(() => [...tabsWithClergy(feedTabs(inGroup), stands), ...feedSliders({ signedIn, inGroup })], [inGroup, stands, signedIn]);

  // Following and Ask a Priest are lists of their own; a kind is All's list with the other kinds left out.
  const ownList = filter === "following" || filter === "questions";
  const kind = filter === "all" || ownList ? null : filter;
  const purify = useMemo(() => purifyOwn(all), [all]);
  const readers = useMemo(() => all.filter((p) => !purify.includes(p)), [all, purify]);

  const { result } = feed;
  if (result?.state === "dark") {
    return (
      <div className="ui-card text-center">
        <p className="ui-heading">{t("community.openingSoon")}</p>
        <p className="ui-line mx-auto mt-2 max-w-[400px]">{t("community.openingSoonBody")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {/* A group thread says whose it is, and offers the way back out. Without this the reader has a feed that looks like
          the global one but is not, and no way to tell. */}
      {inGroup ? (
        <div className="ui-group">
          <a href={CONVERSATIONS_HASH} className="ui-row">
            <span className="ui-words">
              {t("community.groupThreadHeading")}
              <small>{t("community.allConversations")}</small>
            </span>
            <ChevronRight size={16} className="rtl:-scale-x-100" />
          </a>
        </div>
      ) : null}

      {known && me && writer ? (
        <Composer
          key={groupId ?? "all"}
          me={me}
          writer={writer}
          groupId={groupId}
          onOpenProfile={profile ? () => onProfile(profile) : undefined}
          onPosted={onPosted}
          onAvatarChanged={onAvatar}
          about={about}
          onAboutHeard={onAboutHeard}
          asking={filter === "questions"}
        />
      ) : known ? (
        <div className="flex min-h-[52px] items-center gap-3 rounded-[14px] bg-fill py-1 pe-1 ps-4">
          <p className="ui-line min-w-0 flex-1">{t("community.signInToPost")}</p>
          <Link href="/signin?next=/community" className="ui-quiet ui-on shrink-0">
            {t("community.signIn")}
          </Link>
        </div>
      ) : (
        // The sign-in is still being read. The field holds its place, so what follows does not start at the top of the
        // screen and get pushed down a moment later (filmed 2026-10-05: the page arrived in four steps).
        <div aria-hidden className="min-h-[52px] rounded-[14px] bg-fill" />
      )}

      <FeedChips filters={filters} filter={filter} onFilter={onFilter} />

      {/* Who answers here, said where the questions are (the fifty, 32). */}
      {filter === "questions" && clergyActive ? (
        <p data-clergy-active="" className="ui-line">
          {t("community.clergyActive", { count: clergyActive })}
        </p>
      ) : null}

      {giftSent ? (
        <p role="status" className="ui-card ui-text">
          {t("community.giftSent")}
        </p>
      ) : null}

      {result === undefined ? (
        <FeedWaiting />
      ) : result.state === "error" ? (
        <Unreached offline={Boolean(result.unreached)} tries={feed.tries} onRetry={feed.retry} />
      ) : (
        <>
          {/* Not drawn while it has no row: an empty box here is a row of the page, and puts what follows a gap lower. */}
          {purify.length > 0 || (feed.queue && !inGroup) ? (
            <PutAside aside={filter !== "all"}>
              <PurifyRows posts={purify}>{feed.queue && !inGroup ? <QueueRow waiting={feed.standing.waiting} /> : null}</PurifyRows>
            </PutAside>
          ) : null}
          {result.posts.length === 0 ? (
            <div className="ui-card text-center">
              <p className="ui-heading">{t("community.quietHere")}</p>
              <p className="ui-line mt-1">{t("community.quietHereBody")}</p>
            </div>
          ) : (
            <>
              {/* Following's list, or Ask a Priest's, while it is on. */}
              {!ownList ? null : (filter === "following" ? feed.following : feed.questions) === undefined ? (
                <FeedWaiting posts={2} />
              ) : (
                <PostList key={filter} posts={other} empty={t(filter === "following" ? "community.followingEmpty" : "community.questionsEmpty")} card={card} fresh={fresh} />
              )}
              <PutAside aside={ownList}>
                <PostList posts={readers} kind={kind} empty={t(kind ? "community.filterEmpty" : "community.quietHereBody")} card={card} fresh={fresh} />
              </PutAside>
            </>
          )}
        </>
      )}

      {/* Beside the feed on a wide screen, under it otherwise. */}
      {result !== undefined ? <p className="ui-caption mt-5 text-center lg:hidden">{t("community.houseRules")}</p> : null}
    </div>
  );
}

/** One of a list's rows: a reader's post, or a day's thread from another day, which is Purify's and looks it. */
export function asRow(post: CommunityPost, card: React.ReactNode): React.ReactNode {
  return post.category === "feast" && !post.removed_by_author ? (
    <div className="ui-group">
      <FeastRow post={post} />
    </div>
  ) : (
    card
  );
}

/**
 * The feed is fetched on the device, so a route's loading page never covers
 * this wait. The very boxes that come, rather than a line of text: they say
 * how much is coming and where it will stand. The word "Gathering" is kept as
 * the accessible name.
 */
function FeedWaiting({ posts = 3 }: { posts?: number }) {
  const { t } = useTranslate();
  return (
    <div aria-busy aria-label={t("community.gathering")} className="grid gap-3">
      {posts > 2 ? (
        <div aria-hidden className="ui-group">
          <div className="ui-row">
            <Skeleton weight="strong" rounded="rounded-[10px]" className="size-11" />
            <span className="ui-words !gap-2">
              <Skeleton weight="strong" rounded="rounded-full" className="h-3.5 w-40" />
              <Skeleton rounded="rounded-full" className="h-3 w-24" />
            </span>
          </div>
        </div>
      ) : null}
      {Array.from({ length: posts }, (_, i) => (
        <PostCardWaiting key={i} lines={i % 2 ? 2 : 3} />
      ))}
    </div>
  );
}

/**
 * The feed could not be read. It says so, and offers the way out: the empty
 * state here would tell the reader the community is quiet when in fact we
 * could not reach it.
 */
function Unreached({ offline, tries, onRetry }: { offline: boolean; tries: number; onRetry: () => void }) {
  const { t } = useTranslate();
  return (
    <div className="ui-card text-center">
      <p className="ui-heading">{t("community.loadFailed")}</p>
      <button type="button" onClick={onRetry} className="ui-quiet ui-on mt-4">
        {t("community.tryAgain")}
      </button>
      {/* With no connection, Try again says why nothing came, under the button so nothing above it moves, and again at
          each tap; the feed loads by itself once the connection is back (useWhileSeen, "online"). Its place is held from
          the card's first frame, by the same words unseen, so they come into it and nothing below moves (Gate 4, Updates
          93). The live region stands from the first frame too, so each tap's words are heard as they come. */}
      {offline ? (
        <p role="status" data-feed-unreached="" className="ui-line mt-3 grid">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1">
            {t("auth.noSignal")}
          </span>
          {tries > 0 ? (
            <span key={tries} className="rise-in col-start-1 row-start-1">
              {t("auth.noSignal")}
            </span>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

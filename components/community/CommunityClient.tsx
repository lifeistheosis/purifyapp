"use client";

import Link from "next/link";
import { createContext, memo, use, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";

import type { User } from "@supabase/supabase-js";

import { ActionMenu, type ActionMenuItem } from "@/components/community/ActionMenu";
import { ReplyMenu } from "@/components/community/ReplyMenu";
import { MentionField, REPLY_SIZE } from "@/components/community/MentionField";
import { EditWords } from "@/components/community/EditWords";
import { CommunityAvatar as Avatar } from "@/components/community/CommunityAvatar";
import { CommunityBell } from "@/components/community/CommunityBell";
import { CommunityHead } from "@/components/community/CommunityHead";
import { ComposePage, type ComposeRequest } from "@/components/community/ComposePage";
import { FeastPlate } from "@/components/community/FeastPlate";
import { FeedTabs } from "@/components/community/FeedTabs";
import { MyProfileCard, PlusProfileNudge } from "@/components/community/CommunitySide";
import { PrayTogether } from "@/components/community/PrayTogether";
import type { CommunityNotification } from "@/lib/community/inbox";
import { feastShownTo } from "@/lib/community/feastText";
import { feedRows } from "@/lib/community/feedRows";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { notificationTarget } from "@/lib/community/notificationTarget";
import { ProfileHoverCard, type HoverTarget } from "@/components/community/profile/ProfileHoverCard";
import { ProfileViewer } from "@/components/community/profile/ProfileViewer";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import {
  ASK_HASH,
  feedSliders,
  feedTabs,
  halfFromHash,
  halfShown,
  hashForHalf,
  prayDoor,
  type CommunityHalf,
  type FeedFilter,
} from "@/lib/community/halves";
import { tabsWithClergy } from "@/lib/community/clergyActive";
import { useClergyActive } from "./useClergyActive";
import { useCampaignsAnswerForSwitch } from "@/lib/campaigns/useCampaignsOpen";
import { PostCampaignCard } from "@/components/community/PostCampaignCard";
import { runningCampaign } from "@/lib/community/runningCampaign";
import {
  addReply,
  deleteCommunityPost,
  deleteCommunityReply,
  editCommunityPost,
  editCommunityReply,
  type SavedPost,
  fetchMyCommunityIds,
  fetchModWaiting,
  blockCommunityAuthor,
  muteCommunityAuthor,
  pinCommunityPost,
  tagCommunityPost,
  reportCommunityItem,
  fetchCommunityPost,
  fetchCommunityPosts,
  type PostsResult,
  fetchReplies,
  uploadAvatar,
} from "@/lib/community/client";
import {
  POST_KIND_KEYS,
  timeAgo,
  type CommunityPost,
  type CommunityReply,
} from "@/lib/community/types";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { resolveUser } from "@/lib/supabase/resolveUser";
import { cn } from "@/lib/cn";
import { enterSends, tidyReply, typingByTouch } from "@/lib/community/replyWords";
import { sortPinnedFirst } from "@/lib/community/pinning";
import { readableCount } from "@/lib/community/withdrawn";
import { reconcilePosts, sameEntries, sameLists, sameMembers } from "@/lib/community/reconcile";
import { ReactionButtons } from "@/components/community/ReactionButtons";
import { ResponseButtons } from "@/components/community/ResponseButtons";
import { ClergySeal } from "@/components/community/ClergySeal";
import { SupporterMarkButton } from "@/components/community/SupporterMarkButton";
import type { ReactionState } from "@/lib/community/reactions";
import { countsOf, type ResponseKind } from "@/lib/community/responses";
import { validChapterRef } from "@/lib/community/chapterRef";
import type { AuthorMark } from "@/lib/community/authorMark";
import { composeOpening, type ComposeWay } from "@/lib/community/compose";
import { nameColorClass } from "@/lib/profile/nameColor";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { Book } from "@/components/ui/icons/Book";
import { Cross as CrossIcon } from "@/components/ui/icons/Cross";
import { Share } from "@/components/ui/icons/Share";
import { PurifyMark } from "@/components/ui/PurifyMark";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageCropSheet } from "@/components/profile/ImageCropSheet";
import { SymbolText } from "@/components/community/SymbolText";
import { isLink, splitLinks } from "@/lib/community/links";
import { splitMentions } from "@/lib/community/mentions";
import { prefetchProfile } from "@/lib/profile/cache";
import { fetchMyProfile, syncCalendar } from "@/lib/profile/client";
import { announcePicture, ownName } from "@/lib/profile/myPicture";
import type { MyProfile, ProfileSeed } from "@/lib/profile/publicProfile";
import { afterMoves, isMovingInPage, movePage, partsAfter, partsBefore } from "@/lib/ui/inPageMove";
import { useRowsNow } from "@/lib/ui/useRowsNow";
import { catchUpOpened, isFollowingOpened } from "@/lib/ui/showOpened";
import { haptic, scrollBehavior } from "@/lib/ui/motion";
import { Close } from "@/components/ui/icons/Close";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { openedByTap } from "@/components/ui/openedByTap";
import { exported } from "@/lib/errors/exported";

// A line shared as a picture opens the picture sheet the verse and the
// saints use, loaded on the first tap: the feed carries no canvas for a
// reader who never shares.
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

/**
 * Community: Pray together and Talk together.
 *
 * 1.8, the owner's pick of r3-02, "B with A's top" (Homebase/boards/
 * purify-master/variants/r3-02-community.html; his notes 18 and 19 of build
 * 80): one switch at the top. Talk together is the conversation, with three
 * words across it (All, Ask a Priest, Discussion), Following, Scripture and
 * the Fathers behind the sliders, and posts set like a page, with no boxes.
 * Pray together opens with A's head, the Pentecost icon fading in behind the
 * name and the campaign running now under it (none runs in 1.8), and the
 * prayer wall, which left the bar of pills.
 *
 * Conversations carry three kinds of post: a discussion in the reader's own
 * words, or a VERBATIM shared line from the reader's Florilegium (scripture
 * or a Father, with its citation) plus an optional reflection. Shares can
 * only come from lines gathered inside Purify's own vetted library, so no
 * fresh doctrinal text enters the app through this surface.
 */

/** The feed's filters: everything, who you follow, Ask a Priest, or one kind. */
type Filter = FeedFilter;

/** The switch's ids: `${HALF_ID}-tab-pray`, and the panel under it. */
const HALF_ID = "community-half";

/** A stable empty list, so a post nobody answered keeps one identity across renders. */
const NO_KINDS: ResponseKind[] = [];

type Me = { id: string; name: string; avatar: string | null } | null;

/** The reader as the feed names them, from their account. */
function meOf(user: User): NonNullable<Me> {
  const meta = (user.user_metadata ?? {}) as { avatar_url?: string };
  return {
    id: user.id,
    name: ownName(user),
    avatar: meta.avatar_url || null,
  };
}

const noSubscribe = () => () => {};

const field =
  "w-full rounded-lg border border-paper/15 bg-night px-3.5 py-2.5 font-sans text-ui text-paper placeholder:text-paper/55 focus:outline-none focus:border-paper/40";

/**
 * How often the open conversation refetches itself, in ms.
 *
 * Polling rather than Supabase realtime, deliberately. Realtime has no
 * precedent in this repo: no channel is opened anywhere, no migration adds a
 * table to the `supabase_realtime` publication, and the native shell would
 * need a new WebSocket egress path that neither `build:android` nor
 * `build:ios` exercises. The admin console already polls at 5s and 10s
 * (LiveTab, OverviewTab), so this is the pattern the codebase supports today.
 *
 * Paused while the document is hidden, so a phone in a pocket is not calling
 * the API every twenty seconds for a screen nobody is looking at.
 *
 * It was eight seconds until 2026-11-21. Every ask is a read of the whole
 * feed, and at eight seconds a reader with Community open for an hour moved
 * about 28 MB out of the database, which helped take the project past its
 * free quota. Twenty is still quick for a feed of prayers and questions, and
 * the server now holds the public feed for a moment too
 * (lib/community/feedMemo.ts).
 */
const POLL_MS = 20_000;

/** The hash that selects the Conversations panel. */
const CONVERSATIONS_HASH = "#conversations";

/** Anchor id for a post row, so a notification can link straight to it. */
function postAnchorId(postId: string): string {
  return `post-${postId}`;
}

/** The post an address links to (`#post-<id>`), or null. */
function postIdOfHash(hash: string): string | null {
  if (!hash.startsWith("#post-")) return null;
  const postId = hash.slice("#post-".length);
  return /^[0-9a-f-]{36}$/i.test(postId) ? postId : null;
}

/** Anchor id for one reply in a thread, so a notification can bring it forward. */
function replyAnchorId(replyId: string): string {
  return `reply-${replyId}`;
}

/**
 * What a notification asked to see: a post, the reply in it to bring forward
 * if the row named one, and a number that is new on every tap, so tapping the
 * same row twice answers twice.
 */
type PostFocus = { postId: string; replyId: string | null; nonce: number };

/** How long the light on a post or a reply lasts before it is cleared. */
const LIT_MS = 2800;

/**
 * A post's words are set at 15px on 22px lines (1.8, r3-02 B). The fold
 * counts its lines in these ems where a browser cannot count in lines.
 */
const BODY_LEAD = 22 / 15;

/**
 * A reader's own words (a post, its title, a reply, the name they chose) are
 * theirs: a star or a long dash a reader typed is not the app's. checkMock
 * cannot tell them from the app's words, so each place that draws them says
 * so on itself, as lib/ui/__tests__/noSparkle.test.ts excepts them by name in
 * the code (the pre-build gate's first run, docs/1.9-build/notes/gate-run-1.md).
 */
const READERS_WORDS = { "data-mock-allow": "sparkle emdash", "data-mock-why": "a reader's own words" } as const;

/** The parish group whose thread the URL is asking for, if any. */
function groupFromHash(hash: string): string | null {
  if (!hash.startsWith("#group-")) return null;
  const id = hash.slice("#group-".length);
  // A uuid and nothing else. The value is put straight into a query string,
  // and the route refuses a non-member anyway, but a malformed id should
  // never reach it in the first place.
  return /^[0-9a-fA-F-]{36}$/.test(id) ? id : null;
}

/**
 * The half and the group's thread the address asks for, and the switch.
 *
 * Until 1.8 this chose between two panels, Prayer campaigns and
 * Conversations, and drew that choice only while campaigns were on, which
 * they have not been since 2026-08-26. The switch is now always there, Pray
 * together and Talk together (lib/community/halves.ts), and the campaigns'
 * old board is no longer set inside Community: in 1.9 campaigns come into
 * Pray together, under its head (lib/community/runningCampaign.ts).
 *
 * The half is read from the address, so it can be linked to (#pray) and a
 * notification's #post- or #@handle lands in Talk together, where those are.
 */
export function CommunityClient() {
  const [half, setHalf] = useState<CommunityHalf>("talk");
  const [groupId, setGroupId] = useState<string | null>(null);

  // Read the hash after mount rather than during render: the server render
  // has no location, and reading it in the initial state would hydrate
  // mismatched whenever someone opens a #post- link.
  useEffect(() => {
    const apply = () => {
      const hash = window.location.hash;
      setHalf(halfFromHash(hash));
      setGroupId(groupFromHash(hash));
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const choose = useCallback((next: CommunityHalf) => {
    setHalf(next);
    // Switching halves by hand leaves any group scope behind: a group thread
    // is only ever reached by its own link.
    setGroupId(null);
    // replaceState, not a router push: switching a half is not a new page in
    // the reader's history, and pushing would make Back walk the switch.
    window.history.replaceState(null, "", window.location.pathname + window.location.search + hashForHalf(next));
  }, []);

  // A post asked for from Pray together (a notification, a post on someone's
  // profile) is in Talk together, so the page goes there to show it. The
  // address is the post's, set by whoever asked.
  const showTalk = useCallback(() => setHalf("talk"), []);

  return <CommunityScreen half={half} groupId={groupId} onChoose={choose} onShowTalk={showTalk} />;
}

/* ── Opening profiles ──────────────────────────────────────────────────── */

/**
 * How anything in the feed opens a profile: a name, a picture, an @mention.
 * Given once by the panel, so the memoised post cards need no new props and
 * every way in shares the prefetch and the hover card.
 */
type ProfileOpener = {
  open: (handle: string, seed?: ProfileSeed) => void;
  hover: (handle: string, seed: ProfileSeed, el: HTMLElement) => void;
  leave: () => void;
};
const ProfileOpenerContext = createContext<ProfileOpener | null>(null);

/* ── What is the reader's ──────────────────────────────────────────────── */

/**
 * The reader's own among the replies, and their name and picture for a reply
 * on its way. Asked for by an open thread alone. A post's card is handed only
 * what is its own (PostCard): handed all of this, the fifty were drawn a
 * second time as the reader's own read came back, a moment after the feed.
 */
type OwnReplies = {
  me: Me;
  myReplyIds: ReadonlySet<string>;
  myReplyReactions: Record<string, ReactionState>;
  myReplyResponses: Record<string, ResponseKind[]>;
};
const NO_OWN_REPLIES: OwnReplies = { me: null, myReplyIds: new Set(), myReplyReactions: {}, myReplyResponses: {} };
const OwnRepliesContext = createContext<OwnReplies>(NO_OWN_REPLIES);

/**
 * Whether the reader is Purify's staff (a moderator or an admin), and whether
 * they are the owner. It comes with the same read, and is asked for by what
 * shows them something more: a post's menu (ForStaff), the saint of the day's
 * card and a tagged post.
 */
type Standing = { staff: boolean; owner: boolean };
const NO_STANDING: Standing = { staff: false, owner: false };
const StandingContext = createContext<Standing>(NO_STANDING);

/** A part of a card that is drawn again by itself when the reader's standing comes. */
function ForStaff({ children }: { children: (who: Standing) => ReactNode }) {
  return children(useContext(StandingContext));
}

/* ── The screen: the head, then Pray together or Talk together ──────────── */

function CommunityScreen({
  half: asked,
  groupId,
  onChoose,
  onShowTalk,
}: {
  // The half the address or the switch asks for. Shown only where it has
  // something in it. (A line note, not a block: lib/community/__tests__/
  // compose.test.ts reads this file without its notes, and a block note
  // straight after a brace reads there as a note in the markup.)
  half: CommunityHalf;
  groupId: string | null;
  onChoose: (next: CommunityHalf) => void;
  /** Open Talk together without touching the address (a post was asked for). */
  onShowTalk: () => void;
}) {
  const { t, tn } = useTranslate();
  // The campaign running now, for Pray together's head. None runs in 1.8.
  const campaign = runningCampaign();
  // Pray together holds prayer campaigns and nothing else since the prayer
  // wall went (1.9). Where none is open for this reader, and the app runs
  // none of its own, there is nothing behind its door: the switch is not
  // drawn, an address that asks for it shows the conversations, and
  // Community is as a group's thread is. The door opens when the server says
  // campaigns are open for this reader (lib/campaigns/useCampaignsOpen.ts);
  // until it has said, the switch's place is kept empty, so nothing under it
  // moves when the switch comes (lib/community/halves.ts, prayDoor); for a
  // reader the server told no last time, no place is kept from the first
  // frame, and it is not closed under the page as the answer comes.
  const campaignsOpen = useCampaignsAnswerForSwitch();
  const [placeKept, setPlaceKept] = useState(false);
  const door = prayDoor({ campaigns: campaignsOpen, ownCampaign: campaign !== null, placeKept });
  if (door === "waiting" && !groupId && !placeKept) setPlaceKept(true);
  const half = halfShown(asked, door);
  // Pray together, unless a group's thread is open: that is a conversation.
  const praying = half === "pray" && !groupId;
  const [meFound, setMe] = useState<Me>(null);
  const [authFound, setAuthSettled] = useState(false);
  // Who is reading, from the session the device holds, as the page renders
  // on a page switch (a page that wakes from its HTML reads it as it wakes).
  // It waited on resolveUser, with a placeholder 42px tall in the composer's
  // row; but a page switch is a View Transition, which takes its picture of
  // the page arriving before an effect's change is drawn (react-dom flushes
  // that work once the picture is ready), so the Sign in box, 126px, landed
  // in the live page and the feed under it jumped 84px, six ways in (Gate
  // 2.0, 2026-11-13). resolveUser's own first step is this same read, and
  // with no session on the device the reader is signed out.
  const onDevice = useSyncExternalStore(noSubscribe, () => true, () => false);
  const localMe = useMemo(() => {
    if (!onDevice) return null;
    const user = readLocalSessionUser();
    return user ? meOf(user) : null;
  }, [onDevice]);
  const me = meFound ?? localMe;
  const authSettled = authFound || onDevice;
  // undefined = still loading. Otherwise the discriminated result from
  // fetchCommunityPosts, so "dark", "empty" and "failed" stay distinct.
  //
  // The scope it was fetched for travels with it. Switching between the
  // public feed and a group thread is a different feed, not a refresh, and
  // pairing them here means a stale one is simply not shown. Clearing it in
  // an effect instead would be a synchronous setState in an effect, which
  // cascades a render.
  const [fetched, setFetched] = useState<
    { scope: string | null; value: PostsResult } | undefined
  >(undefined);
  const result = fetched && fetched.scope === groupId ? fetched.value : undefined;
  const [version, setVersion] = useState(0);
  const [myPostIds, setMyPostIds] = useState<Set<string>>(() => new Set());
  // The reader's own replies, from the same call: a reply's menu offers
  // Report on everyone's but these (ReplyMenu).
  const [myReplyIds, setMyReplyIds] = useState<Set<string>>(() => new Set());
  // Which way this reader voted, from the same authenticated call as
  // ownership. Not in the feed: it is per-user and the feed is cached public.
  const [myReactions, setMyReactions] = useState<Record<string, ReactionState>>(
    () => ({}),
  );
  // The same, for replies. /api/community/mine has always returned these
  // beside the posts; nothing read them, because no reply had a button.
  const [myReplyReactions, setMyReplyReactions] = useState<
    Record<string, ReactionState>
  >(() => ({}));
  // The reader's own profile: the card beside the feed, the frame on their
  // picture in the composer, and which profile is theirs to edit. Null until
  // it loads, and for good while the profiles migration has not run, in
  // which case everything that uses it simply does not show.
  const [myProfile, setMyProfile] = useState<MyProfile | null>(null);
  // The @handle whose profile is open over the feed, and what the feed knew
  // of them, so the card can draw before the profile arrives.
  const [viewing, setViewing] = useState<{ handle: string; seed: ProfileSeed | null } | null>(null);
  const [hovered, setHovered] = useState<HoverTarget | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  // Ask a Priest only while there is a priest to ask (2.1, the fifty, 32): undefined while asked.
  const clergy = useClergyActive();
  useEffect(() => {
    // Once it is known that there is none, a reader left on Ask a Priest (its tab gone) is put back on All.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (clergy && !clergy.stands && filter === "questions") setFilter("all");
  }, [clergy, filter]);
  const [followingFeed, setFollowingFeed] = useState<PostsResult | undefined>(undefined);
  // Ask a Priest reads its own list: questions are fewer than the feed's fifty.
  const [questionsFeed, setQuestionsFeed] = useState<PostsResult | undefined>(undefined);
  // What Ask a Priest shows, for its next list to be weighed against.
  const shownQuestions = useRef<PostsResult | undefined>(undefined);
  useEffect(() => {
    shownQuestions.current = questionsFeed;
  }, [questionsFeed]);
  const [giftSent, setGiftSent] = useState(false);
  // Amen, Praying, Glory to God this reader has given, from the same call as
  // ownership, for the same reason: per reader, so never in the cached feed.
  const [myResponses, setMyResponses] = useState<Record<string, ResponseKind[]>>(() => ({}));
  const [myReplyResponses, setMyReplyResponses] = useState<Record<string, ResponseKind[]>>(() => ({}));
  // Readers who moderate see the queue's button, with how much waits.
  const [moderator, setModerator] = useState(false);
  // Tag (his word, 2026-12-09, lib/community/tags.ts): the owner alone, and the posts he tagged.
  const [owner, setOwner] = useState(false);
  const [taggedIds, setTaggedIds] = useState<Set<string>>(() => new Set());
  const onTagged = useCallback((id: string, on: boolean) => {
    setTaggedIds((prev) => {
      if (prev.has(id) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);
  // The calendar the reader chose, the one Today reads (2.0: the saint of the day by calendar).
  const [calendarStyle] = useCalendarStyleDefault();
  const [modWaiting, setModWaiting] = useState<number | null>(null);
  // The Bible chapter a reader came from to start a conversation about it
  // (/community?about=john/3, from "Discussed in Community").
  const [about, setAbout] = useState<string | null>(null);
  // What a tapped notification asked to see (PostFocus), and the post itself
  // when it is not among the feed's newest fifty: fetched by its id and shown
  // above the feed. `gone` says so once when it can no longer be read.
  const [focus, setFocus] = useState<PostFocus | null>(null);
  const [linked, setLinked] = useState<CommunityPost | null>(null);
  const [gone, setGone] = useState(false);
  const focusSeq = useRef(0);
  // A link to one post (a chapter's conversations, a notification's address, a shared link) is
  // read at once, beside the feed, and the feed waits for it under its skeleton, so the post
  // stands above the feed from the first frame the feed is drawn in. It was read only once the
  // feed had come and then set above it: from John 1's link the feed dropped 286px in one frame,
  // 2.1s after the tap (2.0, SCOPE B5). An address opened from outside (a push, an email) is read
  // in the first render, where nothing drawn depends on it until the feed has come, so the
  // server's render and the device's agree. After a tap inside the app the router writes the
  // address only as this page is first drawn, so it is read again once written, a tick after the
  // first frame, long before the feed can come over the network.
  const [linkWait, setLinkWait] = useState<string | null>(() =>
    typeof window === "undefined" ? null : postIdOfHash(window.location.hash),
  );
  const early = useRef<{ id: string; post: Promise<CommunityPost | null> } | null>(null);
  /** The post the wait was ended for: a read a tick late never starts it again. */
  const settled = useRef<string | null>(null);
  useEffect(() => {
    const postId = postIdOfHash(window.location.hash);
    if (!postId) return;
    early.current = { id: postId, post: fetchCommunityPost(postId) };
    const id = window.setTimeout(() => {
      if (settled.current !== postId) setLinkWait((w) => w ?? postId);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const auth = await resolveUser();
      if (!alive) return;
      if (auth.state === "signed-in") setMe(meOf(auth.user));
      setAuthSettled(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const next = await fetchCommunityPosts(groupId);
      // A failed poll must not blank a feed the reader is already reading.
      // Only the first load is allowed to surface "error"; after that a
      // dropped request leaves the last good feed on screen and the next
      // tick tries again. Scoped per feed, so a failure on the group thread
      // cannot resurrect the public feed's last good posts.
      if (!alive) return;
      setFetched((prev) => {
        const same = prev?.scope === groupId && prev.value.state === "ok" ? prev.value : null;
        if (next.state === "error" && same) return prev;
        // Keep every post that did not change, and the whole previous feed
        // when nothing did, so a quiet refresh re-renders nothing
        // (lib/community/reconcile.ts).
        if (next.state === "ok" && same && same.state === "ok") {
          const posts = reconcilePosts(same.posts, next.posts);
          return posts === same.posts ? prev : { scope: groupId, value: { state: "ok", posts } };
        }
        return { scope: groupId, value: next };
      });
    })();
    return () => {
      alive = false;
    };
  }, [version, groupId]);

  // Which rows are the reader's own. A separate authenticated call because
  // the feed is cached and public, so it deliberately carries no author id.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const ids = await fetchMyCommunityIds();
      // A read that failed says nothing of what is theirs: what was known
      // stands, as the last good feed does.
      if (!alive || !ids) return;
      // Only when something changed: a new Set or map on every refresh would
      // re-render every post card for nothing.
      setMyPostIds((prev) => sameMembers(prev, ids.postIds));
      setMyReplyIds((prev) => sameMembers(prev, ids.replyIds));
      setMyReactions((prev) => sameEntries(prev, ids.reactions.posts));
      setMyReplyReactions((prev) => sameEntries(prev, ids.reactions.replies));
      setMyResponses((prev) => sameLists(prev, ids.responses.posts));
      setMyReplyResponses((prev) => sameLists(prev, ids.responses.replies));
      setModerator(ids.moderator);
      setOwner(ids.owner);
      setTaggedIds((prev) => sameMembers(prev, ids.tagged));
    })();
    return () => {
      alive = false;
    };
  }, [version, authSettled]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  // The feed's Try again, counted: offline, the line under it comes again at each tap.
  const [tries, setTries] = useState(0);
  const retryFeed = useCallback(() => {
    setTries((n) => n + 1);
    reload();
  }, [reload]);
  // Posts the reader deleted here, left out at once: the feed's next read
  // can come from a cache a few seconds old and still hold them.
  const [deletedIds, setDeletedIds] = useState<ReadonlySet<string>>(() => new Set());
  const markDeleted = useCallback((id: string) => setDeletedIds((ids) => new Set(ids).add(id)), []);

  const myId = me?.id ?? null;
  useEffect(() => {
    if (!myId) return;
    let alive = true;
    void (async () => {
      const res = await fetchMyProfile();
      if (!alive || !res.ok) return;
      setMyProfile(res.profile);
      // The composer draws the profile's picture, the reader's own upload,
      // rather than what the sign-in left in metadata, and its name.
      const own = res.profile.avatar;
      const { name } = res.profile;
      setMe((m) => (m && (m.name !== name || (own && m.avatar !== own)) ? { ...m, name, avatar: own || m.avatar } : m));
      // Name days are counted on the calendar this device keeps.
      const synced = await syncCalendar(res.profile);
      if (alive && synced) setMyProfile(synced);
    })();
    return () => {
      alive = false;
    };
  }, [myId]);

  // A shared profile link (/community#@handle) opens that profile.
  useEffect(() => {
    const apply = () => {
      const m = /^#@([a-z0-9_.]{3,24})$/i.exec(window.location.hash);
      if (m) setViewing({ handle: m[1].toLowerCase(), seed: null });
      // Back from Stripe after giving Plus: say so once, and drop the flag.
      const url = new URL(window.location.href);
      if (url.searchParams.get("gift") === "sent") {
        setGiftSent(true);
        url.searchParams.delete("gift");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
      // From a Bible chapter's "Start a conversation": open the composer on it.
      const chapter = validChapterRef(url.searchParams.get("about"));
      if (chapter) {
        setAbout(chapter);
        url.searchParams.delete("about");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  // Ask a Priest by its own address (lib/community/halves.ts, ASK_HASH): a verified priest's welcome and its email
  // lead there. Read a tick after the page is drawn, since a tap inside the app writes the address only then
  // (linkWait, above), and dropped once it has done its work, so the tab stays the reader's to change.
  useEffect(() => {
    const apply = () => {
      if (window.location.hash !== ASK_HASH) return;
      setFilter("questions");
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    };
    const id = window.setTimeout(apply, 0);
    window.addEventListener("hashchange", apply);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("hashchange", apply);
    };
  }, []);

  // The Following tab: the readers you follow, read with your own sign-in.
  useEffect(() => {
    if (filter !== "following" || groupId) return;
    let alive = true;
    void (async () => {
      const next = await fetchCommunityPosts(null, { following: true });
      if (!alive) return;
      setFollowingFeed((prev) => {
        if (next.state === "error" && prev?.state === "ok") return prev;
        if (next.state === "ok" && prev?.state === "ok") {
          const posts = reconcilePosts(prev.posts, next.posts);
          return posts === prev.posts ? prev : { state: "ok", posts };
        }
        return next;
      });
    })();
    return () => {
      alive = false;
    };
  }, [filter, groupId, version]);

  // Ask a Priest: the latest questions, read with the same rules as the feed.
  useEffect(() => {
    if (filter !== "questions" || groupId) return;
    let alive = true;
    void (async () => {
      const next = await fetchCommunityPosts(null, { category: "question" });
      if (!alive) return;
      const settle = (prev: PostsResult | undefined): PostsResult => {
        if (next.state === "error" && prev?.state === "ok") return prev;
        if (next.state === "ok" && prev?.state === "ok") {
          const posts = reconcilePosts(prev.posts, next.posts);
          return posts === prev.posts ? prev : { state: "ok", posts };
        }
        return next;
      };
      // A list that changes what the tab shows (the first, over its waiting
      // rows) moves in as the tab did (FeedTabs), after the tab's own move:
      // Gate 3c saw it land in one frame. One that changes nothing is let be.
      const shown = shownQuestions.current;
      if (settle(shown) === shown) {
        setQuestionsFeed(settle);
        return;
      }
      await afterMoves();
      if (alive) movePage(() => setQuestionsFeed(settle));
    })();
    return () => {
      alive = false;
    };
  }, [filter, groupId, version]);

  // How much waits for the moderators, refreshed with the feed.
  useEffect(() => {
    if (!moderator) return;
    let alive = true;
    void (async () => {
      const n = await fetchModWaiting();
      if (alive) setModWaiting(n);
    })();
    return () => {
      alive = false;
    };
  }, [moderator, version]);

  // ── Opening profiles: tap, hover, @mention ──────────────────────────────
  const showTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);
  const openProfile = useCallback((handle: string, seed?: ProfileSeed) => {
    window.clearTimeout(showTimer.current);
    setHovered(null);
    setViewing({ handle, seed: seed ?? null });
  }, []);
  const hoverStart = useCallback((handle: string, seed: ProfileSeed, el: HTMLElement) => {
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(showTimer.current);
    prefetchProfile(handle);
    showTimer.current = window.setTimeout(() => setHovered({ handle, seed, rect: el.getBoundingClientRect() }), 380);
  }, []);
  const hoverEnd = useCallback(() => {
    window.clearTimeout(showTimer.current);
    hideTimer.current = window.setTimeout(() => setHovered(null), 200);
  }, []);
  const hoverKeep = useCallback(() => window.clearTimeout(hideTimer.current), []);
  useEffect(() => {
    if (!hovered) return;
    // The card is pinned to the screen: it goes when the page moves.
    const away = () => setHovered(null);
    window.addEventListener("scroll", away, { passive: true });
    return () => window.removeEventListener("scroll", away);
  }, [hovered]);
  const opener = useMemo<ProfileOpener>(
    () => ({ open: openProfile, hover: hoverStart, leave: hoverEnd }),
    [openProfile, hoverStart, hoverEnd],
  );

  const closeViewer = useCallback(() => {
    setViewing(null);
    // Drop a profile link from the address, so Back and a reload do not
    // open it again.
    if (window.location.hash.startsWith("#@")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search + CONVERSATIONS_HASH);
    }
  }, []);

  const feedPostIds = useMemo(
    () => new Set(result?.state === "ok" ? result.posts.map((p) => p.id) : []),
    [result],
  );

  // A tap on a notification. A person opens as their profile; something
  // written opens as its post, with the thread open and the reply lit
  // (PostCard answers `focus`). Whatever filter is on, the post is shown, so
  // the feed goes back to everything; and a post too old to be in the feed is
  // fetched and stood above it.
  const feedIdsRef = useRef(feedPostIds);
  useEffect(() => {
    feedIdsRef.current = feedPostIds;
  }, [feedPostIds]);
  // Brings one post forward, however the reader asked for it: a notification,
  // a link to the post, or the post's row on someone's profile.
  const focusPost = useCallback((postId: string, replyId: string | null) => {
    const nonce = ++focusSeq.current;
    setGone(false);
    setFilter("all");
    onShowTalk();
    setFocus({ postId, replyId, nonce });
    if (feedIdsRef.current.has(postId)) {
      setLinked(null);
      settled.current = postId;
      setLinkWait(null);
      return;
    }
    // The address's own post was asked for as the page opened (linkWait, above).
    const asked = early.current?.id === postId ? early.current.post : fetchCommunityPost(postId);
    early.current = null;
    void asked.then((post) => {
      // A later tap has taken over: this answer is for a row no longer asked.
      if (focusSeq.current !== nonce) return;
      // The post and the feed under it come in one frame.
      setLinked(post);
      settled.current = postId;
      setLinkWait(null);
      if (!post) {
        setFocus(null);
        setGone(true);
      }
    });
  }, [onShowTalk]);
  const openNotification = useCallback(
    (n: CommunityNotification) => {
      const target = notificationTarget(n);
      if (target.kind === "none") return;
      haptic("light");
      if (target.kind === "profile") {
        openProfile(target.handle, { handle: target.handle, name: n.actor_name, avatar: null });
        return;
      }
      focusPost(target.postId, target.replyId);
    },
    [openProfile, focusPost],
  );

  // The post address this page has already answered, so a feed refresh does
  // not bring the same post forward a second time.
  const scrolledFor = useRef<string | null>(null);

  // From a post on someone's profile to the same post in the feed. After the
  // card has closed, because the page cannot scroll while it is open.
  const openPost = useCallback(
    (postId: string) => {
      window.setTimeout(() => {
        const hash = `#${postAnchorId(postId)}`;
        window.history.replaceState(null, "", hash);
        scrolledFor.current = hash;
        focusPost(postId, null);
      }, 360);
    },
    [focusPost],
  );

  // Poll while the tab is actually being looked at, and catch up on the way
  // back from a locked screen or a backgrounded app.
  useEffect(() => {
    if (result?.state === "dark") return;
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer !== null) return;
      timer = setInterval(reload, POLL_MS);
    };
    const stop = () => {
      if (timer === null) return;
      clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        reload();
        start();
      } else {
        stop();
      }
    };
    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);
    // A native app resuming from background fires focus but not always
    // visibilitychange, and a dropped connection coming back fires online.
    window.addEventListener("focus", onVisibility);
    window.addEventListener("online", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
      window.removeEventListener("online", onVisibility);
    };
  }, [reload, result?.state]);

  // A link to a post (a push notification, an email, a shared address) brings
  // that post forward once the feed has loaded, the same way a tapped
  // notification does: in view, thread open, lit. It used to be scrolled to
  // only when it was among the newest fifty; an older one left the reader at
  // the top of the feed with no sign of what the link was for. Deferred a
  // tick so no state is set from the effect's own body.
  useEffect(() => {
    if (result?.state !== "ok") return;
    const hash = window.location.hash;
    const postId = postIdOfHash(hash);
    if (!postId) return;
    if (scrolledFor.current === hash) return;
    const id = window.setTimeout(() => {
      scrolledFor.current = hash;
      focusPost(postId, null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [result, focusPost]);

  const feedPosts = result?.state === "ok" ? result.posts : null;
  const followingPosts = followingFeed?.state === "ok" ? followingFeed.posts : null;
  const questionPosts = questionsFeed?.state === "ok" ? questionsFeed.posts : null;
  // Following and Ask a Priest are lists of their own; a kind is All's list
  // with the other kinds left out.
  const ownList = filter === "following" || filter === "questions";
  const kind = filter === "all" || ownList ? null : filter;
  const allPosts = useMemo(
    // Sorted here as well as in the query. The server already returns
    // announcements first, so this is a guard rather than the mechanism:
    // it costs one pass over fifty rows and means a cached response from
    // before pinning existed, or any future path that assembles this list
    // locally, still cannot put an ordinary post above an announcement.
    () => shownTo(feedPosts ? sortPinnedFirst(feedPosts) : [], deletedIds, calendarStyle, moderator),
    [feedPosts, deletedIds, calendarStyle, moderator],
  );
  const tabPosts = filter === "following" ? followingPosts : filter === "questions" ? questionPosts : null;
  const otherPosts = useMemo(() => shownTo(tabPosts ?? [], deletedIds, calendarStyle, moderator), [tabPosts, deletedIds, calendarStyle, moderator]);

  const ownReplies = useMemo<OwnReplies>(
    () => ({ me, myReplyIds, myReplyReactions, myReplyResponses }),
    [me, myReplyIds, myReplyReactions, myReplyResponses],
  );
  const standing = useMemo<Standing>(() => ({ staff: moderator, owner }), [moderator, owner]);

  // A post's card in a list, handed what is its own and nothing else, so it
  // is drawn again only when that has changed.
  const card = (p: CommunityPost, i: number) => (
    <PostCard
      tagged={taggedIds.has(p.id)}
      onTagged={onTagged}
      post={p}
      signedIn={me !== null}
      mine={myPostIds.has(p.id)}
      myReaction={myReactions[p.id] ?? null}
      myResponses={myResponses[p.id] ?? NO_KINDS}
      onChanged={reload}
      onDeleted={markDeleted}
      focus={focus && focus.postId === p.id ? focus : null}
      whole={i < FIRST_SCREEN_POSTS || focus?.postId === p.id}
    />
  );

  return (
    <ProfileOpenerContext.Provider value={opener}>
    <StandingContext.Provider value={standing}>
    <OwnRepliesContext.Provider value={ownReplies}>
    {/* The head: the page's name and the bell, the switch, and in Pray
        together the Pentecost icon behind them. */}
    <CommunityHead
      half={half}
      onChoose={onChoose}
      door={groupId ? "none" : door}
      arrives={placeKept}
      idBase={HALF_ID}
      bell={authSettled && me ? <CommunityBell onOpen={openNotification} onPicture={praying} /> : null}
    />
    {/* Positioned, so it is painted over the foot of Pray together's picture,
        which reaches down behind it, and not under it. */}
    <section className="relative mx-auto w-full max-w-[720px] px-5 pb-16 pt-6 lg:grid lg:max-w-[1060px] lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10">
      <div
        className="min-w-0"
        // The half the switch has open. A group's thread has no switch, and
        // neither has Community where Pray together has nothing in it.
        {...(groupId || door !== "open" ? {} : { role: "tabpanel", id: `${HALF_ID}-panel-${half}`, "aria-labelledby": `${HALF_ID}-tab-${half}` })}
      >
        {praying ? (
          <PrayTogether signedIn={Boolean(me)} campaign={campaign} />
        ) : result?.state === "dark" ? (
          <div className="rounded-2xl border border-paper/10 bg-black/20 p-8 text-center">
            <p className="font-heading font-semibold text-lede text-paper/80">
              {t("community.openingSoon")}
            </p>
            <p className="mx-auto mt-2 max-w-[400px] font-sans text-ui text-paper/55">
              {t("community.openingSoonBody")}
            </p>
          </div>
        ) : (
          <>
            {/* A group thread says whose it is, and offers the way back out.
                Without this the reader has a feed that looks like the global
                one but is not, and no way to tell. */}
            {groupId ? (
              <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-gold/25 bg-gold/[0.04] px-4 py-3">
                <p className="min-w-0 font-sans text-detail text-paper/80">
                  {t("community.groupThreadHeading")}
                </p>
                <Link
                  href={CONVERSATIONS_HASH}
                  className="shrink-0 font-sans text-caption font-semibold text-gold-pale hover:text-paper"
                >
                  {t("community.allConversations")}
                </Link>
              </div>
            ) : null}

            {/* What kind of post to show: three words, and the rest behind
                the sliders (FeedTabs). The feed is fifty posts, already here,
                so a kind filters on the device and asks nothing of the server.
                Following and Ask a Priest ask: each is its own list. */}
            {result === undefined || clergy === undefined ? (
              // As tall as the tabs that take its place (FeedTabs: a tab's
              // min-h-11 and the 1px line under the row), so the sign-in under
              // it does not step down a pixel as the posts arrive (1.9,
              // Updates 77).
              <div aria-hidden className="flex h-[calc(2.75rem+1px)] items-end gap-6 border-b border-paper/[0.08] pb-3">
                {[28, 84, 76].map((w) => (
                  <Skeleton key={w} weight="faint" className="h-3.5 shrink-0" style={{ width: w }} />
                ))}
              </div>
            ) : (
              <FeedTabs
                tabs={tabsWithClergy(feedTabs(Boolean(groupId)), clergy.stands)}
                sliders={feedSliders({ signedIn: Boolean(me), inGroup: Boolean(groupId) })}
                filter={filter}
                onFilter={setFilter}
              />
            )}
            {/* Who answers here, said where the questions are (the fifty, 32). */}
            {filter === "questions" && clergy?.active ? (
              <p data-clergy-active="" className="mt-3 font-sans text-caption text-paper/60">
                {t("community.clergyActive", { count: clergy.active })}
              </p>
            ) : null}

            <div className="mt-3.5">
              {authSettled && me ? (
                <Composer
                  me={me}
                  groupId={groupId}
                  decoration={myProfile?.cosmetics.decoration ?? null}
                  tier={myProfile?.tier ?? null}
                  onOpenProfile={
                    myProfile
                      ? () => openProfile(myProfile.handle, { handle: myProfile.handle, name: myProfile.name, avatar: myProfile.avatar })
                      : undefined
                  }
                  onPosted={reload}
                  onAvatarChanged={(url) => setMe((m) => (m ? { ...m, avatar: url } : m))}
                  about={about}
                  asking={filter === "questions"}
                />
              ) : authSettled ? (
                <div className="rounded-2xl border border-paper/10 bg-paper/[0.03] p-5 text-center">
                  <p className="font-sans text-ui text-paper/70">
                    {t("community.signInToPost")}
                  </p>
                  <Link
                    href="/signin?next=/community"
                    className="mt-3 inline-flex min-h-11 items-center rounded-pill bg-paper px-5 py-2 font-sans text-ui font-semibold text-night"
                  >
                    {t("community.signIn")}
                  </Link>
                </div>
              ) : (
                // The sign-in is still being read. The row holds its place, so
                // what follows does not start at the top of the screen and get
                // pushed down a moment later (filmed 2026-10-05: the page
                // arrived in four steps, each one moving the last).
                <Skeleton weight="faint" rounded="rounded-[14px]" className="h-[42px] w-full" />
              )}
            </div>

            {giftSent ? (
              <p role="status" className="mt-5 rounded-xl border border-premium/30 bg-premium/[0.06] px-4 py-3 font-sans text-detail text-paper/85">
                {t("community.giftSent")}
              </p>
            ) : null}

            {/* The moderators' way to the queue, with how much waits. */}
            {moderator && !groupId ? (
              <Link
                href="/community/moderate"
                className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-paper/15 bg-paper/[0.04] px-4 py-3 font-sans text-detail text-paper/85 transition-colors hover:border-paper/30"
              >
                <span className="font-semibold">{t("community.modButton")}</span>
                <span className={cn("rounded-pill px-2.5 py-0.5 text-caption font-semibold", modWaiting ? "reader-lit bg-paper text-night" : "bg-paper/10 text-paper/60")}>
                  {modWaiting === null ? "…" : tn("community.modWaiting", modWaiting)}
                </span>
              </Link>
            ) : null}

            {gone ? (
              <p role="status" className="mt-5 rounded-xl border border-paper/12 bg-paper/[0.03] px-4 py-3 font-sans text-detail text-paper/70">
                {t("community.postGone")}
              </p>
            ) : null}
            {/* The post a notification pointed at, when the feed no longer
                holds it. The same card as in the feed, so everything a reader
                can do to a post they can do here, and a line under it before
                the feed begins. */}
            {linked && !feedPostIds.has(linked.id) && !deletedIds.has(linked.id) ? (
              <div className="relative mt-3 border-b border-paper/[0.08]">
                <PostCard
                  tagged={taggedIds.has(linked.id)}
                  onTagged={onTagged}
                  post={linked}
                  signedIn={me !== null}
                  mine={myPostIds.has(linked.id)}
                  myReaction={myReactions[linked.id] ?? null}
                  myResponses={myResponses[linked.id] ?? NO_KINDS}
                  onChanged={reload}
                  onDeleted={markDeleted}
                  focus={focus && focus.postId === linked.id ? focus : null}
                  whole
                />
                <button
                  type="button"
                  aria-label={t("common.close")}
                  onClick={() => {
                    setLinked(null);
                    setFocus(null);
                  }}
                  className="hit-44 absolute -right-2 top-1 inline-flex size-9 items-center justify-center rounded-full border border-paper/15 bg-night text-paper/70 shadow-pop transition-colors hover:text-paper"
                >
                  <Close size={15} />
                </button>
              </div>
            ) : null}

            {/* The feed, set like a page: no box around a post, a hairline
                between one and the next. While a linked post is waited for
                the skeleton stands in a box of its own, and the post and the
                feed come into a new one: nothing drawn is pushed down by the
                post set above it (SCOPE B5). */}
            <div className="mt-2" key={linkWait !== null ? "wait" : "feed"}>
              {result === undefined || (linkWait !== null && result.state === "ok") ? (
                // The conversations feed is fetched on the device, so a route
                // loading.tsx never covers this wait. Skeleton rows rather than
                // a line of text: they say how much is coming and where it will
                // sit, and the swap is a change of contents rather than a
                // reflow. The word "Gathering" is kept as the accessible name.
                <div aria-busy aria-label={t("community.gathering")} className="pt-3">
                  <SkeletonList rows={4} />
                </div>
              ) : result.state === "error" ? (
                // Say so, and offer the way out. Rendering the empty state here
                // would tell the reader the community is quiet when in fact we
                // could not reach it.
                //
                // No top margin of its own: React keeps the outline's element
                // for the card, and a margin here moved it (and, collapsing
                // through the box's own mt-2, the box) 4px down the moment the
                // feed could not be reached (Updates 88 and 91, Community
                // offline: y 343 then 347). It starts where the outline did.
                <div className="rounded-2xl border border-paper/10 bg-black/20 p-8 text-center">
                  <p className="font-heading font-semibold text-lede text-paper/80">
                    {t("community.loadFailed")}
                  </p>
                  <button
                    type="button"
                    onClick={retryFeed}
                    className="mt-4 inline-flex min-h-11 items-center rounded-pill bg-paper px-5 py-2 font-sans text-ui font-semibold text-night"
                  >
                    {t("community.tryAgain")}
                  </button>
                  {/* With no connection, Try again says why nothing came, under the
                      button so nothing above it moves, and again at each tap; the
                      feed loads by itself once the connection is back (the poll's
                      "online"). 1.9, the gate's offline walk. Its place is held
                      from the card's first frame, by the same words unseen, so
                      they come into it and nothing below moves: the line used to
                      grow the card at the first tap, and the guidelines under it
                      dropped 56px in one frame (Gate 4, Updates 93). The live
                      region stands from the first frame too, so each tap's words
                      are heard as they come. */}
                  {result.unreached ? (
                    <p role="status" data-feed-unreached="" className="mt-3 grid font-sans text-ui text-paper/70">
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
              ) : result.posts.length === 0 ? (
                // Starts where the outline did, as the card above.
                <div className="rounded-2xl border border-paper/10 bg-black/20 p-8 text-center">
                  <p className="font-heading font-semibold text-lede text-paper/80">
                    {t("community.quietHere")}
                  </p>
                  <p className="mt-2 font-sans text-ui text-paper/55">
                    {t("community.quietHereBody")}
                  </p>
                </div>
              ) : (
                <>
                  {/* Following's list, or Ask a Priest's, while its tab is on. It
                      stands before All's, so that a post which is in both is
                      found where it is seen. */}
                  {!ownList ? null : (filter === "following" ? followingFeed : questionsFeed) === undefined ? (
                    <div aria-busy aria-label={t("community.gathering")} className="pt-3">
                      <SkeletonList rows={3} />
                    </div>
                  ) : (
                    <PostList key={filter} posts={otherPosts} empty={filter === "following" ? t("community.followingEmpty") : t("community.questionsEmpty")} card={card} />
                  )}
                  <PutAside aside={ownList}>
                    <PostList posts={allPosts} kind={kind} sought={focus?.postId} empty={t("community.filterEmpty")} card={card} />
                  </PutAside>
                </>
              )}
            </div>

            {/* Beside the feed on a wide screen, under it otherwise. At 45,
                as beside the feed: at 40 it was 3.82:1 on Dark and 2.31:1 on
                Light (fresh eyes L5). */}
            {result !== undefined && !(linkWait !== null && result.state === "ok") ? (
              <p className="mt-8 text-center font-sans text-caption text-paper/45 lg:hidden">
                {t("community.houseRules")}
              </p>
            ) : null}
          </>
        )}
      </div>

      {result?.state !== "dark" ? (
        <aside className="hidden lg:block" aria-label={t("community.sideLabel")}>
          <div className="sticky top-24 space-y-4">
            {me && myProfile ? (
              <MyProfileCard
                profile={myProfile}
                onView={() => openProfile(myProfile.handle, { handle: myProfile.handle, name: myProfile.name, avatar: myProfile.avatar })}
              />
            ) : null}
            {me && myProfile && !myProfile.subscribed ? <PlusProfileNudge profile={myProfile} /> : null}
            <p className="px-1 font-sans text-caption leading-relaxed text-paper/45">
              {t("community.houseRules")}
            </p>
          </div>
        </aside>
      ) : null}

      <ProfileViewer
        handle={viewing?.handle ?? null}
        seed={viewing?.seed ?? null}
        onClose={closeViewer}
        myHandle={myProfile?.handle ?? null}
        signedIn={Boolean(me)}
        feedPostIds={feedPostIds}
        onOpenPost={openPost}
        onOpenProfile={openProfile}
        onBlocked={reload}
      />
      <ProfileHoverCard target={hovered} onOpen={openProfile} onKeep={hoverKeep} onLeave={hoverEnd} />
    </section>
    </OwnRepliesContext.Provider>
    </StandingContext.Provider>
    </ProfileOpenerContext.Provider>
  );
}

/* ── A list of posts ───────────────────────────────────────────────────── */

/** What a reader is shown of a list: nothing they have just deleted. */
function shownTo(posts: readonly CommunityPost[], deletedIds: ReadonlySet<string>, calendarStyle: Parameters<typeof feastShownTo>[1], moderator: boolean): CommunityPost[] {
  return (
    posts
      .filter((p) => !deletedIds.has(p.id))
      // The saint of the day for the reader's own calendar, staff both (2.0, his word of 2026-12-05).
      .filter((p) => feastShownTo(p, calendarStyle, moderator))
  );
}

/**
 * Posts set like a page: a hairline between one and the next, and none beside
 * Purify's own card (lib/community/feedRows.ts). With a `kind` chosen, the
 * posts of the other kinds are put out of sight where they stand, so choosing
 * one, and All again, builds no card.
 *
 * The posts of its first screens come with it, and the rest a moment after,
 * in the background (lib/ui/useRowsNow.ts): fifty built at once held the page
 * for a quarter of a second, for the two or three a phone shows. All of them
 * at once for a reader who asks for one further down in that moment: by
 * choosing a kind, or by a link or a notification (`sought`).
 */
function PostList({
  posts,
  kind = null,
  sought = null,
  empty,
  card,
}: {
  posts: readonly CommunityPost[];
  kind?: CommunityPost["kind"] | null;
  /** The post a link or a notification brings the reader to. */
  sought?: string | null;
  /** Said when there is nothing to see in it. */
  empty: string;
  card: (post: CommunityPost, place: number) => ReactNode;
}) {
  const rows = feedRows(posts, kind);
  const [all, setAll] = useState(false);
  if (!all && (kind !== null || rows.slice(FIRST_SCREEN_POSTS).some((r) => r.post.id === sought))) setAll(true);
  const opened = useRowsNow(rows.length, FIRST_SCREEN_POSTS);
  const now = all ? rows.length : opened;
  return (
    <>
      {rows.every((r) => r.away) ? <p className="py-10 text-center font-sans text-ui text-paper/55">{empty}</p> : null}
      {rows.slice(0, now).map(({ post, away, rule, place }) => (
        <div key={post.id} hidden={away}>
          {rule ? <hr className="border-paper/[0.08]" /> : null}
          {card(post, place)}
        </div>
      ))}
      {/* The room of the rest, held: a post waits at the 320px PostCard gives it, in its own padding (py-4), with a hairline over it. */}
      {now < rows.length ? <div aria-hidden data-posts-rest="" style={{ "--rest": rows.length - now } as CSSProperties} className="h-[calc(var(--rest)*(321px_+_2rem))]" /> : null}
    </>
  );
}

/**
 * What another tab stands over, kept as it was: out of sight and still in the
 * page, so the way back to it is at once, with its threads as they were left.
 * All's fifty posts were thrown away for Ask a Priest and built again on the
 * way back, the longest stop in Community. Never drawn before it is first seen.
 */
function PutAside({ aside, children }: { aside: boolean; children: ReactNode }) {
  const [seen, setSeen] = useState(!aside);
  if (!aside && !seen) setSeen(true);
  return seen || !aside ? <div hidden={aside}>{children}</div> : null;
}

/* ── Composer ──────────────────────────────────────────────────────────── */

/**
 * The folded row in the feed, and the page it opens (1.8, the owner's pick
 * of r3-24, "B, a page of its own": his note 69). The row is as it was, one
 * line with no box around it (r3-02 B): the reader's picture, a field set
 * into the page, and Share a line beside it. The form itself is a page of its
 * own over the feed (components/community/ComposePage.tsx), which keeps the
 * draft when it is closed. lib/community/compose.ts is what each way in opens
 * on: the field a discussion (a question on the Ask a Priest tab), Share a
 * line a shared line, and a chapter's Start a conversation a discussion about
 * that chapter.
 */
function Composer({
  me,
  groupId,
  decoration,
  tier,
  onOpenProfile,
  onPosted,
  onAvatarChanged,
  about,
  asking,
}: {
  me: NonNullable<Me>;
  /** When set, the post goes to this parish group rather than the public
   *  feed. The route re-checks membership; this only shapes the request. */
  groupId: string | null;
  /** The reader's Plus frame, so their own picture wears it here too. */
  decoration: string | null;
  /** The Plus or Pro mark the reader shows beside their name. */
  tier: AuthorMark;
  /** Opens the reader's own profile. Absent until profiles are open, and
   *  then the picture keeps its old job of changing the photo. */
  onOpenProfile?: () => void;
  onPosted: () => void;
  onAvatarChanged: (url: string) => void;
  /** A Bible chapter the reader came from ("john/3"), to write about. */
  about: string | null;
  /** The Ask a Priest tab is open: the page opens on a question. */
  asking: boolean;
}) {
  const { t } = useTranslate();
  // The page, and how it was last asked to open.
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<ComposeRequest>({ kind: "discussion", chapter: null, seq: 0 });
  // Said once after posting: it waits for a moderator.
  const [notice, setNotice] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  // Kept apart from the page's own: an avatar failure used to render in the
  // composer's error slot, so "Couldn't update your photo" appeared under a
  // discussion draft that was perfectly fine.
  const [avatarError, setAvatarError] = useState<string | null>(null);
  // A photo being placed before it is saved (ImageCropSheet).
  const [crop, setCrop] = useState<{ file: File; open: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const closePage = useCallback(() => setOpen(false), []);

  function show(way: ComposeWay) {
    const { kind, chapter } = composeOpening(way, { inGroup: groupId !== null, asking });
    setRequest((r) => ({ kind, chapter, seq: r.seq + 1 }));
    setOpen(true);
    setNotice(null);
  }
  // What the field opens on, so it asks in the same words (a question only outside a group).
  const fieldAsks = composeOpening({ from: "field" }, { inGroup: groupId !== null, asking }).kind === "question";

  // From a chapter's page: the page opens straight on a discussion about that
  // chapter. Adjusted while rendering rather than in an effect, so the first
  // frame is right.
  const [aboutSeen, setAboutSeen] = useState<string | null>(null);
  if (about && about !== aboutSeen) {
    setAboutSeen(about);
    show({ from: "chapter", chapter: about });
  }

  async function changeAvatar(file: File) {
    setAvatarBusy(true);
    setAvatarError(null);
    const res = await uploadAvatar(file);
    setAvatarBusy(false);
    if (res.ok && res.url) {
      onAvatarChanged(res.url);
      announcePicture(res.url);
    }
    else setAvatarError(res.error ?? t("community.photoFailed"));
  }

  const avatarButton = onOpenProfile ? (
    <button
      type="button"
      onClick={onOpenProfile}
      title={t("profile.yourProfile")}
      aria-label={t("profile.yourProfile")}
      className="tap-press shrink-0 rounded-full"
    >
      <Avatar name={me.name} url={me.avatar} size={36} decoration={decoration} />
    </button>
  ) : (
    <button
      type="button"
      onClick={() => fileRef.current?.click()}
      disabled={avatarBusy}
      title={t("community.changePhoto")}
      aria-label={t("community.changePhoto")}
      className="tap-press shrink-0 rounded-full disabled:opacity-50"
    >
      <Avatar name={me.name} url={me.avatar} size={36} />
    </button>
  );

  // Folded, one line with no box around it (1.8, r3-02 B): the reader's
  // picture and a field set into the page. It opens the page inside the tap,
  // so the page can hand its field the focus there, where a phone raises its
  // keyboard for it. The page holds the three kinds (a discussion, Ask a
  // Priest, Share a line), so the Share a line pill that stood beside the
  // field was a second way in (2.1, the fifty, 34, his yes of 2026-12-14).
  return (
    <div data-composer="">
      <div className="flex items-center gap-2.5">
        {avatarButton}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setCrop({ file: f, open: true });
            e.target.value = "";
          }}
        />
        <ImageCropSheet
          open={crop?.open ?? false}
          file={crop?.file ?? null}
          shape="avatar"
          onCancel={() => setCrop((c) => (c ? { ...c, open: false } : c))}
          onConfirm={(cropped) => {
            setCrop((c) => (c ? { ...c, open: false } : c));
            void changeAvatar(cropped);
          }}
        />
        <button
          type="button"
          data-compose-open="field"
          onClick={() => flushSync(() => show({ from: "field" }))}
          className="community-well min-h-[44px] min-w-0 flex-1 truncate rounded-[14px] border border-paper/[0.09] bg-black/30 px-3.5 text-left font-sans text-ui text-paper/45 transition-colors hover:border-paper/25 hover:text-paper/65"
        >
          {fieldAsks ? t("community.askPrompt") : groupId ? t("community.composePromptGroup") : t("community.composePrompt")}
        </button>
      </div>
      {avatarError ? <p className="mt-2 font-sans text-detail text-rose-300">{avatarError}</p> : null}
      {notice ? (
        <p role="status" className="mt-2 rounded-lg border border-paper/15 bg-paper/[0.05] px-3 py-2 font-sans text-detail text-paper/80">
          {notice}
        </p>
      ) : null}
      <ComposePage
        open={open}
        request={request}
        me={me}
        groupId={groupId}
        decoration={decoration}
        tier={tier}
        onClose={closePage}
        onPosted={(held) => {
          setOpen(false);
          // Kept, and shown to nobody until a moderator looks: say so
          // plainly, so the reader does not post it again thinking it was lost.
          setNotice(held ? t("community.heldNotice") : null);
          onPosted();
        }}
      />
    </div>
  );
}

/* ── Post card ─────────────────────────────────────────────────────────── */

/**
 * A reply the reader has written that the server has not confirmed yet.
 *
 * Replies used to appear only after a round trip, so on a slow connection a
 * reader tapped Reply, saw nothing change, and tapped again. Rendering the
 * pending reply immediately is what makes the thread feel like a
 * conversation; keeping its status separate is what stops it looking sent
 * when it failed.
 */
type PendingReply = {
  tempId: number;
  body: string;
  status: "sending" | "failed";
};

/** Monotonic ids for pending replies. Not crypto.randomUUID: that needs a
 *  secure context, and the iOS shell serves from capacitor://localhost. */
let pendingSeq = 0;

function PostCardInner({
  post,
  signedIn,
  mine,
  myReaction,
  myResponses,
  onChanged,
  onDeleted,
  focus = null,
  whole = false,
  tagged = false,
  onTagged,
}: {
  post: CommunityPost;
  signedIn: boolean;
  /** The reader's own post, from GET /api/community/mine. The feed itself carries no author id. */
  mine: boolean;
  /** From the same call, for the same reason: per-reader, so not in the feed. */
  myReaction: ReactionState;
  /** Amen, Praying, Glory to God this reader gave the post. */
  myResponses: ResponseKind[];
  onChanged: () => void;
  /**
   * The reader deleted this post and nobody had replied, so it is gone: the
   * feed leaves it out at once, rather than when its next read comes back,
   * which a cache can hold for a few seconds (app/api/community/posts).
   */
  onDeleted?: (postId: string) => void;
  /** A notification asking for this post. Null for every other card. */
  focus?: PostFocus | null;
  /**
   * Drawn whole from its first frame: a post the first screen shows, or the
   * one a notification takes the reader to (FIRST_SCREEN_POSTS, below). The
   * rest may wait until they come near.
   */
  whole?: boolean;
  /** The owner tagged this post for Claude to read and act on (lib/community/tags.ts). */
  tagged?: boolean;
  onTagged?: (postId: string, on: boolean) => void;
}) {
  const { t, tn } = useTranslate();
  // What the reader's last edit saved (build 95 note 10): the card shows it at
  // once, and until the feed brings that edit (`view`, below).
  const [saved, setSaved] = useState<SavedPost | null>(null);
  const opener = useContext(ProfileOpenerContext);
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState<CommunityReply[] | null>(null);
  const [repliesState, setRepliesState] = useState<
    "idle" | "loading" | "error"
  >("idle");
  const [pending, setPending] = useState<PendingReply[]>([]);
  // A reply the word filter would mask, waiting on the writer's answer.
  const [askReply, setAskReply] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reported, setReported] = useState(false);
  // Replies this reader sent from this card, until the next ownership read
  // has them, so their own new reply never shows Report.
  const [sentReplyIds, setSentReplyIds] = useState<Set<string>>(() => new Set());
  const [blocked, setBlocked] = useState(false);
  const [muted, setMuted] = useState(false);
  // Said under the thread once: a reply that waits for a moderator.
  const [replyNotice, setReplyNotice] = useState<string | null>(null);
  // Replies from muted readers the reader chose to open anyway.
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  // Blocking asks first. It used to fire on one tap, from a pill identical to
  // Report and sitting right beside it, and on 2026-08-31 a reader wrote
  // "i accidentally blocked patryk ... or like a 'are you sure you want to
  // block this person'". With no unblock screen either, that tap was final.
  const [confirmingBlock, setConfirmingBlock] = useState(false);
  // Deleting asks too, now that it sits in a menu beside Report.
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Long posts fold to a few lines. The pinned 1.4 announcement ran to
  // several screens, so a reader met one post before the conversation.
  const [unfolded, setUnfolded] = useState(false);
  // What "Read more" and the replies' count open, named for them, so the page
  // goes with each as it opens (lib/ui/showOpened.ts).
  const partsId = useId();
  // A shared line being made into a picture (PictureSheet).
  const [making, setMaking] = useState(false);
  // The reader's own among the replies, asked for only while the thread is open.
  const { me, myReplyIds, myReplyReactions, myReplyResponses } = open ? use(OwnRepliesContext) : NO_OWN_REPLIES;
  // ── The reader's own words, changed or taken down (1.9, build 95 note 10) ──
  // A reader asked: "We should have the ability to remove or edit our
  // comments under replies and posts". Edit opens the words as fields where
  // they stood, with Cancel and Save under them; nothing else of the post
  // changes, and a shared line is never a field: it is Purify's own.
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const editRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  // An edit the word filter would mask, waiting on the writer's answer.
  const [askEdit, setAskEdit] = useState(false);
  // Deleted here after others had replied: a placeholder from now on.
  const [withdrawnHere, setWithdrawnHere] = useState(false);
  // One of the reader's own replies, open to edit, and its words.
  const [editingReply, setEditingReply] = useState<string | null>(null);
  const [replyEdit, setReplyEdit] = useState("");
  const replyEditRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const [askReplyEdit, setAskReplyEdit] = useState(false);
  // Deleting a reply asks first, as deleting a post does.
  const [confirmingReplyDelete, setConfirmingReplyDelete] = useState<string | null>(null);
  // "Removed by its author": no words, no name, no picture, no menu; its
  // replies still open (lib/community/withdrawn.ts).
  const removed = post.removed_by_author === true || withdrawnHere;
  // The words of a shared line, as a picture carries them: the same object
  // while they are the same, since the sheet draws its preview again when
  // they change.
  const pictureWords = useMemo(
    () => (post.quote_text ? { text: post.quote_text, reference: post.quote_source ?? "" } : null),
    [post.quote_text, post.quote_source],
  );

  // Guards the async gap between "Enter pressed" and setBusy landing. Two
  // fast Enters both passed the state check and both posted, so the reply
  // arrived twice and bumped reply_count twice.
  const sending = useRef(false);

  // Pin and Unpin, for moderators and admins (his word, 2026-12-08: "add a pin
  // button for me (ensure only moderators and owners can have this)"). Undefined
  // until one is pressed: then the post's own answer, null for unpinned. The
  // server is what decides who may (app/api/community/moderation).
  const [pinNow, setPinNow] = useState<string | null | undefined>(undefined);
  const [pinBusy, setPinBusy] = useState(false);
  async function setPin(pin: boolean) {
    setPinBusy(true);
    setActionError(null);
    const res = await pinCommunityPost({ postId: post.id, pin });
    setPinBusy(false);
    if (res.ok) {
      setPinNow(pin ? new Date().toISOString() : null);
      onChanged();
    } else {
      setActionError(res.code === "pins_full" ? t("community.pinsFull") : (res.error ?? t("community.pinFailed")));
    }
  }

  // Tag and Untag, for the owner alone (his word, 2026-12-09: "add a button and
  // call it "Tag""): the post goes on the list a chat reads and acts on. The
  // server is what decides who may (app/api/community/tags).
  const [tagBusy, setTagBusy] = useState(false);
  async function setTag(on: boolean) {
    setTagBusy(true);
    setActionError(null);
    const res = await tagCommunityPost({ postId: post.id, tag: on });
    setTagBusy(false);
    if (res.ok) onTagged?.(post.id, on);
    else setActionError(res.error ?? t("community.tagFailed"));
  }

  async function report() {
    setReported(true);
    setActionError(null);
    const res = await reportCommunityItem({ postId: post.id });
    // Roll back on failure, the way block already did. Leaving it stuck on
    // "Reported" told the reader their report had been filed when it had not.
    if (!res.ok) {
      setReported(false);
      setActionError(res.error ?? t("community.reportFailed"));
    }
  }

  async function block() {
    // Optimistic like report, but this one changes what the reader sees, so
    // the feed is refetched: the block filters server-side and every other
    // post by that author should disappear in the same beat.
    setConfirmingBlock(false);
    setBlocked(true);
    setActionError(null);
    const res = await blockCommunityAuthor({ postId: post.id });
    if (res.ok) onChanged();
    else {
      setBlocked(false);
      setActionError(res.error ?? t("community.blockFailed"));
    }
  }

  async function mute() {
    // Quieter than a block: their posts leave this reader's feed, their
    // replies fold, and nothing asks first, because it is undone as easily.
    setMuted(true);
    setActionError(null);
    const res = await muteCommunityAuthor({ postId: post.id });
    if (res.ok) onChanged();
    else {
      setMuted(false);
      setActionError(res.error ?? t("community.muteFailed"));
    }
  }

  // The card as a whole: what opens in it opens as a change inside the page
  // (lib/ui/inPageMove.ts), the card let down and the posts below gliding,
  // and the notification's answer below scrolls to it.
  const cardRef = useRef<HTMLElement | null>(null);
  // Replies landing while the page follows the thread the reader opened: the
  // page goes with them in the same move (the layout effect below), where it
  // stood still under them until their move was over, their end 567px under
  // the tab bar (Gate 2, 2026-11-14, "5 replies").
  const landing = useRef(false);
  useLayoutEffect(() => {
    if (!landing.current || repliesState === "loading") return;
    landing.current = false;
    const part = document.getElementById(`${partsId}-replies`);
    // In the move's own change, before it is pictured; made at once instead, the page follows a frame at a time.
    if (part && isMovingInPage()) catchUpOpened(part);
  });

  // The read, and the rows landing. The opening draws the waiting rows first
  // (loadReplies); Try again asks behind the card it was tapped on and draws
  // nothing in its place (askRepliesAgain, Updates 93's rule): a read that
  // fails again leaves the same card, with no move over it.
  const readReplies = useCallback(async (again: boolean) => {
    const res = await fetchReplies(post.id);
    // The rows take the waiting rows' place as the opening did: the card
    // grows or folds to them and the posts below glide (the walk's "1 reply":
    // the next post 127px down in one frame, a second after the tap).
    const land = () => {
      if (res.state === "ok") {
        setReplies(res.replies);
        setRepliesState("idle");
      } else {
        setRepliesState("error");
      }
    };
    if (again && res.state !== "ok") return land();
    // A card no longer on the screen (the reader has gone on) has nothing to
    // move. One whose opening is still moving moves its rows in after it.
    if (!cardRef.current?.isConnected) return land();
    await afterMoves();
    const card = cardRef.current;
    const part = document.getElementById(`${partsId}-replies`);
    // Followed, the page moves in the move too, so what stands over the card goes up with it.
    landing.current = part !== null && isFollowingOpened(part);
    movePage(land, landing.current ? { grows: [card], glides: [...partsBefore(card), ...partsAfter(card)] } : { grows: [card] });
  }, [post.id, partsId]);

  const loadReplies = useCallback(async () => {
    setRepliesState("loading");
    await readReplies(false);
  }, [readReplies]);

  const askRepliesAgain = useCallback(async () => {
    await readReplies(true);
  }, [readReplies]);

  async function toggleReplies() {
    const next = !open;
    const fetching = next && replies === null;
    movePage(
      () => {
        setOpen(next);
        if (fetching) setRepliesState("loading");
      },
      { grows: [cardRef.current] },
    );
    if (fetching) await loadReplies();
  }

  // ── Answering a notification ─────────────────────────────────────────────
  // The reader tapped "replied to your post" and this is the post. It used to
  // be scrolled to and nothing more. Now the card comes into view with a gold
  // light on it and its thread open, and when the replies have arrived the
  // one the row was about is brought to the middle of the screen and lit in
  // its turn.
  //
  // Each step runs once per tap (the nonce), and is marked done inside its
  // timer rather than before it: under StrictMode an effect is run, cleaned
  // up and run again, and a step marked done up front would be cancelled by
  // the clean-up and never happen. The state is set from the timer, not from
  // the effect's own body (the set-state-in-effect discipline; WritingReader
  // restores a reading position the same way). The card is cardRef, above.
  const [lit, setLit] = useState<string | null>(null);
  const focusNonce = focus?.nonce ?? 0;
  const focusReply = focus?.replyId ?? null;
  const cardStep = useRef(0);
  const replyStep = useRef(0);
  const repliesLoaded = replies !== null;
  useEffect(() => {
    if (!focusNonce || cardStep.current === focusNonce) return;
    const id = window.setTimeout(() => {
      cardStep.current = focusNonce;
      // The thread opens in the house's motion, as a tap on its replies opens
      // it. Opened at once, it pushed the feed under the card 28px down in one
      // frame, a moment after John 1's link had set the two in place (2.0,
      // SCOPE B5). The card is brought into view once that move has ended: a
      // scroll under a moving picture would carry the page from under it.
      movePage(
        () => {
          setOpen(true);
          if (!repliesLoaded) setRepliesState("loading");
        },
        { grows: [cardRef.current] },
      );
      if (!repliesLoaded) void loadReplies();
      setLit("post");
      void afterMoves().then(() => cardRef.current?.scrollIntoView({ block: "start", behavior: scrollBehavior() }));
    }, 0);
    return () => window.clearTimeout(id);
  }, [focusNonce, repliesLoaded, loadReplies]);
  useEffect(() => {
    if (!focusNonce || !focusReply || !repliesLoaded || replyStep.current === focusNonce) return;
    // A moment after the rows are in the page, and after the card's own
    // scroll has started, so this one is the scroll that settles.
    const id = window.setTimeout(() => {
      const el = document.getElementById(replyAnchorId(focusReply));
      // Folded behind "a reply from someone you muted", or removed since: the
      // open thread is all there is to show.
      if (!el) return;
      replyStep.current = focusNonce;
      setLit(focusReply);
      el.scrollIntoView({ block: "center", behavior: scrollBehavior() });
    }, 420);
    return () => window.clearTimeout(id);
  }, [focusNonce, focusReply, repliesLoaded, replies]);
  useEffect(() => {
    if (!lit) return;
    const id = window.setTimeout(() => setLit(null), LIT_MS);
    return () => window.clearTimeout(id);
  }, [lit]);

  async function sendReply(text: string, retryOf?: number, confirmFiltered = false) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setActionError(null);

    const tempId = retryOf ?? ++pendingSeq;
    setPending((list) =>
      retryOf
        ? list.map((p) => (p.tempId === retryOf ? { ...p, status: "sending" } : p))
        : [...list, { tempId, body: text, status: "sending" }],
    );
    if (!retryOf) setDraft("");

    const res = await addReply(post.id, text, confirmFiltered);
    sending.current = false;
    setBusy(false);

    if (!res.ok && res.code === "filtered") {
      // Not sent: the word filter would mask some of it. Ask first.
      setPending((list) => list.filter((p) => p.tempId !== tempId));
      setAskReply(text);
      return;
    }
    if (res.ok && res.held) {
      // Kept, and waiting for a moderator: not in the thread yet, and said so.
      setPending((list) => list.filter((p) => p.tempId !== tempId));
      setReplyNotice(t("community.heldReplyNotice"));
      return;
    }
    if (!res.ok && res.code && ["duplicate", "too_many_links", "too_many_mentions", "slow_down", "slow_down_new"].includes(res.code)) {
      // The spam filter's refusal: back to the box, with the reason.
      setPending((list) => list.filter((p) => p.tempId !== tempId));
      setDraft(text);
      setActionError(
        res.code === "duplicate"
          ? t("community.err.duplicate")
          : res.code === "too_many_links"
            ? t("community.err.tooManyLinks", { count: res.limit ?? 0 })
            : res.code === "too_many_mentions"
              ? t("community.err.tooManyMentions", { count: res.limit ?? 0 })
              : res.code === "slow_down_new"
                ? t("community.err.slowDownNew")
                : t("community.err.slowDown"),
      );
      return;
    }
    if (!res.ok && res.code === "blocked") {
      // The post's writer has blocked this reader (the replies route, 1.9).
      // Nothing to try again, so it is not kept as "Not sent": back to the
      // box, the words kept, with the route's plain reason.
      setPending((list) => list.filter((p) => p.tempId !== tempId));
      setDraft(text);
      setActionError(res.error ?? t("community.replyFailed"));
      return;
    }
    if (res.ok) {
      // Drop the placeholder and take the server's copy, which carries the
      // real id, author name and timestamp.
      setPending((list) => list.filter((p) => p.tempId !== tempId));
      const sentId = res.id;
      if (sentId) setSentReplyIds((ids) => new Set(ids).add(sentId));
      const fresh = await fetchReplies(post.id);
      if (fresh.state === "ok") setReplies(fresh.replies);
      onChanged();
    } else {
      setPending((list) =>
        list.map((p) => (p.tempId === tempId ? { ...p, status: "failed" } : p)),
      );
      setActionError(res.error ?? t("community.replyFailed"));
    }
  }

  function discardPending(tempId: number) {
    setPending((list) => list.filter((p) => p.tempId !== tempId));
  }

  async function removePost() {
    setConfirmingDelete(false);
    setBusy(true);
    setActionError(null);
    const res = await deleteCommunityPost(post.id);
    setBusy(false);
    if (!res.ok) {
      setActionError(res.code === "slow_down" ? t("community.err.slowDownChanges") : t("community.deleteFailed"));
      return;
    }
    // Others had replied: it stays, as "Removed by its author", with their
    // replies under it. Nobody had: it leaves the feed.
    setEditing(false);
    if (res.outcome === "withdrawn") setWithdrawnHere(true);
    else onDeleted?.(post.id);
    onChanged();
  }

  /** Why an edit was not saved, in the reader's language. */
  function editRefusal(res: { code?: string; limit?: number }): string {
    switch (res.code) {
      case "under_review":
        return t("community.editUnderReview");
      case "edit_held":
        return t("community.editHeld");
      case "too_many_links":
        return t("community.err.tooManyLinks", { count: res.limit ?? 0 });
      case "too_many_mentions":
        return t("community.err.tooManyMentions", { count: res.limit ?? 0 });
      case "slow_down":
        return t("community.err.slowDownChanges");
      default:
        return t("community.editFailed");
    }
  }

  function startEdit() {
    setActionError(null);
    // Drawn now, inside the tap, so the field takes focus before the first
    // paint (the layout effect below) and a phone opens its keyboard: iOS
    // opens it only for a focus inside the tap itself. As the composer opens.
    flushSync(() => {
      setEditTitle(view.title ?? "");
      setEditBody(view.body ?? "");
      setUnfolded(true);
      setEditing(true);
    });
  }

  function cancelEdit() {
    setEditing(false);
    setActionError(null);
  }

  async function saveEdit(confirmFiltered = false) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setActionError(null);
    const res = await editCommunityPost(post.id, {
      // A share has no title: its line is Purify's, and only its words are the reader's.
      ...(post.kind === "discussion" ? { title: editTitle } : {}),
      body: editBody,
      ...(confirmFiltered ? { confirmFiltered: true } : {}),
    });
    sending.current = false;
    setBusy(false);
    if (!res.ok && res.code === "filtered") {
      // Not saved: the word filter would mask some of it. Ask first.
      setAskEdit(true);
      return;
    }
    if (!res.ok) {
      setActionError(editRefusal(res));
      return;
    }
    if (res.saved) setSaved(res.saved);
    setEditing(false);
    onChanged();
  }

  function startReplyEdit(r: CommunityReply) {
    setActionError(null);
    flushSync(() => {
      setReplyEdit(r.body);
      setEditingReply(r.id);
    });
  }

  // Opening words to edit is asking to write: the caret goes to their end
  // before the first paint, inside the tap that opened them (each opens in a
  // flushSync), where a phone raises its keyboard for it.
  useLayoutEffect(() => {
    if (editing) focusEnd(editRef.current);
  }, [editing]);
  useLayoutEffect(() => {
    if (editingReply) focusEnd(replyEditRef.current);
  }, [editingReply]);

  async function saveReplyEdit(id: string, confirmFiltered = false) {
    const text = tidyReply(replyEdit);
    if (sending.current || !text) return;
    sending.current = true;
    setBusy(true);
    setActionError(null);
    const res = await editCommunityReply(id, text, confirmFiltered);
    sending.current = false;
    setBusy(false);
    if (!res.ok && res.code === "filtered") {
      setAskReplyEdit(true);
      return;
    }
    if (!res.ok) {
      setActionError(editRefusal(res));
      return;
    }
    const now = res.saved;
    if (now) setReplies((list) => list?.map((r) => (r.id === id ? { ...r, body: now.body, edited_at: now.edited_at } : r)) ?? list);
    setEditingReply(null);
  }

  async function removeReply(id: string) {
    setConfirmingReplyDelete(null);
    setBusy(true);
    setActionError(null);
    const res = await deleteCommunityReply(id);
    setBusy(false);
    if (!res.ok) {
      setActionError(res.code === "slow_down" ? t("community.err.slowDownChanges") : t("community.deleteReplyFailed"));
      return;
    }
    if (editingReply === id) setEditingReply(null);
    // Gone, or a placeholder in its place when someone answered after it.
    // Set here, rather than read again: a thread's read can be cached for a
    // moment, and would bring the reply back.
    setReplies(
      (list) =>
        list &&
        (res.outcome === "withdrawn"
          ? list.map((r) => (r.id === id ? { ...r, body: "", removed_by_author: true } : r))
          : list.filter((r) => r.id !== id)),
    );
    setSentReplyIds((ids) => {
      if (!ids.has(id)) return ids;
      const next = new Set(ids);
      next.delete(id);
      return next;
    });
    onChanged();
  }

  // The thread's own count, once it has been opened: reply_count is the
  // server's snapshot from the last feed load and goes stale the moment the
  // reader adds one.
  const shownCount = replies ? readableCount(replies) : post.reply_count;
  // A moderator's own Pin or Unpin shows at once, before the feed's next read
  // brings the same answer (and moves the post to its place).
  const pinned = Boolean(pinNow !== undefined ? pinNow : post.pinned_at);
  const feast = post.category === "feast";
  const question = post.category === "question";
  // The saint of the day's card says which calendar it keeps to staff, who are
  // shown both (2.0), and a tagged post says so to the owner. No other card asks.
  const standing = feast || tagged ? use(StandingContext) : NO_STANDING;
  // Purify's own (2.0, his word of 2026-12-05): the saint of the day and an announcement stand on a
  // card of their own, a soft surface with a fine edge all round, never a stripe down one side.
  const announcement = pinned && !feast;
  // In a question, what verified clergy said comes first, then the rest in
  // the order it was said.
  const orderedReplies = useMemo(
    () =>
      question && replies
        ? [...replies].sort((a, b) => (b.author_clergy ? 1 : 0) - (a.author_clergy ? 1 : 0))
        : (replies ?? []),
    [question, replies],
  );

  // The words as readers now see them: the last edit's, until the feed brings it.
  const view = withSaved(post, saved);
  // Save is offered once the words differ, and a discussion still has some.
  const editedTitle = post.kind === "discussion" ? editTitle.trim() || null : null;
  const editedBody = editBody.trim() || null;
  const canSaveEdit =
    !busy &&
    (post.kind !== "discussion" || (editedBody?.length ?? 0) >= 2) &&
    (editedTitle !== (view.title ?? null) || editedBody !== (view.body ?? null));

  // An announcement folds sooner: it sits above everything else.
  const longBody =
    (view.body?.length ?? 0) > (pinned ? 260 : 560) ||
    (view.body ?? "").split("\n").length > (pinned ? 4 : 8);
  const longQuote = (post.quote_text?.length ?? 0) > 520;
  const folded = (longBody || longQuote) && !unfolded;
  // Where a fold cuts the words off, its soft fade (app/globals.css, .post-fold).
  const bodyFold = useFoldCut<HTMLParagraphElement>(longBody && folded);
  const quoteFold = useFoldCut<HTMLParagraphElement>(longQuote && folded);

  const authorHandle = post.author_handle ?? null;
  const seed: ProfileSeed | null = authorHandle
    ? {
        handle: authorHandle,
        name: post.author_name,
        avatar: post.author_avatar,
        verified: post.author_verified,
        tier: post.author_mark ?? null,
        decoration: post.author_decoration ?? null,
        clergy: post.author_clergy ?? null,
        nameColor: post.author_name_color ?? null,
        // Undefined when the server did not say (an older one sends no author_status):
        // the card keeps the line's place then (lib/profile/openedFirst.ts, statusWay).
        status: post.author_status,
        colors: post.author_colors,
      }
    : null;
  // What this reader may do with the post. The menu asks it for itself
  // (ForStaff), so Pin and Tag come to those who have them without a card
  // being drawn again.
  const menuFor = ({ staff, owner }: Standing): ActionMenuItem[] => {
    const menuItems: ActionMenuItem[] = [];
    if (authorHandle && seed && !removed) {
      menuItems.push({ label: t("community.viewProfile"), onSelect: () => opener?.open(authorHandle, seed) });
    }
    // Moderators and admins (staff) pin a post to the top as an announcement, and
    // unpin it. Nobody else is shown it, and the server refuses anyone else. The
    // day's feast thread pins itself, so it is not theirs to move.
    if (staff && !removed && !feast) {
      menuItems.push({ label: pinned ? t("community.unpin") : t("community.pin"), onSelect: () => void setPin(!pinned), disabled: pinBusy });
    }
    // The owner tags a post for Claude to read and act on; nobody else is shown it.
    if (owner && !removed) {
      menuItems.push({ label: tagged ? t("community.untag") : t("community.tag"), onSelect: () => void setTag(!tagged), disabled: tagBusy });
    }
    if (removed) {
      // Nothing of anyone's is left to act on: no menu at all.
    } else if (mine) {
      menuItems.push({ label: t("common.edit"), onSelect: () => startEdit(), disabled: busy || editing });
      menuItems.push({ label: t("community.delete"), onSelect: () => setConfirmingDelete(true), danger: true, disabled: busy });
    } else if (signedIn) {
      // Both require an account: an anonymous report cannot be weighed or
      // rate-limited, and a block has to belong to somebody to be applied.
      // Reporting asks someone else to act; blocking takes effect for this
      // reader straight away. App Review guideline 1.2 asks for both.
      menuItems.push({
        label: reported ? t("community.reported") : t("community.report"),
        onSelect: () => void report(),
        disabled: reported,
      });
      menuItems.push({
        label: muted ? t("community.muted") : t("community.mute"),
        onSelect: () => void mute(),
        disabled: muted,
      });
      menuItems.push({
        label: blocked ? t("community.blocked") : t("community.block"),
        onSelect: () => setConfirmingBlock(true),
        danger: true,
        disabled: blocked,
      });
    }
    return menuItems;
  };

  // A thread hangs from the writer's picture while the post has replies.
  const threadHangs = !removed && (shownCount > 0 || open);

  return (
    <article
      ref={cardRef}
      id={postAnchorId(post.id)}
      // Set like a page (1.8, the owner's pick of r3-02, B): no box around a
      // post, the writer's picture in a rail at the start and the words beside
      // it, a hairline between one post and the next (drawn by the feed). The
      // row reaches a little past the column on each side, inside its own
      // box, so the light a notification brings (notify-lit) has room around
      // the words: content-visibility clips anything drawn outside the box.
      //
      // scroll-mt clears the sticky mobile top bar when a notification link
      // scrolls this row into view.
      //
      // A PINNED POST IS MARKED, NOT JUST MOVED. Sitting at the top of a
      // reverse-chronological feed is ambiguous: it reads as the newest post,
      // and a reader who came back an hour later would think nothing had been
      // written since. The label over it says the position is deliberate.
      className={cn(
        "community-post -mx-3 scroll-mt-24 rounded-2xl px-3 py-4",
        (feast || announcement) && !removed && "my-3 bg-paper/[0.045] px-4 ring-1 ring-inset ring-paper/10",
        // content-visibility: a card off screen is not laid out or painted
        // until it comes near, which is most of what scrolling a long feed
        // costs. The intrinsic size keeps the scrollbar honest meanwhile.
        //
        // Only where the browser holds the screen (1.9, the arbiter's word of
        // 2026-11-11; app/globals.css, `.cv-card`, has the measure). A post is
        // rarely the 320px it is given, so one that is drawn above a reader
        // who is scrolling up changes size, and a browser that does not
        // anchor its scroll lets the screen jump by the difference. There
        // every post is drawn.
        //
        // Never on a post the first screen shows (`whole`, 1.9, Updates 77).
        // A post that may wait is laid out first at the 320px and its own
        // height comes after, so the posts under it rose into place as the
        // feed opened (Gate 3b, 2026-11-15: the second post 81px, 3 of 3).
        // Off the screen the browser anchors the scroll, so a placeholder
        // there changes size unseen.
        !whole && "[contain-intrinsic-size:auto_320px] supports-[overflow-anchor:auto]:[content-visibility:auto]",
        lit === "post" && "notify-lit",
      )}
    >
      {/* The saint of the day: the icon, the day's name for it, the saint, and the life. */}
      {feast && !removed ? <FeastPlate title={view.title} slug={post.feast_slug} calendar={post.feast_calendar} staff={standing.staff} /> : null}
      {/* What the post is for, over it, in sentence case: no pills. */}
      {(feast || question || pinned) && !(feast && !removed) ? (
        <p className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-caption font-semibold leading-tight text-paper/65">
          {feast ? (
            <span className="inline-flex items-center gap-1.5 text-premium-ink">
              <CrossIcon size={12} />
              {pinned ? t("community.feastToday") : t("community.feastDay")}
            </span>
          ) : question ? (
            <>
              <span>{t("community.askAPriest")}</span>
              {(post.clergy_reply_count ?? 0) > 0 ? (
                <>
                  <span aria-hidden className="text-paper/30">·</span>
                  <span className="inline-flex items-center gap-1 text-paper/85">
                    <ClergySeal mark="clergy" size={13} />
                    {t("community.answeredByClergy")}
                  </span>
                </>
              ) : null}
            </>
          ) : null}
          {pinned && !feast ? (
            <span className="inline-flex items-center gap-1.5 text-paper/80">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M12 17v5" />
                <path d="M9 10.8V4h6v6.8l3 3.2H6l3-3.2Z" />
              </svg>
              {t("community.announcement")}
            </span>
          ) : null}
        </p>
      ) : null}

      <div className="grid grid-cols-[38px_minmax(0,1fr)] gap-x-3">
        {/* The rail: the writer's picture, and while the post has replies a
            line running down from it, as a thread hangs from what was said. */}
        <div className="flex flex-col items-center">
          {/* The picture is the 44px way to the writer's profile, as on a
              reply: 38px drawn, and its reach fits the gap beside it. The
              name under 44px is named below. */}
          {/* A placeholder has no writer to show: the rail stays empty. */}
          {removed ? null : (
            <AuthorButton seed={seed} decorative className="hit-44 shrink-0 rounded-full">
              <Avatar name={post.author_name} url={post.author_avatar} size={38} decoration={post.author_decoration} />
            </AuthorButton>
          )}
          {threadHangs ? <span aria-hidden className="community-rail mb-1.5 mt-2 w-[1.5px] flex-1 rounded-full" /> : null}
        </div>

        <div className="min-w-0">
          <div className="flex items-start gap-1">
            {/* The name opens the author's profile; when and what, after it.
                A placeholder says only what happened to it, and when it was
                written: its writer is not named (lib/community/withdrawn.ts). */}
            {removed ? (
              <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5 pt-0.5 font-sans leading-tight">
                <span className="text-[14.5px] text-paper/70">{t("community.removedByAuthor")}</span>
                <span className="text-[13px] text-paper/50">· {timeAgo(post.created_at)}</span>
              </p>
            ) : (
            <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5 pt-0.5 leading-tight">
              <AuthorButton
                seed={seed}
                smallBecause="a 44px reach here would cover the post's first line and the menu beside the name; the picture beside it and the menu's View profile are the 44px ways to the profile"
                className="inline-flex min-w-0 max-w-full items-center gap-1 font-sans text-[14.5px] font-semibold text-paper"
              >
                <span
                  {...READERS_WORDS}
                  className={cn(
                    "truncate",
                    nameColorClass(post.author_name_color),
                    authorHandle && "decoration-paper/40 underline-offset-2 group-hover:underline",
                  )}
                >
                  {post.author_name}
                </span>
                <ClergySeal mark={post.author_clergy} />
                {post.author_verified ? <VerifiedBadge /> : null}
              </AuthorButton>
              {/* After the tick when both: standing first, support second.
                  Outside the name's button (1.9): a tap on the cross says what
                  it means, and a tap on the name still opens the profile. */}
              <SupporterMarkButton tier={post.author_mark} />
              <span className="font-sans text-[13px] text-paper/50">
                · {timeAgo(post.created_at)} · {t(POST_KIND_KEYS[post.kind])}
                {/* Changed since it was written: said once, as quietly as when. */}
                {view.edited_at ? ` · ${t("community.edited")}` : null}
                {standing.owner && tagged ? ` · ${t("community.tagged")}` : null}
              </span>
            </p>
            )}
            <ForStaff>
              {(who) => <ActionMenu className="-me-1.5 -mt-1 shrink-0" label={t("community.postActions")} items={menuFor(who)} />}
            </ForStaff>
            <ConfirmDialog
              open={confirmingBlock}
              title={t("community.blockConfirmTitle", { name: post.author_name })}
              description={t("community.blockConfirmBody")}
              confirmLabel={t("community.block")}
              cancelLabel={t("common.cancel")}
              destructive
              onConfirm={() => void block()}
              onCancel={() => setConfirmingBlock(false)}
            />
            <ConfirmDialog
              open={confirmingDelete}
              title={t("community.deleteConfirmTitle")}
              description={t("community.deleteConfirmBody")}
              confirmLabel={t("community.delete")}
              cancelLabel={t("common.cancel")}
              destructive
              pending={busy}
              onConfirm={() => void removePost()}
              onCancel={() => setConfirmingDelete(false)}
            />
            <ConfirmDialog
              open={askReply !== null}
              title={t("community.filteredTitle")}
              description={t("community.filteredBody")}
              confirmLabel={t("community.filteredPost")}
              cancelLabel={t("community.filteredEdit")}
              pending={busy}
              onConfirm={() => {
                const text = askReply;
                setAskReply(null);
                if (text) void sendReply(text, undefined, true);
              }}
              onCancel={() => {
                // Back to the box, as written, to change.
                if (askReply) setDraft(askReply);
                setAskReply(null);
              }}
            />
            {/* The same question for an edit, and the same way back to it. */}
            <ConfirmDialog
              open={askEdit || askReplyEdit}
              title={t("community.filteredTitle")}
              description={t("community.filteredBodyEdit")}
              confirmLabel={t("community.filteredSave")}
              cancelLabel={t("community.filteredEdit")}
              pending={busy}
              onConfirm={() => {
                const reply = askReplyEdit ? editingReply : null;
                setAskEdit(false);
                setAskReplyEdit(false);
                if (reply) void saveReplyEdit(reply, true);
                else void saveEdit(true);
              }}
              onCancel={() => {
                setAskEdit(false);
                setAskReplyEdit(false);
              }}
            />
            <ConfirmDialog
              open={confirmingReplyDelete !== null}
              title={t("community.deleteReplyConfirmTitle")}
              description={t("community.deleteConfirmBody")}
              confirmLabel={t("community.delete")}
              cancelLabel={t("common.cancel")}
              destructive
              pending={busy}
              onConfirm={() => {
                if (confirmingReplyDelete) void removeReply(confirmingReplyDelete);
              }}
              onCancel={() => setConfirmingReplyDelete(null)}
            />
          </div>

          {/* A placeholder draws none of its writer's words: not the server's,
              which has none, and not this card's own copy in the moment
              between deleting here and the feed's next read. */}
          {view.title && !editing && !removed && !feast ? (
            <h3 dir="auto" {...READERS_WORDS} className={cn("mt-1.5 text-paper", announcement ? "text-[21px] leading-[1.22]" : "text-[19px] leading-[1.28]")}>
              <SymbolText text={view.title} />
            </h3>
          ) : null}

          {post.quote_text && !removed ? (
            // A line from Scripture or a Father is a card worth sharing (the
            // owner's rule, 1.8): the words whole under the cross, where they
            // are from, a tap to read them there and Share as a picture. Until
            // 1.8 it was the house quotation, a rule beside the words, which
            // the sheet replaces with this card (r3-02, Anna's verse).
            <figure className="community-quote mt-2.5 rounded-[18px] border border-paper/[0.11] px-4 pb-3 pt-4 text-center">
              <PurifyMark size={22} className="community-quote-mark mx-auto mb-2.5 block text-paper" />
              <blockquote>
                <p
                  ref={quoteFold}
                  id={`${partsId}-quote`}
                  className={cn(
                    "whitespace-pre-line font-serif text-[17px] font-medium leading-[1.5] text-paper",
                    longQuote && folded && "post-fold",
                  )}
                  style={longQuote && folded ? foldLines(6, 1.5) : undefined}
                >
                  {post.quote_text}
                </p>
              </blockquote>
              <span aria-hidden className="mx-auto mt-3 block h-[1.5px] w-7 rounded-full bg-paper/70" />
              <figcaption className="mt-2.5 flex items-center justify-between gap-2">
                {post.quote_href ? (
                  <Link
                    href={post.quote_href}
                    aria-label={t("today.saintWords.readSource")}
                    title={t("today.saintWords.readSource")}
                    className="tap-press hit-44 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-paper/10 bg-paper/[0.07] text-paper/85 hover:text-paper"
                  >
                    <Book size={15} />
                  </Link>
                ) : (
                  <span aria-hidden className="size-8 shrink-0" />
                )}
                <span className="min-w-0 font-sans text-caption font-semibold leading-snug text-paper/70">
                  {post.quote_source}
                </span>
                <button
                  type="button"
                  onClick={() => setMaking(true)}
                  aria-label={t("today.verse.shareAsPicture")}
                  title={t("today.verse.shareAsPicture")}
                  className="tap-press hit-44 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-paper/10 bg-paper/[0.07] text-paper/85 hover:text-paper"
                >
                  <Share size={15} />
                </button>
              </figcaption>
            </figure>
          ) : null}

          {editing ? (
            // The words as fields where they stood (components/community/EditWords.tsx);
            // a shared line above them stays as it is, Purify's own.
            <EditWords
              kind={post.kind === "discussion" ? "discussion" : "share"}
              title={editTitle}
              onTitle={setEditTitle}
              body={editBody}
              onBody={setEditBody}
              fieldRef={editRef}
              fieldClass={field}
              canSave={canSaveEdit}
              onSave={() => void saveEdit()}
              onCancel={cancelEdit}
            />
          ) : view.body && !removed ? (
            <p
              ref={bodyFold}
              id={`${partsId}-words`}
              dir="auto"
              {...READERS_WORDS}
              className={cn(
                "mt-2 whitespace-pre-wrap break-words font-sans text-[15px] leading-[22px] text-paper/85",
                longBody && folded && "post-fold",
              )}
              style={longBody && folded ? foldLines(pinned ? 4 : 6, BODY_LEAD) : undefined}
            >
              {/* Folded or not, the writer's own lines and paragraphs. The fold
                  ends in a soft fade, so one that lands on the blank line between
                  two paragraphs reads as well as any other. */}
              <MentionText text={view.body} links={Boolean(post.author_staff || post.author_verified)} />
            </p>
          ) : null}
          {(longBody || longQuote) && !editing && !removed ? (
            <button
              type="button"
              onClick={() => movePage(() => setUnfolded((v) => !v), { grows: [cardRef.current] })}
              aria-expanded={unfolded}
              aria-controls={`${partsId}-quote ${partsId}-words`}
              className="hit-44 mt-1.5 inline-flex items-center gap-1 font-sans text-[13.5px] font-semibold text-paper/90 hover:text-paper"
            >
              {unfolded ? t("community.showLess") : t("community.readMore")}
              <ChevronDown size={15} className={cn("motion-safe:transition-transform", unfolded && "rotate-180")} />
            </button>
          ) : null}
          {/* A campaign its writer attached (2.0), as the overview's card. */}
          {post.campaign && !editing && !removed ? <PostCampaignCard campaign={post.campaign} /> : null}

          {/* One action row, bare words and marks on the page: the like and its
              opposite, the candle that opens Amen and the rest in a tray over
              the row (r3-30 A), and the replies at the far end. */}
          {/* Not while the words are open to edit, where Save and Cancel stand;
              and on a placeholder only its replies, there being nothing left
              to like or answer with Amen. */}
          {editing ? null : (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1">
            {removed ? null : (
              <>
                <ReactionButtons
                  postId={post.id}
                  likeCount={post.like_count}
                  dislikeCount={post.dislike_count}
                  mine={myReaction}
                  canReact={signedIn}
                />
                <ResponseButtons postId={post.id} counts={countsOf(post)} mine={myResponses} canRespond={signedIn} />
              </>
            )}
            <button
              type="button"
              onClick={() => void toggleReplies()}
              aria-expanded={open}
              aria-controls={`${partsId}-replies`}
              // h-9 to match the reactions exactly. items-center alone cannot
              // line up two things of different heights when one of them is a bare
              // text button: the optical baseline lands wherever the shorter one's
              // box happens to put it.
              className="hit-44 ms-auto inline-flex h-9 items-center gap-1 ps-1 font-sans text-[13px] font-semibold text-paper/60 hover:text-paper"
            >
              {tn("community.replyCount", shownCount)}
              <ChevronDown size={14} className={cn("motion-safe:transition-transform", open && "rotate-180")} />
            </button>
          </div>
          )}

          {actionError ? (
            <p className="mt-2 font-sans text-detail text-rose-300" role="alert">
              {actionError}
            </p>
          ) : null}

          {open ? (
            <div id={`${partsId}-replies`} className="mt-3 space-y-3.5 border-t border-paper/[0.06] pt-3.5">
              {question ? (
                <p className="font-sans text-caption leading-relaxed text-paper/50">{t("community.askThreadNote")}</p>
              ) : null}
              {repliesState === "loading" && replies === null ? (
                // As many rows as the post says it has replies, three at most, so what opens
                // is near the size of what arrives: with two rows whatever the count, a
                // thread with no replies opened 254px tall and folded back to 67px a moment
                // later. Busy while it waits, which is also what the page follows it by
                // (lib/ui/showOpened.ts).
                <div aria-busy aria-label={t("community.loadingReplies")}>
                  <SkeletonList rows={Math.min(Math.max(post.reply_count, 0), 3)} />
                </div>
              ) : repliesState === "error" && replies === null ? (
                <div className="rounded-lg border border-paper/10 bg-black/20 p-4 text-center">
                  <p className="font-sans text-detail text-paper/70">
                    {t("community.repliesFailed")}
                  </p>
                  <button
                    type="button"
                    onClick={() => void askRepliesAgain()}
                    className="hit-44 mt-2 font-sans text-detail font-semibold text-gold-pale hover:text-paper"
                  >
                    {t("community.tryAgain")}
                  </button>
                </div>
              ) : (
                orderedReplies.map((r) => {
                  if (r.removed_by_author) {
                    return (
                      // A reply its writer deleted after someone answered: its
                      // place kept, so the answer after it still reads, with
                      // nothing of it or of its writer (lib/community/withdrawn.ts).
                      // It starts where a reply's words start, past the
                      // picture's place, so the column of words holds.
                      <p
                        key={r.id}
                        id={replyAnchorId(r.id)}
                        className="scroll-mt-28 ps-[38px] font-sans text-caption text-paper/60"
                      >
                        {t("community.removedByAuthor")} · {timeAgo(r.created_at)}
                      </p>
                    );
                  }
                  if (r.author_muted && !opened.has(r.id)) {
                    return (
                      // A row a finger can meet (it stood at 35px, made of its padding
                      // and one line), with a fine whole edge: a dashed box reads as a
                      // place where something is missing (build 93 note 4), and this is a
                      // reply that is there. Its words start where the reader's language does.
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setOpened((s) => new Set(s).add(r.id))}
                        className="flex min-h-11 w-full items-center rounded-lg border border-paper/12 px-3 py-2 text-start font-sans text-caption text-paper/45 hover:text-paper/70"
                      >
                        {t("community.mutedReply")}
                      </button>
                    );
                  }
                  // In a question, what verified clergy said stands first, in
                  // its own light: a raised panel, white edged, its label lit.
                  const clergyAnswer = question && Boolean(r.author_clergy);
                  const writer = replySeed(r);
                  return (
                    <div
                      key={r.id}
                      id={replyAnchorId(r.id)}
                      className={cn(
                        "scroll-mt-28 rounded-xl",
                        clergyAnswer && "community-clergy-answer rounded-2xl border border-paper/25 px-3 pb-2 pt-2.5",
                        // The light reaches a little past the words (the loose
                        // variant), so it reads as a row and the row does not move.
                        lit === r.id && "notify-lit notify-lit-loose",
                      )}
                    >
                      {clergyAnswer ? (
                        <p className="community-lit mb-2 flex items-center gap-1.5 font-sans text-caption font-semibold text-paper">
                          <ClergySeal mark={r.author_clergy} size={14} />
                          {t("community.clergyAnswer")}
                        </p>
                      ) : null}
                      <div className="flex items-start gap-2.5">
                        {/* The picture is the 44px way to the writer's profile:
                            its reach fits the gap beside it (the arbiter's yes,
                            2026-11-10). The name under 44px is named below. */}
                        <AuthorButton
                          seed={replySeed(r)}
                          decorative
                          className="hit-44 shrink-0 rounded-full"
                        >
                          <Avatar name={r.author_name} url={r.author_avatar} size={28} decoration={r.author_decoration} />
                        </AuthorButton>
                        <div className="min-w-0 flex-1">
                          <p className="flex flex-wrap items-center gap-1 font-sans text-caption text-paper/50">
                            {r.author_handle ? (
                              <AuthorButton
                                seed={replySeed(r)}
                                smallBecause="a 44px reach here would cover the reply's first line; the picture beside it and the menu's View profile are the 44px ways to the profile"
                                className={cn(
                                  "font-semibold text-paper/85 decoration-paper/40 underline-offset-2 hover:text-paper hover:underline",
                                  nameColorClass(r.author_name_color),
                                )}
                              >
                                <span {...READERS_WORDS}>{r.author_name}</span>
                              </AuthorButton>
                            ) : (
                              <span {...READERS_WORDS} className={cn("font-semibold text-paper/85", nameColorClass(r.author_name_color))}>{r.author_name}</span>
                            )}
                            <ClergySeal mark={r.author_clergy} size={14} />
                            {r.author_verified ? <VerifiedBadge size={14} /> : null}
                            <SupporterMarkButton tier={r.author_mark} size={14} />
                            <span>
                              · {timeAgo(r.created_at)}
                              {r.edited_at ? ` · ${t("community.edited")}` : null}
                            </span>
                          </p>
                          {editingReply === r.id ? (
                            // As a post's words open: the field where the words
                            // stood, Cancel and Save under it (EditWords).
                            <EditWords
                              kind="reply"
                              body={replyEdit}
                              onBody={setReplyEdit}
                              fieldRef={replyEditRef}
                              fieldClass={field}
                              canSave={!busy && tidyReply(replyEdit).length > 0 && tidyReply(replyEdit) !== r.body}
                              onSave={() => void saveReplyEdit(r.id)}
                              onCancel={() => setEditingReply(null)}
                            />
                          ) : (
                          <p dir="auto" {...READERS_WORDS} className="mt-0.5 whitespace-pre-wrap break-words font-sans text-[13.5px] leading-[1.48] text-paper/85">
                            <MentionText text={r.body} links={Boolean(r.author_staff)} />
                          </p>
                          )}
                          {/*
                            Asked for twice by readers, on 25 August and again on 20
                            September ("it would be cool to be able to like responses").
                            Everything underneath already supported it: the table
                            carries the counts, a trigger keeps them, the reactions
                            route takes a replyId, and /api/community/mine returns the
                            reader's own. The thread never selected the counts and the
                            row never drew the button.
                          */}
                          {editingReply === r.id ? null : (
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <ReactionButtons
                              replyId={r.id}
                              likeCount={r.like_count ?? 0}
                              dislikeCount={r.dislike_count ?? 0}
                              mine={myReplyReactions[r.id] ?? null}
                              canReact={signedIn}
                              size="reply"
                            />
                            <ResponseButtons
                              replyId={r.id}
                              counts={countsOf(r)}
                              mine={myReplyResponses[r.id] ?? NO_KINDS}
                              canRespond={signedIn}
                              size="reply"
                            />
                          </div>
                          )}
                        </div>
                        <ReplyMenu
                          replyId={r.id}
                          signedIn={signedIn}
                          mine={myReplyIds.has(r.id) || sentReplyIds.has(r.id)}
                          busy={busy || editingReply === r.id}
                          onViewProfile={writer ? () => opener?.open(writer.handle, writer) : null}
                          onFailed={setActionError}
                          onEdit={() => startReplyEdit(r)}
                          onDelete={() => setConfirmingReplyDelete(r.id)}
                        />
                      </div>
                    </div>
                  );
                })
              )}
              {replyNotice ? (
                <p role="status" className="rounded-lg border border-paper/15 bg-paper/[0.05] px-3 py-2 font-sans text-caption text-paper/80">
                  {replyNotice}
                </p>
              ) : null}

              {/* The reader's own replies, still in flight or failed. */}
              {pending.map((p) => (
                <div key={p.tempId} className="flex items-start gap-2.5">
                  <Avatar name={me?.name ?? "R"} url={me?.avatar ?? null} size={28} />
                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-caption text-paper/50">
                      <span className="font-semibold text-paper/80">
                        {me?.name ?? ""}
                      </span>{" "}
                      ·{" "}
                      {p.status === "sending"
                        ? t("community.replySending")
                        : t("community.replyNotSent")}
                    </p>
                    <p
                      dir="auto"
                      {...READERS_WORDS}
                      // In the posted reply's own type and spacing, so nothing
                      // moves when it lands.
                      className={
                        "mt-0.5 whitespace-pre-wrap break-words font-sans text-[13.5px] leading-[1.48] " +
                        (p.status === "failed" ? "text-paper/50" : "text-paper/60")
                      }
                    >
                      {p.body}
                    </p>
                    {p.status === "failed" ? (
                      <div className="mt-1 flex gap-3">
                        <button
                          type="button"
                          onClick={() => void sendReply(p.body, p.tempId)}
                          disabled={busy}
                          className="hit-44 font-sans text-caption font-semibold text-gold-pale hover:text-paper disabled:opacity-50"
                        >
                          {t("community.tryAgain")}
                        </button>
                        <button
                          type="button"
                          onClick={() => discardPending(p.tempId)}
                          className="hit-44 font-sans text-caption font-semibold text-paper/55 hover:text-paper/80"
                        >
                          {t("community.discard")}
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}

              {/* No new replies under a post its writer deleted: the thread stays
                  to be read (the replies route refuses one). */}
              {me && !removed ? (
                // 44px to the touch at every width (min-h-11): on a phone the
                // 16px a field is held to made it so, and from 800 wide the box
                // and its button stood 40.7px (found by scripts/mock-own-words.mjs,
                // build 95 note 10; the gate's walks are signed out and never
                // open a thread's box).
                // The box grows with the words, a line at a time, so the reader
                // sees all they have written (the owner, 2026-12-03: "allow the
                // text preview to show what the user is typing"), to about six
                // lines and then scrolls within itself; its breaks are kept
                // (lib/community/replyWords.ts). Reply stays at its foot, by the
                // line being written, where the thumb is.
                <div className="flex items-end gap-2" data-reply-box="">
                  <MentionField
                    as="textarea"
                    rows={1}
                    grow
                    value={draft}
                    onChange={setDraft}
                    maxLength={2000}
                    placeholder={t("community.replyPlaceholder")}
                    className={cn(field, REPLY_SIZE)}
                    onKeyDown={(e) => {
                      // Enter is a new line on a phone, whose keyboard has no
                      // Shift; with a computer's keyboard it sends, and
                      // Shift+Enter is the new line.
                      if (!enterSends(e, typingByTouch())) return;
                      e.preventDefault();
                      // Same guard the button carries. Without it, Enter was the
                      // one path that could post an empty or duplicate reply.
                      if (busy || !tidyReply(draft)) return;
                      void sendReply(tidyReply(draft));
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => void sendReply(tidyReply(draft))}
                    disabled={busy || !tidyReply(draft)}
                    className="min-h-11 shrink-0 rounded-pill bg-paper px-4 font-sans text-detail font-semibold text-night disabled:opacity-50"
                  >
                    {t("community.reply")}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* A shared line as a picture: the sheet the verse and the saints use. */}
      {making && pictureWords ? (
        <PictureSheet
          open={making}
          onClose={() => setMaking(false)}
          words={pictureWords}
          title={post.kind === "scripture" ? t("picture.title") : (post.quote_source ?? "")}
          name={post.quote_source ?? ""}
          caption={post.quote_source ?? ""}
        />
      ) : null}
    </article>
  );
}

/**
 * Memoised: with the feed reconciled on every refresh, a card whose post,
 * reaction and handlers did not change is not rendered again.
 */
const PostCard = memo(PostCardInner);

/**
 * How many posts at the head of the feed are drawn whole from their first
 * frame (1.9, Updates 77): enough for the first screen of a phone, and of a
 * tall window when the posts are short. Every post after them waits until it
 * comes near (content-visibility, on PostCard), which is where a long feed
 * saves its work, and a placeholder there changes size off the screen.
 */
const FIRST_SCREEN_POSTS = 8;

/**
 * A post with what the reader's last edit saved, until the feed brings that
 * edit. Compared as times: the database and the route write the same moment
 * in two forms (…+00:00 and …Z).
 */
function withSaved(post: CommunityPost, saved: SavedPost | null): CommunityPost {
  if (!saved?.edited_at) return post;
  const fedAt = post.edited_at ? Date.parse(post.edited_at) : Number.NaN;
  if (fedAt >= Date.parse(saved.edited_at)) return post;
  return { ...post, title: saved.title, body: saved.body, edited_at: saved.edited_at };
}

/** The caret at the end of words just opened to edit. */
function focusEnd(el: HTMLTextAreaElement | HTMLInputElement | null) {
  if (!el) return;
  el.focus();
  const end = el.value.length;
  el.setSelectionRange(end, end);
}

/**
 * An author's name and picture, as the way into their profile.
 *
 * A post or reply from before profiles has no @handle, and then this is the
 * plain row it always was. `decorative` is for a picture beside a name that
 * opens the same profile: one stop for the keyboard and the screen reader,
 * not two.
 */
function AuthorButton({
  seed,
  decorative = false,
  className,
  smallBecause,
  children,
}: {
  seed: ProfileSeed | null;
  decorative?: boolean;
  className?: string;
  /**
   * Why this button may stay under 44px, named on it for checkMock
   * (data-mock-allow), where a larger reach would cover words a reader taps.
   */
  smallBecause?: string;
  children: React.ReactNode;
}) {
  const opener = useContext(ProfileOpenerContext);
  if (!seed || !opener) return <span className={className}>{children}</span>;
  return (
    <button
      type="button"
      onClick={() => opener.open(seed.handle, seed)}
      // The profile starts loading as the finger lands, before the tap ends.
      onPointerDown={() => prefetchProfile(seed.handle)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") opener.hover(seed.handle, seed, e.currentTarget);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") opener.leave();
      }}
      tabIndex={decorative ? -1 : undefined}
      aria-hidden={decorative ? true : undefined}
      {...(smallBecause ? { "data-mock-allow": "target", "data-mock-why": smallBecause } : {})}
      className={cn("group text-start", className)}
    >
      {children}
    </button>
  );
}

function replySeed(r: CommunityReply): ProfileSeed | null {
  return r.author_handle
    ? {
        handle: r.author_handle,
        name: r.author_name,
        avatar: r.author_avatar,
        verified: r.author_verified,
        tier: r.author_mark ?? null,
        decoration: r.author_decoration ?? null,
        clergy: r.author_clergy ?? null,
        nameColor: r.author_name_color ?? null,
        // Undefined when the server did not say, as for a post's writer (statusWay).
        status: r.author_status,
        colors: r.author_colors,
      }
    : null;
}

/**
 * A fold of so many lines of a text whose lines are `lead` ems apart: its
 * leading as the text's class sets it, for a browser that cannot count in
 * lines (app/globals.css, .post-fold).
 */
function foldLines(lines: number, lead: number): CSSProperties {
  return { "--fold-lines": lines, "--fold-lead": lead } as CSSProperties;
}

/**
 * Marks a folded text whose words run past its fold with data-cut, so the
 * fold's soft fade is drawn only where something is cut off: a long message
 * on a wide screen can fit its fold whole. Measured by a ResizeObserver, which
 * answers before the fold is first painted and again whenever its box changes
 * size, and written straight to the element, so nothing is drawn again and no
 * card the feed has not laid out yet is laid out for it.
 */
function useFoldCut<T extends HTMLElement>(on: boolean) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!on || !el || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => el.toggleAttribute("data-cut", el.scrollHeight > el.clientHeight + 1));
    watch.observe(el);
    return () => {
      watch.disconnect();
      el.removeAttribute("data-cut");
    };
  }, [on]);
  return ref;
}

/**
 * Text with its @mentions made into ways to the person mentioned. Plain text
 * when there are none, which is almost always, so nothing extra is drawn.
 * `links`: the words are staff's (the server's author_staff, or the owner's
 * tick), so their web addresses are drawn as links too (LinkedText).
 */
function MentionText({ text, links = false }: { text: string; links?: boolean }) {
  const opener = useContext(ProfileOpenerContext);
  const parts = useMemo(() => splitMentions(text), [text]);
  if (!opener || parts.every((p) => !("handle" in p))) return links ? <LinkedText text={text} /> : <SymbolText text={text} />;
  return (
    <>
      {parts.map((p, i) =>
        "handle" in p ? (
          <button
            key={i}
            type="button"
            onClick={() => opener.open(p.handle)}
            onPointerDown={() => prefetchProfile(p.handle)}
            // In a line of a reader's words, as a link in a sentence is: a
            // 44px reach would lie over the words above and below it (WCAG
            // 2.5.8 leaves a target in a sentence out). checkMock excepts a
            // link in a line by itself; this is a button, so it is named.
            data-mock-allow="target"
            data-mock-why="a name inside a sentence of a reader's own words, as a link in a line of text is"
            className="font-semibold text-link-soft hover:underline"
          >
            {p.text}
          </button>
        ) : (
          <span key={i}>{links ? <LinkedText text={p.text} /> : <SymbolText text={p.text} />}</span>
        ),
      )}
    </>
  );
}

/**
 * Staff's words with their web addresses drawn as links (his word, 2026-12-08:
 * "allow links from moderators and owner to be clickable in the messages").
 * Only ever given words the server says are staff's; a reader's stay plain.
 * An address on purifyapp.net opens inside Purify by its path; any other opens
 * outside it, a plain link the phone hands to its browser or the right app, as
 * the update banner's store link does (components/update/UpdateBridge.tsx).
 * Underlined, so a link is told by more than its colour.
 */
function LinkedText({ text }: { text: string }) {
  const pieces = useMemo(() => splitLinks(text), [text]);
  if (!pieces.some(isLink)) return <SymbolText text={text} />;
  const look = "text-link-soft underline decoration-1 underline-offset-2 [overflow-wrap:anywhere] hover:decoration-2";
  // In a line of words, as a mention is: a 44px reach would lie over the lines around it.
  const inSentence = { "data-mock-allow": "target", "data-mock-why": "a link inside a sentence of staff's own words, as a link in a line of text is" };
  return (
    <>
      {pieces.map((p, i) =>
        !isLink(p) ? (
          <SymbolText key={i} text={p.text} />
        ) : p.inApp ? (
          <Link key={i} href={p.inApp} onClick={(e) => e.stopPropagation()} className={look} {...inSentence}>
            {p.text}
          </Link>
        ) : (
          <a key={i} href={p.href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={look} {...inSentence}>
            {p.text}
          </a>
        ),
      )}
    </>
  );
}

/**
 * The verified badge.
 *
 * shrink-0 beside a truncating name: without it the check is the thing that
 * gets squeezed out on a narrow screen, which is exactly backwards, since the
 * name is already readable when truncated and a half-drawn tick is not.
 *
 * aria-label rather than a decorative hidden icon. Whether an account is
 * verified is information, not ornament, and a screen reader should say so.
 *
 * Grey from 1.8, in the house greys beside a name (the owner's pick of r3-02
 * drew the marks so, an open question built as drawn): the clergy seal is
 * the white one, lit (ClergySeal), the tick a quiet grey under it, and the
 * Plus cross silver (SupporterMark). The disc's grey is mixed from the page's
 * own ink and ground (app/globals.css, .verified-tick), so it is grey on
 * every palette, Parchment included.
 */
function VerifiedBadge({ size = 15 }: { size?: number }) {
  const { t } = useTranslate();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="verified-tick shrink-0"
      role="img"
      aria-label={t("community.verified")}
    >
      <path
        className="verified-tick-disc"
        d="M12 1.6l2.36 1.64 2.84-.44 1.2 2.62 2.6 1.24-.46 2.84L22.4 12l-1.86 2.46.46 2.84-2.6 1.24-1.2 2.62-2.84-.44L12 22.4l-2.36-1.64-2.84.44-1.2-2.62-2.6-1.24.46-2.84L1.6 12l1.86-2.46-.46-2.84 2.6-1.24 1.2-2.62 2.84.44L12 1.6z"
      />
      <path
        d="M7.6 12.3l2.9 2.9 5.9-6.1"
        fill="none"
        stroke="var(--color-night, #101013)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

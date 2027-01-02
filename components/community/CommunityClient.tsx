"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { CommunityBell } from "@/components/community/CommunityBell";
import { CommunityHead } from "@/components/community/CommunityHead";
import { MyProfileCard, PlusProfileNudge, useSideColumn } from "@/components/community/CommunitySide";
import { PostOpenerContext, ProfileOpenerContext, SayContext, StandingContext, type PostOpener, type Say, type Standing } from "@/components/community/feed/contexts";
import { DoingsProvider } from "@/components/community/feed/doings";
import { PostCard } from "@/components/community/feed/PostCard";
import { FIRST_SCREEN_POSTS } from "@/components/community/feed/PostList";
import { PostPlace } from "@/components/community/feed/PostPage";
import { asRow, TalkTogether } from "@/components/community/feed/TalkTogether";
import { useAddressAsks } from "@/components/community/feed/useAddressAsks";
import { useFeed } from "@/components/community/feed/useFeed";
import { useFresh } from "@/components/community/feed/useFresh";
import { useMe } from "@/components/community/feed/useMe";
import { useProfiles } from "@/components/community/feed/useProfiles";
import { PrayBoard } from "@/components/community/pray/PrayBoard";
import { ProfileHoverCard } from "@/components/community/profile/ProfileHoverCard";
import { ProfileViewer } from "@/components/community/profile/ProfileViewer";
import { useAskStands, useClergyActive } from "@/components/community/useClergyActive";
import { EditPost } from "@/components/community/write/EditPost";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivalBoundary } from "@/components/layout/ArrivalBoundary";
import { UndoBar } from "@/components/ui/UndoBar";
import { useCampaignsAnswerForSwitch } from "@/lib/campaigns/useCampaignsOpen";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { cn } from "@/lib/cn";
import { feastShownTo } from "@/lib/community/feastText";
import { noteFeedDown } from "@/lib/community/feedMemory";
import { shownUnder } from "@/lib/community/feedRows";
import { ASK_HASH, halfFromHash, halfShown, hashForHalf, prayDoor, type CommunityHalf, type FeedFilter } from "@/lib/community/halves";
import type { CommunityNotification } from "@/lib/community/inbox";
import { postWriter } from "@/lib/community/newPost";
import { notificationTarget } from "@/lib/community/notificationTarget";
import { patched } from "@/lib/community/patches";
import { sortPinnedFirst } from "@/lib/community/pinning";
import { postOnPath } from "@/lib/community/postAddress";
import type { ResponseKind } from "@/lib/community/responses";
import { askForThread } from "@/lib/community/threadAsk";
import type { CommunityPost } from "@/lib/community/types";
import { hashFor } from "@/lib/nav/addressOpening";
import type { MyProfile } from "@/lib/profile/publicProfile";
import { movePage } from "@/lib/ui/inPageMove";
import { haptic } from "@/lib/ui/motion";
import { noteNav, returnBy } from "@/lib/ui/routeMotion";
import { useUndo } from "@/lib/ui/useUndo";

import "./feed/feed.css";

/**
 * Community: Pray together and Talk together, and a post's own page over them.
 *
 * 2.1, his note 44: "full community section revamp. a cleaner, less laggy,
 * minimal design". The feed is cards on the page's own ground, each opening its
 * post on a page of its own with its replies (components/community/feed), and
 * this file is what holds them together: who is reading, what was read, and
 * which of the two halves, and which post, the address asks for.
 *
 * Conversations carry three kinds of post: a discussion in the reader's own
 * words, or a VERBATIM shared line from the reader's Florilegium (scripture
 * or a Father, with its citation) plus an optional reflection. Shares can
 * only come from lines gathered inside Purify's own vetted library, so no
 * fresh doctrinal text enters the app through this surface.
 */

const noSubscribe = () => () => {};
const onTheDevice = () => true;
const inThePageHtml = () => false;

/** The switch's ids: `${HALF_ID}-tab-pray`, and the panel under it. */
const HALF_ID = "community-half";

/** A stable empty list, so a post nobody answered keeps one identity across renders. */
const NO_KINDS: ResponseKind[] = [];

/** How long a profile takes to go before a post asked for on it opens: the page cannot move while it is open. */
const PROFILE_GONE_MS = 360;

/** The parish group whose thread the address is asking for, if any. */
function groupFromHash(hash: string): string | null {
  if (!hash.startsWith("#group-")) return null;
  const id = hash.slice("#group-".length);
  // A uuid and nothing else. The value is put straight into a query string, and the route refuses a non-member anyway, but
  // a malformed id should never reach it in the first place.
  return /^[0-9a-fA-F-]{36}$/.test(id) ? id : null;
}

/** The half and the group's thread the address asks for (lib/community/halves.ts), and the switch. */
export function CommunityClient() {
  // Opened by a page switch, the address is known as the page is first drawn (lib/nav/addressOpening.ts), so it comes in on
  // the half it was opened for. Woken from the page's own HTML, which has no address, it is read a moment later: reading
  // it in the first state would hydrate mismatched whenever someone opens a link to one of the halves.
  const bySwitch = useSyncExternalStore(noSubscribe, onTheDevice, inThePageHtml);
  const [half, setHalf] = useState<CommunityHalf>(() => halfFromHash(bySwitch ? hashFor("/community") : ""));
  const [groupId, setGroupId] = useState<string | null>(() => groupFromHash(bySwitch ? hashFor("/community") : ""));

  useEffect(() => {
    const apply = () => {
      const { hash } = window.location;
      setHalf(halfFromHash(hash));
      setGroupId(groupFromHash(hash));
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const choose = useCallback((next: CommunityHalf) => {
    setHalf(next);
    // Switching halves by hand leaves any group scope behind: a group thread is only ever reached by its own link.
    setGroupId(null);
    // replaceState, not a router push: switching a half is not a new page in the reader's history, and pushing would make
    // Back walk the switch.
    window.history.replaceState(null, "", window.location.pathname + window.location.search + hashForHalf(next));
  }, []);

  return <CommunityScreen half={half} groupId={groupId} onChoose={choose} bySwitch={bySwitch} />;
}

function CommunityScreen({
  half: asked,
  groupId,
  onChoose,
  bySwitch,
}: {
  /** The half the address or the switch asks for. Shown only where it has something in it. */
  half: CommunityHalf;
  groupId: string | null;
  onChoose: (next: CommunityHalf) => void;
  bySwitch: boolean;
}) {
  const { t } = useTranslate();
  const { me, known, profile, setAvatar } = useMe();
  const { entry, offer, undo, dismiss } = useUndo();
  const say = useCallback<Say>((label, go) => offer({ label, restore: () => {}, ...(go ? { go } : { only: true }) }), [offer]);

  // ── The door to Pray together ────────────────────────────────────────────
  // Where Pray together is not open for this reader there is nothing behind its door: the switch is not drawn, an address
  // that asks for it shows the conversations, and Community is as a group's thread is. The door opens when the server says
  // it is open for this reader (lib/campaigns/useCampaignsOpen.ts); until it has said, the switch's place is kept empty on
  // a phone, so nothing under it moves when the switch comes (lib/community/halves.ts, prayDoor); for a reader the server
  // told no last time, no place is kept from the first frame, and it is not closed under the page as the answer comes.
  const campaignsOpen = useCampaignsAnswerForSwitch();
  const [placeKept, setPlaceKept] = useState(false);
  const door = prayDoor({ campaigns: campaignsOpen, placeKept });
  if (door === "waiting" && !groupId && !placeKept) setPlaceKept(true);
  const half = halfShown(asked, door);
  // Pray together, unless a group's thread is open: that is a conversation.
  const praying = half === "pray" && !groupId;

  // ── What is shown, and the post that is open over it ─────────────────────
  const [filter, setFilter] = useState<FeedFilter>(() => (bySwitch && hashFor("/community") === ASK_HASH ? "questions" : "all"));
  const [open, setOpen] = useState<string | null>(null);
  const { giftSent, about, aboutHeard } = useAddressAsks(() => setFilter("questions"));
  // Ask a Priest only while there is a priest to ask (2.1, the fifty, 32): undefined while asked.
  const clergy = useClergyActive();
  const stands = useAskStands(clergy);
  // Once it is known that there is none, a reader left on Ask a Priest (its filter gone) is put back on All.
  if (!stands && filter === "questions") setFilter("all");

  const feed = useFeed({ who: me?.id ?? null, known, groupId, filter, paused: open !== null, bySwitch });
  const { result, own, deleted, patches, fed } = feed;
  const { moderator, owner, tagged } = feed.standing;
  const standing = useMemo<Standing>(() => ({ staff: moderator, owner }), [moderator, owner]);
  const side = useSideColumn();
  const profiles = useProfiles();
  const { open: openProfile } = profiles;
  const viewOwn = useCallback((p: MyProfile) => openProfile(p.handle, { handle: p.handle, name: p.name, avatar: p.avatar }), [openProfile]);

  // ── Opening a post ───────────────────────────────────────────────────────
  // A step of the page's own history, with the post in the address (lib/community/postAddress.ts): the feed stays in the
  // page under it, and Back gives it as it was. `answering` is the reader who pressed the replies: the page opens at them.
  const answering = useRef(false);
  const openRef = useRef<string | null>(null);
  const openPost = useCallback((postId: string, replyId: string | null = null, answers = false) => {
    // How far down the feed they are; a post opened from another post leaves that as it was.
    if (openRef.current === null) noteFeedDown(window.scrollY);
    answering.current = answers;
    void askForThread(postId);
    window.history.pushState({ overCommunity: true }, "", postOnPath(window.location.pathname, postId, replyId, window.location.hash));
  }, []);
  const openCard = useCallback<PostOpener>((post, answers) => openPost(post.id, null, answers), [openPost]);
  const onOpen = useCallback((postId: string | null) => {
    openRef.current = postId;
    setOpen(postId);
  }, []);
  // Back to the feed. A post opened here steps back to it; one that was opened from outside has nothing of ours behind it,
  // so the address gives the post up and the feed is there.
  const leavePost = useCallback(() => {
    if ((window.history.state as { overCommunity?: boolean } | null)?.overCommunity) {
      returnBy(() => window.history.back());
      return;
    }
    noteNav("back");
    window.history.replaceState(null, "", window.location.pathname + (window.location.hash.startsWith("#group-") ? window.location.hash : ""));
  }, []);

  // A tap on a notification. A person opens as their profile; something written opens as its post, with the reply lit.
  const openNotification = useCallback(
    (n: CommunityNotification) => {
      const target = notificationTarget(n);
      if (target.kind === "none") return;
      haptic("light");
      if (target.kind === "profile") openProfile(target.handle, { handle: target.handle, name: n.actor_name, avatar: null });
      else openPost(target.postId, target.replyId);
    },
    [openProfile, openPost],
  );
  const openFromProfile = useCallback((postId: string) => window.setTimeout(() => openPost(postId), PROFILE_GONE_MS), [openPost]);

  // ── What a reader is shown ───────────────────────────────────────────────
  // The calendar the reader chose, the one Today reads (2.0: the saint of the day by calendar).
  const [calendarStyle] = useCalendarStyleDefault();
  const shownTo = useCallback(
    (posts: readonly CommunityPost[]) =>
      // Sorted here as well as in the query: a guard rather than the mechanism, and a moderator's own pin takes its place
      // at once. Nothing they have just deleted; and the saint of the day for the reader's own calendar, staff both (2.0,
      // his word of 2026-12-05).
      sortPinnedFirst(posts.filter((p) => !deleted.has(p.id) && feastShownTo(p, calendarStyle, moderator)).map((p) => patched(p, patches[p.id]))),
    [deleted, calendarStyle, moderator, patches],
  );
  const all = useMemo(() => shownTo(result?.state === "ok" ? result.posts : []), [result, shownTo]);
  const list = filter === "following" ? feed.following : filter === "questions" ? feed.questions : undefined;
  const other = useMemo(() => shownTo(list?.state === "ok" ? list.posts : []), [list, shownTo]);
  const feedPostIds = useMemo(() => new Set(result?.state === "ok" ? result.posts.map((p) => p.id) : []), [result]);
  const find = useCallback(
    (postId: string) => {
      const post = fed.get(postId);
      return post ? patched(post, patches[postId]) : null;
    },
    [fed, patches],
  );

  // A post's card in a list, handed what is its own and nothing else, so it is drawn again only when that has changed.
  const card = (p: CommunityPost, i: number) =>
    asRow(
      p,
      <PostCard
        post={p}
        signedIn={me !== null}
        mine={own.posts.has(p.id)}
        tagged={tagged.has(p.id)}
        myReaction={own.postReactions[p.id] ?? null}
        myResponses={own.postResponses[p.id] ?? NO_KINDS}
        whole={i < FIRST_SCREEN_POSTS}
      />,
    );

  // ── What is done to a post ───────────────────────────────────────────────
  const [editing, setEditing] = useState<{ post: CommunityPost; open: boolean; n: number } | null>(null);
  const stopEditing = useCallback(() => setEditing((e) => (e ? { ...e, open: false } : e)), []);
  const { patch, markDeleted, posted, reload } = feed;
  // One they have just sent stands in the feed as the page it was written on goes down, and the feed shows what it stands in.
  const writer = useMemo(() => me && postWriter(me, profile, moderator), [me, profile, moderator]);
  const { fresh, arrive } = useFresh();
  const onPosted = useCallback(
    (post: CommunityPost) => {
      posted(post);
      setFilter((f) => (shownUnder(f, post) ? f : "all"));
      arrive(post.id);
    },
    [posted, arrive],
  );
  const onCounted = useCallback(
    (postId: string, n: number) => {
      const post = fed.get(postId);
      if (post && post.reply_count !== n) patch(postId, { replies: { n, fed: post.reply_count } });
    },
    [fed, patch],
  );
  const onDeleted = useCallback(
    (postId: string) => {
      markDeleted(postId);
      if (openRef.current === postId) leavePost();
    },
    [markDeleted, leavePost],
  );

  const under = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLElement>(null);
  // The two halves change places in one move: the head stands still, the switch's ground slides, and what is under it goes
  // out and the other comes in.
  const choose = (next: CommunityHalf) => movePage(() => onChoose(next), { grows: [place.current], glides: [], rest: "still" });
  return (
    <SayContext.Provider value={say}>
      <ProfileOpenerContext.Provider value={profiles.opener}>
        <StandingContext.Provider value={standing}>
          <PostOpenerContext.Provider value={openCard}>
            <DoingsProvider
              signedIn={me !== null}
              signedOut={known && me === null}
              onPatch={patch}
              onDeleted={onDeleted}
              onTagged={feed.onTagged}
              onEdit={(post) => setEditing((e) => ({ post, open: true, n: (e?.n ?? 0) + 1 }))}
              onChanged={reload}
            >
              {/* What a post's page opens over, put out of sight while one is open (PostPlace). */}
              <div ref={under} data-community="">
                <CommunityHead
                  half={half}
                  onChoose={choose}
                  door={groupId ? "none" : door}
                  arrives={placeKept}
                  idBase={HALF_ID}
                  bell={known && me ? <CommunityBell onOpen={openNotification} /> : null}
                />
                {/* Pray together is as wide as the page: the card beside the conversations is theirs. */}
                <section
                  ref={place}
                  className={cn(
                    "mx-auto w-full max-w-[720px] px-5 pb-10 pt-5 lg:max-w-[1060px]",
                    !praying && "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10",
                  )}
                >
                  <div
                    className="min-w-0"
                    // The half the switch has open. A group's thread has no switch, and neither has Community where Pray
                    // together has nothing in it.
                    {...(groupId || door !== "open" ? {} : { role: "tabpanel", id: `${HALF_ID}-panel-${half}`, "aria-labelledby": `${HALF_ID}-tab-${half}` })}
                  >
                    {praying ? (
                      // Nothing of it is drawn, or asked for, before the server has said that it is open for this reader: nothing
                      // here is shown and then taken away.
                      door === "open" ? <PrayBoard /> : null
                    ) : (
                      <TalkTogether
                        me={me}
                        known={known}
                        profile={profile}
                        writer={writer}
                        onAvatar={setAvatar}
                        onProfile={viewOwn}
                        groupId={groupId}
                        feed={feed}
                        all={all}
                        other={other}
                        card={card}
                        filter={filter}
                        onFilter={setFilter}
                        stands={stands}
                        clergyActive={clergy?.active ?? null}
                        about={about}
                        onAboutHeard={aboutHeard}
                        onPosted={onPosted}
                        fresh={fresh}
                        giftSent={giftSent}
                      />
                    )}
                  </div>

                  {result?.state !== "dark" && !praying ? (
                    <aside className="hidden lg:block" aria-label={t("community.sideLabel")}>
                      <div className="sticky top-24 grid gap-3">
                        {side && me && profile ? <MyProfileCard profile={profile} onView={() => viewOwn(profile)} /> : null}
                        {side && me && profile && !profile.subscribed ? <PlusProfileNudge profile={profile} /> : null}
                        <p className="ui-caption px-1">{t("community.houseRules")}</p>
                      </div>
                    </aside>
                  ) : null}
                </section>
              </div>

              <ArrivalBoundary>
                <PostPlace
                  underRef={under}
                  find={find}
                  answeringRef={answering}
                  onOpen={onOpen}
                  me={me}
                  known={known}
                  own={own}
                  tagged={tagged}
                  onCounted={onCounted}
                  onChanged={reload}
                  onBack={leavePost}
                />
              </ArrivalBoundary>

              <ProfileViewer
                handle={profiles.viewing?.handle ?? null}
                seed={profiles.viewing?.seed ?? null}
                onClose={profiles.close}
                myHandle={profile?.handle ?? null}
                signedIn={Boolean(me)}
                feedPostIds={feedPostIds}
                onOpenPost={openFromProfile}
                onOpenProfile={openProfile}
                onBlocked={reload}
              />
              <ProfileHoverCard target={profiles.hovered} onOpen={openProfile} onKeep={profiles.keep} onLeave={profiles.leave} />
              {editing && me ? (
                <EditPost
                  key={editing.n}
                  uid={me.id}
                  post={editing.post}
                  open={editing.open}
                  onSaved={(postId, saved) => patch(postId, { saved })}
                  onClose={stopEditing}
                  onLeft={() => say(t("writeNew.changesKept"))}
                />
              ) : null}
              <UndoBar entry={entry} onUndo={undo} onGo={dismiss} />
            </DoingsProvider>
          </PostOpenerContext.Provider>
        </StandingContext.Provider>
      </ProfileOpenerContext.Provider>
    </SayContext.Provider>
  );
}

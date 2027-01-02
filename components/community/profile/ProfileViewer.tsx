"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { ProfileCampaigns } from "@/components/campaigns/ProfileCampaigns";
import { ActionMenu, type ActionMenuItem } from "@/components/community/ActionMenu";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { MedalCase, MyMedalCase } from "@/components/community/profile/ProfileBadges";
import { ARRIVE, ProfileAbout, ProfileMoment, followClass } from "@/components/community/profile/ProfileCard";
import { ProfileFoot, ProfileHead, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { READERS_WORDS } from "@/components/community/readersWords";
import { SymbolText } from "@/components/community/SymbolText";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Close } from "@/components/ui/icons/Close";
import { HaloedHead } from "@/components/ui/icons/HaloedHead";
import { SkeletonList } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { blockCommunityAuthor, muteCommunityAuthor, unmuteCommunityAuthor } from "@/lib/community/client";
import { POST_KIND_KEYS, timeAgo } from "@/lib/community/types";
import { useIsNative } from "@/lib/platform/native";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { cachedProfile, loadProfile, patchCachedProfile } from "@/lib/profile/cache";
import {
  fetchRelation,
  greetNameDay,
  reportProfile,
  setFollow,
  startGiftCheckout,
} from "@/lib/profile/client";
import { useProfileCampaigns } from "@/lib/campaigns/useProfileCampaigns";
import { profileDoors } from "@/lib/profile/doors";
import { followingNow, followShown, statusWay } from "@/lib/profile/openedFirst";
import type { ProfileRelation, ProfileSeed, PublicProfile } from "@/lib/profile/publicProfile";
import { handleBeside } from "@/lib/profile/readerName";
import { SITE_URL } from "@/lib/site";
import { useReducedMotion } from "@/lib/ui/motion";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { SHEET_RISE_MS, useDraggableSheet } from "@/lib/ui/useDraggableSheet";
import { copyText as putOnClipboard } from "@/lib/ui/copyText";

/**
 * A reader's profile, opened from their name or picture in Community (drawn anew for N41 and N47).
 *
 * One page that rises, and one scroll: the head (ProfileHead.tsx), a name day or a prayer request when there is one, who
 * they are (ProfileAbout), their badges, their posts, their campaigns, and the readers you both follow. There were three
 * doors, and a reader had to open each to learn whether anything stood behind it. No streak: it lives on Today and You.
 *
 * One card, two shapes, like every pop-up in Purify (lib/ui/useDraggableSheet): on a phone a sheet that follows the finger
 * and closes on a flick down; above `md` a centred card.
 *
 * Read by @handle from /api/community/profile, which serves a fixed projection: nothing here can learn an auth id or an
 * email. How the viewer stands with the profile (following, greeted) is a second, private read, /api/community/relation.
 *
 * FAST TO OPEN, AND STILL ONCE OPEN. The request starts when a finger touches the name (lib/profile/cache.ts), and the
 * card opens at once with what the feed already knew (the seed: name, picture, frame, colors). It is as tall as it will
 * ever be from its first frame, so that nothing it holds moves it; what plays on the band, and the badges and posts below
 * the first screen, wait until it has risen (SHEET_RISE_MS); and once the band has played, nothing on it is drawn again.
 */

type Loaded =
  | { state: "loading" }
  | { state: "ok"; profile: PublicProfile }
  | { state: "missing" | "unavailable" | "error" };

const NO_COSMETICS = {
  bannerColor: null,
  bannerUrl: null,
  themePrimary: null,
  themeAccent: null,
  decoration: null,
  effect: null,
  nameColor: null,
  bannerMotion: null,
};

/** What the card shows while the profile loads: the seed from the feed. */
function seedProfile(seed: ProfileSeed): PublicProfile {
  return {
    handle: seed.handle,
    name: seed.name,
    avatar: seed.avatar,
    verified: Boolean(seed.verified),
    tier: seed.tier ?? null,
    joinedAt: null,
    bio: null,
    // From the feed (lib/community/authorStatus.ts): the line stands from the
    // first frame instead of pushing the card's rows down when the profile comes.
    status: seed.status ?? null,
    patronSaint: null,
    favoriteVerse: null,
    cosmetics: { ...NO_COSMETICS, ...seed.colors, decoration: seed.decoration ?? null, nameColor: seed.nameColor ?? null },
    badges: [],
    posts: [],
    parish: null,
    private: false,
    postsHidden: false,
    nameDay: null,
    nowReading: null,
    // The seal is known from the feed, so it is there from the first frame.
    clergy: seed.clergy ? { rank: seed.clergy === "clergy" ? null : seed.clergy, jurisdiction: null, parish: null } : null,
    links: [],
  };
}

export function ProfileViewer({
  handle,
  seed,
  onClose,
  myHandle,
  signedIn,
  feedPostIds,
  onOpenPost,
  onOpenProfile,
  onBlocked,
}: {
  /** The @handle to show, or null when closed. */
  handle: string | null;
  /** What the feed already knows of this reader, to draw before the profile loads. */
  seed?: ProfileSeed | null;
  onClose: () => void;
  /** The signed-in reader's own handle, to offer Edit instead of the menu. */
  myHandle: string | null;
  signedIn: boolean;
  /** Posts on screen in the feed, which a profile's post can scroll to. */
  feedPostIds?: Set<string>;
  onOpenPost?: (postId: string) => void;
  /** Open another profile in this card (a mutual follow). */
  onOpenProfile?: (handle: string, seed?: ProfileSeed) => void;
  /** After a block, so the feed can drop that reader's posts. */
  onBlocked?: () => void;
}) {
  const { t, tn } = useTranslate();
  const reduced = useReducedMotion();
  const native = useIsNative();
  const open = handle !== null;
  // The last handle stays drawn while the card slides away.
  const [shown, setShown] = useState<string | null>(handle);
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  const [relation, setRelation] = useState<ProfileRelation | null>(null);
  // Follow, as the viewer last tapped it on this card. Follow stands from the
  // card's first frame and answers a tap before the viewer's standing is read
  // (build 97 note 6): drawn by the relation when it comes, and by the tap
  // over it, so a relation read before the tap cannot undo it.
  const [chosen, setChosen] = useState<boolean | null>(null);
  // The card was drawn without the status line (the feed did not know it): it
  // opens when the profile brings it, instead of pushing Follow down a line.
  const [statusLate, setStatusLate] = useState(false);
  // The feed's server did not say whether there is one: the line's place is
  // kept from the card's first frame, and what comes fades in there.
  const [statusHeld, setStatusHeld] = useState(false);
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [reported, setReported] = useState(false);
  const [confirmingBlock, setConfirmingBlock] = useState(false);
  // The card has finished rising: what plays on the band plays now, and what lies below the first screen is built.
  const [risen, setRisen] = useState(false);
  const [busy, setBusy] = useState<"follow" | "greet" | "gift" | null>(null);
  // The verse's picture sheet stands over the card (VerseCard): while it is
  // up, Escape and the Android back button are its, not the card's.
  const [picturing, setPicturing] = useState(false);
  // When it last went down: one press of back is heard by every listener, the
  // sheet's and the card's, in whichever order they were added.
  const picture = useRef({ up: false, downAt: 0 });
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const { mounted, panelRef, scrimRef, bodyRef, grab } = useDraggableSheet({ open, onClose, reduced, half: 1 });

  // This reader's campaigns as anyone may see them (1.9; lib/campaigns/useProfileCampaigns.ts), asked for once the
  // profile itself has come and never for a private one. Empty while campaigns are closed.
  const campaigns = useProfileCampaigns(open && loaded.state === "ok" && !loaded.profile.private ? loaded.profile.handle : null);

  // Each opening starts with nothing left over from the last one. Done while rendering, not in an effect, so the first
  // frame of the card is already the right profile.
  const [openedFor, setOpenedFor] = useState<string | null>(handle);
  if (handle !== openedFor) {
    setOpenedFor(handle);
    if (handle !== null) {
      setShown(handle);
      setNotice(null);
      setPicturing(false);
      setReported(false);
      setRelation(null);
      setChosen(null);
      setRisen(false);
      const cached = cachedProfile(handle);
      setLoaded(cached ? { state: "ok", profile: cached } : { state: "loading" });
      // With no seed the whole profile fades in together, so nothing is pushed.
      // A seed whose server did not say keeps the status line's place
      // (statusWay): the main web's feed sent no author_status on 2026-11-14,
      // so every status came a second after the card and pushed Follow down.
      const way = statusWay(seed, Boolean(cached));
      setStatusLate(way === "late");
      setStatusHeld(way === "held");
    }
  }

  useEffect(() => {
    if (!open || !shown) return;
    let alive = true;
    void (async () => {
      const res = await loadProfile(shown, { fresh: version > 0 });
      if (!alive) return;
      if (res.ok) {
        setLoaded({ state: "ok", profile: res.profile });
      } else {
        setLoaded((prev) =>
          // A failed refresh keeps a profile already on screen.
          prev.state === "ok"
            ? prev
            : {
                state:
                  res.status === 404 ? (/not open/i.test(res.error) ? "unavailable" : "missing") : "error",
              },
        );
      }
    })();
    return () => {
      alive = false;
    };
  }, [open, shown, version]);

  // How the viewer stands with this reader. Signed in only, after the card
  // is up: it never holds the profile back.
  useEffect(() => {
    if (!open || !shown || !signedIn) return;
    let alive = true;
    void (async () => {
      const res = await fetchRelation(shown);
      if (alive && res.ok) setRelation(res.relation);
    })();
    return () => {
      alive = false;
    };
  }, [open, shown, signedIn]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => setRisen(true), reduced ? 0 : SHEET_RISE_MS + 20);
    return () => window.clearTimeout(timer);
  }, [open, shown, reduced]);

  // Another profile opened in the same card begins at its top.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [shown, bodyRef]);

  // Their name has gone up past the card's top: a bar says it again. The browser tells of it, so scrolling asks nothing.
  const [past, setPast] = useState(false);
  const named = loaded.state === "ok";
  useEffect(() => {
    const body = bodyRef.current;
    const name = body?.querySelector("#profile-name");
    if (!mounted || !body || !name) return;
    const seen = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < body.getBoundingClientRect().top + 60), { root: body, rootMargin: "-52px 0px 0px 0px" });
    seen.observe(name);
    return () => {
      seen.disconnect();
      setPast(false);
    };
  }, [mounted, shown, named, bodyRef]);

  useEffect(() => {
    if (!mounted) return;
    lockBodyScroll();
    setOverlayOpen(true);
    return () => {
      unlockBodyScroll();
      setOverlayOpen(false);
    };
  }, [mounted]);

  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted) return;
    // An open ⋯ menu answers Escape itself and stops it there, and an open
    // picture sheet closes itself.
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape" || confirmingBlock || picturing) return;
      e.preventDefault();
      onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, confirmingBlock, picturing, onClose]);

  useAndroidBack(mounted, () => {
    if (!picture.current.up && Date.now() - picture.current.downAt > 400) onClose();
  });

  function onPicture(up: boolean) {
    picture.current = { up, downAt: up ? 0 : Date.now() };
    setPicturing(up);
  }

  /** Change the profile on screen and in the cache together. */
  function patchProfile(patch: Partial<PublicProfile>) {
    if (!shown) return;
    patchCachedProfile(shown, patch);
    setLoaded((prev) => (prev.state === "ok" ? { state: "ok", profile: { ...prev.profile, ...patch } } : prev));
  }

  async function copyLink() {
    if (!shown) return;
    try {
      if (!(await putOnClipboard(`${SITE_URL}/u/${shown}`))) throw new Error("the clipboard refused");
      setNotice(t("profile.linkCopied"));
    } catch {
      setNotice(t("profile.linkCopyFailed"));
    }
  }

  async function report() {
    if (!shown || reported) return;
    setReported(true);
    const res = await reportProfile(shown, null);
    if (res.ok) setNotice(t("profile.reportedNotice"));
    else {
      setReported(false);
      setNotice(t("community.reportFailed"));
    }
  }

  async function block() {
    setConfirmingBlock(false);
    if (!shown) return;
    const res = await blockCommunityAuthor({ profileHandle: shown });
    if (res.ok) {
      onBlocked?.();
      onClose();
    } else {
      setNotice(res.error ?? t("community.blockFailed"));
    }
  }

  /**
   * Mute or unmute. Quieter than a block and as easily undone, so it asks
   * nothing first: their posts leave the feed, their replies fold away.
   */
  async function toggleMute() {
    if (!shown || !relation) return;
    const next = !relation.muted;
    setRelation({ ...relation, muted: next });
    const res = next ? await muteCommunityAuthor({ profileHandle: shown }) : await unmuteCommunityAuthor({ profileHandle: shown });
    if (res.ok) {
      setNotice(next ? t("profile.mutedNotice") : t("profile.unmutedNotice"));
      onBlocked?.();
    } else {
      setRelation((r) => (r ? { ...r, muted: !next } : r));
      setNotice(res.error ?? t("community.muteFailed"));
    }
  }

  async function toggleFollow() {
    if (!shown || busy) return;
    // Before the standing is read, a tap follows: a follow already made is
    // made again harmlessly (an upsert on the server), so nothing waits on it.
    const next = !following;
    // On screen at once; put back if the server says no.
    setChosen(next);
    setBusy("follow");
    const res = await setFollow(shown, next);
    setBusy(null);
    if (!res.ok) {
      setChosen(!next);
      setNotice(t("profile.followFailed"));
    }
  }

  async function greet() {
    if (!shown || !relation || busy || relation.greeted) return;
    setRelation({ ...relation, greeted: true });
    setBusy("greet");
    const res = await greetNameDay(shown);
    setBusy(null);
    if (res.ok) {
      const day = loaded.state === "ok" ? loaded.profile.nameDay : null;
      if (day) patchProfile({ nameDay: { ...day, greetings: res.count } });
    } else {
      setRelation((r) => (r ? { ...r, greeted: false } : r));
      setNotice(t("profile.greetFailed"));
    }
  }

  async function gift() {
    if (!shown || busy) return;
    setBusy("gift");
    const res = await startGiftCheckout(shown);
    if (res.ok) {
      window.location.assign(res.url);
      return;
    }
    setBusy(null);
    setNotice(t("profile.giftFailed"));
  }

  if (!mounted || typeof document === "undefined") return null;

  const profile =
    loaded.state === "ok"
      ? loaded.profile
      : loaded.state === "loading" && seed && seed.handle === shown
        ? seedProfile(seed)
        : null;
  const ready = loaded.state === "ok";
  const cosmetics = profile?.cosmetics ?? NO_COSMETICS;
  const surface = profileSurface(cosmetics);
  const colored = Boolean(cosmetics.bannerUrl || cosmetics.bannerColor || surface.themed);
  const mine = Boolean(profile && myHandle && profile.handle === myHandle);
  const following = followingNow(chosen, relation);

  const menuItems: ActionMenuItem[] = [{ label: t("profile.copyLink"), onSelect: () => void copyLink() }];
  // Gift Plus: website only, because the app stores require their own billing
  // for anything digital, and only once the owner has switched it on.
  if (relation?.canGift && !native) {
    menuItems.unshift({ label: t("profile.giftPlus"), onSelect: () => void gift(), disabled: busy === "gift" });
  }
  if (signedIn) {
    menuItems.push({ label: reported ? t("community.reported") : t("profile.report"), onSelect: () => void report(), disabled: reported });
    if (relation && !relation.mine) {
      menuItems.push({ label: relation.muted ? t("community.unmute") : t("community.mute"), onSelect: () => void toggleMute() });
    }
    menuItems.push({ label: t("community.block"), onSelect: () => setConfirmingBlock(true), danger: true });
  }

  const actions = profile ? (
    mine ? (
      <Link href="/account/profile/edit" onClick={onClose} className={followClass(false)}>
        {t("profile.edit")}
      </Link>
    ) : (
      <>
        {/* From the first frame for a signed-in reader, not when the relation
            comes: drawn late, it pushed the menu 83px aside in one frame. */}
        {followShown(signedIn, mine, relation) ? (
          <button type="button" onClick={() => void toggleFollow()} aria-pressed={following} className={followClass(following)} data-mock-allow={surface.themed ? "gold" : undefined} data-mock-why="the accent of the theme this member chose">
            {following ? t("profile.following") : t("profile.follow")}
          </button>
        ) : null}
        <ActionMenu size="lg" label={t("profile.moreActions")} items={menuItems} />
      </>
    )
  ) : null;

  const posts = profile?.posts ?? [];
  const mutuals = relation?.mutuals ?? [];
  const parts = profile && ready ? profileDoors(profile, { inCommon: mutuals.length, campaigns: campaigns.length > 0 }) : [];

  const postList =
    posts.length === 0 ? (
      <p className="ui-line">{t("profile.noPosts")}</p>
    ) : (
      <ul className="pf-posts">
        {posts.map((p) => {
          const inFeed = Boolean(onOpenPost && feedPostIds?.has(p.id));
          const body = (
            <>
              <p className="ui-caption">
                {t(POST_KIND_KEYS[p.kind])} · {timeAgo(p.createdAt)}
              </p>
              {p.title ? (
                <p dir="auto" className="ui-text mt-1 font-semibold">
                  <SymbolText text={p.title} />
                </p>
              ) : null}
              {p.excerpt ? (
                <p dir="auto" className="ui-text mt-1 line-clamp-3">
                  <SymbolText text={p.excerpt} />
                </p>
              ) : null}
              {p.quoteSource ? <p className="ui-caption mt-1">{p.quoteSource}</p> : null}
              <p className="ui-caption mt-2">
                {tn("profile.likeCount", p.likes)} · {tn("community.replyCount", p.replies)}
              </p>
            </>
          );
          return (
            <li key={p.id}>
              {inFeed ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPost?.(p.id);
                  }}
                  className="ui-card pf-post press-card"
                >
                  {body}
                </button>
              ) : (
                <div className="ui-card pf-post">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    );

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={profile ? "profile-name" : undefined}
      aria-label={profile ? undefined : t("profile.title")}
      className="fixed inset-0 z-[80] flex items-start justify-center md:p-6"
    >
      <button
        ref={scrimRef}
        type="button"
        tabIndex={-1}
        aria-label={t("common.close")}
        onClick={onClose}
        className="absolute inset-0 bg-[var(--scrim)]"
        style={{ opacity: 0 }}
      />
      {/* Placed by its top, then lifted by its own height (centred on a wide screen by half of it). It is as tall as it
          will be from the first frame: when the profile comes, nothing outside its own words moves. */}
      <div
        ref={panelRef}
        data-profile-card
        className={cn(
          "relative top-full flex h-[92dvh] w-full -translate-y-full flex-col overflow-hidden rounded-t-[28px] shadow-float will-change-transform md:top-1/2 md:h-[min(86vh,880px)] md:max-w-[600px] md:-translate-y-1/2 md:rounded-[22px]",
          surfaceClass(surface),
        )}
        style={surface.style}
      >
        <div aria-hidden className="pf-bar" data-on={past ? "" : undefined}>
          <span {...READERS_WORDS} dir="auto" className="truncate">{profile?.name}</span>
        </div>
        {/* The grab strip over the top edge: on a phone the card drags from
            here both ways, and from its body when scrolled up. */}
        <div className="absolute inset-x-0 top-0 z-20 h-8 cursor-grab touch-none select-none active:cursor-grabbing md:hidden" {...grab}>
          <div className="flex justify-center pt-2">
            {/* White over a color or a picture, whatever the look; over the plain cloth and on the bar it is the look's own. */}
            <span aria-hidden className={cn("block h-1 w-9 rounded-full", past ? "bg-line" : colored ? "bg-white/80" : "bg-quiet")} />
          </div>
        </div>
        <button ref={closeRef} type="button" aria-label={t("common.close")} onClick={onClose} data-over={past ? undefined : ""} className="ui-icon absolute end-3 top-3 z-20" data-mock-allow={past ? undefined : "palette"} data-mock-why="the design's own button over a picture: half black and white on every look">
          <Close size={18} />
        </button>

        <div ref={bodyRef} className="relative flex flex-1 flex-col overflow-y-auto overscroll-contain scrollbar-thin">
          {profile ? (
            // With no seed from the feed the whole profile arrives at once, after
            // its loading lines: it fades in, filling backwards.
            <div key={profile.handle} className={cn("flex flex-1 flex-col", !seed && ARRIVE)}>
              <ProfileHead
                profile={profile}
                actions={actions}
                bare={!risen || !ready}
                statusArrives={statusLate}
                statusHeld={statusHeld}
                celebrating={Boolean(profile.nameDay)}
                afterHandle={relation?.followsYou ? t("profile.followsYou") : null}
              />
              <div className="pf-body">
                {notice ? (
                  <p role="status" className="ui-line">
                    {notice}
                  </p>
                ) : null}

                {profile.nameDay ? (
                  <ProfileMoment
                    icon={<HaloedHead size={28} />}
                    title={t("profile.nameDayToday")}
                    detail={profile.nameDay.saint}
                    count={profile.nameDay.greetings > 0 ? tn("profile.greetingCount", profile.nameDay.greetings) : null}
                    action={
                      relation && !relation.mine ? (
                        <MomentButton done={relation.greeted} onClick={() => void greet()}>
                          {relation.greeted ? t("profile.greeted") : t("profile.greet")}
                        </MomentButton>
                      ) : null
                    }
                  />
                ) : null}

                {!ready ? (
                  <div className="pt-2" aria-busy aria-label={t("profile.loading")}>
                    <SkeletonList rows={2} />
                  </div>
                ) : (
                  <>
                    {/* They fade in where the loading lines stood. */}
                    {parts.includes("about") ? (
                      <div className={cn("pf-says", ARRIVE)}>
                        <ProfileAbout profile={profile} onNavigate={onClose} onPicture={onPicture} />
                      </div>
                    ) : null}
                    {/* Most often below the first screen: built once the card has risen, and come as the words above them did. */}
                    {risen && parts.includes("badges") ? (
                      <section className={cn("pf-part", ARRIVE)} aria-labelledby="profile-badges">
                        <h3 id="profile-badges" className="ui-heading">{t("profile.tabBadges")}</h3>
                        {mine ? <MyMedalCase badges={profile.badges} /> : <MedalCase badges={profile.badges} />}
                      </section>
                    ) : null}
                    {risen && parts.includes("posts") ? (
                      <section className={cn("pf-part", ARRIVE)} aria-labelledby="profile-posts">
                        <h3 id="profile-posts" className="ui-heading">{t("profile.tabPosts")}</h3>
                        {postList}
                      </section>
                    ) : null}
                    {risen && campaigns.length > 0 ? (
                      <section className={cn("pf-part", ARRIVE)} aria-labelledby="profile-campaigns">
                        <h3 id="profile-campaigns" className="ui-heading">{t("prayNew.requests")}</h3>
                        <ProfileCampaigns campaigns={campaigns} onOpen={onClose} />
                      </section>
                    ) : null}
                    {risen && mutuals.length > 0 && !profile.private ? (
                      <section className={cn("pf-part", ARRIVE)} aria-labelledby="profile-common">
                        <h3 id="profile-common" className="ui-heading !mb-0">{t("profile.tabCommon")}</h3>
                        <p className="ui-line mb-3">{t("profile.commonHint")}</p>
                        <ul className="ui-group">
                          {mutuals.map((m) => (
                            <li key={m.handle} className="contents">
                              <button type="button" onClick={() => onOpenProfile?.(m.handle, { handle: m.handle, name: m.name, avatar: m.avatar })} className="ui-row">
                                <CommunityAvatar name={m.name} url={m.avatar} size={40} />
                                <span className="ui-words">
                                  <span className="truncate">{m.name}</span>
                                  {handleBeside(m.name, m.handle) ? <small className="truncate"><bdi>@{m.handle}</bdi></small> : null}
                                </span>
                                <ChevronRight size={18} className="rtl:-scale-x-100" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                  </>
                )}
              </div>
              {/* A theme's own hem ends the profile, at the card's foot when there is little above it. */}
              <div className="mt-auto pb-[env(safe-area-inset-bottom,0px)]">{ready ? <ProfileFoot cosmetics={cosmetics} /> : null}</div>
            </div>
          ) : (
            <div className="px-5 pb-10 pt-16">
              {loaded.state === "loading" ? (
                <div aria-busy aria-label={t("profile.loading")}>
                  <SkeletonList rows={3} />
                </div>
              ) : (
                <div className="py-6 text-center">
                  <p className="ui-heading">
                    {loaded.state === "unavailable" ? t("profile.notOpenYet") : loaded.state === "missing" ? t("profile.missing") : t("profile.loadFailed")}
                  </p>
                  {loaded.state === "error" ? (
                    <button
                      type="button"
                      // Asked again behind the card: no waiting state in its place (Updates 93).
                      onClick={() => setVersion((v) => v + 1)}
                      className="ui-quiet ui-on mt-4"
                    >
                      {t("community.tryAgain")}
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmingBlock}
        title={t("community.blockConfirmTitle", { name: profile?.name ?? "" })}
        description={t("community.blockConfirmBody")}
        confirmLabel={t("community.block")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={() => void block()}
        onCancel={() => setConfirmingBlock(false)}
      />
    </div>,
    document.body,
  );
}

function MomentButton({ done, onClick, children }: { done: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={done}
      aria-pressed={done}
      className={cn(
        "ui-quiet shrink-0",
        !done && "ui-on",
      )}
    >
      {children}
    </button>
  );
}

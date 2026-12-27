"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { ProfileAboutDoor, ProfileBanner, ProfileFace, ProfileTop, profileSurface, surfaceClass } from "@/components/community/profile/ProfileCard";
import { Medal } from "@/components/community/profile/ProfileBadges";
import { FACE, FACE_FITS, PIECES, PieceTile, type Plate } from "@/components/community/profile/PieceTile";
import { ProfileEffect } from "@/components/community/profile/ProfileEffect";
import { ClergyRequestCard } from "@/components/community/profile/ClergyRequestCard";
import { SaveStrip } from "@/components/community/profile/SaveStrip";
import { SocialLinkIcon } from "@/components/community/profile/SocialLinkIcon";
import { ImageCropSheet, type CropShape } from "@/components/profile/ImageCropSheet";
import { PatronChooser } from "@/components/profile/PatronChooser";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PREMIUM_CTA } from "@/components/premium/PremiumUI";
import { BookChooser, PlatformChooser } from "@/components/community/profile/ProfileChoosers";
import { SkeletonList } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api/client";
import { BOOKS, getBook } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { holdStillAway } from "@/lib/ui/stillWhileAway";
import { UNDO_MS } from "@/lib/ui/useUndo";
import { uploadAvatar } from "@/lib/community/client";
import {
  fetchMyProfile,
  removeBanner,
  saveMyProfile,
  setNowReadingOn,
  syncCalendar,
  uploadBanner,
  type ProfilePatch,
} from "@/lib/profile/client";
import { NAME_MAX, saveDisplayName } from "@/lib/profile/displayName";
import { rememberMyCard } from "@/lib/profile/myCard";
import { announcePicture } from "@/lib/profile/myPicture";
import { announcePatron } from "@/lib/profile/patronEvent";
import { patronList } from "@/lib/profile/patrons";
import {
  BANNER_COLORS,
  BANNER_MOTIONS,
  DECORATIONS,
  EFFECTS,
  GREYS,
  NAME_COLORS,
  SEASONAL_DECORATIONS,
  SEASONAL_EFFECTS,
  THEMES,
  bannerNeedsPlus,
  inSeason,
  nearestGrey,
  nextSeasonStart,
  normalizeHex,
  readableThemeColor,
  themeNeedsPlus,
  type Cosmetics,
} from "@/lib/profile/cosmetics";
import { STANDING_BADGES, shownBadges } from "@/lib/profile/badges";
import { dayWords } from "@/lib/profile/dayWords";
import { nameColorClass } from "@/lib/profile/nameColor";
import { MAX_SOCIAL_LINKS, SOCIAL_NETWORKS, networkName, shownLinks, type SocialNetwork } from "@/lib/profile/socialLinks";
import { HANDLE_COOLDOWN_MS, HANDLE_MAX, handleProblem, normalizeHandle } from "@/lib/profile/handle";
import { verseRef, type MyProfile, type PublicProfile } from "@/lib/profile/publicProfile";

/**
 * Editing your Community profile, with the card drawn live beside the form,
 * as others will see it (r3-28 A, the owner's pick for notes 75 and 81).
 *
 * The name is the first field (his note 31, 2026-12-24): Profile had two
 * Edits, one for the name and nothing else, one for everything but the name.
 * It is the account's own and is saved where it always was, by itself
 * (lib/profile/displayName.ts), and not through the profile's route.
 *
 * Free for everyone: name, picture, @handle, status line, about, patron saint,
 * favourite verse, and a banner and a theme in the four greys (his "two for
 * normal users", lib/profile/cosmetics.ts GREYS). With Purify Plus, like
 * Discord Nitro ("one for plus users"): the Church's colours and any colour
 * of one's own for the banner and the theme, gold among them, a banner
 * picture, an avatar frame, a profile effect, a name colour, a moving banner
 * and a choice of badges.
 *
 * A reader without Plus can try every Plus option on the preview before
 * paying; only saving it asks for Plus. The server holds the same line
 * (app/api/profile/me/route.ts), so this screen is a convenience, never the
 * rule. Saved Plus settings outlive a lapsed subscription and come back with
 * it; until then the card shows a saved colour in its nearest grey, as
 * others see it. No streak toggle: a profile shows no streak (refinement 4).
 */

type Draft = {
  name: string;
  handle: string;
  status: string;
  bio: string;
  patronSaint: string;
  verseBook: string;
  verseChapter: string;
  verseVerse: string;
  bannerColor: string | null;
  themePrimary: string | null;
  themeAccent: string | null;
  decoration: string | null;
  effect: string | null;
  parish: string;
  private: boolean;
  hidePosts: boolean;
  hideJoined: boolean;
  showNowReading: boolean;
  // 20261005
  links: { k: SocialNetwork; v: string }[];
  nameColor: string | null;
  bannerMotion: string | null;
  hiddenBadges: string[];
  pushCommunity: boolean;
};

type Patron = { slug: string; name: string };

const PARISH_MAX = 80;

/** Plus, whatever their value (the banner and the theme are Plus only outside the greys). */
const PLUS_KEYS: readonly (keyof Draft)[] = ["decoration", "effect", "nameColor", "bannerMotion", "hiddenBadges"];

/**
 * Where the colour picker starts, and what the moving banners are shown over,
 * while no banner colour is chosen: Smoke, the second of the four greys. It
 * was the gold banner until 1.8, which put gold in front of every reader
 * (gold is Plus only).
 */
const NO_BANNER = "#3a3a40";

/** Said to the guardrails' measure (scripts/mock-check.mjs), which reads only what the page says. */
const SAMPLES = {
  "data-mock-allow": "gold palette picture",
  "data-mock-why": "samples of a reader's own colours, shown as they are on every palette; gold is a Plus member's to wear (noGold.test.ts), and the empty ring is the choice of none",
};

/**
 * The swatch for "no colour": an empty ring in the house's quiet one, whole and
 * 1.5px (app/globals.css, .rule-node[data-quiet]). Never dashed: a dashed ring
 * is a placeholder, and the gate fails one (scripts/mock-check.mjs, "dashed").
 */
const NO_COLOUR = "block size-full rounded-full border-[1.5px] border-paper/[0.28]";

/** How long "Saved." is said, as the florilegium says its own (components/florilegium/AddToFlorilegium.tsx). */
const SAID_MS = 2400;

const STATUS_MAX = 60;
const BIO_MAX = 190;

function draftFrom(p: MyProfile): Draft {
  const [book = "", chapter = "", verse = ""] = p.favoriteVerse?.ref.split("/") ?? [];
  return {
    name: p.name,
    handle: p.handle,
    status: p.status ?? "",
    bio: p.bio ?? "",
    patronSaint: p.patronSaint?.slug ?? "",
    verseBook: book,
    verseChapter: chapter,
    verseVerse: verse,
    bannerColor: p.saved.bannerColor,
    themePrimary: p.saved.themePrimary,
    themeAccent: p.saved.themeAccent,
    decoration: p.saved.decoration,
    effect: p.saved.effect,
    parish: p.settings?.parish ?? "",
    private: p.settings?.private ?? false,
    hidePosts: p.settings?.hidePosts ?? false,
    hideJoined: p.settings?.hideJoined ?? false,
    showNowReading: p.settings?.showNowReading ?? false,
    links: (p.socialLinks ?? []).map((l) => ({ k: l.k, v: l.v })),
    nameColor: p.saved.nameColor ?? null,
    bannerMotion: p.saved.bannerMotion ?? null,
    hiddenBadges: p.hiddenBadges ?? [],
    pushCommunity: p.settings?.pushCommunity ?? false,
  };
}

/** "john/3/16" from the three verse fields, "" when all are empty, null when half done. */
function verseOf(d: Draft): string | null {
  const parts = [d.verseBook, d.verseChapter.trim(), d.verseVerse.trim()];
  if (parts.every((x) => !x)) return "";
  if (parts.some((x) => !x)) return null;
  return `${parts[0]}/${Number(parts[1])}/${Number(parts[2])}`;
}

/** Whole minutes until a handle changed at `changedAt` may change again. */
function minutesLeft(changedAt: string | null): number {
  if (!changedAt) return 0;
  const left = new Date(changedAt).getTime() + HANDLE_COOLDOWN_MS - Date.now();
  return left > 0 ? Math.ceil(left / 60000) : 0;
}

/** A banner colour changed to one outside the greys: a Plus option, tried on like the others. */
function plusBannerChanged(a: Draft, b: Draft): boolean {
  return a.bannerColor !== b.bannerColor && bannerNeedsPlus(a.bannerColor);
}

/** A theme changed to one outside the greys: a Plus option too. */
function plusThemeChanged(a: Draft, b: Draft): boolean {
  return (a.themePrimary !== b.themePrimary || a.themeAccent !== b.themeAccent) && themeNeedsPlus(a.themePrimary, a.themeAccent);
}

function plusChanged(a: Draft, b: Draft): boolean {
  return (
    plusBannerChanged(a, b) ||
    plusThemeChanged(a, b) ||
    a.decoration !== b.decoration ||
    a.effect !== b.effect ||
    a.nameColor !== b.nameColor ||
    a.bannerMotion !== b.bannerMotion ||
    a.hiddenBadges.join(",") !== b.hiddenBadges.join(",")
  );
}

export function ProfileEditor() {
  const { t } = useTranslate();
  const upgrade = useUpgradeModal();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable" | "error">("loading");
  const [saved, setSaved] = useState<Draft | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [patrons, setPatrons] = useState<Patron[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string; stays?: number } | null>(null);
  // Minutes until the handle may change again, worked out when the profile
  // arrives rather than on every render.
  const [cooldownMinutes, setCooldownMinutes] = useState(0);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [bannerBusy, setBannerBusy] = useState(false);
  // A picture being placed before it is saved (ImageCropSheet).
  const [crop, setCrop] = useState<{ file: File; shape: CropShape; open: boolean } | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const res = await fetchMyProfile();
      if (!alive) return;
      if (res.ok) {
        setProfile(res.profile);
        setSaved(draftFrom(res.profile));
        setDraft(draftFrom(res.profile));
        setCooldownMinutes(minutesLeft(res.profile.handleChangedAt));
        setState("ready");
        // The name day line follows the calendar this device keeps.
        const synced = await syncCalendar(res.profile);
        if (alive && synced) setProfile(synced);
      } else {
        setState(res.code === "unavailable" ? "unavailable" : "error");
      }
    })();
    void (async () => {
      try {
        const r = await apiFetch("/api/saints/patrons");
        if (!r.ok || !alive) return;
        const { patrons: all } = (await r.json()) as { patrons: Patron[] };
        if (alive) setPatrons(all);
      } catch {
        // The picker stays on the saint already chosen; nothing else depends on it.
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // "Saved." is said for a moment and leaves; what went wrong stays until the reader's next change.
  useEffect(() => {
    if (message?.tone !== "ok") return;
    const id = window.setTimeout(() => setMessage(null), message.stays ?? SAID_MS);
    return () => window.clearTimeout(id);
  }, [message]);

  // The patron saint's chooser, as Settings and You draw it (build 95 note 17).
  const patronRows = useMemo(() => patronList(patrons), [patrons]);

  if (state !== "ready" || !profile || !draft || !saved) {
    return (
      <div className="py-10">
        {state === "loading" ? (
          <div aria-busy aria-label={t("profile.loading")}>
            <SkeletonList rows={4} />
          </div>
        ) : (
          <p className="text-center font-sans text-ui text-paper/65">
            {state === "unavailable" ? t("profile.notOpenYet") : t("profile.loadFailed")}
          </p>
        )}
      </div>
    );
  }

  const subscribed = profile.subscribed;
  const set = (patch: Partial<Draft>) => {
    setDraft((d) => (d ? { ...d, ...patch } : d));
    setMessage(null);
  };

  // A name left empty is the name kept: nobody goes by nothing.
  const name = draft.name.trim() || saved.name;
  const nameChanged = name !== saved.name;
  const handle = normalizeHandle(draft.handle);
  const handleChanged = handle !== saved.handle;
  const problem = handleChanged ? handleProblem(handle) : null;
  const verse = verseOf(draft);
  const trying = !subscribed && plusChanged(draft, saved);
  // A season's piece put on before its day: on the card, with "Preview" over it, and never sent, since the server keeps
  // it for its season (app/api/profile/me/route.ts). The bar at the foot says when it comes back. One already kept from
  // its season is the reader's.
  const early = (id: string | null, kept: string | null) => Boolean(id && id !== kept && !inSeason(id));
  const earlyFrame = early(draft.decoration, saved.decoration);
  const earlyEffect = early(draft.effect, saved.effect);
  const settled: Draft = {
    ...draft,
    decoration: earlyFrame ? saved.decoration : draft.decoration,
    effect: earlyEffect ? saved.effect : draft.effect,
  };
  const returns = (id: string | null) => t("profile.returns", { date: dateLabel(nextSeasonStart(id) ?? "") });
  /** Under a season's name: that it is here, or its day alone, said in full to a screen reader. */
  const dayOf = (id: string) => (inSeason(id) ? { day: t("profile.inSeason") } : { day: dateLabel(nextSeasonStart(id) ?? ""), spoken: returns(id) });
  const ahead = [
    earlyFrame ? `${t(`profile.frameName.${draft.decoration}`)} · ${returns(draft.decoration)}` : null,
    earlyEffect ? `${t(`profile.effectName.${draft.effect}`)} · ${returns(draft.effect)}` : null,
  ].filter(Boolean);

  // The card as it will look, with any Plus option the reader is trying on.
  // A colour outside the greys kept from before, and not being tried on now,
  // shows as others see it without Plus: in its nearest grey.
  const bannerKept = !subscribed && bannerNeedsPlus(draft.bannerColor) && draft.bannerColor === saved.bannerColor;
  const themeKept =
    !subscribed &&
    themeNeedsPlus(draft.themePrimary, draft.themeAccent) &&
    draft.themePrimary === saved.themePrimary &&
    draft.themeAccent === saved.themeAccent;
  const keptTheme = themeKept ? nearestGrey(draft.themePrimary) : null;
  const theme =
    draft.themePrimary && draft.themeAccent
      ? keptTheme
        ? { primary: readableThemeColor(keptTheme.primary), accent: keptTheme.accent }
        : { primary: readableThemeColor(draft.themePrimary), accent: readableThemeColor(draft.themeAccent) }
      : { primary: null, accent: null };
  const cosmetics: Cosmetics = {
    bannerColor: bannerKept ? (nearestGrey(draft.bannerColor)?.primary ?? null) : normalizeHex(draft.bannerColor),
    bannerUrl: subscribed ? profile.saved.bannerUrl : null,
    themePrimary: theme.primary,
    themeAccent: theme.accent,
    decoration: draft.decoration,
    effect: draft.effect,
    nameColor: draft.nameColor,
    bannerMotion: draft.bannerMotion,
  };
  const patron = draft.patronSaint
    ? (patrons.find((p) => p.slug === draft.patronSaint) ??
      (profile.patronSaint?.slug === draft.patronSaint ? profile.patronSaint : null))
    : null;
  const preview: PublicProfile = {
    ...profile,
    name,
    handle: handle || profile.handle,
    status: draft.status.trim() || null,
    bio: draft.bio.trim() || null,
    patronSaint: patron,
    favoriteVerse: verse ? verseRef(verse, (slug) => getBook(slug)?.name ?? null) : null,
    cosmetics,
    // What will show: the links as they will read, the badges less the ones
    // kept off (tried on like any Plus option).
    links: shownLinks(draft.links.filter((l) => l.v.trim())),
    badges: shownBadges(profile.allBadges ?? profile.badges, draft.hiddenBadges, true),
  };

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  // Something that can be saved now: not a season's piece before its day.
  const savable = JSON.stringify(settled) !== JSON.stringify(saved);
  // A banner or a theme outside the greys, tried on by a reader without Plus,
  // is a Plus option, not a free change.
  const bannerTried = !subscribed && plusBannerChanged(draft, saved);
  const themeTried = !subscribed && plusThemeChanged(draft, saved);
  // Changes outside the Plus options, which anyone can save.
  const freeDirty = (Object.keys(draft) as (keyof Draft)[]).some(
    (k) =>
      !PLUS_KEYS.includes(k) &&
      !(k === "bannerColor" && bannerTried) &&
      !((k === "themePrimary" || k === "themeAccent") && themeTried) &&
      JSON.stringify(draft[k]) !== JSON.stringify(saved[k]),
  );

  function errorText(code: string | null): string {
    switch (code) {
      case "handle_length":
      case "handle_chars":
      case "handle_dots":
      case "handle_reserved":
      case "handle_cooldown":
      case "handle_taken":
      case "verse":
      case "saint":
      case "plus_required":
      case "out_of_season":
      // The word filter (lib/moderation).
      case "handle_unavailable":
      case "filtered":
        return t(`profile.err.${code}`);
      // Links (lib/profile/socialLinks.ts).
      case "links_unknown":
      case "links_invalid":
        return t("profile.err.linkInvalid");
      case "links_blocked":
        return t("profile.err.linkBlocked");
      case "links_too_many":
        return t("profile.err.linkTooMany", { count: MAX_SOCIAL_LINKS });
      case "unavailable":
        return t("profile.notOpenYet");
      default:
        return t("profile.err.saveFailed");
    }
  }

  async function save() {
    if (!profile || !draft || !saved || saving) return;
    if (problem) return setMessage({ tone: "error", text: t(`profile.err.handle_${problem}`) });
    if (verse === null) return setMessage({ tone: "error", text: t("profile.err.verseIncomplete") });
    const patch: ProfilePatch = {};
    if (handleChanged) patch.handle = handle;
    if (draft.status !== saved.status) patch.status = draft.status.trim() || null;
    if (draft.bio !== saved.bio) patch.bio = draft.bio.trim() || null;
    if (draft.patronSaint !== saved.patronSaint) patch.patronSaint = draft.patronSaint || null;
    if (verse !== verseOf(saved)) patch.favoriteVerse = verse || null;
    // A banner or a theme outside the greys goes only with Plus, as the Plus options below do.
    if (draft.bannerColor !== saved.bannerColor && !bannerTried) patch.bannerColor = draft.bannerColor;
    if ((draft.themePrimary !== saved.themePrimary || draft.themeAccent !== saved.themeAccent) && !themeTried) {
      patch.themePrimary = draft.themePrimary && draft.themeAccent ? draft.themePrimary : null;
      patch.themeAccent = draft.themePrimary && draft.themeAccent ? draft.themeAccent : null;
    }
    if (draft.parish !== saved.parish) patch.parish = draft.parish.trim() || null;
    if (draft.private !== saved.private) patch.private = draft.private;
    if (draft.hidePosts !== saved.hidePosts) patch.hidePosts = draft.hidePosts;
    if (draft.hideJoined !== saved.hideJoined) patch.hideJoined = draft.hideJoined;
    if (draft.showNowReading !== saved.showNowReading) patch.showNowReading = draft.showNowReading;
    if (draft.pushCommunity !== saved.pushCommunity) patch.pushCommunity = draft.pushCommunity;
    if (JSON.stringify(draft.links) !== JSON.stringify(saved.links)) {
      patch.socialLinks = draft.links.filter((l) => l.v.trim()).map((l) => ({ k: l.k, v: l.v.trim() }));
    }
    // Plus options go only with Plus. Tried-on ones stay on the preview.
    if (subscribed) {
      if (settled.decoration !== saved.decoration) patch.decoration = settled.decoration;
      if (settled.effect !== saved.effect) patch.effect = settled.effect;
      if (draft.nameColor !== saved.nameColor) patch.nameColor = draft.nameColor;
      if (draft.bannerMotion !== saved.bannerMotion) patch.bannerMotion = draft.bannerMotion;
      if (draft.hiddenBadges.join(",") !== saved.hiddenBadges.join(",")) patch.hiddenBadges = draft.hiddenBadges;
    }
    const nothingElse = Object.keys(patch).length === 0;
    if (nothingElse && !nameChanged) {
      // Only spaces were typed, or the name was emptied: the one kept stands in the field again.
      if (draft.name !== saved.name) setDraft({ ...draft, name: saved.name });
      else if (trying) upgrade.open("profile");
      return;
    }
    setSaving(true);
    setMessage(null);
    if (nameChanged) {
      try {
        await saveDisplayName(name);
      } catch {
        setSaving(false);
        return setMessage({ tone: "error", text: t("profile.err.saveFailed") });
      }
      // Saved by itself, so it stands whatever becomes of the rest.
      const named = { ...profile, name };
      setProfile(named);
      setSaved({ ...saved, name });
      setDraft({ ...draft, name });
      rememberMyCard(named);
      if (nothingElse) {
        setSaving(false);
        setMessage(trying ? { tone: "ok", text: t("profile.savedFreeParts"), stays: UNDO_MS } : { tone: "ok", text: t("profile.saved") });
        return;
      }
    }
    const res = await saveMyProfile(patch);
    setSaving(false);
    if (!res.ok) return setMessage({ tone: "error", text: errorText(res.code) });
    // The Bible reader on this device sends the open chapter only while this
    // is on (lib/profile/client.ts); the server checks the real switch too.
    setNowReadingOn(res.profile.settings?.showNowReading ?? false);
    // The My saint widget hears of a new patron at once, as it does from the
    // You tab's picker (note 85, lib/profile/patronEvent.ts).
    if (patch.patronSaint !== undefined) announcePatron(res.profile.patronSaint?.slug ?? null);
    setProfile(res.profile);
    rememberMyCard(res.profile);
    setCooldownMinutes(minutesLeft(res.profile.handleChangedAt));
    const fresh = draftFrom(res.profile);
    // Keep anything being tried on, so saving the rest does not take the
    // frame off the preview: a Plus option without Plus, a season's piece
    // before its day.
    const next = subscribed
      ? { ...fresh, decoration: earlyFrame ? draft.decoration : fresh.decoration, effect: earlyEffect ? draft.effect : fresh.effect }
      : {
          ...fresh,
          bannerColor: bannerTried ? draft.bannerColor : fresh.bannerColor,
          themePrimary: themeTried ? draft.themePrimary : fresh.themePrimary,
          themeAccent: themeTried ? draft.themeAccent : fresh.themeAccent,
          decoration: draft.decoration,
          effect: draft.effect,
          nameColor: draft.nameColor,
          bannerMotion: draft.bannerMotion,
          hiddenBadges: draft.hiddenBadges,
        };
    setSaved(fresh);
    setDraft(next);
    setMessage(trying ? { tone: "ok", text: t("profile.savedFreeParts"), stays: UNDO_MS } : { tone: "ok", text: t("profile.saved") });
  }

  async function changePhoto(file: File) {
    setPhotoBusy(true);
    setMessage(null);
    const res = await uploadAvatar(file);
    setPhotoBusy(false);
    if (res.ok && res.url) {
      const url = res.url;
      setProfile((p) => (p ? { ...p, avatar: url } : p));
      if (profile) rememberMyCard({ ...profile, avatar: url });
      // The nav and the phone header follow at once.
      announcePicture(url);
    } else setMessage({ tone: "error", text: res.error ?? t("community.photoFailed") });
  }

  async function changeBanner(file: File | null) {
    if (!subscribed) return upgrade.open("profile");
    setBannerBusy(true);
    setMessage(null);
    const res = file ? await uploadBanner(file) : await removeBanner();
    setBannerBusy(false);
    if (!res.ok) return setMessage({ tone: "error", text: res.error || errorText(res.code) });
    if (res.profile) setProfile(res.profile);
  }

  const surface = profileSurface(cosmetics);
  // What every small tile stands on: this card, in its own colours. Dark on every palette, as a card that wears a piece is.
  const plate: Plate = { className: surfaceClass({ ...surface, island: true }), style: surface.style };
  const counter = (n: number, max: number) => (
    <span className={cn("font-sans text-caption tabular-nums", n > max - 10 ? "text-paper/70" : "text-paper/45")}>
      {t("profile.charsLeft", { count: max - n })}
    </span>
  );

  // The card as Community shows it (r3-28 A): flat, the banner at the top, the
  // picture in its frame, the name, the status, and what About holds.
  const previewCard = (
    <div
      className={cn("relative overflow-hidden rounded-2xl border shadow-xl", surfaceClass(surface), surface.themed ? "border-white/10" : "border-paper/10")}
      style={surface.style}
    >
      <ProfileEffect effect={cosmetics.effect} quiet />
      <div className="relative z-10 px-4 pb-5 pt-10">
        <ProfileTop cosmetics={cosmetics} height={240} />
        <ProfileFace profile={preview} nameAs="p" compact />
        <div className="mt-5">
          {/* Your own card shows all of it even while it is private: the preview shows what you are hiding. */}
          <ProfileAboutDoor profile={{ ...preview, private: false }} />
        </div>
      </div>
      {trying || ahead.length > 0 ? (
        <span className="absolute left-3 top-3 z-20 rounded-pill bg-black/55 px-2.5 py-1 font-sans text-eyebrow font-semibold text-white">
          {t("profile.previewing")}
        </span>
      ) : null}
    </div>
  );

  return (
    <div className="pb-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-title text-paper">{t("profile.editTitle")}</h1>
          <p className="mt-1 font-sans text-detail text-paper/60">{t("profile.editSubtitle")}</p>
        </div>
        <Link
          href={`/community#@${saved.handle}`}
          className="inline-flex h-11 items-center rounded-pill border border-paper/20 px-4 font-sans text-detail font-semibold text-paper/85 hover:border-paper/40 hover:text-paper"
        >
          {t("profile.viewInCommunity")}
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        {/* Phone and tablet: the card first, so every change is seen. */}
        {/* Its effect holds still while it is off screen (lib/ui/stillWhileAway.ts, build 103 note 1). */}
        <div ref={holdStillAway} className="lg:order-2 lg:sticky lg:top-24">{previewCard}</div>

        <div className="min-w-0 space-y-5 lg:order-1">
          <Section title={t("profile.sectionYou")}>
            <div className="flex items-center gap-4">
              <CommunityAvatar name={name} url={profile.avatar} size={56} decoration={draft.decoration} />
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => photoRef.current?.click()}
                  disabled={photoBusy}
                  className="inline-flex h-11 items-center rounded-pill border border-paper/20 px-4 font-sans text-detail font-semibold text-paper/85 hover:border-paper/40 disabled:opacity-50"
                >
                  {photoBusy ? t("community.uploadingPhoto") : t("community.changePhoto")}
                </button>
                <p className="mt-1 font-sans text-caption text-paper/45">{t("profile.photoHint")}</p>
              </div>
              <input
                ref={photoRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setCrop({ file: f, shape: "avatar", open: true });
                  e.target.value = "";
                }}
              />
            </div>

            <Field label={t("common.displayName")} htmlFor="pe-name">
              <input dir="auto"
                id="pe-name"
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
                maxLength={NAME_MAX}
                autoComplete="name"
                className={FIELD}
              />
            </Field>

            <Field label={t("profile.handle")} htmlFor="pe-handle" hint={t("profile.handleHint")}>
              <div className="flex items-center rounded-lg border border-paper/15 bg-night focus-within:border-paper/40">
                <span className="pl-3.5 font-sans text-ui text-paper/45" aria-hidden="true">
                  @
                </span>
                <input dir="auto"
                  id="pe-handle"
                  value={draft.handle}
                  onChange={(e) => set({ handle: e.target.value.toLowerCase() })}
                  maxLength={HANDLE_MAX + 1}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={problem ? true : undefined}
                  aria-describedby="pe-handle-note"
                  className="min-h-11 w-full bg-transparent px-1.5 py-2.5 font-sans text-ui text-paper placeholder:text-paper/55 focus:outline-none"
                />
              </div>
              <p id="pe-handle-note" className={cn("mt-1.5 font-sans text-caption", problem ? "text-rose-300" : "text-paper/45")}>
                {problem
                  ? t(`profile.err.handle_${problem}`)
                  : handleChanged && cooldownMinutes > 0
                    ? t("profile.handleCooldownNote", { minutes: cooldownMinutes })
                    : t("profile.handleRule")}
              </p>
            </Field>

            <Field label={t("profile.status")} htmlFor="pe-status" aside={counter(draft.status.length, STATUS_MAX)}>
              <input dir="auto"
                id="pe-status"
                value={draft.status}
                onChange={(e) => set({ status: e.target.value })}
                maxLength={STATUS_MAX}
                placeholder={t("profile.statusPlaceholder")}
                className={FIELD}
              />
            </Field>

            <Field label={t("profile.aboutMe")} htmlFor="pe-bio" aside={counter(draft.bio.length, BIO_MAX)}>
              <textarea dir="auto"
                id="pe-bio"
                value={draft.bio}
                onChange={(e) => set({ bio: e.target.value })}
                maxLength={BIO_MAX}
                rows={3}
                placeholder={t("profile.bioPlaceholder")}
                className={FIELD}
              />
            </Field>

            <Field label={t("profile.parish")} htmlFor="pe-parish" aside={counter(draft.parish.length, PARISH_MAX)}>
              <input dir="auto"
                id="pe-parish"
                value={draft.parish}
                onChange={(e) => set({ parish: e.target.value })}
                maxLength={PARISH_MAX}
                placeholder={t("profile.parishPlaceholder")}
                className={FIELD}
              />
            </Field>
          </Section>

          <Section title={t("profile.sectionKeep")}>
            <Field label={t("profile.patronSaint")}>
              <PatronChooser
                patrons={patronRows}
                value={draft.patronSaint}
                named={profile.patronSaint?.slug === draft.patronSaint ? profile.patronSaint.name : null}
                onChoose={(slug) => set({ patronSaint: slug })}
                label={t("profile.patronSaint")}
              />
              {profile.nextNameDay && draft.patronSaint === saved.patronSaint ? (
                <p className="mt-1.5 font-sans text-caption text-paper/55">
                  {profile.nextNameDay.today
                    ? t("profile.nameDayIsToday")
                    : t("profile.nameDayOn", { date: dateLabel(profile.nextNameDay.date) })}
                </p>
              ) : null}
            </Field>
            <Field label={t("profile.favoriteVerse")}>
              <div className="grid grid-cols-[minmax(0,1fr)_76px_76px] gap-2">
                <BookChooser
                  value={draft.verseBook}
                  onChoose={(v) => set({ verseBook: v, ...(v ? {} : { verseChapter: "", verseVerse: "" }) })}
                />
                <input dir="auto"
                  inputMode="numeric"
                  aria-label={t("profile.verseChapter")}
                  placeholder={t("profile.verseChapterShort")}
                  value={draft.verseChapter}
                  onChange={(e) => set({ verseChapter: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                  className={FIELD}
                />
                <input dir="auto"
                  inputMode="numeric"
                  aria-label={t("profile.verseVerse")}
                  placeholder={t("profile.verseVerseShort")}
                  value={draft.verseVerse}
                  onChange={(e) => set({ verseVerse: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                  className={FIELD}
                />
              </div>
            </Field>
          </Section>

          <Section title={t("profile.sectionLinks")}>
            <p className="-mt-1 font-sans text-caption leading-relaxed text-paper/55">{t("profile.linksHint")}</p>
            <ul className="space-y-2">
              {draft.links.map((l, i) => (
                <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
                  {/* The pill lights as a whole, as the field beside it does
                      (focus:border-paper/40), and the chooser inside it draws
                      nothing of its own: it drew a thin box inside the pill
                      after a choice (build 103 note 2). */}
                  <PlatformChooser
                    value={l.k}
                    onChoose={(k) => set({ links: draft.links.map((x, j) => (j === i ? { ...x, k } : x)) })}
                  />
                  <input dir="auto"
                    value={l.v}
                    onChange={(e) => set({ links: draft.links.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)) })}
                    maxLength={200}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-label={t("profile.linkValue")}
                    placeholder={l.k === "website" ? "https://" : t("profile.linkUsername")}
                    className={FIELD}
                  />
                  <button
                    type="button"
                    onClick={() => set({ links: draft.links.filter((_, j) => j !== i) })}
                    className="hit-44 rounded-pill px-2 font-sans text-caption text-paper/55 hover:text-paper"
                  >
                    {t("profile.linkRemove")}
                  </button>
                </li>
              ))}
            </ul>
            {draft.links.length < MAX_SOCIAL_LINKS ? (
              <button
                type="button"
                onClick={() => set({ links: [...draft.links, { k: "instagram", v: "" }] })}
                className="inline-flex h-11 items-center rounded-pill border border-paper/20 px-4 font-sans text-detail font-semibold text-paper/85 hover:border-paper/40"
              >
                {t("profile.linkAdd")}
              </button>
            ) : null}
          </Section>

          <Section title={t("profile.sectionSharing")}>
            <Toggle
              label={t("profile.nowReadingToggle")}
              hint={t("profile.nowReadingToggleHint")}
              on={draft.showNowReading}
              onChange={(v) => set({ showNowReading: v })}
            />
            <Toggle
              label={t("profile.privateToggle")}
              hint={t("profile.privateToggleHint")}
              on={draft.private}
              onChange={(v) => set({ private: v })}
            />
            <Toggle
              label={t("profile.hidePostsToggle")}
              hint={t("profile.hidePostsToggleHint")}
              on={draft.hidePosts}
              onChange={(v) => set({ hidePosts: v })}
            />
            <Toggle
              label={t("profile.hideJoinedToggle")}
              hint={t("profile.hideJoinedToggleHint")}
              on={draft.hideJoined}
              onChange={(v) => set({ hideJoined: v })}
            />
            <Toggle
              label={t("profile.pushToggle")}
              hint={t("profile.pushToggleHint")}
              on={draft.pushCommunity}
              onChange={(v) => set({ pushCommunity: v })}
            />
          </Section>

          {/* The banner and the theme (r3-28): the four greys for everyone, then
              the Church's colours and one's own, which are Plus, tried on here
              like the Plus options below. */}
          <Section title={t("profile.sectionColors")}>
            {!subscribed ? <p className="-mt-1 font-sans text-caption leading-relaxed text-paper/55">{t("profile.colorsHint")}</p> : null}
            <Field label={t("profile.bannerColor")}>
              <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={t("profile.bannerColor")} {...SAMPLES}>
                {/* No colour: an empty ring, the house's quiet one (1.5px, whole). It was dashed, which
                    reads as a place where something is missing (build 93 note 4), and this is a choice. */}
                <Swatch selected={!draft.bannerColor} label={t("profile.none")} onClick={() => set({ bannerColor: null })}>
                  <span className={NO_COLOUR} />
                </Swatch>
                {GREYS.map((g) => (
                  <Swatch key={g.id} selected={draft.bannerColor === g.primary} label={t(`profile.color.${g.id}`)} onClick={() => set({ bannerColor: g.primary })}>
                    <span className="block size-full rounded-full" style={{ background: g.primary }} />
                  </Swatch>
                ))}
                <span aria-hidden className="mx-1 h-7 w-px bg-paper/15" />
                {BANNER_COLORS.map((c) => (
                  <Swatch
                    key={c.id}
                    selected={draft.bannerColor === c.hex}
                    // The Church's colours are Plus: named so, and tried on like the Plus options.
                    label={!subscribed ? `${t(`profile.color.${c.id}`)} · ${t("profile.plusTag")}` : t(`profile.color.${c.id}`)}
                    onClick={() => set({ bannerColor: c.hex })}
                  >
                    <span className="block size-full rounded-full" style={{ background: c.hex }} />
                  </Swatch>
                ))}
                <label className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-paper/20 text-paper/70 hover:border-paper/40">
                  <span className="sr-only">{!subscribed ? `${t("profile.customColor")} · ${t("profile.plusTag")}` : t("profile.customColor")}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <input
                    type="color"
                    value={draft.bannerColor ?? NO_BANNER}
                    onChange={(e) => set({ bannerColor: e.target.value })}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                </label>
                {!subscribed ? <PlusTag /> : null}
              </div>
            </Field>

            <Field label={t("profile.theme")}>
              <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={t("profile.theme")} {...SAMPLES}>
                <Swatch
                  selected={!draft.themePrimary || !draft.themeAccent}
                  label={t("profile.none")}
                  onClick={() => set({ themePrimary: null, themeAccent: null })}
                >
                  <span className={NO_COLOUR} />
                </Swatch>
                {GREYS.map((g) => (
                  <Swatch
                    key={g.id}
                    selected={draft.themePrimary === g.primary && draft.themeAccent === g.accent}
                    label={t(`profile.color.${g.id}`)}
                    onClick={() => set({ themePrimary: g.primary, themeAccent: g.accent })}
                  >
                    <span className="block size-full rounded-full" style={{ background: `linear-gradient(180deg, ${g.primary} 0 50%, ${g.accent} 50% 100%)` }} />
                  </Swatch>
                ))}
                <span aria-hidden className="mx-1 h-7 w-px bg-paper/15" />
                {THEMES.map((th) => (
                  <Swatch
                    key={th.id}
                    selected={draft.themePrimary === th.primary && draft.themeAccent === th.accent}
                    label={!subscribed ? `${t(`profile.theme.${th.id}`)} · ${t("profile.plusTag")}` : t(`profile.theme.${th.id}`)}
                    onClick={() => set({ themePrimary: th.primary, themeAccent: th.accent })}
                  >
                    <span
                      className="block size-full rounded-full"
                      style={{ background: `linear-gradient(180deg, ${th.primary} 0 50%, ${th.accent} 50% 100%)` }}
                    />
                  </Swatch>
                ))}
                <ColorPair
                  primary={draft.themePrimary}
                  accent={draft.themeAccent}
                  label={!subscribed ? `${t("profile.customTheme")} · ${t("profile.plusTag")}` : t("profile.customTheme")}
                  onChange={(primary, accent) => set({ themePrimary: primary, themeAccent: accent })}
                />
                {!subscribed ? <PlusTag /> : null}
              </div>
            </Field>
          </Section>

          {/* Every effect and moving banner shown as it moves: held still while
              the part is off screen, which is most of the time (build 103 note 1). */}
          <section ref={holdStillAway} className="rounded-2xl border border-paper/15 bg-paper/[0.04] p-5" aria-labelledby="pe-plus">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p id="pe-plus" role="heading" aria-level={2} className="font-sans text-lede font-semibold text-paper">
                  {subscribed ? t("profile.plusTitleActive") : t("profile.plusTitle")}
                </p>
                <p className="mt-1 font-sans text-detail leading-relaxed text-paper/65">
                  {subscribed ? t("profile.plusBodyActive") : t("profile.plusBody")}
                </p>
              </div>
              {!subscribed ? (
                <button type="button" onClick={() => upgrade.open("profile")} className={cn(PREMIUM_CTA, "min-h-11 px-5 text-detail")}>
                  {t("profile.plusUnlock")}
                </button>
              ) : null}
            </div>

            <div className="mt-5 space-y-5">
              <Field label={t("profile.bannerPicture")}>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (subscribed ? bannerRef.current?.click() : upgrade.open("profile"))}
                    disabled={bannerBusy}
                    className="inline-flex h-11 items-center rounded-pill border border-paper/20 px-4 font-sans text-detail font-semibold text-paper/85 hover:border-paper/40 disabled:opacity-50"
                  >
                    {bannerBusy
                      ? t("profile.bannerUploading")
                      : profile.saved.bannerUrl
                        ? t("profile.bannerReplace")
                        : t("profile.bannerUpload")}
                  </button>
                  {subscribed && profile.saved.bannerUrl ? (
                    <button
                      type="button"
                      onClick={() => void changeBanner(null)}
                      disabled={bannerBusy}
                      className="inline-flex h-11 items-center rounded-pill px-3 font-sans text-detail font-medium text-paper/60 hover:text-paper disabled:opacity-50"
                    >
                      {t("profile.bannerRemove")}
                    </button>
                  ) : null}
                  {!subscribed ? <PlusTag /> : null}
                  <input
                    ref={bannerRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setCrop({ file: f, shape: "banner", open: true });
                      e.target.value = "";
                    }}
                  />
                </div>
                <p className="mt-1.5 font-sans text-caption text-paper/45">{t("profile.bannerHint")}</p>
              </Field>

              <Field label={t("profile.frame")}>
                <div className={PIECES} role="radiogroup" aria-label={t("profile.frame")}>
                  <PieceTile on={!draft.decoration} label={t("profile.none")} plate={plate} onClick={() => set({ decoration: null })}>
                    <CommunityAvatar name={profile.name} url={profile.avatar} size={FACE} className={FACE_FITS} />
                  </PieceTile>
                  {DECORATIONS.map((d) => (
                    <PieceTile
                      key={d}
                      on={draft.decoration === d}
                      label={t(`profile.frameName.${d}`)}
                      plate={plate}
                      onClick={() => set({ decoration: d })}
                    >
                      <CommunityAvatar name={profile.name} url={profile.avatar} size={FACE} decoration={d} className={FACE_FITS} />
                    </PieceTile>
                  ))}
                </div>
              </Field>

              {/* One of these can be on with another, a frame with an effect, and a second tap takes one off: back to what was saved. */}
              <Field label={t("profile.seasonal")}>
                <p className="-mt-0.5 mb-2 text-pretty font-sans text-caption text-paper/50">{t("profile.seasonalHint")}</p>
                <div className={PIECES} role="group" aria-label={t("profile.seasonal")}>
                  {SEASONAL_DECORATIONS.map((d) => (
                    <PieceTile
                      key={d}
                      as="toggle"
                      on={draft.decoration === d}
                      label={t(`profile.frameName.${d}`)}
                      {...dayOf(d)}
                      plate={plate}
                      onClick={() => set({ decoration: draft.decoration !== d ? d : saved.decoration === d ? null : saved.decoration })}
                    >
                      <CommunityAvatar name={profile.name} url={profile.avatar} size={FACE} decoration={d} className={FACE_FITS} />
                    </PieceTile>
                  ))}
                  {SEASONAL_EFFECTS.map((fx) => (
                    <PieceTile
                      key={fx}
                      as="toggle"
                      on={draft.effect === fx}
                      label={t(`profile.effectName.${fx}`)}
                      {...dayOf(fx)}
                      plate={plate}
                      onClick={() => set({ effect: draft.effect !== fx ? fx : saved.effect === fx ? null : saved.effect })}
                    >
                      <ProfileEffect effect={fx} />
                    </PieceTile>
                  ))}
                </div>
              </Field>

              <Field label={t("profile.effect")}>
                <div className={PIECES} role="radiogroup" aria-label={t("profile.effect")}>
                  <PieceTile on={!draft.effect} label={t("profile.none")} plate={plate} onClick={() => set({ effect: null })} />
                  {EFFECTS.map((fx) => (
                    <PieceTile
                      key={fx}
                      on={draft.effect === fx}
                      label={t(`profile.effectName.${fx}`)}
                      plate={plate}
                      onClick={() => set({ effect: fx })}
                    >
                      <ProfileEffect effect={fx} />
                    </PieceTile>
                  ))}
                </div>
              </Field>

              <Field label={t("profile.nameColor")}>
                <div className={PIECES} role="radiogroup" aria-label={t("profile.nameColor")} {...SAMPLES}>
                  <PieceTile low on={!draft.nameColor} label={t("profile.none")} plate={plate} onClick={() => set({ nameColor: null })}>
                    <span className="font-sans text-lede font-semibold text-paper">Aa</span>
                  </PieceTile>
                  {NAME_COLORS.map((c) => (
                    <PieceTile
                      key={c}
                      low
                      on={draft.nameColor === c}
                      label={t(`profile.nameColorName.${c}`)}
                      plate={plate}
                      onClick={() => set({ nameColor: c })}
                    >
                      <span className={cn("font-sans text-lede font-semibold", nameColorClass(c))}>Aa</span>
                    </PieceTile>
                  ))}
                </div>
              </Field>

              <Field label={t("profile.bannerMotion")}>
                <div className={PIECES} role="radiogroup" aria-label={t("profile.bannerMotion")}>
                  {[null, ...BANNER_MOTIONS].map((m) => (
                    <PieceTile
                      key={m ?? "none"}
                      low
                      on={draft.bannerMotion === m}
                      label={m ? t(`profile.bannerMotionName.${m}`) : t("profile.none")}
                      plate={plate}
                      onClick={() => set({ bannerMotion: m })}
                    >
                      <ProfileBanner
                        cosmetics={{ ...cosmetics, bannerMotion: m, bannerColor: normalizeHex(draft.bannerColor) ?? NO_BANNER }}
                        className="absolute inset-0"
                      />
                    </PieceTile>
                  ))}
                </div>
              </Field>

              {(profile.allBadges ?? []).some((b) => !STANDING_BADGES.includes(b.id)) ? (
                <Field label={t("profile.badgesShown")}>
                  <p className="-mt-0.5 mb-2 font-sans text-caption text-paper/50">{t("profile.badgesShownHint")}</p>
                  <div className="flex flex-wrap gap-2">
                    {(profile.allBadges ?? [])
                      .filter((b) => !STANDING_BADGES.includes(b.id))
                      .map((b) => {
                        const on = !draft.hiddenBadges.includes(b.id);
                        return (
                          <button
                            key={b.id}
                            type="button"
                            role="switch"
                            aria-checked={on}
                            onClick={() =>
                              set({
                                hiddenBadges: on
                                  ? [...draft.hiddenBadges, b.id]
                                  : draft.hiddenBadges.filter((x) => x !== b.id),
                              })
                            }
                            className={cn(
                              "inline-flex min-h-11 items-center gap-2 rounded-pill border px-3 font-sans text-caption font-semibold transition-colors",
                              on ? "border-paper/35 bg-paper/[0.07] text-paper" : "border-paper/12 text-paper/45 line-through",
                            )}
                          >
                            <Medal id={b.id} size={22} />
                            {t(`profile.badge.${b.id}`)}
                          </button>
                        );
                      })}
                  </div>
                </Field>
              ) : null}
            </div>
          </section>

          <ClergyRequestCard initial={profile.clergyRequest} />
        </div>
      </div>

      {/* What is unsaved and the way to save it, then "Saved." for a moment (components/community/profile/SaveStrip.tsx). */}
      <SaveStrip
        line={
          message ??
          (dirty ? { tone: "unsaved", text: ahead.length > 0 ? ahead.join("\n") : trying ? t("profile.tryingNote") : t("profile.unsaved") } : null)
        }
      >
        {dirty ? (
          <button
            type="button"
            onClick={() => {
              setDraft(saved);
              setMessage(null);
            }}
            disabled={saving}
            className="inline-flex min-h-11 items-center rounded-pill px-3.5 font-sans text-detail font-medium text-paper/65 hover:text-paper disabled:opacity-50"
          >
            {t("profile.reset")}
          </button>
        ) : null}
        {dirty && trying && !freeDirty ? (
          <button type="button" onClick={() => upgrade.open("profile")} className={cn(PREMIUM_CTA, "min-h-11 px-4 text-detail")}>
            {t("profile.plusUnlock")}
          </button>
        ) : savable ? (
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || Boolean(problem)}
            className="inline-flex min-h-11 items-center rounded-pill bg-paper px-5 font-sans text-detail font-semibold text-night disabled:opacity-50"
          >
            {saving ? t("profile.saving") : t("common.save")}
          </button>
        ) : null}
      </SaveStrip>

      <ImageCropSheet
        open={crop?.open ?? false}
        file={crop?.file ?? null}
        shape={crop?.shape ?? "avatar"}
        onCancel={() => setCrop((c) => (c ? { ...c, open: false } : c))}
        onConfirm={(cropped) => {
          const shape = crop?.shape;
          setCrop((c) => (c ? { ...c, open: false } : c));
          if (shape === "banner") void changeBanner(cropped);
          else void changePhoto(cropped);
        }}
      />
    </div>
  );
}

const FIELD =
  "w-full rounded-lg border border-paper/15 bg-night px-3.5 py-2.5 font-sans text-ui text-paper placeholder:text-paper/55 focus:border-paper/40 focus:outline-none";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl border border-paper/10 bg-paper/[0.03] p-5">
      <p role="heading" aria-level={2} className="font-sans text-lede font-semibold text-paper">
        {title}
      </p>
      {children}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  aside,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="font-sans text-detail font-semibold text-paper/80">
            {label}
          </label>
        ) : (
          <p className="font-sans text-detail font-semibold text-paper/80">{label}</p>
        )}
        {aside}
      </div>
      {hint ? <p className="sr-only">{hint}</p> : null}
      {children}
    </div>
  );
}

function Swatch({
  selected,
  label,
  onClick,
  children,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full p-1.5 transition-shadow",
        selected ? "shadow-[0_0_0_2px_var(--color-paper)]" : "shadow-[0_0_0_1px_rgb(255_255_255/0.12)] hover:shadow-[0_0_0_1px_rgb(255_255_255/0.35)]",
      )}
    >
      {children}
    </button>
  );
}

/** An on/off switch with its explanation, in the house style (EmailPreferences). */
function Toggle({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="font-sans text-ui text-paper">{label}</p>
        <p className="mt-0.5 font-sans text-caption leading-[1.5] text-paper/55">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={cn(
          "hit-44 relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          on ? "border-gold/50 bg-gold/40" : "border-paper/20 bg-paper/10",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-paper transition-[left,right]",
            on ? "start-[22px]" : "start-[3px]",
          )}
        />
      </button>
    </div>
  );
}

/** "2027-04-11" as "April 11", in the reader's language. */
const dateLabel = (iso: string) => dayWords(iso, document.documentElement.lang);

/** A custom two-colour theme: top and bottom, each its own picker. */
function ColorPair({
  primary,
  accent,
  label,
  onChange,
}: {
  primary: string | null;
  accent: string | null;
  label: string;
  onChange: (primary: string, accent: string) => void;
}) {
  const p = primary ?? "#5b3a6e";
  const a = accent ?? "#141018";
  return (
    <span className="inline-flex items-center rounded-full border border-paper/20" role="group" aria-label={label}>
      <label className="relative grid size-11 cursor-pointer place-items-center">
        <span aria-hidden className="size-7 rounded-full" style={{ background: p }} />
        <span className="sr-only">{label}</span>
        <input
          type="color"
          value={p}
          onChange={(e) => onChange(e.target.value, a)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
      <label className="relative grid size-11 cursor-pointer place-items-center">
        <span aria-hidden className="size-7 rounded-full" style={{ background: a }} />
        <span className="sr-only">{label}</span>
        <input
          type="color"
          value={a}
          onChange={(e) => onChange(p, e.target.value)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
    </span>
  );
}

function PlusTag() {
  const { t } = useTranslate();
  return (
    <span className="inline-flex items-center rounded-pill border border-paper/25 px-2 py-0.5 font-sans text-eyebrow font-semibold text-paper/85">
      {t("profile.plusTag")}
    </span>
  );
}

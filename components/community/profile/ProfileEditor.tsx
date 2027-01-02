"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { ClergyRequestCard } from "@/components/community/profile/ClergyRequestCard";
import { LookTiles, LookTools, TOOLS, type Tool } from "@/components/community/profile/EditorLook";
import { ProfileAbout, useVerseWords } from "@/components/community/profile/ProfileCard";
import { Medal, MedalCase } from "@/components/community/profile/ProfileBadges";
import { BookChooser, PlatformChooser } from "@/components/community/profile/ProfileChoosers";
import { ProfileFoot, ProfileHead, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { SaveStrip } from "@/components/community/profile/SaveStrip";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ImageCropSheet, type CropShape } from "@/components/profile/ImageCropSheet";
import { PatronChooser } from "@/components/profile/PatronChooser";
import { HeadOutline } from "@/components/profile/ReaderCardOutline";
import { READER_PICTURE } from "@/components/profile/ReaderIdentity";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Eye } from "@/components/ui/icons/Eye";
import { Picture } from "@/components/ui/icons/Picture";
import { Sheet } from "@/components/ui/Sheet";
import { SkeletonList } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api/client";
import { getBook } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { uploadAvatar } from "@/lib/community/client";
import { LATER_BADGES, STANDING_BADGES, isBadgeId, shownBadges } from "@/lib/profile/badges";
import { glideFrom, whereItStands, type Stood } from "@/lib/profile/cardGlide";
import { CLERGY_REQUEST_ID } from "@/lib/profile/clergy";
import {
  fetchMyProfile,
  removeBanner,
  saveMyProfile,
  setNowReadingOn,
  syncCalendar,
  uploadBanner,
  type ProfilePatch,
} from "@/lib/profile/client";
import {
  bannerNeedsPlus,
  inSeason,
  nearestGrey,
  nextSeasonStart,
  normalizeHex,
  readableThemeColor,
  themeNeedsPlus,
  type Cosmetics,
} from "@/lib/profile/cosmetics";
import { dayWords } from "@/lib/profile/dayWords";
import { NAME_MAX, saveDisplayName } from "@/lib/profile/displayName";
import { HANDLE_COOLDOWN_MS, HANDLE_MAX, handleProblem, normalizeHandle } from "@/lib/profile/handle";
import { changed, keepLeft, leftBy, withLeft, type LookDraft, type ProfileDraft as Draft } from "@/lib/profile/leftUnsaved";
import { rememberMyCard, useKeptCard, type MyCard } from "@/lib/profile/myCard";
import { announcePicture } from "@/lib/profile/myPicture";
import { announcePatron } from "@/lib/profile/patronEvent";
import { patronList } from "@/lib/profile/patrons";
import { verseRef, type MyProfile, type PublicProfile } from "@/lib/profile/publicProfile";
import { MAX_SOCIAL_LINKS, shownLinks } from "@/lib/profile/socialLinks";
import { useStage, type Stage } from "@/lib/profile/stage";
import { bringForAlert, letGoIfIdle } from "@/lib/push/alerts";
import { useAlertsReach } from "@/lib/push/useAlertsReach";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { tabForKey } from "@/lib/ui/sectionTabs";
import { UNDO_MS } from "@/lib/ui/useUndo";

import "./editor.css";

/**
 * Editing your Community profile (drawn anew for N41 and N42): the card held in sight, and one part of it chosen at a time.
 *
 * His note: "the user cannot compare the two options that are given because they have to scroll all the way back up to see
 * the change". The card stood at the top of six screens of forms, two to four and a half screens over the choice being
 * made. Now it never leaves: it is held under the bar while what is chosen passes under it, and stands beside it where the
 * screen is wide (lib/profile/stage.ts). Every letter typed and every tile tapped is on it at once.
 *
 *   Look            a row of tools, and the open one's choices beside each other, each drawn on this card (EditorLook.tsx).
 *                   Before and Now set the card as it was beside the card as it will be.
 *   Words           the name, the handle, the status, and what stands under them. The card is in its low form: the keyboard
 *                   has room.
 *   What you share  the switches, and the clergy's seal.
 *
 * A tap on the face takes another picture; the eye opens the whole profile as others will see it. Left with something
 * unsaved, it waits, and is on the card again when they come back (lib/profile/leftUnsaved.ts).
 *
 * The name is the first field (his note 31, 2026-12-24): Profile had two Edits, one for the name and nothing else, one for
 * everything but the name. It is the account's own and is saved where it always was, by itself (lib/profile/displayName.ts),
 * and not through the profile's route.
 *
 * Free for everyone: name, picture, @handle, status line, about, patron saint, favourite verse, and a banner and a theme in
 * the four greys (his "two for normal users", lib/profile/cosmetics.ts GREYS). With Purify Plus, like Discord Nitro ("one
 * for plus users"): the Church's colours and any colour of one's own for the banner and the theme, gold among them, a banner
 * picture, an avatar frame, a profile effect, a name colour, a moving banner and a choice of badges.
 *
 * A reader without Plus can try every Plus option on the card before paying; only saving it asks for Plus. The server holds
 * the same line (app/api/profile/me/route.ts), so this screen is a convenience, never the rule. Saved Plus settings outlive a
 * lapsed subscription and come back with it; until then the card shows a saved colour in its nearest grey, as others see it.
 * No streak toggle: a profile shows no streak (refinement 4).
 */

type Patron = { slug: string; name: string };

const PARTS = ["look", "words", "share"] as const;
type Part = (typeof PARTS)[number];

const PARISH_MAX = 80;

/** Plus, whatever their value (the banner and the theme are Plus only outside the greys). */
const PLUS_KEYS: readonly (keyof LookDraft)[] = ["decoration", "effect", "nameColor", "bannerMotion", "hiddenBadges"];
/** What Before and Now are about. */
const LOOK_KEYS: readonly (keyof LookDraft)[] = [...PLUS_KEYS, "bannerColor", "picture", "themePrimary", "themeAccent"];

/** The longest a picture just sent is waited for. */
const IN_HAND_MS = 5000;

/** A picture from the website, loaded, so that it takes the place of the one from this device with nothing between the two. */
const inHand = (url: string) =>
  new Promise<void>((done) => {
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    img.onload = img.onerror = () => done();
    img.src = url;
    window.setTimeout(done, IN_HAND_MS);
  });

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
    picture: p.subscribed && Boolean(p.saved.bannerUrl),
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

/**
 * A season's piece put on before its day: on the card, with "Preview" over it, and never sent, since the server keeps it
 * for its season (app/api/profile/me/route.ts). The bar at the foot says when it comes back. One already kept from its
 * season is the reader's.
 */
const isEarly = (id: string | null, kept: string | null) => Boolean(id && id !== kept && !inSeason(id));

/** What of a draft is only tried on: a Plus option without Plus, a season's piece before its day. Save leaves it as it is. */
function triedOn(a: Draft, b: Draft, subscribed: boolean): (keyof Draft)[] {
  const early = (["decoration", "effect"] as const).filter((k) => isEarly(a[k], b[k]));
  if (subscribed) return early;
  return [
    ...PLUS_KEYS,
    ...(plusBannerChanged(a, b) ? (["bannerColor"] as const) : []),
    ...(plusThemeChanged(a, b) ? (["themePrimary", "themeAccent"] as const) : []),
  ].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
}

/** What was left here unsaved, by whoever is signed in. */
const leftHere = () => leftBy(readLocalSessionUser()?.id ?? null);
const nothingTells = () => () => {};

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
  // One just placed: on the card at once, from this device, while the website is still taking it in.
  const [coming, setComing] = useState<{ shape: CropShape; url: string } | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);
  const stage = useStage();
  // The card this device remembers stands in its place from the first frame, while the whole profile is asked for.
  const kept = useKeptCard();
  // It opens where they stood, when something was left unsaved there.
  const left = useSyncExternalStore(nothingTells, leftHere, () => null);
  const [partChosen, setPart] = useState<Part | null>(null);
  const [toolChosen, setTool] = useState<Tool | null>(null);
  const part = partChosen ?? PARTS.find((p) => p === left?.part) ?? "look";
  const toolWanted = toolChosen ?? TOOLS.find((x) => x === left?.tool) ?? "banner";
  // Before or Now, once the reader has asked for either: both stand at rest and at once. A new choice plays again.
  const [beside, setBeside] = useState<"before" | "now" | null>(null);
  const [whole, setWhole] = useState(false);
  // Asked for again, after it could not be had: behind this card, which only the answer takes away.
  const [tries, setTries] = useState(0);
  // Whether Community's notifications arrive anywhere: its switch says on only where they do.
  const reach = useAlertsReach();

  useEffect(() => {
    let alive = true;
    void (async () => {
      const res = await fetchMyProfile();
      if (!alive) return;
      if (res.ok) {
        const fresh = draftFrom(res.profile);
        const waited = leftHere();
        setProfile(res.profile);
        setSaved(fresh);
        setDraft(withLeft(fresh, waited));
        if (waited) {
          setPart((p) => p ?? PARTS.find((x) => x === waited.part) ?? null);
          setTool((x) => x ?? TOOLS.find((y) => y === waited.tool) ?? null);
        }
        setCooldownMinutes(minutesLeft(res.profile.handleChangedAt));
        // "Ask again" in the team's email names the clergy's card (ClergyRequestCard.tsx).
        if (window.location.hash === `#${CLERGY_REQUEST_ID}`) setPart("share");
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
  }, [tries]);

  // "Saved." is said for a moment and leaves; what went wrong stays until the reader's next change.
  useEffect(() => {
    if (message?.tone !== "ok") return;
    const id = window.setTimeout(() => setMessage(null), message.stays ?? SAID_MS);
    return () => window.clearTimeout(id);
  }, [message]);

  // Left with something unsaved, by whatever way: another page, another app, a phone that closes this one behind it.
  const open = useRef<Parameters<typeof keepLeft>[0] | null>(null);
  useEffect(() => {
    const uid = readLocalSessionUser()?.id;
    open.current = uid && profile && saved && draft ? { uid, part, tool: toolWanted, saved, draft, tried: triedOn(draft, saved, profile.subscribed) } : null;
  });
  useEffect(() => {
    const keep = () => {
      if (open.current) keepLeft(open.current);
    };
    const hidden = () => {
      if (document.visibilityState === "hidden") keep();
    };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", keep);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", keep);
      keep();
    };
  }, []);

  // The patron saint's chooser, as Settings and You draw it (build 95 note 17).
  const patronRows = useMemo(() => patronList(patrons), [patrons]);

  // One that the website cannot keep off yet is not offered to be kept off: it would stand there again after Keep.
  const fixed = [...STANDING_BADGES, ...(profile && !profile.allLaterBadges ? LATER_BADGES : [])];
  const choosable = (profile?.allBadges ?? kept?.badges ?? []).filter((b) => !fixed.includes(b.id));
  const tools: readonly Tool[] = choosable.length ? TOOLS : TOOLS.filter((x) => x !== "badges");
  const tool = tools.includes(toolWanted) ? toolWanted : "banner";
  const bench = { stage, part, onPart: setPart, tool, onTool: setTool, tools };

  if (state !== "ready" || !profile || !draft || !saved) {
    if (state !== "loading") {
      return (
        <div className="grid justify-items-center gap-4 py-10 text-center">
          <p className="ui-line">{state === "unavailable" ? t("profile.notOpenYet") : t("profile.loadFailed")}</p>
          {state === "error" ? (
            <button type="button" className="ui-quiet" onClick={() => setTries((n) => n + 1)}>
              {t("error.tryAgain")}
            </button>
          ) : null}
        </div>
      );
    }
    return (
      <>
        <Bench {...bench} card={kept} photo={Boolean(kept?.cosmetics.bannerUrl)} waiting>
          {part === "look" ? (
            <div aria-hidden className="pe-tiles pe-waits">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
          ) : (
            <div className="pt-6">
              <SkeletonList rows={4} />
            </div>
          )}
        </Bench>
      </>
    );
  }

  const subscribed = profile.subscribed;
  const set = (patch: Partial<Draft>) => {
    setDraft((d) => (d ? { ...d, ...patch } : d));
    setMessage(null);
    setBeside(null);
  };

  // A name left empty is the name kept: nobody goes by nothing.
  const name = draft.name.trim() || saved.name;
  const nameChanged = name !== saved.name;
  const handle = normalizeHandle(draft.handle);
  const handleChanged = handle !== saved.handle;
  const problem = handleChanged ? handleProblem(handle) : null;
  const verse = verseOf(draft);
  const tried = triedOn(draft, saved, subscribed);
  const trying = !subscribed && tried.length > 0;
  const earlyFrame = isEarly(draft.decoration, saved.decoration);
  const earlyEffect = isEarly(draft.effect, saved.effect);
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
  const cosmeticsOf = (draft: Draft): Cosmetics => {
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
    return {
      bannerColor: bannerKept ? (nearestGrey(draft.bannerColor)?.primary ?? null) : normalizeHex(draft.bannerColor),
      bannerUrl: draft.picture ? profile.saved.bannerUrl : null,
      themePrimary: theme.primary,
      themeAccent: theme.accent,
      decoration: draft.decoration,
      effect: draft.effect,
      nameColor: draft.nameColor,
      bannerMotion: draft.bannerMotion,
    };
  };
  const comingFace = coming?.shape === "avatar" ? coming.url : null;
  const comingBanner = coming?.shape === "banner" ? coming.url : null;
  const cosmetics: Cosmetics = comingBanner ? { ...cosmeticsOf(draft), bannerUrl: comingBanner } : cosmeticsOf(draft);
  const patron = draft.patronSaint
    ? (patrons.find((p) => p.slug === draft.patronSaint) ??
      (profile.patronSaint?.slug === draft.patronSaint ? profile.patronSaint : null))
    : null;
  const preview: PublicProfile = {
    ...profile,
    name,
    avatar: comingFace ?? profile.avatar,
    handle: handle || profile.handle,
    status: draft.status.trim() || null,
    bio: draft.bio.trim() || null,
    patronSaint: patron,
    favoriteVerse: verse ? (profile.favoriteVerse?.ref === verse ? profile.favoriteVerse : verseRef(verse, (slug) => getBook(slug)?.name ?? null)) : null,
    cosmetics,
    // What will show: the links as they will read, the badges less the ones
    // kept off (tried on like any Plus option).
    links: shownLinks(draft.links.filter((l) => l.v.trim())),
    badges: shownBadges(profile.allBadges ?? profile.badges, draft.hiddenBadges, true),
  };
  // And as it was, to be looked at beside it.
  const differs = changed(draft, saved);
  const lookChanged = LOOK_KEYS.some((k) => differs.includes(k));
  const past: PublicProfile = { ...profile, cosmetics: cosmeticsOf(saved) };

  const dirty = differs.length > 0;
  // Something that can be saved now: not a season's piece before its day.
  const savable = changed(settled, saved).length > 0;
  // A banner or a theme outside the greys, tried on by a reader without Plus,
  // is a Plus option, not a free change.
  const bannerTried = !subscribed && plusBannerChanged(draft, saved);
  const themeTried = !subscribed && plusThemeChanged(draft, saved);
  // Nothing but Plus options on, which wait for Plus: the rest anyone can save.
  const onlyTrying = trying && differs.every((k) => tried.includes(k));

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

  /**
   * Community's notifications need a device (lib/push/alerts.ts): this one is brought at the tap, which is the only
   * moment a browser shows its question, and the choice is saved with the rest.
   */
  async function turnCommunity(on: boolean) {
    setMessage(null);
    if (on) {
      const came = await bringForAlert();
      if (!came.ok) return setMessage(came.line ? { tone: "error", text: t(came.line) } : null);
    }
    set({ pushCommunity: on });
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
    // A cloth chosen in the place of the reader's own picture: the picture is let go as the cloth is saved.
    const pictureOff = saved.picture && !draft.picture;
    const unpatched = Object.keys(patch).length === 0;
    const nothingElse = unpatched && !pictureOff;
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
    if (pictureOff) {
      const off = await removeBanner();
      if (!off.ok) {
        setSaving(false);
        return setMessage({ tone: "error", text: errorText(off.code) });
      }
      // Gone by itself, as the name is saved by itself.
      const bare = off.profile ?? { ...profile, name, saved: { ...profile.saved, bannerUrl: null }, cosmetics: { ...profile.cosmetics, bannerUrl: null } };
      setProfile(bare);
      setSaved({ ...saved, name, picture: false });
      rememberMyCard(bare);
      if (unpatched) {
        setSaving(false);
        return setMessage({ tone: "ok", text: t("profile.saved") });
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
    // Turned off, and nothing else here needs this device: it is let go (lib/push/alerts.ts).
    if (patch.pushCommunity === false) void letGoIfIdle(res.profile);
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
    const here = URL.createObjectURL(file);
    setComing({ shape: "avatar", url: here });
    const res = await uploadAvatar(file);
    if (res.ok && res.url) await inHand(res.url);
    setPhotoBusy(false);
    setComing(null);
    URL.revokeObjectURL(here);
    if (res.ok && res.url) {
      const url = res.url;
      setProfile((p) => (p ? { ...p, avatar: url } : p));
      if (profile) rememberMyCard({ ...profile, avatar: url });
      // The nav and the phone header follow at once.
      announcePicture(url);
    } else setMessage({ tone: "error", text: res.error ?? t("community.photoFailed") });
  }

  /** A picture is sent as it is placed, so it is on the card, and kept, at once; a cloth in its place waits for Save. */
  async function changeBanner(file: File) {
    if (!subscribed) return upgrade.open("profile");
    setBannerBusy(true);
    setMessage(null);
    setBeside(null);
    const here = URL.createObjectURL(file);
    setComing({ shape: "banner", url: here });
    const res = await uploadBanner(file);
    if (res.ok && res.profile?.saved.bannerUrl) await inHand(res.profile.saved.bannerUrl);
    setBannerBusy(false);
    setComing(null);
    URL.revokeObjectURL(here);
    if (!res.ok) return setMessage({ tone: "error", text: res.error || errorText(res.code) });
    if (!res.profile) return;
    setProfile(res.profile);
    rememberMyCard(res.profile);
    setSaved((s) => (s ? { ...s, picture: true } : s));
    setDraft((d) => (d ? { ...d, picture: true } : d));
  }

  const counter = (n: number, max: number) => (
    <span className={cn("ui-caption tabular-nums", n > max - 10 && "text-ink")}>{t("profile.charsLeft", { count: max - n })}</span>
  );
  const before = beside === "before" && lookChanged;
  const shownAs = before ? past : preview;
  const strip = photoBusy
    ? ({ tone: "unsaved", text: t("community.uploadingPhoto") } as const)
    : (message ??
      (dirty
        ? ({
            tone: "unsaved",
            text: ahead.length > 0 ? ahead.join("\n") : trying ? t("profile.tryingNote") : t("profile.unsaved"),
            // Only Plus pieces on: the line over them has said what saving them takes. And large letters need the room for the choices.
            brief: ahead.length === 0 && (stage.tight || (onlyTrying && stage.way !== "wide")),
            plain: ahead.length === 0 && !trying,
          } as const)
        : null));

  return (
    <>
      <Bench
        {...bench}
        card={shownAs}
        photo={subscribed && Boolean(comingBanner ?? profile.saved.bannerUrl)}
        // Your own card shows all of it even while it is private: the preview shows what you are hiding.
        about={<ProfileRest profile={{ ...shownAs, private: false }} />}
        actions={
          lookChanged ? (
            <div role="group" aria-label={t("bible.compare")} className="ui-choice pe-beside pf-fade" data-mock-allow="gold" data-mock-why="it stands on the reader's card, in the colors of the theme they chose">
              <button type="button" aria-pressed={before} onClick={() => setBeside("before")}>
                {t("profileNew.before")}
              </button>
              <button type="button" aria-pressed={!before} onClick={() => setBeside("now")}>
                {t("prayers.timeline.now")}
              </button>
            </div>
          ) : null
        }
        still={beside !== null}
        onFace={() => photoRef.current?.click()}
        faceBusy={photoBusy}
        onWhole={() => setWhole(true)}
      >
        {part === "look" ? (
          <LookTiles
            key={tool}
            tool={tool}
            draft={comingBanner ? { ...draft, picture: true } : draft}
            set={set}
            cosmetics={cosmetics}
            face={{ name, url: preview.avatar }}
            subscribed={subscribed}
            badges={choosable}
            picture={{
              url: subscribed ? (comingBanner ?? profile.saved.bannerUrl) : null,
              busy: bannerBusy,
              onChoose: () => (subscribed ? bannerRef.current?.click() : upgrade.open("profile")),
              onBack: () => set({ picture: true, bannerColor: saved.bannerColor }),
            }}
            dayOf={dayOf}
            // Once something of Plus is tried on, the strip at the foot has the same button.
            onUnlock={onlyTrying ? null : () => upgrade.open("profile")}
          />
        ) : part === "words" ? (
          <div className="pe-groups">
            <section className="pe-group" aria-label={t("profile.sectionYou")}>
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

              <Field label={t("profile.handle")} htmlFor="pe-handle">
                {/* A handle is Latin letters in every language, so its @ stands at its left in Arabic too. */}
                <div dir="ltr" className="flex min-h-[52px] items-center rounded-[14px] bg-fill focus-within:ring-1 focus-within:ring-inset focus-within:ring-quiet">
                  <span className="ps-4 font-sans text-body text-quiet" aria-hidden="true">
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
                    className="min-h-11 w-full bg-transparent px-1 py-2.5 font-sans text-body text-ink focus:outline-none"
                  />
                </div>
                <p id="pe-handle-note" className={cn("ui-caption mt-1.5", problem && "text-red")}>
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
                  rows={4}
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
            </section>

            <section className="pe-group" aria-labelledby="pe-keep">
              <h2 id="pe-keep" className="ui-heading">{t("profile.sectionKeep")}</h2>
              <Field label={t("profile.patronSaint")}>
                <PatronChooser
                  patrons={patronRows}
                  value={draft.patronSaint}
                  named={profile.patronSaint?.slug === draft.patronSaint ? profile.patronSaint.name : null}
                  onChoose={(slug) => set({ patronSaint: slug })}
                  label={t("profile.patronSaint")}
                />
                {profile.nextNameDay && draft.patronSaint === saved.patronSaint ? (
                  <p className="ui-caption mt-1.5">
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
                {/* The verse itself, as the profile will show it. */}
                {verse ? <VerseSaid verse={verse} /> : null}
              </Field>
            </section>

            <section className="pe-group" aria-labelledby="pe-links">
              <div>
                <h2 id="pe-links" className="ui-heading">{t("profile.sectionLinks")}</h2>
                <p className="ui-line mt-1">{t("profile.linksHint")}</p>
              </div>
              {draft.links.length ? (
                <ul className="space-y-5">
                  {draft.links.map((l, i) => (
                    // As every field here: what it is over it, and the whole line to write on. Beside the network and Remove an
                    // address had room for a few letters, and for none with the phone's larger ones.
                    <li key={i} className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <PlatformChooser
                          value={l.k}
                          onChoose={(k) => set({ links: draft.links.map((x, j) => (j === i ? { ...x, k } : x)) })}
                        />
                        <button
                          type="button"
                          onClick={() => set({ links: draft.links.filter((_, j) => j !== i) })}
                          className="tap-press inline-flex min-h-11 items-center rounded-pill px-3 font-sans text-detail font-medium text-quiet hover:text-ink"
                        >
                          {t("profile.linkRemove")}
                        </button>
                      </div>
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
                    </li>
                  ))}
                </ul>
              ) : null}
              {draft.links.length < MAX_SOCIAL_LINKS ? (
                <button
                  type="button"
                  onClick={() => set({ links: [...draft.links, { k: "instagram", v: "" }] })}
                  className="ui-quiet justify-self-start"
                >
                  {t("profile.linkAdd")}
                </button>
              ) : null}
            </section>
          </div>
        ) : (
          <div className="pe-groups">
            <div role="group" aria-label={t("profile.sectionSharing")} className="ui-group">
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
                // On is asked for, and arriving, as in Settings (components/profile/CommunityPushSwitch.tsx).
                on={draft.pushCommunity && reach === true}
                onChange={(v) => void turnCommunity(v)}
              />
            </div>
            <ClergyRequestCard initial={profile.clergyRequest} />
            <div className="ui-group">
              <Link href={`/community#@${saved.handle}`} className="ui-row">
                <span className="ui-words">{t("profile.viewInCommunity")}</span>
                <ChevronRight size={18} className="rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
        )}
      </Bench>

      {/* The phone's own windows for a picture, opened from the face and from the banner's tile. */}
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

      {/* The whole profile as it will stand, with what is being tried on. */}
      <Sheet open={whole} onClose={() => setWhole(false)} title={t("profile.previewing")} openFull bodyClassName="!p-0">
        <WholeProfile profile={{ ...preview, private: false }} />
      </Sheet>

      {/* What is unsaved and the way to save it, then "Saved." for a moment (components/community/profile/SaveStrip.tsx). */}
      <SaveStrip line={strip} atEnd={stage.way !== "stack"}>
        {dirty ? (
          <button
            type="button"
            onClick={() => {
              setDraft(saved);
              setMessage(null);
              setBeside(null);
            }}
            disabled={saving}
            className="inline-flex min-h-11 items-center rounded-pill px-3.5 font-sans text-detail font-medium text-quiet hover:text-ink disabled:opacity-50"
          >
            {t("profile.reset")}
          </button>
        ) : null}
        {onlyTrying ? (
          <button type="button" onClick={() => upgrade.open("profile")} className="tap-press ui-quiet ui-on">
            {t("profile.plusUnlock")}
          </button>
        ) : savable ? (
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || Boolean(problem)}
            className="ui-quiet ui-on"
          >
            {saving ? t("profile.saving") : t("common.save")}
          </button>
        ) : null}
      </SaveStrip>

      <ImageCropSheet
        open={crop?.open ?? false}
        file={crop?.file ?? null}
        shape={crop?.shape ?? "avatar"}
        place={crop?.shape === "banner" ? (frame) => <OnTheCard profile={preview}>{frame}</OnTheCard> : undefined}
        onCancel={() => setCrop((c) => (c ? { ...c, open: false } : c))}
        onConfirm={(cropped) => {
          const shape = crop?.shape;
          setCrop((c) => (c ? { ...c, open: false } : c));
          if (shape === "banner") void changeBanner(cropped);
          else void changePhoto(cropped);
        }}
      />
    </>
  );
}

/**
 * The card and what is being chosen: one over the other on a phone, one beside the other where the screen is wide. The card
 * is held in sight, and the row of tools under it; the three parts go up with the page. It is drawn while the profile is
 * still being asked for too, from what the device remembers, so that nothing moves when the answer comes.
 */
function Bench({
  stage,
  part,
  onPart,
  tool,
  onTool,
  tools,
  card,
  photo = false,
  waiting = false,
  still = false,
  about,
  actions,
  onFace,
  faceBusy = false,
  onWhole,
  children,
}: {
  stage: Stage;
  part: Part;
  onPart: (part: Part) => void;
  tool: Tool;
  onTool: (tool: Tool) => void;
  tools: readonly Tool[];
  card: PublicProfile | MyCard | null;
  /** The reader has a banner picture of their own, on the card or a tap away. */
  photo?: boolean;
  waiting?: boolean;
  /** Nothing plays: the card is being compared with itself. */
  still?: boolean;
  /** What stands under the head, where the whole profile has room beside the choices. */
  about?: ReactNode;
  actions?: ReactNode;
  onFace?: () => void;
  faceBusy?: boolean;
  onWhole?: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslate();
  const root = useRef<HTMLDivElement>(null);
  const held = useRef<HTMLDivElement>(null);
  const tiles = useRef<HTMLDivElement>(null);
  const low = stage.way === "stack" && (stage.low || part !== "look");

  // How tall the card is, for what is held at its foot. One that leaves no room for the choices under it (the largest
  // letters on a small phone) is not held.
  useEffect(() => {
    const el = root.current;
    const over = held.current;
    if (!el || !over) return;
    const read = () => {
      el.style.setProperty("--pe-card", `${over.offsetHeight}px`);
      el.toggleAttribute("data-loose", stage.way === "stack" && over.offsetHeight > window.screen.height * 0.46);
    };
    const seen = new ResizeObserver(read);
    seen.observe(over);
    return () => seen.disconnect();
  }, [stage.way]);

  // The card goes from its one form to the other as one piece, and what is under it with it.
  const stood = useRef<Stood | null>(null);
  const openPart = (p: Part) => {
    if (p === part) return;
    stood.current = root.current ? whereItStands(root.current) : null;
    onPart(p);
  };
  useLayoutEffect(() => {
    if (stood.current && root.current) glideFrom(root.current, stood.current);
    stood.current = null;
  }, [part]);

  // Another tool begins at its first tile, under the row that is held.
  const opened = useRef(tool);
  useLayoutEffect(() => {
    if (opened.current === tool) return;
    opened.current = tool;
    const row = tiles.current?.previousElementSibling;
    if (!tiles.current || !row) return;
    const past = tiles.current.getBoundingClientRect().top - row.getBoundingClientRect().bottom;
    if (past < 0) window.scrollBy({ top: past, behavior: "instant" });
  }, [tool]);

  const onKey = (e: KeyboardEvent) => {
    const to = tabForKey(e.key, PARTS.indexOf(part), PARTS.length, document.documentElement.dir === "rtl");
    if (to === null) return;
    e.preventDefault();
    openPart(PARTS[to]);
    document.getElementById(`pe-part-${PARTS[to]}`)?.focus({ preventScroll: true });
  };

  const surface = card ? profileSurface(card.cosmetics) : null;
  const names: Record<Part, string> = { look: t("picture.tab.look"), words: t("picture.tab.words"), share: t("profileNew.privacy") };
  return (
    <div ref={root} className="pe" data-way={stage.way} data-part={part} data-large={stage.large || (stage.tight && part === "look") ? "" : undefined} data-short={stage.short ? "" : undefined} data-changed={part === "look" && actions ? "" : undefined} aria-busy={waiting || undefined}>
      {/* The phone's bar names the page; the website's header does not. */}
      <div className="pe-title hidden md:block native-md-hidden">
        <h1 className="text-title text-ink">{t("profile.editTitle")}</h1>
        <p className="ui-line mt-1">{t("profile.editSubtitle")}</p>
      </div>
      <div ref={held} data-under-bar="" className="pe-stage">
        <div
          data-profile-community="editor"
          data-photo={photo ? "" : undefined}
          className={cn("pe-card", surface ? surfaceClass(surface) : "pf-ground")}
          style={{ ...surface?.style, "--pe-band": `${stage.band}px` } as CSSProperties}
        >
          <i aria-hidden className="pe-under" />
          {card ? (
            <ProfileHead
              profile={card}
              size={low ? "low" : "card"}
              round={low ? undefined : stage.face}
              nameAs="p"
              carryInto={READER_PICTURE}
              draws={!still}
              still={still}
              bare={waiting}
              actions={part === "look" ? actions : null}
              overFace={
                onFace ? (
                  <button type="button" onClick={onFace} disabled={faceBusy} aria-label={faceBusy ? t("community.uploadingPhoto") : t("community.changePhoto")} title={t("profile.photoHint")} className="pe-face">
                    <span aria-hidden>
                      <Picture size={16} />
                    </span>
                  </button>
                ) : null
              }
            />
          ) : (
            <>
              <p role="status" className="sr-only">
                {t("profile.loading")}
              </p>
              <HeadOutline size={low ? "low" : "card"} round={low ? undefined : stage.face} />
            </>
          )}
          {/* The one change that a head does not show: the medals that will be seen, in their order. */}
          {part === "look" && tool === "badges" && card && stage.way !== "wide" ? (
            <div aria-hidden className="pe-medals">
              {card.badges.map((b) => (isBadgeId(b.id) ? <span key={b.id} className="pf-fade"><Medal id={b.id} size={34} /></span> : null))}
            </div>
          ) : null}
          {stage.way === "wide" && card && about ? (
            <>
              {about}
              <ProfileFoot cosmetics={card.cosmetics} />
            </>
          ) : null}
          {onWhole && stage.way !== "wide" ? (
            <button type="button" onClick={onWhole} aria-label={t("profile.previewing")} data-over="" className="ui-icon pe-eye" data-mock-allow="palette" data-mock-why="the design's own button over a picture: half black and white on every look">
              <Eye size={20} />
            </button>
          ) : null}
        </div>
      </div>

      <div className="pe-work">
        <div role="tablist" aria-label={t("profile.sections")} className="ui-choice pe-parts">
          {PARTS.map((p) => (
            <button key={p} type="button" role="tab" id={`pe-part-${p}`} aria-selected={part === p} aria-controls="pe-panel" tabIndex={part === p ? 0 : -1} onClick={() => openPart(p)} onKeyDown={onKey}>
              {names[p]}
            </button>
          ))}
        </div>
        <div id="pe-panel" role="tabpanel" aria-labelledby={`pe-part-${part}`}>
          {part === "look" ? (
            <>
              <div className="pe-hold">
                <LookTools tools={tools} tool={tool} onTool={onTool} panel="pe-tiles" />
              </div>
              <div ref={tiles} id="pe-tiles" role="tabpanel" aria-labelledby={`pe-tool-${tool}`} className="pe-choices">
                {children}
              </div>
            </>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}

/** A banner being placed, on the card it is for: under the hem and the face that will stand on it. */
function OnTheCard({ profile, children }: { profile: PublicProfile; children: ReactNode }) {
  const surface = profileSurface(profile.cosmetics);
  return (
    <div className={cn("pe-placing", surfaceClass(surface))} style={surface.style}>
      {children}
      <div aria-hidden>
        <ProfileHead profile={{ ...profile, status: null, cosmetics: { ...profile.cosmetics, bannerUrl: null } }} size="card" nameAs="p" still />
      </div>
    </div>
  );
}

/** What is drawn for a look at it only: a link in it would leave the page with the changes unsaved. */
function stayHere(e: MouseEvent) {
  if ((e.target as Element).closest("a")) {
    e.preventDefault();
    e.stopPropagation();
  }
}

/** What stands under the head, as the sheet in Community draws it: what is said of the reader, and their badges. */
function ProfileRest({ profile }: { profile: PublicProfile }) {
  const { t } = useTranslate();
  return (
    <div className="pf-body" onClickCapture={stayHere}>
      <div className="pf-says">
        <ProfileAbout profile={profile} />
      </div>
      {profile.badges.length ? (
        <section className="pf-part" aria-label={t("profile.tabBadges")}>
          <p role="heading" aria-level={2} className="ui-heading">{t("profile.tabBadges")}</p>
          <MedalCase badges={profile.badges} />
        </section>
      ) : null}
    </div>
  );
}

/** The whole profile, as it will stand. */
function WholeProfile({ profile }: { profile: PublicProfile }) {
  const surface = profileSurface(profile.cosmetics);
  return (
    <div className={surfaceClass(surface)} style={surface.style}>
      <ProfileHead profile={profile} nameAs="p" />
      <ProfileRest profile={profile} />
      <ProfileFoot cosmetics={profile.cosmetics} />
    </div>
  );
}

/** The favorite verse in its own words, under the fields that name it. */
function VerseSaid({ verse }: { verse: string }) {
  const words = useVerseWords(verse);
  return words?.text ? (
    <p key={verse} dir="auto" className="pe-said pf-fade mt-3">
      {words.text}
    </p>
  ) : null;
}

const FIELD =
  "ui-field";

function Field({
  label,
  htmlFor,
  aside,
  children,
}: {
  label: string;
  htmlFor?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="pe-label">
            {label}
          </label>
        ) : (
          <p className="pe-label">{label}</p>
        )}
        {aside}
      </div>
      {children}
    </div>
  );
}

/** An on/off switch with its explanation: a row of the group, as Settings draws one. */
function Toggle({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="ui-row">
      <span className="ui-words">
        <span>{label}</span>
        <small>{hint}</small>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className="ui-switch shrink-0"
      />
    </div>
  );
}

/** "2027-04-11" as "April 11", in the reader's language. */
const dateLabel = (iso: string) => dayWords(iso, document.documentElement.lang);

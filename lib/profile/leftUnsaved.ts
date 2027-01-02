"use client";

// What a reader changed in their profile's editor and left without saving (components/community/profile/ProfileEditor.tsx).
//
// The page went away with it, without a word (the check of Android 128, find 6). Now it waits for them as a page of the
// journal does (lib/journal/waiting.ts): when they come back it is on their card, with the bar that says it is not saved.
//
// Only what differs is kept, so what was saved from another device meanwhile stands. What they could have saved waits a week
// on this device, with whose it is. What they only tried on (a Plus piece without Plus, a season's before its day) waits
// while the app is open: found on the card days later, it would look like theirs.

import { isBadgeId } from "./badges";
import { isBannerMotion, isDecoration, isEffect, isNameColor, normalizeHex } from "./cosmetics";
import { MAX_SOCIAL_LINKS, isSocialNetwork, type SocialNetwork } from "./socialLinks";

/** What of a draft is its look (components/community/profile/EditorLook.tsx). */
export type LookDraft = {
  bannerColor: string | null;
  /** Whether the reader's own picture is on the band. A cloth chosen takes its place, and it comes back with a tap until the choice is saved. */
  picture: boolean;
  themePrimary: string | null;
  themeAccent: string | null;
  decoration: string | null;
  effect: string | null;
  nameColor: string | null;
  bannerMotion: string | null;
  hiddenBadges: string[];
};

/** A profile as the fields of its editor. */
export type ProfileDraft = {
  name: string;
  handle: string;
  status: string;
  bio: string;
  patronSaint: string;
  verseBook: string;
  verseChapter: string;
  verseVerse: string;
  parish: string;
  private: boolean;
  hidePosts: boolean;
  hideJoined: boolean;
  showNowReading: boolean;
  // 20261005
  links: { k: SocialNetwork; v: string }[];
  pushCommunity: boolean;
} & LookDraft;

type Key = keyof ProfileDraft;

/** What was left, whose it is, and where in the editor they stood. */
export type Left = { uid: string; at: number; part: string; tool: string; changes: Partial<Record<Key, unknown>> };

const KEY = "purify:profile.left";
const WAITS_MS = 7 * 24 * 60 * 60 * 1000;

/** One choice in several fields. One of them alone, laid on a profile saved anew meanwhile, would make a third thing of two. */
const TOGETHER: readonly (readonly Key[])[] = [
  ["verseBook", "verseChapter", "verseVerse"],
  ["themePrimary", "themeAccent"],
  ["bannerColor", "picture"],
];

const words = (v: unknown) => typeof v === "string" && v.length <= 300;
const flag = (v: unknown) => typeof v === "boolean";
const orNone = (is: (v: unknown) => boolean) => (v: unknown) => v === null || is(v);
const color = orNone((v) => normalizeHex(v) !== null);

/** What each field can hold. A device keeps what an older version wrote, or a hand: nothing else goes on the card. */
const FITS: Record<Key, (v: unknown) => boolean> = {
  name: words,
  handle: words,
  status: words,
  bio: words,
  patronSaint: words,
  verseBook: words,
  verseChapter: words,
  verseVerse: words,
  parish: words,
  private: flag,
  hidePosts: flag,
  hideJoined: flag,
  showNowReading: flag,
  pushCommunity: flag,
  links: (v) => Array.isArray(v) && v.length <= MAX_SOCIAL_LINKS && v.every((l) => Boolean(l) && isSocialNetwork(l.k) && words(l.v)),
  bannerColor: color,
  picture: flag,
  themePrimary: color,
  themeAccent: color,
  decoration: orNone(isDecoration),
  effect: orNone(isEffect),
  nameColor: orNone(isNameColor),
  bannerMotion: orNone(isBannerMotion),
  hiddenBadges: (v) => Array.isArray(v) && v.every(isBadgeId),
};

/** The fields in which two drafts differ. */
export function changed(a: ProfileDraft, b: ProfileDraft): Key[] {
  return (Object.keys(FITS) as Key[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
}

/** All of it, while the app is open. */
let sitting: Left | null = null;
/** What the device holds, by the text it was read from: one object for one text. */
let read: { raw: string; left: Left | null } | null = null;

/** The editor is left: what is not saved waits, and nothing waits when all is. `tried` is what cannot be saved as it is. */
export function keepLeft(
  of: { uid: string; part: string; tool: string; saved: ProfileDraft; draft: ProfileDraft; tried: readonly Key[] },
  now = Date.now(),
): void {
  const { uid, part, tool, saved, draft, tried } = of;
  const waiting = (keys: Key[]): Left | null => {
    const all = new Set(keys.flatMap((k) => TOGETHER.find((g) => g.includes(k)) ?? [k]));
    return all.size ? { uid, at: now, part, tool, changes: Object.fromEntries([...all].map((k) => [k, draft[k]])) } : null;
  };
  const differs = changed(draft, saved);
  sitting = waiting(differs);
  const stays = waiting(differs.filter((k) => !tried.includes(k)));
  try {
    if (stays) window.localStorage.setItem(KEY, JSON.stringify(stays));
    else window.localStorage.removeItem(KEY);
  } catch {
    // A private window: it waits while the app is open.
  }
}

function onDevice(): Left | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Nothing is kept there.
  }
  if (!raw) return null;
  if (read?.raw !== raw) {
    let left: Left | null = null;
    try {
      const l = JSON.parse(raw) as Partial<Left> | null;
      if (l && typeof l.uid === "string" && typeof l.at === "number" && l.changes && typeof l.changes === "object") {
        left = { uid: l.uid, at: l.at, part: String(l.part), tool: String(l.tool), changes: l.changes };
      }
    } catch {
      // Not ours to read.
    }
    read = { raw, left };
  }
  return read.left;
}

/** What this reader left here unsaved, or null. The same object until something is left again. */
export function leftBy(uid: string | null, now = Date.now()): Left | null {
  const left = sitting?.uid === uid ? sitting : onDevice();
  return left && left.uid === uid && now - left.at < WAITS_MS ? left : null;
}

/** The profile as it is saved, with what was left unsaved on it again. */
export function withLeft(saved: ProfileDraft, left: Left | null): ProfileDraft {
  if (!left) return saved;
  const fitting = (Object.keys(FITS) as Key[]).filter((k) => k in left.changes && FITS[k](left.changes[k]));
  const next = { ...saved, ...Object.fromEntries(fitting.map((k) => [k, left.changes[k]])) } as ProfileDraft;
  // Their own picture was taken off meanwhile, and there is none to come back to.
  return saved.picture ? next : { ...next, picture: false };
}

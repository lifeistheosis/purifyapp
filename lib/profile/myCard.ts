"use client";

import { useEffect, useSyncExternalStore } from "react";

import { readLocalSessionUser } from "@/lib/supabase/localSession";

import type { BadgeId } from "./badges";
import { fetchMyProfile } from "./client";
import { PATRON_EVENT, type PatronChange } from "./patronEvent";
import { patronFor } from "./patrons";
import type { MyProfile, PublicProfile } from "./publicProfile";
import { keptName, nameFacts, shownName, type Named } from "./readerName";

/**
 * The signed-in reader's own card, kept on the device (1.9, build 98 note 11:
 * You and Profile as one design).
 *
 * Who the reader is stands at the top of You and of Profile: their picture,
 * their name, their patron saint and their badges, and on Profile their
 * Community card as others see it. The patron and the card are the profile
 * row's (app/api/profile/me). Asked for on every visit they would arrive a
 * round trip after the name, and the name would move for them; with no
 * signal they would not arrive at all. So what the website last said is kept
 * with whose it is, as the badges are (./myBadges.ts) and the picture
 * (./myPicture.ts), and drawn from the first paint. It is asked for again at
 * most every ten minutes, or at once where a screen says `fresh` (Profile,
 * which a reader comes back to from the card's editor).
 *
 * Only what the two screens draw is kept: nothing of the account (no
 * address, no dates of the subscription), and it goes when another reader
 * signs in on the device.
 */

export type MyCard = Pick<PublicProfile, "handle" | "name" | "avatar" | "status" | "cosmetics" | "badges" | "patronSaint" | "tier"> &
  Partial<Pick<PublicProfile, "clergy">> & {
    /** Every badge they hold, those they keep off their profile among them: none of these is called still to earn. */
    holds?: BadgeId[];
  };

const CACHE_KEY = "purify.myCard";
const REREAD_MS = 10 * 60_000;
/** An answer this new is the answer: two pieces of one page, or a page come back to from a save, ask once. */
const JUST_NOW_MS = 3_000;
/**
 * How long a first visit waits for its card. An answer that never comes left two grey boxes on the page for good (round
 * 1's checker, 2026-12-27): past this the page draws what it knows without one, and an answer that still comes is drawn.
 */
export const CARD_WAIT_MS = 4_000;

type Kept = { uid: string; card: MyCard; at: number };

let kept: Kept | null | undefined;
let asking: Promise<void> | null = null;
/** The website was asked and gave no card (no signal, or profiles are not open), so what stands without one is drawn. */
let unanswered = false;
let heard = false;
const listeners = new Set<() => void>();

function emit(next: Kept | null) {
  kept = next;
  for (const listener of listeners) listener();
}

/** What a profile comes to on the device: the card's own fields and no more. */
export function cardOf(profile: MyProfile | MyCard): MyCard {
  return {
    handle: profile.handle,
    name: profile.name,
    avatar: profile.avatar,
    status: profile.status,
    cosmetics: profile.cosmetics,
    badges: profile.badges,
    patronSaint: profile.patronSaint,
    tier: profile.tier,
    clergy: profile.clergy ?? null,
    holds: "holds" in profile ? profile.holds : undefined,
  };
}

function readKept(): Kept | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const k = JSON.parse(raw) as Partial<Kept>;
    if (typeof k.uid !== "string" || typeof k.at !== "number" || !k.card || typeof k.card !== "object") return null;
    const card = k.card as Partial<MyCard>;
    if (typeof card.name !== "string" || !card.cosmetics || !Array.isArray(card.badges) || !Array.isArray(card.holds ?? [])) return null;
    return { uid: k.uid, at: k.at, card: cardOf(card as MyCard) };
  } catch {
    return null;
  }
}

/** The card kept for this reader. An older version may have kept a name they never chose: their own session says so. */
function keptFor(user: Named & { id: string }): Kept | null {
  const read = readKept();
  if (!read || read.uid !== user.id) return null;
  return { ...read, card: { ...read.card, name: shownName(keptName(read.card.name, nameFacts(user)), read.card.handle) } };
}

function writeKept(next: Kept) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch {
    // A private window: the card still shows, it is just not remembered.
  }
}

function keep(uid: string, profile: MyProfile) {
  unanswered = false;
  const next = { uid, card: { ...cardOf(profile), holds: (profile.allBadges ?? profile.badges).map((b) => b.id) }, at: Date.now() };
  writeKept(next);
  emit(next);
}

/** What the website said of the reader's card as it saved a change: the page behind shows it at once, never the old card first. */
export function rememberMyCard(profile: MyProfile): void {
  const uid = readLocalSessionUser()?.id ?? null;
  if (uid) keep(uid, profile);
}

/** Offline, before profiles are open, or no word in time: what is kept stands. */
function withoutAnAnswer() {
  unanswered = true;
  emit(kept ?? null);
}

function ask(uid: string) {
  if (asking) return;
  const asked: Promise<void> = fetchMyProfile()
    .then((res) => {
      // A late answer is still the reader's, unless another has signed in on the device since.
      if (res.ok && (readLocalSessionUser()?.id ?? null) === uid) keep(uid, res.profile);
      else withoutAnAnswer();
    })
    .finally(over);
  const limit = setTimeout(() => {
    over();
    withoutAnAnswer();
  }, CARD_WAIT_MS);
  function over() {
    clearTimeout(limit);
    // The next visit may ask again: one that never answers holds nobody up.
    if (asking === asked) asking = null;
  }
  asking = asked;
}

/** A patron saved on this device is on the card at once (./patronEvent.ts). */
function hearPatron() {
  if (heard) return;
  heard = true;
  window.addEventListener(PATRON_EVENT, (e) => {
    if (!kept) return;
    const slug = (e as CustomEvent<PatronChange>).detail?.slug ?? null;
    const saint = slug ? patronFor(slug) : null;
    const next = { ...kept, card: { ...kept.card, patronSaint: saint ? { slug: saint.slug, name: saint.name } : null } };
    writeKept(next);
    emit(next);
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** What is kept for the reader signed in on this device, read once, before the first paint. */
function snapshot(): Kept | null {
  if (kept === undefined) {
    const user = readLocalSessionUser();
    kept = user ? keptFor(user) : null;
  }
  return kept;
}

/**
 * The reader's own card, or null: nobody signed in, or nothing known of them
 * yet. `fresh` asks the website again on this visit, whatever is kept.
 */
export function useMyCard({ fresh = false }: { fresh?: boolean } = {}): MyCard | null {
  const now = useSyncExternalStore(subscribe, snapshot, () => null);

  useEffect(() => {
    const user = readLocalSessionUser();
    const uid = user?.id ?? null;
    if (!user || !uid) {
      if (kept) emit(null);
      return;
    }
    hearPatron();
    // Another reader has signed in since the card was read.
    if (kept && kept.uid !== uid) emit(null);
    if (!kept) {
      const read = keptFor(user);
      if (read) emit(read);
    }
    // One kept by a version that did not write down all they hold is asked for again.
    const age = kept?.card.holds ? Date.now() - kept.at : Infinity;
    if (age >= (fresh ? JUST_NOW_MS : REREAD_MS)) ask(uid);
  }, [fresh]);

  return now?.card ?? null;
}

/** The card as this device remembers it, asking the website for nothing: the editor asks for the whole profile itself. */
export function useKeptCard(): MyCard | null {
  const now = useSyncExternalStore(subscribe, snapshot, () => null);
  useEffect(() => {
    const user = readLocalSessionUser();
    const read = user && !kept ? keptFor(user) : null;
    if (read) emit(read);
  }, []);
  return now?.card ?? null;
}

/**
 * Nothing is known of the reader's card on this device and the website has not answered yet: the first visit from it.
 * The place that draws the card holds its outline until then, so nothing under it moves when it comes.
 */
export function useMyCardAwaited(): boolean {
  const card = useMyCard();
  const gone = useSyncExternalStore(subscribe, () => unanswered, () => false);
  return card === null && !gone;
}

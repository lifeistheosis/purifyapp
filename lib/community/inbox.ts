"use client";

/**
 * The community inbox, held once for the whole app.
 *
 * Two components read this: the dot on the Community tab glyph, which is
 * mounted in the persistent MobileTabBar, and the inbox list inside the
 * Conversations panel. They used to fetch independently, once each, on
 * mount. The tab bar never unmounts, so its fetch ran exactly once per app
 * launch, which produced two bugs a reader sees every session:
 *
 *   - a reply arriving mid-session never lit the dot, and
 *   - opening the inbox marked everything read on the server while the dot
 *     stayed lit until the app was restarted, because nothing told it.
 *
 * One module store fixes both by construction: there is only one count, so
 * there is nothing for the two views to disagree about. Same shape as
 * lib/bookmarks.ts, including the cached snapshot that useSyncExternalStore
 * requires and the window event so a second mount stays in step.
 */

import { useSyncExternalStore } from "react";

import { apiFetch } from "@/lib/api/client";
import { clergyNewsOf, clergyWelcomeKey, type ClergyNews } from "@/lib/community/clergyNews";
import { removedHere, removeFromBell } from "@/lib/notifications/removed";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

export type CommunityNotification = {
  id: string;
  /** A reply was the only kind until 20261002000000_community_social.sql. */
  kind:
    | "reply"
    | "mention"
    | "follow"
    | "name_day"
    | "prayed"
    | "gift"
    | "question"
    | "answer"
    | "approved"
    | "removed"
    | "care"
    | "tagged"
    // 2.1, his word of 2026-12-18 ("When someone likes, shares, comments"): asked for with inbox=4.
    | "like"
    | "share";
  post_id: string | null;
  reply_id: string | null;
  actor_name: string;
  /** The actor's @handle, so the row can open their profile. */
  actor_handle?: string | null;
  excerpt: string | null;
  read_at: string | null;
  created_at: string;
  /** A "removed" notice: what was removed, and why (lib/community/removal.ts; supabase/migrations/20261110204814_removal_notices.sql). */
  target_kind?: string | null;
  reason?: string | null;
  /** A notice about a prayer campaign's update: the campaign, read by the route from its thread post. */
  campaign_id?: string | null;
};

/**
 * A notice Purify's moderators send: a post or reply approved (written as from
 * "Purify", lib/community/moderation.ts), something taken down, with its
 * reason (lib/community/removal.ts), the care note (./careNote.ts), or a post the owner
 * tagged, taken into account (2.1, ./notify.ts, notifyOfTag). It stands under "From Purify", never
 * with what other readers sent: the tab bar's bell (components/nav/
 * NotificationsSheet.tsx) and Community's bell (components/community/
 * NotificationsInbox.tsx) both ask this one rule.
 */
export function fromPurify(n: Pick<CommunityNotification, "kind">): boolean {
  return n.kind === "approved" || n.kind === "removed" || n.kind === "care" || n.kind === "tagged";
}

/**
 * A row about prayer, which the bell's sheet sets under Pray together (2.0,
 * his word, 2026-11-28: "updates to pray"): someone prayed for the reader, a
 * name day, or news of a prayer campaign they keep. What Purify sent stays
 * under From Purify, whatever it is about.
 */
export function aboutPrayer(n: Pick<CommunityNotification, "kind" | "target_kind">): boolean {
  if (fromPurify(n)) return false;
  return n.kind === "prayed" || n.kind === "name_day" || n.target_kind === "campaign";
}

export type Inbox = {
  notifications: CommunityNotification[];
  unread: number;
  /** False until the first fetch settles, so the list can stay hidden
   *  rather than flashing an empty state it has not confirmed. */
  loaded: boolean;
  /**
   * Whose inbox this is: the account signed in on the device when it was read, or null when it was
   * read signed out (an empty inbox, the server's 401). The bell's sheet shows it only for the account
   * now signed in (inboxReadFor): read signed out at launch, it said "Nothing from other readers yet"
   * on the first open after signing in, then jumped taller as the real rows came (build 108 note 6,
   * his word of 2026-12-06: "opening the notifications for the first time after logging in is laggy").
   */
  owner: string | null;
  /** The team verified this reader as clergy (./clergyNews.ts), or null for everyone else. */
  clergy: ClergyNews | null;
};

const EVENT = "purify:community-inbox";

const EMPTY: Inbox = { notifications: [], unread: 0, loaded: false, owner: null, clergy: null };

/**
 * How often the inbox also asks whether the team verified this reader as clergy: with its first read for an account,
 * then once an hour at most, so the apps' read each minute stays as small as it was.
 */
export const CLERGY_ASK_EVERY = 60 * 60 * 1000;

/** Whether this inbox was read for `account` (the signed-in reader's id, or null when signed out). */
export function inboxReadFor(inbox: Pick<Inbox, "loaded" | "owner">, account: string | null): boolean {
  return inbox.loaded && inbox.owner === account;
}

let snapshot: Inbox = EMPTY;
let inFlight: Promise<void> | null = null;
/** Whose inbox the request on its way was asked for. */
let inFlightFor: string | null = null;
/** Whose clergy news was last answered, and when. */
let clergyAnswered: { owner: string; at: number } | null = null;

const subscribers = new Set<() => void>();

function emit(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
  for (const cb of subscribers) {
    try {
      cb();
    } catch {
      /* a broken subscriber must not stop the others */
    }
  }
}

function set(next: Inbox): void {
  snapshot = next;
  emit();
}

/** What is already known of this account, kept when a read does not ask or does not arrive. */
function clergyKept(owner: string | null): ClergyNews | null {
  return owner !== null && snapshot.owner === owner ? snapshot.clergy : null;
}

async function fetchInbox(owner: string | null): Promise<Inbox> {
  const asksClergy = owner !== null && (clergyAnswered?.owner !== owner || Date.now() - clergyAnswered.at >= CLERGY_ASK_EVERY);
  try {
    // "inbox=2": this inbox can draw the notices 1.9 added, a prayer
    // campaign's (lib/community/notificationTarget.ts, campaignNoticeHref)
    // and the care note (./careNote.ts). "inbox=3" (2.1): and the notice that
    // Purify took a post into account ("tagged", lib/community/notify.ts). A
    // build from before either asks without it and is never handed one it
    // would misname: the 1.9 and 2.0 apps ask with 2.
    // "inbox=4" (2.1, the bell's revamp): and a like or a share, which an app
    // before it would name a reply.
    // "clergy=1": and whether the team verified them as clergy.
    const res = await apiFetch(`/api/community/notifications?inbox=4${asksClergy ? "&clergy=1" : ""}`);
    if (!res.ok) return { notifications: [], unread: 0, loaded: true, owner, clergy: clergyKept(owner) };
    const json = (await res.json()) as {
      notifications?: CommunityNotification[];
      unread?: number;
      clergy?: unknown;
    };
    let clergy = clergyKept(owner);
    if (asksClergy) {
      clergyAnswered = { owner, at: Date.now() };
      clergy = clergyNewsOf(json.clergy);
      // Closed on this device, whether or not the account has heard of it yet.
      if (clergy && removedHere(clergyWelcomeKey(owner))) clergy = { ...clergy, welcomed: true };
    }
    return {
      notifications: Array.isArray(json.notifications) ? json.notifications : [],
      unread: typeof json.unread === "number" ? json.unread : 0,
      loaded: true,
      owner,
      clergy,
    };
  } catch {
    // Signed out, offline, or the table is not there yet. All the same
    // thing to a reader: nothing to show.
    return { notifications: [], unread: 0, loaded: true, owner, clergy: clergyKept(owner) };
  }
}

/**
 * Refresh the inbox. Concurrent callers share one request, so the tab badge
 * mounting at the same moment as the panel does not fire two.
 */
export function refreshInbox(): Promise<void> {
  // Whose it is: the session as the device holds it when it is asked for (read with no network).
  const owner = readLocalSessionUser()?.id ?? null;
  // Concurrent callers for the same reader share one request. One asked for another reader (a
  // sign-in while the signed-out read was still on its way) waits for it, then asks for its own, so
  // the last word is always the account now signed in.
  if (inFlight && inFlightFor === owner) return inFlight;
  const after = inFlight ?? Promise.resolve();
  const run: Promise<void> = after
    .then(() => fetchInbox(owner))
    .then((next) => {
      set(next);
    })
    .finally(() => {
      if (inFlight === run) {
        inFlight = null;
        inFlightFor = null;
      }
    });
  inFlight = run;
  inFlightFor = owner;
  return run;
}

/**
 * Mark everything read, and reflect it locally straight away.
 *
 * Optimistic on purpose: the reader is looking at the list, so the dot must
 * go out now, not after a round trip. On failure the count is restored, and
 * the next refresh corrects it either way.
 */
export async function markInboxRead(): Promise<void> {
  const before = snapshot;
  if (before.unread === 0) return;
  const readAt = new Date().toISOString();
  set({
    ...before,
    unread: 0,
    notifications: before.notifications.map((n) =>
      n.read_at ? n : { ...n, read_at: readAt },
    ),
  });
  try {
    const res = await apiFetch("/api/community/notifications", {
      method: "POST",
    });
    if (!res.ok) set(before);
  } catch {
    set(before);
  }
}

/** The reader closed their clergy welcome: it does not open again, on this device or their others. */
export function markClergyWelcomed(): void {
  const { clergy, owner } = snapshot;
  if (!clergy || !owner || clergy.welcomed) return;
  set({ ...snapshot, clergy: { ...clergy, welcomed: true } });
  removeFromBell(clergyWelcomeKey(owner));
}

function subscribe(cb: () => void): () => void {
  subscribers.add(cb);
  if (typeof window !== "undefined") {
    window.addEventListener(EVENT, cb);
  }
  return () => {
    subscribers.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener(EVENT, cb);
    }
  };
}

function getSnapshot(): Inbox {
  return snapshot;
}

function getServerSnapshot(): Inbox {
  return EMPTY;
}

export function useInbox(): Inbox {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * The inbox as it stands, for code that is not rendering: the panel reads
 * which rows are unread at the moment it opens, before it marks them read.
 */
export function getInbox(): Inbox {
  return snapshot;
}

/** Test seam: drop everything so one spec cannot leak into the next. */
export function resetInboxForTests(): void {
  snapshot = EMPTY;
  inFlight = null;
  inFlightFor = null;
  clergyAnswered = null;
  subscribers.clear();
}

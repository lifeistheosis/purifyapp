/**
 * The feed as it was last seen, kept while the app is open (2.1, note 44).
 *
 * Community asked for its posts anew each time it was opened: a second of
 * grey rows on the way back from a saint or a chapter, for posts that were on
 * the screen a moment before. They are kept here, in the page's own memory and
 * nowhere on the phone, so the way back draws them at once and the new read
 * lands behind them.
 *
 * It is one reader's: another reader, or the same one signed out, gets none of
 * it. And it is one list's: a parish group's thread is not the Community's.
 */

import { forgetAsked } from "./feedAsk";
import { forgetMarks } from "./marks";
import type { ReactionState } from "./reactions";
import type { ResponseKind } from "./responses";
import type { CommunityPost } from "./types";

/** What is this reader's own in the feed (GET /api/community/mine). */
export type OwnMarks = {
  posts: ReadonlySet<string>;
  replies: ReadonlySet<string>;
  postReactions: Record<string, ReactionState>;
  replyReactions: Record<string, ReactionState>;
  postResponses: Record<string, ResponseKind[]>;
  replyResponses: Record<string, ResponseKind[]>;
};

export const NO_OWN: OwnMarks = {
  posts: new Set(),
  replies: new Set(),
  postReactions: {},
  replyReactions: {},
  postResponses: {},
  replyResponses: {},
};

/** What the same read says of the reader: what Purify's staff are shown beside everyone else. */
export type OwnStanding = { moderator: boolean; owner: boolean; tagged: ReadonlySet<string>; waiting: number | null };
export const NO_OWN_STANDING: OwnStanding = { moderator: false, owner: false, tagged: new Set(), waiting: null };

type Kept = { who: string | null; group: string | null; posts: CommunityPost[]; own: OwnMarks; standing: OwnStanding };

let kept: Kept | null = null;
/** How far down the feed the reader was when a post's page opened over it. */
let down = 0;

/** The last feed of this reader and this list, or null. */
export function keptFeed(who: string | null, group: string | null): Kept | null {
  return kept && kept.who === who && kept.group === group ? kept : null;
}

export function keepFeed(next: Kept): void {
  kept = next;
}

/** One post the feed held, for a page that opens straight at it. */
export function keptPost(postId: string): CommunityPost | null {
  return kept?.posts.find((p) => p.id === postId) ?? null;
}

// ── What the reader has just posted ────────────────────────────────────────
// It stands in the feed from the moment the server has it (2.1, note 45; ./newPost.ts). A read can come from a cache a
// few seconds old and not hold it yet, so for a minute it stands beside what was read; after that the feed's word goes.
export type JustSent = { post: CommunityPost; group: string | null; at: number };
const SETTLES_MS = 60_000;
let sent: readonly JustSent[] = [];

export const justSent = (): readonly JustSent[] => sent;
export function keepSent(post: CommunityPost, group: string | null): void {
  sent = [{ post, group, at: Date.now() }, ...sent];
}
/** A read that was asked for then has come: what was sent a minute before it is in it, or is not to be seen. */
export function sentSettled(group: string | null, asked: number): void {
  if (sent.some((s) => s.group === group && asked - s.at >= SETTLES_MS)) sent = sent.filter((s) => s.group !== group || asked - s.at < SETTLES_MS);
}
/** Deleted again by its writer. */
export function dropSent(postId: string): void {
  if (sent.some((s) => s.post.id === postId)) sent = sent.filter((s) => s.post.id !== postId);
}

export function forgetFeed(): void {
  kept = null;
  down = 0;
  sent = [];
}

let reader: string | null | undefined;
/** Who is reading now. Another reader than the last, or the same one signed out, is given nothing of the last one's. */
export function readerIs(who: string | null): void {
  if (reader !== undefined && reader !== who) {
    if (kept?.who !== who) forgetFeed();
    forgetAsked();
    forgetMarks();
  }
  reader = who;
}

export const noteFeedDown = (y: number): void => {
  down = y;
};
export const feedDown = (): number => down;

/**
 * Whether this phone's reader moderates, as far as it was last told: the
 * queue's row then has its place from the first frame, and does not push the
 * posts down as the reader's own read comes. A mark and nothing more: the
 * server alone says who may open the queue.
 */
const STAFF_KEY = "purify-community-queue";
export function queueHere(): boolean {
  try {
    return window.localStorage.getItem(STAFF_KEY) === "1";
  } catch {
    return false;
  }
}
export function keepQueueHere(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(STAFF_KEY, "1");
    else window.localStorage.removeItem(STAFF_KEY);
  } catch {}
}

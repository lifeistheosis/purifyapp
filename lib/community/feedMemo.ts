import { communityDay } from "./feastText";

/**
 * The public feed, held for a moment on the server (2026-11-21).
 *
 * Community asks for its feed again every few seconds while a reader has it
 * open (components/community/CommunityClient.tsx, POLL_MS), and every ask was
 * a read of fifty posts and their authors from the database: about 60 KB each
 * time, for each reader. One reader with Community open for an hour moved
 * about 28 MB out of Supabase. In November 2026 that took the project past
 * its free egress with under four hundred readers a month.
 *
 * The feed a reader with no block or mute of their own is shown is the same
 * feed for every such reader. The route already says so: it sends it as
 * "public, max-age=15", which lets any shared cache hand it to anyone
 * (app/api/community/posts/route.ts). So the same answer is held here, in
 * this process, for FEED_MEMO_MS, and readers who poll are one read of the
 * database between them, not one read each.
 *
 * What is never held: a group's thread, the Following tab, one post asked for
 * by its id, and the feed of a reader who has blocked or muted anyone. Those
 * are one reader's view and are read fresh every time, as before.
 *
 * WHEN IT IS OLDER THAN THAT (2027-01-01). After a quiet while the next reader waited for the whole read, up to 1.9
 * seconds. If nothing has changed since, the answer held IS the present feed, so it is handed out at once and read
 * anew behind it, for the next ask. What a change does to it:
 *
 *   gone at once     a post added, taken down, edited, pinned or brought back; its writer's profile cleared; a campaign
 *   (dropHeldFeeds)  taken down. Also for a read that was under way: it may have seen the post before it went.
 *   lives out its    a like, a reply's count, a picture or a name. Handed out for FEED_MEMO_MS, as ever, and not after.
 *   time (feedStirred)
 *   the day turns    never handed out on the next day: yesterday's saint leaves the feed with the day.
 *
 * What the server is not told of (a name saved from the phone straight to the library, a row changed by hand, another
 * server in the minute of a deploy) is then one look late, until the next ask twenty seconds on. Every place that
 * writes what a feed shows is held to one of the two by __tests__/feedLetGo.test.ts.
 *
 * What is held lives in this process only and is gone at a restart.
 */

/** How long one answer is handed out again. */
export const FEED_MEMO_MS = 45_000;
/** Answers held at once: the feed, Ask a Priest, and a page for each chapter lately read. */
export const FEED_MEMO_MAX = 200;

type Held = { at: number; posts: unknown[]; stirred: number };

/** `gone` and `stirred` count the changes of each kind; `reading` are the names being read anew behind an answer. */
export type HeldFeeds = { feeds: Map<string, Held>; gone: number; stirred: number; reading: Set<string> };

export const noFeeds = (): HeldFeeds => ({ feeds: new Map(), gone: 0, stirred: 0, reading: new Set() });

const STORE = Symbol.for("purify.community.heldFeeds");

function heldFeeds(): HeldFeeds {
  const g = globalThis as unknown as Record<symbol, HeldFeeds | undefined>;
  return (g[STORE] ??= noFeeds());
}

/**
 * The name an answer is held under, or null when the answer is one reader's
 * own view and must not be held at all.
 */
export function feedMemoKey(asked: {
  scopedGroup: string | null;
  following: boolean;
  onePost: string | null;
  blocked: number;
  chapter: string | null;
  category: string | null;
  /**
   * The feed with both calendars' saint of the day, which only the app from 2.0 asks for
   * (`?feasts=both`). Held under its own name, so a build before 2.0 is never handed the Old
   * Calendar's thread from it (his crucial rule of 2026-11-29).
   */
  bothCalendars?: boolean;
}): string | null {
  if (asked.scopedGroup || asked.following || asked.onePost || asked.blocked > 0) return null;
  return `feed|${asked.chapter ?? ""}|${asked.category ?? ""}${asked.bothCalendars ? "|both" : ""}`;
}

/**
 * The answer held under this name, or null when it has to be read. `old`: past its time with nothing changed since, so
 * it is handed out and read anew behind (readBehind).
 */
export function heldFeed(key: string, nowMs: number, held: HeldFeeds = heldFeeds()): { posts: unknown[]; old: boolean } | null {
  const hit = held.feeds.get(key);
  if (!hit) return null;
  if (communityDay(new Date(hit.at)) === communityDay(new Date(nowMs))) {
    if (nowMs - hit.at < FEED_MEMO_MS) return { posts: hit.posts, old: false };
    if (hit.stirred === held.stirred) return { posts: hit.posts, old: true };
  }
  held.feeds.delete(key);
  return null;
}

/** Where the changes stand, taken before a read begins and given back with what it found (holdFeed). */
export type FeedMark = { gone: number; stirred: number };
export const feedMark = (held: HeldFeeds = heldFeeds()): FeedMark => ({ gone: held.gone, stirred: held.stirred });

/** Hold an answer read from the database, unless a post went while it was being read. `askedMs`: when it was asked for, which says its day. */
export function holdFeed(key: string, posts: unknown[], askedMs: number, mark: FeedMark, held: HeldFeeds = heldFeeds()): void {
  if (mark.gone !== held.gone) return;
  const { feeds } = held;
  if (!feeds.has(key) && feeds.size >= FEED_MEMO_MAX) {
    const oldest = feeds.keys().next();
    if (!oldest.done) feeds.delete(oldest.value);
  }
  feeds.delete(key);
  feeds.set(key, { at: askedMs, posts, stirred: mark.stirred });
}

/** Read one answer anew behind the old one, once however many ask for it meanwhile. */
export async function readBehind(key: string, read: () => Promise<unknown>, held: HeldFeeds = heldFeeds()): Promise<void> {
  if (held.reading.has(key)) return;
  held.reading.add(key);
  try {
    await read();
  } catch (e) {
    console.warn("[community] feed not read anew", e instanceof Error ? e.message : String(e));
  } finally {
    held.reading.delete(key);
  }
}

/** Forget every held answer: a post came, went or changed. */
export function dropHeldFeeds(held: HeldFeeds = heldFeeds()): void {
  held.gone += 1;
  held.feeds.clear();
}

/** Something small in the feed changed (a like, a count, a picture): what is held is not handed out past its time. */
export function feedStirred(held: HeldFeeds = heldFeeds()): void {
  held.stirred += 1;
}

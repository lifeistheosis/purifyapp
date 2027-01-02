// Keeping what did not change, between two reads of the feed.
//
// The feed refreshes itself while it is looked at (components/community/feed/
// useFeed.ts). Each refresh used to hand React fifty brand-new post
// objects and a fresh map of the reader's own reactions, so every post card
// re-rendered on every tick whether anything had changed or not. Measured
// 2026-10-02 on a phone-speed CPU: about four seconds of blocked main thread
// per refresh, which is what made likes, scrolling and opening a profile
// stutter.
//
// These return the PREVIOUS value wherever the new one says the same thing,
// so an unchanged post keeps its identity, a memoised card skips its render,
// and a refresh that brings nothing new re-renders nothing at all.

import type { CommunityPost } from "./types";

/** The same value, or a new object that says the same: a campaign's card on a post comes as one with every read. */
function says(a: unknown, b: unknown): boolean {
  return a === b || (typeof a === "object" && typeof b === "object" && JSON.stringify(a) === JSON.stringify(b));
}

/** Every field a post card draws, compared by value. */
function samePost(a: CommunityPost, b: CommunityPost): boolean {
  if (a === b) return true;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof CommunityPost>;
  for (const k of keys) {
    if (!says(a[k], b[k])) return false;
  }
  return true;
}

/**
 * The next feed, reusing the previous post objects that did not change. When
 * nothing changed at all, the previous array itself comes back, so a state
 * setter handed it does nothing.
 */
export function reconcilePosts(prev: CommunityPost[] | null | undefined, next: CommunityPost[]): CommunityPost[] {
  if (!prev || prev.length === 0) return next;
  const byId = new Map(prev.map((p) => [p.id, p]));
  let changed = prev.length !== next.length;
  const out = next.map((p, i) => {
    const old = byId.get(p.id);
    if (old && samePost(old, p)) {
      if (prev[i] !== old) changed = true;
      return old;
    }
    changed = true;
    return p;
  });
  return changed ? out : prev;
}

/** The previous map when the next one holds the same entries. */
export function sameEntries<V>(prev: Record<string, V>, next: Record<string, V>): Record<string, V> {
  const a = Object.keys(prev);
  const b = Object.keys(next);
  if (a.length !== b.length) return next;
  for (const k of b) {
    if (prev[k] !== next[k]) return next;
  }
  return prev;
}

/**
 * The previous map when the next one holds the same lists, and otherwise the next one with each list that did not
 * change kept as it was: a post is handed its own, and one Amen drew every post its reader had answered again.
 */
export function sameLists<V>(prev: Record<string, V[]>, next: Record<string, V[]>): Record<string, V[]> {
  const out: Record<string, V[]> = {};
  let same = Object.keys(prev).length === Object.keys(next).length;
  for (const [k, list] of Object.entries(next)) {
    const had = prev[k];
    const kept = had !== undefined && had.join(",") === list.join(",");
    out[k] = kept ? had : list;
    if (!kept) same = false;
  }
  return same ? prev : out;
}

/** The previous set when the next one holds the same members. */
export function sameMembers(prev: ReadonlySet<string>, next: Iterable<string>): ReadonlySet<string> {
  const n = new Set(next);
  if (n.size !== prev.size) return n;
  for (const v of n) if (!prev.has(v)) return n;
  return prev;
}

/**
 * A post's replies, as its page shows them (2.1, note 44).
 *
 * The page reads them again while it is open, so an answer arrives without the
 * reader doing anything. What arrives is set at the end, where they are not
 * reading, and nothing above it moves: the order a thread was opened in stands
 * until it is opened again.
 */

import type { CommunityReply } from "./types";

/** In a question, what verified clergy said comes first, then the rest in the order it was said. */
export function asOpened(replies: readonly CommunityReply[], question: boolean): CommunityReply[] {
  if (!question) return [...replies];
  return [...replies].sort((a, b) => (b.author_clergy ? 1 : 0) - (a.author_clergy ? 1 : 0));
}

const NONE: ReadonlySet<string> = new Set();

const same = (a: CommunityReply, b: CommunityReply) => a === b || JSON.stringify(a) === JSON.stringify(b);

/**
 * The thread after a new read: what was there in its place, what is new at the
 * end, what is gone left out. A reply that did not change keeps its identity,
 * and a read that brought nothing gives back the very list it was given.
 * `held` are replies just sent, which a read a moment old may not have yet.
 */
export function afterRead(shown: readonly CommunityReply[], next: readonly CommunityReply[], held: ReadonlySet<string> = NONE): readonly CommunityReply[] {
  const byId = new Map(next.map((r) => [r.id, r]));
  const out: CommunityReply[] = [];
  let changed = false;
  for (const r of shown) {
    const now = byId.get(r.id);
    if (!now) {
      if (held.has(r.id)) out.push(r);
      else changed = true;
      continue;
    }
    byId.delete(r.id);
    if (same(r, now)) out.push(r);
    else {
      out.push(now);
      changed = true;
    }
  }
  for (const r of next) {
    if (!byId.has(r.id)) continue;
    out.push(r);
    changed = true;
  }
  return changed ? out : shown;
}

/** What the reader did to a reply of their own, until a read brings it: the words they saved, or that they took it down. */
export type ReplyPatch = { body?: string; edited_at?: string; gone?: true; withdrawn?: true };

/** The thread with the reader's own changes on it. A read can be cached for a moment, and would bring back what they took down. */
export function withOwn(replies: readonly CommunityReply[], own: Readonly<Record<string, ReplyPatch>>): readonly CommunityReply[] {
  if (Object.keys(own).length === 0) return replies;
  const out: CommunityReply[] = [];
  for (const r of replies) {
    const p = own[r.id];
    if (!p) out.push(r);
    else if (p.gone) continue;
    else if (p.withdrawn) out.push({ ...r, body: "", removed_by_author: true });
    else if (p.edited_at && !(r.edited_at && Date.parse(r.edited_at) >= Date.parse(p.edited_at))) out.push({ ...r, body: p.body ?? r.body, edited_at: p.edited_at });
    else out.push(r);
  }
  return out;
}

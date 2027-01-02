"use client";

/**
 * One truth for a like and a candle, wherever the same post or reply is drawn
 * (2.1, note 44).
 *
 * Each button kept what its reader had just pressed for itself. Since a post
 * has a page of its own, the same post stands twice: its card in the feed, and
 * its page. A heart given on the page has to stand in the card on the way
 * back, before any new read says so, and a save has to go on after the page it
 * was pressed on is gone. So what was pressed is held here, by the post's or
 * the reply's id, and every button for it reads the same.
 *
 * The rules are the ones the buttons had (./reactions.ts, ./responses.ts):
 *
 *  - Nothing waits on the network: a press shows at once, and what is sent is
 *    the END state wanted, one request at a time. A press while one is out is
 *    carried by the next.
 *  - The read is the truth. A press is held beside it, tagged with the read it
 *    was made against, until a newer read comes; while a save is out, a read
 *    that lands does not flick it back.
 *  - A save that fails puts back what was there, and says so.
 *
 * Nothing here is written to the phone.
 */

import { useEffect, useSyncExternalStore } from "react";

import { apiFetch } from "@/lib/api/client";

import { setResponse } from "./client";
import { applyPress, nextReaction, readKey, reactionView, type Reaction, type ReactionGuess, type ReactionRead, type ReactionState } from "./reactions";
import { applyResponse, toggleMine, type ResponseCounts, type ResponseKind } from "./responses";

/** A post or a reply. */
export type Marked = { postId?: string; replyId?: string };

export const markKey = (of: Marked): string => (of.replyId ? `r:${of.replyId}` : `p:${of.postId}`);

const listeners = new Map<string, Set<() => void>>();

function listen(key: string, fn: () => void): () => void {
  const of = listeners.get(key) ?? new Set();
  of.add(fn);
  listeners.set(key, of);
  return () => {
    of.delete(fn);
    if (of.size === 0) listeners.delete(key);
  };
}

function tell(key: string): void {
  for (const fn of listeners.get(key) ?? []) fn();
}

const none = () => null;

/* ── The like ───────────────────────────────────────────────────────────── */

type Like = { guess: ReactionGuess | null; saving: boolean };
const likes = new Map<string, Like>();
/** The end state the last press asked for, while it is still to be sent. */
const wanted = new Map<string, ReactionState>();
/** The newest read a button has drawn, for a save that outlives it. */
const likeReads = new Map<string, ReactionRead>();

function setLike(key: string, next: Like | null): void {
  if (next) likes.set(key, next);
  else likes.delete(key);
  tell(key);
}

/** Press like, or dislike: the screen first, then the server until it holds the last press. */
export function pressLike(of: Marked, read: ReactionRead, value: Reaction, failed: () => void): void {
  const key = markKey(of);
  likeReads.set(key, read);
  const at = likes.get(key) ?? { guess: null, saving: false };
  const shown = reactionView(read, at.guess, at.saving);
  const next = nextReaction(shown.mine, value);
  wanted.set(key, next);
  setLike(key, { guess: { from: readKey(read), mine: next, counts: applyPress(shown.counts, shown.mine, value) }, saving: true });
  if (!at.saving) void saveLike(key, of, shown, failed);
}

async function saveLike(key: string, of: Marked, before: ReactionRead, failed: () => void): Promise<void> {
  const tag = () => readKey(likeReads.get(key) ?? before);
  try {
    while (wanted.has(key)) {
      const target = wanted.get(key) ?? null;
      const res = await apiFetch("/api/community/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: of.postId, replyId: of.replyId, target: target ?? 0 }),
      });
      // Before the body is read: a 401 answers with JSON too, and storing it would draw an error as a count.
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { mine: ReactionState; likeCount: number; dislikeCount: number };
      const held: ReactionRead = { mine: data.mine, counts: { like: data.likeCount, dislike: data.dislikeCount } };
      if (wanted.get(key) !== target) {
        // Pressed again meanwhile: the screen shows it already, and the next round sends it. This is what it falls back to.
        before = held;
        continue;
      }
      wanted.delete(key);
      setLike(key, { guess: { from: tag(), ...held }, saving: false });
    }
  } catch {
    wanted.delete(key);
    setLike(key, { guess: { from: tag(), ...before }, saving: false });
    failed();
  }
}

/** What a like shows for this post or reply, and what a press does. */
export function useLike(of: Marked, read: ReactionRead, failed: () => void): { shown: ReactionRead; press: (value: Reaction) => void } {
  const key = markKey(of);
  const at = useSyncExternalStore(
    (fn) => listen(key, fn),
    () => likes.get(key) ?? null,
    none,
  );
  const from = readKey(read);
  useEffect(() => {
    likeReads.set(key, read);
    // A newer read has come, and nothing is on its way: what was pressed before it is let go.
    const held = likes.get(key);
    if (held && !held.saving && held.guess && held.guess.from !== from) setLike(key, null);
  });
  return {
    shown: reactionView(read, at?.guess ?? null, at?.saving ?? false),
    press: (value) => pressLike(of, read, value, failed),
  };
}

/* ── The candle ─────────────────────────────────────────────────────────── */

export type ResponseRead = { counts: ResponseCounts; mine: readonly ResponseKind[] };
type Lit = { guess: (ResponseRead & { from: string }) | null; out: number };
const candles = new Map<string, Lit>();
const queues = new Map<string, Promise<void>>();
const candleReads = new Map<string, ResponseRead>();

const sameLit = (r: ResponseRead) => `${r.counts.amen}:${r.counts.praying}:${r.counts.glory}:${[...r.mine].sort().join(",")}`;

function setLit(key: string, next: Lit | null): void {
  if (next) candles.set(key, next);
  else candles.delete(key);
  tell(key);
}

const litView = (read: ResponseRead, at: Lit | null): ResponseRead =>
  at?.guess && (at.guess.from === sameLit(read) || at.out > 0) ? at.guess : read;

/** Give or take back one of the three. Each is sent in its turn, so an answer never arrives behind a newer one. */
export function pressResponse(of: Marked, read: ResponseRead, kind: ResponseKind, failed: () => void): void {
  const key = markKey(of);
  candleReads.set(key, read);
  const at = candles.get(key) ?? { guess: null, out: 0 };
  const shown = litView(read, at);
  const on = !shown.mine.includes(kind);
  setLit(key, {
    guess: { from: sameLit(read), counts: applyResponse(shown.counts, shown.mine, kind, on), mine: toggleMine(shown.mine, kind, on) },
    out: at.out + 1,
  });
  const send = async () => {
    const res = await setResponse({ postId: of.postId, replyId: of.replyId, kind, on });
    const now = candles.get(key) ?? { guess: null, out: 1 };
    const out = now.out - 1;
    const from = sameLit(candleReads.get(key) ?? read);
    const held = now.guess ?? read;
    if (res.ok) setLit(key, { guess: out > 0 ? { ...held, from } : { from, counts: res.counts, mine: res.mine }, out });
    else {
      // This one alone is taken back: what else was pressed meanwhile stands.
      setLit(key, { guess: { from, counts: applyResponse(held.counts, held.mine, kind, !on), mine: toggleMine(held.mine, kind, !on) }, out });
      failed();
    }
  };
  const turn = (queues.get(key) ?? Promise.resolve()).then(send);
  queues.set(key, turn);
  void turn.then(() => {
    if (queues.get(key) === turn) queues.delete(key);
  });
}

/** What the candle shows for this post or reply, and what a choice does. */
export function useResponses(of: Marked, read: ResponseRead, failed: () => void): { shown: ResponseRead; press: (kind: ResponseKind) => void } {
  const key = markKey(of);
  const at = useSyncExternalStore(
    (fn) => listen(key, fn),
    () => candles.get(key) ?? null,
    none,
  );
  const from = sameLit(read);
  useEffect(() => {
    candleReads.set(key, read);
    const held = candles.get(key);
    if (held && held.out === 0 && held.guess && held.guess.from !== from) setLit(key, null);
  });
  return { shown: litView(read, at), press: (kind) => pressResponse(of, read, kind, failed) };
}

/** Test seam, and a reader signing out: nothing pressed is carried to the next one. */
export function forgetMarks(): void {
  const keys = new Set([...likes.keys(), ...candles.keys()]);
  likes.clear();
  wanted.clear();
  likeReads.clear();
  candles.clear();
  candleReads.clear();
  queues.clear();
  for (const key of keys) tell(key);
}

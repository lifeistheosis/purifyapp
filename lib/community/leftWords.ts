/**
 * What a reader began to write in Community and has not sent (2.1, note 45):
 * a post, a change to one of theirs, an answer, and an answer that did not go.
 *
 * All of it was lost without a word: a post's words with Community's page, a
 * change with its X, an answer that was not sent with the page of its post
 * (the check of Android 130, finds 2 and 3). Now each waits where it was begun,
 * for a week, on this device and nowhere else, under whose it is
 * (lib/accounts/ownership.ts puts it away when another account signs in).
 *
 * The truth is held in memory. It is written down a moment after the last
 * letter, and at once when the app is put away: typing never waits on the
 * phone's storage, and where there is none (a private window) the words wait
 * while the app is open.
 */

import type { PublicCampaign } from "@/lib/campaigns/model";

import { composeKindIn, type ComposeKind, type ComposeOpening } from "./compose";

/** A post being written. */
export type PostDraft = {
  id: string;
  /** The parish group it goes to, or null for the whole Community. */
  group: string | null;
  kind: ComposeKind;
  title: string;
  body: string;
  /** The Bible chapter it is about ("john/3"). */
  chapter: string | null;
  /** The gathered line it shares, once one was picked. */
  line: string | null;
  /** The writer's own prayer request that goes with it. Held while the app is open, never written down. */
  attached?: PublicCampaign | null;
  at: number;
};

/** A change to a post of the reader's own. `of` is what the post said as it was begun: once it says something else, the change is to words that are gone. */
export type EditDraft = { title: string; body: string; of: string; at: number };

/** An answer that is not in its thread yet: on its way, or not sent. `real` once the server has it, where the page that sent it was left: the next one to read the thread puts it there. */
export type Unsent = { id: string; words: string; at: number; going: boolean; real?: string };

type Answer = { words: string; at: number };
type Left = {
  uid: string;
  /** The newest first. */
  posts: PostDraft[];
  edits: Record<string, EditDraft>;
  answers: Record<string, Answer>;
  unsent: Record<string, Unsent[]>;
};

export const LEFT_KEY = "purify:community.left";
const WAITS_MS = 7 * 24 * 60 * 60 * 1000;
/** As long as the last letter is young, nothing is written down. */
const PAUSE_MS = 500;
/** How many of each are kept; the oldest goes. */
const MOST = { posts: 5, edits: 10, answers: 20, unsent: 20 };
const NONE: readonly Unsent[] = [];

const blank = (uid: string): Left => ({ uid, posts: [], edits: {}, answers: {}, unsent: {} });

// ── What the device holds ──────────────────────────────────────────────────
// An older version wrote it, or a hand: what does not fit is left out.

type Loose = Record<string, unknown>;
const some = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, most: number): v is string => typeof v === "string" && v.length <= most;
const orNull = (v: unknown, most: number): string | null => (text(v, most) && v ? v : null);

function postOf(v: unknown, fresh: (at: unknown) => boolean): PostDraft | null {
  if (!some(v) || !text(v.id, 60) || !fresh(v.at) || !text(v.title, 160) || !text(v.body, 4000)) return null;
  const group = orNull(v.group, 60);
  return {
    id: v.id,
    group,
    kind: composeKindIn(v.kind as ComposeKind, group !== null),
    title: v.title,
    body: v.body,
    chapter: orNull(v.chapter, 60),
    line: orNull(v.line, 120),
    at: v.at as number,
  };
}

/** The entries of a map that `take` makes something of. */
function eachOf<T>(v: unknown, take: (one: unknown) => T | null): Record<string, T> {
  if (!some(v)) return {};
  return Object.fromEntries(Object.entries(v).flatMap(([id, one]) => (take(one) === null ? [] : [[id, take(one) as T]])));
}

/** What was written down for this reader, without what is a week old. A clock that was set back meanwhile takes nothing. */
export function readLeft(raw: string | null, uid: string, now: number): Left {
  let v: unknown = null;
  try {
    v = JSON.parse(raw ?? "null");
  } catch {
    // Not ours to read.
  }
  if (!some(v) || v.uid !== uid) return blank(uid);
  const fresh = (at: unknown) => typeof at === "number" && Math.abs(now - at) < WAITS_MS;
  const unsent = (u: unknown): Unsent | null =>
    some(u) && text(u.id, 60) && text(u.words, 2000) && u.words && !u.real && fresh(u.at)
      ? // The app was put away while it was on its way, and nobody knows whether it came: not sent, until the thread shows it.
        { id: u.id, words: u.words, at: u.at as number, going: false }
      : null;
  return {
    uid,
    posts: Array.isArray(v.posts) ? v.posts.map((p) => postOf(p, fresh)).filter((p) => p !== null) : [],
    edits: eachOf(v.edits, (e) => (some(e) && text(e.title, 160) && text(e.body, 4000) && text(e.of, 5000) && fresh(e.at) ? { title: e.title, body: e.body, of: e.of, at: e.at as number } : null)),
    answers: eachOf(v.answers, (a) => (some(a) && text(a.words, 2000) && a.words && fresh(a.at) ? { words: a.words, at: a.at as number } : null)),
    unsent: eachOf(v.unsent, (list) => {
      const own = Array.isArray(list) ? list.map(unsent).filter((u) => u !== null) : [];
      return own.length ? own : null;
    }),
  };
}

let mine: Left | null = null;
let due = 0;
let told = false;

function write(): void {
  clearTimeout(due);
  due = 0;
  if (!mine) return;
  const { posts, edits, answers, unsent } = mine;
  const nothing = posts.length + Object.keys(edits).length + Object.keys(answers).length + Object.keys(unsent).length === 0;
  try {
    if (nothing) window.localStorage.removeItem(LEFT_KEY);
    else window.localStorage.setItem(LEFT_KEY, JSON.stringify(mine, (k, v: unknown) => (k === "attached" ? undefined : v)));
  } catch {
    // They wait while the app is open.
  }
}

function later(): void {
  clearTimeout(due);
  due = window.setTimeout(write, PAUSE_MS);
  if (told) return;
  told = true;
  // The app is put away, or the tab closed: a phone may end it without another word.
  const away = () => {
    if (due && document.visibilityState === "hidden") write();
  };
  document.addEventListener("visibilitychange", away);
  window.addEventListener("pagehide", () => due && write());
  // Written in another tab: read again at the next asking.
  window.addEventListener("storage", (e) => {
    if (e.key === LEFT_KEY && !due) mine = null;
  });
}

function of(uid: string): Left {
  if (mine?.uid !== uid) {
    // Another reader: what was still to be written down was the last one's.
    clearTimeout(due);
    due = 0;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(LEFT_KEY);
    } catch {
      // Nothing is kept there.
    }
    mine = readLeft(raw, uid, Date.now());
  }
  return mine as Left;
}

function put(uid: string, next: Partial<Omit<Left, "uid">>): void {
  mine = { ...of(uid), ...next };
  later();
}

/** A map with this entry in it, or without it, the oldest left out past `most`. */
function withOne<T extends { at: number }>(all: Record<string, T>, id: string, one: T | null, most: number): Record<string, T> {
  const others = Object.entries(all).filter(([k]) => k !== id);
  const entries: [string, T][] = one ? [[id, one], ...others] : others;
  return Object.fromEntries(entries.sort(([, a], [, b]) => b.at - a.at).slice(0, most));
}

// ── A post ─────────────────────────────────────────────────────────────────

/** Something is written in it: a kind chosen, or a line picked, is nothing to come back to. */
export const hasWords = (d: { title: string; body: string }): boolean => (d.title + d.body).trim() !== "";

/** The newest post begun here that this way in opens: the chapter's own from a chapter, a question where questions are asked, and any from the feed. */
export function waitingPost(uid: string, group: string | null, opening: ComposeOpening): PostDraft | null {
  return (
    of(uid).posts.find(
      (d) => d.group === group && (opening.chapter ? d.chapter === opening.chapter : opening.kind === "discussion" || d.kind === opening.kind),
    ) ?? null
  );
}

let made = 0;
/** What the page opens on: the one that waits for this way in, or a new one. */
export function beginPost(uid: string, group: string | null, opening: ComposeOpening): PostDraft {
  const now = Date.now();
  return waitingPost(uid, group, opening) ?? { id: `${now.toString(36)}-${++made}`, group, kind: opening.kind, title: "", body: "", chapter: opening.chapter, line: null, at: now };
}

/** As it stands now; one without words waits for nobody. */
export function keepPost(uid: string, draft: Omit<PostDraft, "at">): void {
  const others = of(uid).posts.filter((d) => d.id !== draft.id);
  if (hasWords(draft)) put(uid, { posts: [{ ...draft, at: Date.now() }, ...others].slice(0, MOST.posts) });
  else if (others.length !== of(uid).posts.length) put(uid, { posts: others });
}

/** It was posted. */
export const dropPost = (uid: string, id: string): void => put(uid, { posts: of(uid).posts.filter((d) => d.id !== id) });

/** The first words of it, for the field in the feed. */
export const firstWords = (d: { title: string; body: string }): string => `${d.title.trim()} ${d.body.trim()}`.trim().replace(/\s+/g, " ").slice(0, 160);

// ── A change to one's own post ─────────────────────────────────────────────

const said = (p: { title: string | null; body: string | null }): string => JSON.stringify([p.title ?? "", p.body ?? ""]);

/** What was changed in this post here and not saved, while the post still says what it said then. */
export function leftEdit(uid: string, post: { id: string; title: string | null; body: string | null }): EditDraft | null {
  const left = of(uid).edits[post.id];
  return left && left.of === said(post) ? left : null;
}

export function keepEdit(uid: string, post: { id: string; title: string | null; body: string | null }, now: { title: string; body: string } | null): void {
  const { edits } = of(uid);
  if (!now && !edits[post.id]) return;
  put(uid, { edits: withOne(edits, post.id, now && { ...now, of: said(post), at: Date.now() }, MOST.edits) });
}

// ── An answer ──────────────────────────────────────────────────────────────

/** What was being written under this post. */
export const leftAnswer = (uid: string | null, postId: string): string => (uid ? of(uid).answers[postId]?.words : undefined) ?? "";

export function keepAnswer(uid: string | null, postId: string, words: string): void {
  if (!uid) return;
  const { answers } = of(uid);
  if (!words.trim() && !answers[postId]) return;
  put(uid, { answers: withOne(answers, postId, words.trim() ? { words, at: Date.now() } : null, MOST.answers) });
}

// ── An answer on its way, or not sent ──────────────────────────────────────
// It goes on when the post's page is left, and is there when it is opened again: so it is held here and not by the page.

const listeners = new Set<() => void>();
export function onUnsent(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

export const unsentOf = (uid: string | null, postId: string): readonly Unsent[] => (uid ? of(uid).unsent[postId] : undefined) ?? NONE;

function setUnsent(uid: string, postId: string, list: Unsent[]): void {
  const others = Object.entries(of(uid).unsent).filter(([k]) => k !== postId);
  put(uid, { unsent: Object.fromEntries([...(list.length ? ([[postId, list]] as [string, Unsent[]][]) : []), ...others].slice(0, MOST.unsent)) });
  for (const fn of listeners) fn();
}

/** An answer sets out. Its id, to say later what became of it. */
export function sendOff(uid: string, postId: string, words: string): string {
  const id = `${Date.now().toString(36)}-${++made}`;
  setUnsent(uid, postId, [...unsentOf(uid, postId), { id, words, at: Date.now(), going: true }]);
  return id;
}

/** It goes again, or it did not go. */
export const setGoing = (uid: string, postId: string, id: string, going: boolean): void =>
  setUnsent(uid, postId, unsentOf(uid, postId).map((u) => (u.id === id ? { ...u, going } : u)));

/** It came, and the page that sent it was left: another that shows this thread reads it again. */
export const landed = (uid: string, postId: string, id: string, real: string): void =>
  setUnsent(uid, postId, unsentOf(uid, postId).map((u) => (u.id === id ? { ...u, real } : u)));

/** It is in the thread, or its words are somewhere else: in the field again, or thrown away. */
export const dropUnsent = (uid: string, postId: string, id: string): void =>
  setUnsent(uid, postId, unsentOf(uid, postId).filter((u) => u.id !== id));

/**
 * Those the thread has now are not waiting any more: one that landed after its
 * page was left, and one that is called not sent, where the app was put away
 * or the connection dropped after it had come. That one is known by its words,
 * its writer's name and the hour.
 */
export function settleUnsent(uid: string, postId: string, name: string, thread: readonly { id: string; body: string; author_name: string; created_at: string }[]): void {
  const came = (u: Unsent) =>
    u.real ? thread.some((r) => r.id === u.real) : !u.going && thread.some((r) => r.body === u.words && r.author_name === name && Date.parse(r.created_at) > u.at - 2 * 60 * 1000);
  const list = unsentOf(uid, postId);
  if (list.some(came)) setUnsent(uid, postId, list.filter((u) => !came(u)));
}

/** Test seam: as the app is when it is opened. */
export function forgetLeft(): void {
  clearTimeout(due);
  due = 0;
  mine = null;
  told = false;
}

"use client";

import { useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { addReply, deleteCommunityReply, editCommunityReply, notDoneKey } from "@/lib/community/client";
import { dropUnsent, keepAnswer, keepEdit, landed, leftAnswer, leftEdit, onUnsent, sendOff, setGoing, settleUnsent, unsentOf, type Unsent } from "@/lib/community/leftWords";
import { tidyReply } from "@/lib/community/replyWords";
import { afterRead, asOpened, withOwn, type ReplyPatch } from "@/lib/community/thread";
import { askForThread, readThread } from "@/lib/community/threadAsk";
import type { CommunityReply } from "@/lib/community/types";
import { useWhileSeen } from "@/lib/community/useWhileSeen";
import { readableCount } from "@/lib/community/withdrawn";

import { SayContext, type Me } from "./contexts";

/** Nobody is signed in, and the page's own HTML: nothing is on its way. */
const NONE: readonly Unsent[] = [];
const none = () => NONE;

type Read = { state: "waiting" | "failed" | "ok"; replies: readonly CommunityReply[] };
const WAITING: Read = { state: "waiting", replies: [] };

/** Why an edit was not saved, in the reader's language. */
export function editRefusalKey(code: string | undefined): string {
  switch (code) {
    case "under_review":
      return "community.editUnderReview";
    case "edit_held":
      return "community.editHeld";
    case "too_many_links":
      return "community.err.tooManyLinks";
    case "too_many_mentions":
      return "community.err.tooManyMentions";
    case "slow_down":
      return "community.err.slowDownChanges";
    case "unreached":
      return "auth.noSignal";
    default:
      return "community.editFailed";
  }
}

/** The spam filter's refusals of a reply: its words go back in the box, with the reason. Null for anything else. */
function sendRefusalKey(code: string | undefined): string | null {
  switch (code) {
    case "duplicate":
      return "community.err.duplicate";
    case "too_many_links":
      return "community.err.tooManyLinks";
    case "too_many_mentions":
      return "community.err.tooManyMentions";
    case "slow_down_new":
      return "community.err.slowDownNew";
    case "slow_down":
      return "community.err.slowDown";
    default:
      return null;
  }
}

/**
 * A post's replies while its page is open (2.1, note 44): asked for as the
 * finger landed on the card, read again while the page is looked at, and the
 * one box a reader writes in, for a new reply and for a change to one of
 * their own.
 *
 * A reply stands in the thread the moment it is sent, before the server has
 * it: on a slow line a reader tapped Reply, saw nothing change, and tapped
 * again. Its words, those of one that did not go, and those still in the box
 * are held outside this page (lib/community/leftWords.ts), so leaving the page
 * loses none of them (note 45).
 */
export function useThread({
  postId,
  question,
  me,
  onCounted,
  onSent,
  onChanged,
}: {
  postId: string;
  question: boolean;
  me: Me;
  /** How many replies can be read, for the post's own count. */
  onCounted: (n: number) => void;
  /** The reader's reply is in the page, on its way or there: the page shows it. */
  onSent: () => void;
  /** Something changed on the server that the feed counts. */
  onChanged: () => void;
}) {
  const { t } = useTranslate();
  const say = useContext(SayContext);
  const uid = me?.id ?? null;
  const name = me?.name;
  const [read, setRead] = useState<Read>(WAITING);
  const [own, setOwn] = useState<Readonly<Record<string, ReplyPatch>>>({});
  const [sent, setSent] = useState<ReadonlySet<string>>(() => new Set());
  /** The reader's own, on their way or not sent. */
  const pending = useSyncExternalStore(onUnsent, () => unsentOf(uid, postId), none);
  const [busy, setBusy] = useState(false);
  // Set inside the handler, so it is read synchronously: a double tap or an Enter held down reaches the second call
  // before any state has been drawn.
  const sending = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // ── Reading ──────────────────────────────────────────────────────────────
  // Every ask has a number, and an answer older than one already shown is dropped. A reply just sent is kept through a
  // read that does not have it yet: a thread's read can be cached for a moment.
  const asked = useRef(0);
  const taken = useRef(0);
  const fresh = useRef(new Set<string>());
  const take = useCallback(
    (res: Awaited<ReturnType<typeof readThread>>, n: number) => {
      if (!alive.current || n < taken.current) return;
      if (res.state !== "ok") {
        setRead((was) => (was.state === "ok" ? was : { state: "failed", replies: [] }));
        return;
      }
      taken.current = n;
      for (const r of res.replies) fresh.current.delete(r.id);
      if (uid && name) settleUnsent(uid, postId, name, res.replies);
      const held = new Set(fresh.current);
      setRead((was) => {
        if (was.state !== "ok") return { state: "ok", replies: asOpened(res.replies, question) };
        const replies = afterRead(was.replies, res.replies, held);
        return replies === was.replies ? was : { state: "ok", replies };
      });
    },
    [question, uid, name, postId],
  );
  const again = useCallback(async () => {
    const n = ++asked.current;
    take(await readThread(postId), n);
  }, [postId, take]);
  useEffect(() => {
    const n = ++asked.current;
    void askForThread(postId).then((res) => take(res, n));
  }, [postId, take]);
  useWhileSeen(() => void again(), read.state !== "waiting");
  // One sent from this page before it was left and opened again is on the server now: in the thread at the next read.
  const real = pending.find((p) => p.real)?.real;
  useEffect(() => {
    if (real) void again();
  }, [real, again]);
  // Asked again behind its card (Updates 93, 94).
  const retry = useCallback(() => {
    void again();
  }, [again]);

  const replies = useMemo(() => withOwn(read.replies, own), [read.replies, own]);
  const count = read.state === "ok" ? readableCount(replies) : null;
  useEffect(() => {
    if (count !== null) onCounted(count);
  }, [count, onCounted]);

  // ── Writing ──────────────────────────────────────────────────────────────
  const [draft, setDraftHere] = useState(() => leftAnswer(uid, postId));
  // Who reads is known a moment after a page opened from outside: what they left here comes with them.
  const [whose, setWhose] = useState(uid);
  if (whose !== uid) {
    setWhose(uid);
    setDraftHere(leftAnswer(uid, postId));
  }
  const setDraft = useCallback(
    (words: string) => {
      setDraftHere(words);
      keepAnswer(uid, postId, words);
    },
    [uid, postId],
  );
  // A reply of the reader's own, open in the box to change. The draft waits behind it.
  const [editing, setEditing] = useState<{ id: string; was: string; words: string } | null>(null);
  /** What is changed in it is kept as well, until it is saved or given up. */
  const keepChange = useCallback(
    (of: { id: string; was: string }, words: string) => {
      if (uid) keepEdit(uid, { id: of.id, title: null, body: of.was }, words === of.was ? null : { title: "", body: words });
    },
    [uid],
  );
  // The reply that what is being written is about: one somebody is answered in, or the reader's own being changed.
  const [about, setAbout] = useState<string | null>(null);
  // Why it was not sent or saved, or that it waits for a moderator: said over the box.
  const [said, setSaid] = useState<{ line: string; wrong: boolean } | null>(null);
  // The word filter would mask some of it: asked first. `edit` is the reply being changed.
  const [asking, setAsking] = useState<{ words: string; edit: { id: string; was: string } | null; rest: string; open: boolean } | null>(null);

  const field = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const focusEnd = useCallback(() => {
    const el = field.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  /** Said over the box; at the foot of the screen where the page has been left meanwhile. */
  const tell = useCallback(
    (line: string, wrong: boolean) => {
      if (alive.current) setSaid({ line, wrong });
      else say(line);
    },
    [say],
  );
  /** The words of one that was not sent go back in the box, before what has been written there since. */
  const putBack = useCallback(
    (text: string): string => {
      const since = leftAnswer(uid, postId);
      setDraft(since.trim() ? `${text}\n\n${since}` : text);
      return since;
    },
    [uid, postId, setDraft],
  );

  /** `again` is one that did not go, sent once more; `sure`, that what the word filter hides may go; `rest` stays in the box. */
  const send = useCallback(
    async (text: string, { again: old, sure = false, rest = "" }: { again?: string; sure?: boolean; rest?: string } = {}) => {
      if (sending.current || !text || !uid) return;
      sending.current = true;
      setBusy(true);
      setSaid(null);
      const id = old ?? sendOff(uid, postId, text);
      if (old) setGoing(uid, postId, old, true);
      else setDraft(rest);
      setAbout(null);
      onSent();

      const res = await addReply(postId, text, sure);
      sending.current = false;
      setBusy(false);
      if (res.ok && !res.held) {
        // The server's copy carries the real id, the writer's name and the time. The words stand as they were until it
        // is here, and it takes their place.
        const real = res.id;
        if (real && !alive.current) {
          landed(uid, postId, id, real);
          onChanged();
          return;
        }
        if (real) {
          setSent((ids) => new Set(ids).add(real));
          fresh.current.add(real);
        }
        await again();
        dropUnsent(uid, postId, id);
        if (real && fresh.current.has(real)) {
          // The read did not have it yet: the words, as the reader's own, until one does.
          const now: CommunityReply = { id: real, post_id: postId, body: text, author_name: me?.name ?? "", author_avatar: me?.avatar ?? null, created_at: new Date().toISOString() };
          setRead((was) => (was.replies.some((r) => r.id === real) ? was : { state: "ok", replies: [...was.replies, now] }));
        }
        onChanged();
        return;
      }
      if (res.ok) {
        // Kept, and waiting for a moderator: not in the thread yet, and said so.
        dropUnsent(uid, postId, id);
        tell(t("community.heldReplyNotice"), false);
        return;
      }
      if (res.code === "filtered") {
        // The word filter would mask some of it: asked first, with the words in the box again behind the question.
        dropUnsent(uid, postId, id);
        const since = putBack(text);
        if (alive.current) setAsking({ words: text, edit: null, rest: since, open: true });
        return;
      }
      const refused = sendRefusalKey(res.code);
      if (refused || res.code === "blocked") {
        // The filter's refusal, or the post's writer has blocked this reader (1.9): nothing to try again, so the words
        // go back in the box, with the reason.
        dropUnsent(uid, postId, id);
        putBack(text);
        tell(refused ? t(refused, { count: res.limit ?? 0 }) : (res.error ?? t("community.replyFailed")), true);
        return;
      }
      // It stands in the thread as not sent, with Try again: here, and whenever this post is opened.
      setGoing(uid, postId, id, false);
      if (!alive.current) say(t("community.replyFailed"));
    },
    [again, me, onChanged, onSent, postId, putBack, say, setDraft, t, tell, uid],
  );
  const discard = useCallback(
    (id: string) => {
      if (uid) dropUnsent(uid, postId, id);
    },
    [uid, postId],
  );

  const saveEdit = useCallback(
    async (of: { id: string; was: string }, text: string, confirmFiltered = false) => {
      if (sending.current || !text) return;
      sending.current = true;
      setBusy(true);
      setSaid(null);
      const res = await editCommunityReply(of.id, text, confirmFiltered);
      sending.current = false;
      setBusy(false);
      if (!res.ok && res.code === "filtered") {
        setAsking({ words: text, edit: of, rest: "", open: true });
        return;
      }
      if (!res.ok) {
        tell(t(editRefusalKey(res.code), { count: res.limit ?? 0 }), true);
        return;
      }
      const { saved } = res;
      keepChange(of, of.was);
      if (saved) setOwn((all) => ({ ...all, [of.id]: { ...all[of.id], body: saved.body, edited_at: saved.edited_at ?? undefined } }));
      setEditing(null);
      setAbout(null);
    },
    [keepChange, t, tell],
  );

  /** Answer one reply, its writer named in the box, or the post itself (null). The keyboard comes, inside the tap. */
  const answer = useCallback(
    (to: CommunityReply | null) => {
      flushSync(() => {
        setEditing(null);
        setSaid(null);
        setAbout(to?.id ?? null);
        if (!to?.author_handle) return;
        const at = `@${to.author_handle} `;
        const had = leftAnswer(uid, postId);
        if (!had.startsWith(at)) setDraft(at + had);
      });
      focusEnd();
    },
    [uid, postId, focusEnd, setDraft],
  );
  const startEdit = useCallback(
    (r: CommunityReply) => {
      // Drawn now, inside the tap, so a phone raises its keyboard for it: iOS opens it only for a focus inside the tap.
      flushSync(() => {
        setSaid(null);
        setAbout(r.id);
        const left = uid ? leftEdit(uid, { id: r.id, title: null, body: r.body }) : null;
        setEditing({ id: r.id, was: r.body, words: left?.body ?? r.body });
      });
      focusEnd();
    },
    [focusEnd, uid],
  );
  /** Given up: the reply is as it was. */
  const stopEdit = useCallback(() => {
    if (editing) keepChange(editing, editing.was);
    setEditing(null);
    setAbout(null);
    setSaid(null);
  }, [editing, keepChange]);

  /** Takes down a reply of the reader's own. The reason, when it was not. */
  const remove = useCallback(
    async (id: string): Promise<string | null> => {
      setBusy(true);
      const res = await deleteCommunityReply(id);
      setBusy(false);
      if (!res.ok) return t(notDoneKey(res, "community.deleteReplyFailed"));
      setEditing((e) => (e?.id === id ? null : e));
      // Gone, or a placeholder in its place when someone answered after it.
      setOwn((all) => ({ ...all, [id]: res.outcome === "withdrawn" ? { withdrawn: true } : { gone: true } }));
      onChanged();
      return null;
    },
    [onChanged, t],
  );

  const words = editing ? editing.words : draft;
  const setWords = useCallback(
    (next: string) => {
      if (editing) {
        setEditing({ ...editing, words: next });
        keepChange(editing, next);
      } else {
        setDraft(next);
        // Every word taken out: it is no longer an answer to anybody.
        if (!next) setAbout(null);
      }
    },
    [editing, keepChange, setDraft],
  );
  const ready = tidyReply(words);
  const canSend = !busy && ready.length > 0 && (!editing || ready !== editing.was);
  const submit = () => {
    if (!canSend) return;
    if (editing) void saveEdit(editing, ready);
    else void send(ready);
  };
  const closeAsk = () => setAsking((a) => (a ? { ...a, open: false } : a));

  return {
    state: read.state,
    replies,
    sent,
    pending,
    busy,
    retry,
    resend: (p: Unsent) => void send(p.words, { again: p.id }),
    discard,
    remove,
    answer,
    startEdit,
    /** The box at the foot. */
    box: {
      words,
      setWords,
      field,
      about,
      editing: editing !== null,
      stopEdit,
      said,
      canSend,
      submit,
      asking: asking?.open ?? false,
      confirmAsk: () => {
        closeAsk();
        if (!asking) return;
        if (asking.edit) void saveEdit(asking.edit, asking.words, true);
        else void send(asking.words, { sure: true, rest: asking.rest });
      },
      // The words are in the box still.
      cancelAsk: closeAsk,
    },
  };
}

export type Thread = ReturnType<typeof useThread>;

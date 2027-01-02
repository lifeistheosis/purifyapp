"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { addReply, deleteCommunityReply, editCommunityReply } from "@/lib/community/client";
import { tidyReply } from "@/lib/community/replyWords";
import { afterRead, asOpened, withOwn, type ReplyPatch } from "@/lib/community/thread";
import { askForThread, readThread } from "@/lib/community/threadAsk";
import type { CommunityReply } from "@/lib/community/types";
import { useWhileSeen } from "@/lib/community/useWhileSeen";
import { readableCount } from "@/lib/community/withdrawn";

import type { Me } from "./contexts";

/**
 * A reply shown before the server has confirmed it.
 *
 * Replies used to appear only after a round trip, so on a slow connection a
 * reader tapped Reply, saw nothing change, and tapped again. Rendering the
 * pending reply immediately is what makes the thread feel like a
 * conversation; keeping its status separate is what stops it looking sent
 * when it failed.
 */
export type PendingReply = { tempId: number; body: string; status: "sending" | "failed" };

/** Monotonic ids for pending replies. Not crypto.randomUUID: that needs a
 *  secure context, and the iOS shell serves from capacitor://localhost. */
let pendingSeq = 0;

/** What was being written under each post, while the app is open: closing a post is not throwing the words away. */
const drafts = new Map<string, string>();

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
  const [read, setRead] = useState<Read>(WAITING);
  const [own, setOwn] = useState<Readonly<Record<string, ReplyPatch>>>({});
  const [sent, setSent] = useState<ReadonlySet<string>>(() => new Set());
  const [pending, setPending] = useState<readonly PendingReply[]>([]);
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
      const held = new Set(fresh.current);
      setRead((was) => {
        if (was.state !== "ok") return { state: "ok", replies: asOpened(res.replies, question) };
        const replies = afterRead(was.replies, res.replies, held);
        return replies === was.replies ? was : { state: "ok", replies };
      });
    },
    [question],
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
  const draftKey = `${me?.id ?? ""}:${postId}`;
  const [draft, setDraftHere] = useState(() => drafts.get(draftKey) ?? "");
  const setDraft = useCallback(
    (words: string) => {
      setDraftHere(words);
      if (words.trim()) drafts.set(draftKey, words);
      else drafts.delete(draftKey);
    },
    [draftKey],
  );
  // A reply of the reader's own, open in the box to change. The draft waits behind it.
  const [editing, setEditing] = useState<{ id: string; was: string; words: string } | null>(null);
  // The reply that what is being written is about: one somebody is answered in, or the reader's own being changed.
  const [about, setAbout] = useState<string | null>(null);
  // Why it was not sent or saved, or that it waits for a moderator: said over the box.
  const [said, setSaid] = useState<{ line: string; wrong: boolean } | null>(null);
  // The word filter would mask some of it: asked first. `edit` is the reply being changed.
  const [asking, setAsking] = useState<{ words: string; edit: string | null; open: boolean } | null>(null);

  const field = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const focusEnd = useCallback(() => {
    const el = field.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  const send = useCallback(
    async (text: string, retryOf?: number, confirmFiltered = false) => {
      if (sending.current || !text) return;
      sending.current = true;
      setBusy(true);
      setSaid(null);
      const tempId = retryOf ?? ++pendingSeq;
      setPending((list) => (retryOf ? list.map((p) => (p.tempId === retryOf ? { ...p, status: "sending" } : p)) : [...list, { tempId, body: text, status: "sending" }]));
      if (!retryOf) setDraft("");
      setAbout(null);
      onSent();
      const drop = () => setPending((list) => list.filter((p) => p.tempId !== tempId));

      const res = await addReply(postId, text, confirmFiltered);
      sending.current = false;
      setBusy(false);
      if (!res.ok && res.code === "filtered") {
        // Not sent: the word filter would mask some of it. Ask first.
        drop();
        setAsking({ words: text, edit: null, open: true });
        return;
      }
      if (res.ok && res.held) {
        // Kept, and waiting for a moderator: not in the thread yet, and said so.
        drop();
        setSaid({ line: t("community.heldReplyNotice"), wrong: false });
        return;
      }
      if (res.ok) {
        // The server's copy carries the real id, the writer's name and the time. The words stand as they were until it
        // is here, and it takes their place.
        const { id } = res;
        if (id) {
          setSent((ids) => new Set(ids).add(id));
          fresh.current.add(id);
        }
        await again();
        drop();
        if (id && fresh.current.has(id)) {
          // The read did not have it yet: the words, as the reader's own, until one does.
          const now: CommunityReply = { id, post_id: postId, body: text, author_name: me?.name ?? "", author_avatar: me?.avatar ?? null, created_at: new Date().toISOString() };
          setRead((was) => (was.replies.some((r) => r.id === id) ? was : { state: "ok", replies: [...was.replies, now] }));
        }
        onChanged();
        return;
      }
      const refused = sendRefusalKey(res.code) ?? (res.code === "blocked" ? "blocked" : null);
      if (refused) {
        // The filter's refusal, or the post's writer has blocked this reader (1.9): nothing to try again, so the words
        // go back in the box, with the reason.
        drop();
        setDraft(text);
        setSaid({ line: refused === "blocked" ? (res.error ?? t("community.replyFailed")) : t(refused, { count: res.limit ?? 0 }), wrong: true });
        return;
      }
      setPending((list) => list.map((p) => (p.tempId === tempId ? { ...p, status: "failed" } : p)));
    },
    [again, me, onChanged, onSent, postId, setDraft, t],
  );
  const discard = useCallback((tempId: number) => setPending((list) => list.filter((p) => p.tempId !== tempId)), []);

  const saveEdit = useCallback(
    async (id: string, text: string, confirmFiltered = false) => {
      if (sending.current || !text) return;
      sending.current = true;
      setBusy(true);
      setSaid(null);
      const res = await editCommunityReply(id, text, confirmFiltered);
      sending.current = false;
      setBusy(false);
      if (!res.ok && res.code === "filtered") {
        setAsking({ words: text, edit: id, open: true });
        return;
      }
      if (!res.ok) {
        setSaid({ line: t(editRefusalKey(res.code), { count: res.limit ?? 0 }), wrong: true });
        return;
      }
      const { saved } = res;
      if (saved) setOwn((all) => ({ ...all, [id]: { ...all[id], body: saved.body, edited_at: saved.edited_at ?? undefined } }));
      setEditing(null);
      setAbout(null);
    },
    [t],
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
        const had = drafts.get(draftKey) ?? "";
        if (!had.startsWith(at)) setDraft(at + had);
      });
      focusEnd();
    },
    [draftKey, focusEnd, setDraft],
  );
  const startEdit = useCallback(
    (r: CommunityReply) => {
      // Drawn now, inside the tap, so a phone raises its keyboard for it: iOS opens it only for a focus inside the tap.
      flushSync(() => {
        setSaid(null);
        setAbout(r.id);
        setEditing({ id: r.id, was: r.body, words: r.body });
      });
      focusEnd();
    },
    [focusEnd],
  );
  const stopEdit = useCallback(() => {
    setEditing(null);
    setAbout(null);
    setSaid(null);
  }, []);

  /** Takes down a reply of the reader's own. The reason, when it was not. */
  const remove = useCallback(
    async (id: string): Promise<string | null> => {
      setBusy(true);
      const res = await deleteCommunityReply(id);
      setBusy(false);
      if (!res.ok) return t(res.code === "slow_down" ? "community.err.slowDownChanges" : "community.deleteReplyFailed");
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
      if (editing) setEditing({ ...editing, words: next });
      else {
        setDraft(next);
        // Every word taken out: it is no longer an answer to anybody.
        if (!next) setAbout(null);
      }
    },
    [editing, setDraft],
  );
  const ready = tidyReply(words);
  const canSend = !busy && ready.length > 0 && (!editing || ready !== editing.was);
  const submit = () => {
    if (!canSend) return;
    if (editing) void saveEdit(editing.id, ready);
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
    resend: (p: PendingReply) => void send(p.body, p.tempId),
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
        else void send(asking.words, undefined, true);
      },
      cancelAsk: () => {
        closeAsk();
        // A new reply goes back in the box; an edit is in it still.
        if (asking && !asking.edit) setDraft(asking.words);
      },
    },
  };
}

export type Thread = ReturnType<typeof useThread>;

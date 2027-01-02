"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { fetchCommunityPosts, fetchModWaiting, fetchMyCommunityIds, type PostsResult } from "@/lib/community/client";
import { askForFeed, feedSoFar, takeFeed, takeOwn } from "@/lib/community/feedAsk";
import {
  dropSent,
  justSent,
  keepFeed,
  keepQueueHere,
  keepSent,
  keptFeed,
  NO_OWN,
  NO_OWN_STANDING,
  queueHere,
  readerIs,
  sentSettled,
  type JustSent,
  type OwnMarks,
  type OwnStanding,
} from "@/lib/community/feedMemory";
import type { FeedFilter } from "@/lib/community/halves";
import type { Patches, PostPatch } from "@/lib/community/patches";
import { reconcilePosts, sameEntries, sameLists, sameMembers } from "@/lib/community/reconcile";
import type { CommunityPost } from "@/lib/community/types";
import { useWhileSeen } from "@/lib/community/useWhileSeen";
import { hashFor, searchFor } from "@/lib/nav/addressOpening";
import { afterMoves, movePage } from "@/lib/ui/inPageMove";
import { untilSettled } from "@/lib/ui/routeMotion";

/** After a post is sent the lists are read again, once its card has come in (feed.css, post-comes). */
const READ_AFTER_MS = 900;

/** Community opened for itself, and not for what its address names: one post, Ask a Priest, Pray together. Those do not begin with the feed's posts. */
const forItself = (): boolean => !hashFor("/community") && !searchFor("/community");

/** A list after a new read: the last good one stands through a read that failed, and a post that did not change keeps its identity. */
function settled(prev: PostsResult | undefined, next: PostsResult): PostsResult {
  if (prev?.state !== "ok") return next;
  if (next.state === "error") return prev;
  if (next.state !== "ok") return next;
  const posts = reconcilePosts(prev.posts, next.posts);
  return posts === prev.posts ? prev : { state: "ok", posts };
}

/** A list with what its reader has just posted in it, where the read it came with does not hold it yet. */
function withSent(list: PostsResult | undefined, sent: readonly JustSent[]): PostsResult | undefined {
  if (list?.state !== "ok") return list;
  const missing = sent.filter((s) => !list.posts.some((p) => p.id === s.post.id));
  return missing.length ? { state: "ok", posts: [...missing.map((s) => s.post), ...list.posts] } : list;
}

/** The reader's own marks after a new read; the very same object when nothing changed, so that no card is drawn again. */
function ownAfter(was: OwnMarks, ids: NonNullable<Awaited<ReturnType<typeof fetchMyCommunityIds>>>): OwnMarks {
  const next: OwnMarks = {
    posts: sameMembers(was.posts, ids.postIds),
    replies: sameMembers(was.replies, ids.replyIds),
    postReactions: sameEntries(was.postReactions, ids.reactions.posts),
    replyReactions: sameEntries(was.replyReactions, ids.reactions.replies),
    postResponses: sameLists(was.postResponses, ids.responses.posts),
    replyResponses: sameLists(was.replyResponses, ids.responses.replies),
  };
  return (Object.keys(next) as (keyof OwnMarks)[]).every((k) => next[k] === was[k]) ? was : next;
}

/** What Purify's staff are shown beside everyone else, after a new read; the same object when nothing changed. */
function standingAfter(was: OwnStanding, ids: Pick<OwnStanding, "moderator" | "owner"> & { tagged: string[] }): OwnStanding {
  const tagged = sameMembers(was.tagged, ids.tagged);
  return was.moderator === ids.moderator && was.owner === ids.owner && tagged === was.tagged ? was : { ...was, moderator: ids.moderator, owner: ids.owner, tagged };
}

/**
 * Community's lists, as they are read and kept (2.1, note 44): the feed, the
 * lists of their own (Following, Ask a Priest), what in them is the reader's,
 * and what the reader has just changed until a read says so itself.
 *
 * A page opened again begins with what it last held (lib/community/
 * feedMemory.ts), so the way back from a saint or a chapter shows the posts
 * at once, and the new read lands behind them.
 */
export function useFeed({
  who,
  known,
  groupId,
  filter,
  paused,
  bySwitch,
}: {
  /** The reader's id; null signed out. */
  who: string | null;
  /** Whether it is known yet who is reading. */
  known: boolean;
  groupId: string | null;
  filter: FeedFilter;
  /** A post's page is open over the feed: the feed rests, and is read again on the way back. */
  paused: boolean;
  /** Opened by a page switch, and not woken from the page's own HTML, whose first frame must match it. */
  bySwitch: boolean;
}) {
  // What it begins with: what it last held, and what the tap that opened it has been answered by now (feedAsk.ts). Where no
  // tap asked, it is asked here, before the page is drawn and not after.
  const [first] = useState(() => {
    if (bySwitch && !groupId) askForFeed();
    const held = known ? keptFeed(who, groupId) : null;
    const now = bySwitch && !groupId && forItself() ? feedSoFar() : null;
    const posts: PostsResult | undefined = held ? { state: "ok", posts: held.posts } : undefined;
    const own = held?.own ?? NO_OWN;
    const standing = held?.standing ?? NO_OWN_STANDING;
    return {
      posts: now?.posts ? settled(posts, now.posts) : posts,
      own: now?.own ? ownAfter(own, now.own) : own,
      standing: now?.own ? standingAfter(standing, now.own) : standing,
    };
  });
  // undefined = still loading. Otherwise the discriminated result from
  // fetchCommunityPosts, so "dark", "empty" and "failed" stay distinct.
  //
  // The scope it was fetched for travels with it. Switching between the
  // public feed and a group thread is a different feed, not a refresh, and
  // pairing them here means a stale one is simply not shown.
  const [fetched, setFetched] = useState<{ scope: string | null; value: PostsResult } | undefined>(() =>
    first.posts ? { scope: groupId, value: first.posts } : undefined,
  );
  // What the reader has just posted stands in it until a read holds it (feedMemory.ts).
  const [sent, setSent] = useState(justSent);
  const read = fetched && fetched.scope === groupId ? fetched.value : undefined;
  const result = useMemo(() => withSent(read, sent.filter((s) => s.group === groupId)), [read, sent, groupId]);
  const [following, setFollowing] = useState<PostsResult | undefined>(undefined);
  // Ask a Priest reads its own list: questions are fewer than the feed's fifty.
  const [asked, setQuestions] = useState<PostsResult | undefined>(undefined);
  const questions = useMemo(() => withSent(asked, sent.filter((s) => s.group === null && s.post.category === "question")), [asked, sent]);
  const [own, setOwn] = useState<OwnMarks>(first.own);
  const [standing, setStanding] = useState<OwnStanding>(first.standing);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (known) readerIs(who);
  }, [known, who]);

  // The opening takes what its tap asked for; every read after it is a new one.
  const opened = useRef({ posts: false, own: false });
  useEffect(() => {
    let alive = true;
    void (async () => {
      const opening = !groupId && !opened.current.posts;
      opened.current.posts = true;
      const now = Date.now();
      const next = await (opening ? takeFeed() : fetchCommunityPosts(groupId));
      // A failed poll must not blank a feed the reader is already reading.
      // Only the first load is allowed to surface "error"; after that a
      // dropped request leaves the last good feed on screen and the next
      // tick tries again. Scoped per feed, so a failure on the group thread
      // cannot resurrect the public feed's last good posts.
      if (!alive) return;
      setFetched((prev) => {
        const was = prev?.scope === groupId ? prev.value : undefined;
        const value = settled(was, next);
        return value === was && prev ? prev : { scope: groupId, value };
      });
      if (next.state !== "ok") return;
      sentSettled(groupId, now);
      setSent(justSent());
    })();
    return () => {
      alive = false;
    };
  }, [version, groupId]);

  // Which posts are the reader's own, and what they have given. A separate
  // authenticated call because the feed is cached and public, so it
  // deliberately carries no author id. A read that failed says nothing of what
  // is theirs: what was known stands.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const opening = !opened.current.own;
      opened.current.own = true;
      const ids = await (opening ? takeOwn() : fetchMyCommunityIds());
      if (!alive || !ids) return;
      setOwn((was) => ownAfter(was, ids));
      setStanding((was) => standingAfter(was, ids));
      keepQueueHere(ids.moderator);
    })();
    return () => {
      alive = false;
    };
  }, [version, known]);

  // How much waits for the moderators, refreshed with the feed.
  const { moderator } = standing;
  useEffect(() => {
    if (!moderator) return;
    let alive = true;
    void (async () => {
      const waiting = await fetchModWaiting();
      if (alive) setStanding((was) => (was.waiting === waiting ? was : { ...was, waiting }));
    })();
    return () => {
      alive = false;
    };
  }, [moderator, version]);

  // The readers you follow, read with your own sign-in.
  useEffect(() => {
    if (filter !== "following" || groupId) return;
    let alive = true;
    void (async () => {
      const next = await fetchCommunityPosts(null, { following: true });
      if (alive) setFollowing((prev) => settled(prev, next));
    })();
    return () => {
      alive = false;
    };
  }, [filter, groupId, version]);

  // Ask a Priest: the latest questions, read with the same rules as the feed.
  const shownQuestions = useRef<PostsResult | undefined>(undefined);
  useEffect(() => {
    shownQuestions.current = asked;
  }, [asked]);
  useEffect(() => {
    if (filter !== "questions" || groupId) return;
    let alive = true;
    void (async () => {
      const next = await fetchCommunityPosts(null, { category: "question" });
      if (!alive) return;
      const settle = (prev: PostsResult | undefined) => settled(prev, next);
      // A list that changes what is shown (the first, over its waiting cards)
      // moves in as the choice did (FeedChips), after the choice's own move:
      // Gate 3c saw it land in one frame. One that changes nothing is let be.
      const shown = shownQuestions.current;
      if (settle(shown) === shown) {
        setQuestions(settle);
        return;
      }
      await afterMoves();
      if (alive) movePage(() => setQuestions(settle));
    })();
    return () => {
      alive = false;
    };
  }, [filter, groupId, version]);

  // The next time this page opens, it opens with this.
  useEffect(() => {
    if (known && result?.state === "ok") keepFeed({ who, group: groupId, posts: result.posts, own, standing });
  }, [known, who, groupId, result, own, standing]);

  // Read again while the feed is what the reader sees, and on the way back to it from a post's page, once the page has
  // come to rest: what was read behind a page opened over it would only have cost that page its frames.
  useWhileSeen(reload, !paused && result?.state !== "dark");
  const rested = useRef(false);
  useEffect(() => {
    if (paused) {
      rested.current = true;
      return;
    }
    if (!rested.current) return;
    rested.current = false;
    const id = window.setTimeout(reload, untilSettled() + 60);
    return () => window.clearTimeout(id);
  }, [paused, reload]);

  // Try again, counted: offline, the line under it comes again at each tap.
  const [tries, setTries] = useState(0);
  const retry = useCallback(() => {
    setTries((n) => n + 1);
    reload();
  }, [reload]);

  // ── What the reader has just changed ─────────────────────────────────────
  // Posts they deleted here are left out at once: the feed's next read can come from a cache a few seconds old and
  // still hold them.
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(() => new Set());
  const markDeleted = useCallback((id: string) => {
    dropSent(id);
    setDeleted((ids) => new Set(ids).add(id));
  }, []);
  /**
   * They have posted: it stands at the head of the list now, as theirs, and the lists are read again once the page it was
   * written on has gone down. A phone whose clock is behind does not put it under what was there before it.
   */
  const posted = useCallback(
    (post: CommunityPost) => {
      const newest = Math.max(0, ...(read?.state === "ok" ? read.posts : []).filter((p) => !p.pinned_at).map((p) => Date.parse(p.created_at) || 0));
      keepSent({ ...post, created_at: new Date(Math.max(Date.parse(post.created_at), newest + 1)).toISOString() }, groupId);
      setSent(justSent());
      setOwn((was) => ({ ...was, posts: new Set(was.posts).add(post.id) }));
      window.setTimeout(reload, READ_AFTER_MS);
    },
    [read, groupId, reload],
  );
  const [patches, setPatches] = useState<Patches>({});
  const patch = useCallback((id: string, p: PostPatch) => setPatches((all) => ({ ...all, [id]: { ...all[id], ...p } })), []);
  const onTagged = useCallback((id: string, on: boolean) => {
    setStanding((was) => {
      if (was.tagged.has(id) === on) return was;
      const tagged = new Set(was.tagged);
      if (on) tagged.add(id);
      else tagged.delete(id);
      return { ...was, tagged };
    });
  }, []);

  /** A post as the lists hold it, before the reader's own changes. */
  const fed = useMemo(() => {
    const all = new Map<string, CommunityPost>();
    for (const list of [questions, following, result]) if (list?.state === "ok") for (const p of list.posts) all.set(p.id, p);
    return all;
  }, [result, following, questions]);

  const [queue] = useState(() => known && queueHere());
  return {
    result,
    following,
    questions,
    fed,
    own,
    standing,
    /** The moderators' row has its place: they are one, or this phone's reader was when last told. */
    queue: standing.moderator || (queue && known && who !== null && own === NO_OWN),
    patches,
    patch,
    deleted,
    markDeleted,
    posted,
    onTagged,
    reload,
    tries,
    retry,
  };
}

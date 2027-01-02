"use client";

// Client-side calls for Community conversations. Everything goes through
// the API via apiFetch (native rewrites to SITE_URL + Bearer), matching
// lib/campaigns/client.ts.

import { apiFetch } from "@/lib/api/client";
import type { CampaignQueue } from "@/lib/campaigns/model";
import { partInThisBuild, queueInThisBuild } from "@/lib/campaigns/partsHere";
import { parseReactionMap, type ReactionState } from "@/lib/community/reactions";
import { parseResponseMap, type ResponseCounts, type ResponseKind } from "@/lib/community/responses";
import type { RemovalReason } from "./removal";
import { isPostId } from "./tags";
import type { CommunityPost, CommunityReply } from "./types";

export type CommunityResult = {
  ok: boolean;
  error?: string;
  id?: string;
  /**
   * "filtered": the word filter would mask some of it; ask, then send again
   * with confirmFiltered. "held": it was kept and waits for a moderator.
   * "duplicate", "too_many_links", "too_many_mentions", "slow_down",
   * "slow_down_new": the spam filter's refusals (lib/community/guard.ts).
   * "unreached": no answer came at all.
   */
  code?: string;
  /** What kind of refusal it was, where it has no code of its own. */
  status?: number;
  preview?: { title: string | null; body: string | null };
  /** Kept, and shown to nobody until a moderator approves it. */
  held?: boolean;
  /** The limit a refusal names (links, mentions, posts an hour). */
  limit?: number;
  /**
   * After deleting your own post or reply: "deleted" when it is gone, or
   * "withdrawn" when others had answered and it stays as "Removed by its
   * author" (lib/community/withdrawn.ts).
   */
  outcome?: "deleted" | "withdrawn";
};

async function readResult(res: Response): Promise<CommunityResult> {
  let json: Record<string, unknown> = {};
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    return {
      ok: false,
      error: (json.error as string) || "Something went wrong.",
      code: typeof json.code === "string" ? json.code : undefined,
      status: res.status,
      preview: json.preview as CommunityResult["preview"],
      limit: typeof json.limit === "number" ? json.limit : undefined,
    };
  }
  return {
    ok: true,
    id: json.id as string | undefined,
    held: json.held === true,
    code: typeof json.code === "string" ? json.code : undefined,
    outcome: json.outcome === "withdrawn" || json.outcome === "deleted" ? json.outcome : undefined,
  };
}

const NETWORK_ERROR = "Network dropped. Please try again.";
const NOT_REACHED = { ok: false as const, error: NETWORK_ERROR, code: "unreached" };

/**
 * Why a small thing was not done (a report, a mute, a block, a pin), in the
 * reader's own language: `error` is the server's sentence, and English alone.
 * `otherwise` is what the thing itself says when nothing more is known.
 */
export const notDoneKey = (res: { code?: string; status?: number }, otherwise: string): string =>
  res.code === "unreached" ? "auth.noSignal" : res.code === "slow_down" || res.status === 429 ? "community.err.slowDownChanges" : otherwise;

/**
 * Three genuinely different outcomes, kept apart.
 *
 * They used to collapse into two. A 404 meant the feature was dark, and
 * BOTH a non-ok response and a thrown fetch returned `[]`, which the panel
 * renders as "It's quiet here. Be the first to share a line." So a reader
 * offline in a church, or hitting a 500, was told the community was empty.
 * That is a lie the app tells confidently, and it is worse than a spinner.
 *
 * Before the try/catch was added it was worse in the other direction: a
 * thrown fetch rejected inside the effect, `setPosts` never ran, and the
 * panel hung on "Gathering the conversation" forever.
 */
export type PostsResult =
  | { state: "dark" }
  | { state: "ok"; posts: CommunityPost[] }
  // `unreached`: no answer came at all (no connection), so Try again can say so (1.9).
  | { state: "error"; unreached?: true };

/**
 * The public feed, or one parish group's thread when `groupId` is given.
 *
 * A group thread is not a different endpoint: same posts table, same
 * moderation, same replies. Only the audience differs, and that is enforced
 * by the route and by the row policy, not by this argument.
 */
/**
 * The feed's saint of the day for both calendars (2.0): the app shows a reader the one for their
 * calendar and staff both (lib/community/feastText.ts, feastShownTo). A build that does not ask
 * is sent the New Calendar's alone (app/api/community/posts).
 */
const BOTH_CALENDARS = "feasts=both";

export async function fetchCommunityPosts(
  groupId?: string | null,
  opts: { following?: boolean; chapter?: string; category?: "question"; day?: number } = {},
): Promise<PostsResult> {
  try {
    const qs = groupId
      ? `?group=${encodeURIComponent(groupId)}${opts.day ? `&day=${opts.day}` : ""}`
      : opts.following
        ? `?following=1&${BOTH_CALENDARS}`
        : opts.chapter
          ? `?chapter=${encodeURIComponent(opts.chapter)}`
          : opts.category
            ? `?category=${opts.category}`
            : `?${BOTH_CALENDARS}`;
    let res: Response;
    try {
      res = await apiFetch(`/api/community/posts${qs}`);
    } catch {
      // The request never had an answer: no connection.
      return { state: "error", unreached: true };
    }
    // 404 is the flag guard in app/api/community/posts/route.ts, not a failure.
    // For a group it also means "not a member", which is deliberately
    // indistinguishable from "no such group".
    if (res.status === 404) return { state: "dark" };
    if (!res.ok) return { state: "error" };
    const json = (await res.json()) as { posts?: CommunityPost[] };
    return { state: "ok", posts: json.posts ?? [] };
  } catch {
    return { state: "error" };
  }
}

/** One post: there, gone, or not reached. */
export type OnePostResult = { state: "ok"; post: CommunityPost } | { state: "gone" } | { state: "unreached" };

/**
 * One post by its id, for a page opened on a post that is not in the feed's
 * newest fifty. Gone when it was deleted, hidden, or is not this reader's to
 * see: the route answers all three the same way, on purpose. No answer, or a
 * server that could not say, is "unreached", so nobody offline is told that a
 * post is no longer there.
 */
export async function fetchCommunityPost(postId: string): Promise<OnePostResult> {
  try {
    const res = await apiFetch(`/api/community/posts?post=${encodeURIComponent(postId)}`);
    if (res.status === 404 || res.status === 400) return { state: "gone" };
    if (!res.ok) return { state: "unreached" };
    const json = (await res.json()) as { posts?: CommunityPost[] };
    const post = json.posts?.[0];
    return post ? { state: "ok", post } : { state: "gone" };
  } catch {
    return { state: "unreached" };
  }
}

/**
 * A share sends a LOCATOR into Purify's library, not the quotation. The
 * server loads the cited verse or work and writes the text and citation
 * itself, so an invented quotation cannot be published under a saint's name.
 * See lib/community/verifyQuote.ts.
 */
export type CreatePostInput = {
  kind: "discussion" | "scripture" | "father";
  title?: string | null;
  body?: string | null;
  /** scripture locator */
  book?: string | null;
  chapter?: number | null;
  verse?: number | null;
  /** father locator */
  saintSlug?: string | null;
  work?: string | null;
  /** Only for `father`, and only ever checked against the cited work. */
  quoteText?: string | null;
  /** Post into a parish group's thread rather than the public feed. */
  groupId?: string | null;
  /** The writer saw the word-filter warning and chose to post anyway. */
  confirmFiltered?: boolean;
  /** A question for clergy (Ask a Priest). */
  category?: "question" | null;
  /** The Bible chapter it is about, from that chapter's page ("john/3"). */
  chapterRef?: string | null;
  /** The day of a circle's reading path it is about (Read together, 1.8); with groupId. */
  pathDay?: number | null;
  /** A campaign the writer started, to go with the post as its card (2.0). */
  campaignId?: string | null;
};

/** Ids of the caller's own posts and replies. See app/api/community/mine. */
export type MyCommunityState = {
  postIds: string[];
  replyIds: string[];
  /** Post/reply id to the reaction this reader holds: 1 like, -1 dislike. */
  reactions: {
    posts: Record<string, ReactionState>;
    replies: Record<string, ReactionState>;
  };
  /** Amen, Praying, Glory to God held, by post and reply id. */
  responses: {
    posts: Record<string, ResponseKind[]>;
    replies: Record<string, ResponseKind[]>;
  };
  /** The reader moderates (the Moderator or Team badge, or the team's own address). */
  moderator: boolean;
  /** The reader is the owner, who may Tag a post for Claude (lib/community/tags.ts). */
  owner: boolean;
  /** The posts the owner tagged; empty for everyone else. */
  tagged: string[];
};

/** What is the reader's in Community, or null when it could not be read: that says nothing of what they have. */
export async function fetchMyCommunityIds(): Promise<MyCommunityState | null> {
  try {
    const res = await apiFetch("/api/community/mine");
    if (!res.ok) return null;
    const data = (await res.json()) as {
      postIds?: string[];
      replyIds?: string[];
      reactions?: {
        posts?: Record<string, unknown>;
        replies?: Record<string, unknown>;
      };
      responses?: {
        posts?: Record<string, unknown>;
        replies?: Record<string, unknown>;
      };
      moderator?: unknown;
      owner?: unknown;
      tagged?: unknown;
    };
    // Narrowed rather than cast, in lib/community/reactions.ts where it is
    // tested. This is the only place the wire shape becomes a ReactionState.
    return {
      postIds: data.postIds ?? [],
      replyIds: data.replyIds ?? [],
      reactions: {
        posts: parseReactionMap(data.reactions?.posts),
        replies: parseReactionMap(data.reactions?.replies),
      },
      responses: {
        posts: parseResponseMap(data.responses?.posts),
        replies: parseResponseMap(data.responses?.replies),
      },
      moderator: data.moderator === true,
      owner: data.owner === true,
      tagged: Array.isArray(data.tagged) ? data.tagged.filter(isPostId) : [],
    };
  } catch {
    return null;
  }
}

/** Report a post or a reply. Exactly one id. */
export async function reportCommunityItem(input: {
  postId?: string;
  replyId?: string;
  reason?: string | null;
}): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

export async function createCommunityPost(
  input: CreatePostInput,
): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/posts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

export async function deleteCommunityPost(id: string): Promise<CommunityResult> {
  try {
    const res = await apiFetch(`/api/community/posts/${id}`, { method: "DELETE" });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

/**
 * An edit's answer (1.9, build 95 note 10): on success, what readers now see,
 * so the card shows it at once rather than waiting for the feed. A refusal
 * reads as any other: "filtered" (ask, then send again with confirmFiltered),
 * "under_review" (a moderator is looking at it), "edit_held", or the spam
 * filter's "too_many_links" and "too_many_mentions".
 */
export type EditResult<T> = CommunityResult & { saved?: T };

async function readEdit<T>(res: Response, key: "post" | "reply"): Promise<EditResult<T>> {
  if (!res.ok) return readResult(res);
  let json: Record<string, unknown> = {};
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    /* empty body */
  }
  return { ok: true, saved: (json[key] as T | undefined) ?? undefined };
}

export type SavedPost = { title: string | null; body: string | null; edited_at: string | null };
export type SavedReply = { body: string; edited_at: string | null };

/** Change your own post's words: a discussion's title and words, a share's own words. */
export async function editCommunityPost(
  id: string,
  input: { title?: string | null; body?: string | null; confirmFiltered?: boolean },
): Promise<EditResult<SavedPost>> {
  try {
    const res = await apiFetch(`/api/community/posts/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return readEdit<SavedPost>(res, "post");
  } catch {
    return NOT_REACHED;
  }
}

/** Change your own reply's words. */
export async function editCommunityReply(id: string, body: string, confirmFiltered = false): Promise<EditResult<SavedReply>> {
  try {
    const res = await apiFetch(`/api/community/replies/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(confirmFiltered ? { body, confirmFiltered } : { body }),
    });
    return readEdit<SavedReply>(res, "reply");
  } catch {
    return NOT_REACHED;
  }
}

/** Delete your own reply: gone, or a placeholder when someone answered after it. */
export async function deleteCommunityReply(id: string): Promise<CommunityResult> {
  try {
    const res = await apiFetch(`/api/community/replies/${id}`, { method: "DELETE" });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

/**
 * Replies, with failure kept apart from emptiness.
 *
 * The same lie `PostsResult` was written to stop, one level down. This used
 * to return `[]` for a 500, a 404 and a dropped connection alike, so a post
 * whose own row says "12 replies" expanded into a silent empty box. The
 * reader is told the thread is empty when in fact we could not reach it.
 */
export type RepliesResult =
  | { state: "ok"; replies: CommunityReply[] }
  | { state: "error" };

export async function fetchReplies(postId: string): Promise<RepliesResult> {
  try {
    const res = await apiFetch(`/api/community/posts/${postId}/replies`);
    if (!res.ok) return { state: "error" };
    const json = (await res.json()) as { replies?: CommunityReply[] };
    return { state: "ok", replies: json.replies ?? [] };
  } catch {
    return { state: "error" };
  }
}

export async function addReply(
  postId: string,
  body: string,
  confirmFiltered = false,
): Promise<CommunityResult> {
  try {
    const res = await apiFetch(`/api/community/posts/${postId}/replies`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(confirmFiltered ? { body, confirmFiltered } : { body }),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

export async function uploadAvatar(
  file: File,
): Promise<CommunityResult & { url?: string }> {
  try {
    const form = new FormData();
    form.append("file", file);
    const res = await apiFetch("/api/community/avatar", {
      method: "POST",
      body: form,
    });
    let json: Record<string, unknown> = {};
    try {
      json = (await res.json()) as Record<string, unknown>;
    } catch {
      /* empty */
    }
    if (!res.ok) {
      return {
        ok: false,
        error: (json.error as string) || "Couldn't update your photo.",
      };
    }
    return { ok: true, url: json.url as string | undefined };
  } catch {
    return NOT_REACHED;
  }
}

/**
 * Block the author of a post or reply.
 *
 * Identified by the item, never by a user id: the feed deliberately does not
 * carry `user_id`, and the route resolves the author server-side. See
 * app/api/community/block/route.ts.
 */
export async function blockCommunityAuthor(input: {
  postId?: string;
  replyId?: string;
  /** From a profile, by its public @handle. */
  profileHandle?: string;
}): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/block", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

/** One reader this account has blocked. Name and date only, never an id. */
export type BlockedReader = { id: string; blocked_name: string; created_at: string };

/**
 * The readers this account has blocked, newest first.
 *
 * `null` means the list could not be read, which the caller must show as a
 * failure. An empty array means nobody is blocked. Collapsing the two would
 * tell a reader who is still blocking someone that they are not.
 */
export async function listBlockedReaders(): Promise<BlockedReader[] | null> {
  try {
    const res = await apiFetch("/api/community/block", { method: "GET" });
    if (!res.ok) return null;
    const json = (await res.json()) as { blocks?: unknown };
    if (!Array.isArray(json.blocks)) return null;
    return json.blocks.filter(
      (b): b is BlockedReader =>
        !!b &&
        typeof (b as BlockedReader).id === "string" &&
        typeof (b as BlockedReader).blocked_name === "string",
    );
  } catch {
    return null;
  }
}

/** Lift a block, by the block row's own id (from GET /api/community/block). */
export async function unblockCommunityAuthor(
  id: string,
): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/block", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

// ── Amen, Praying, Glory to God ──────────────────────────────────────────────

/** Turn one response on or off. Sends the end state, never a toggle. */
export async function setResponse(input: {
  postId?: string;
  replyId?: string;
  kind: ResponseKind;
  on: boolean;
}): Promise<{ ok: true; counts: ResponseCounts; mine: ResponseKind[] } | { ok: false; error: string; code?: string }> {
  try {
    const res = await apiFetch("/api/community/responses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = (await res.json().catch(() => ({}))) as { counts?: ResponseCounts; mine?: ResponseKind[]; error?: string };
    if (!res.ok || !json.counts) return { ok: false, error: json.error ?? "Couldn't save that." };
    return { ok: true, counts: json.counts, mine: Array.isArray(json.mine) ? json.mine : [] };
  } catch {
    return NOT_REACHED;
  }
}

// ── Mute ─────────────────────────────────────────────────────────────────────

/**
 * Pin a post to the top of the feed as an announcement, or unpin it. Moderators
 * and admins only: the moderation route refuses everyone else, and the cap and
 * the rules are the server's (lib/community/pinning.server.ts). A refusal for
 * the cap comes back with code "pins_full".
 */
export async function pinCommunityPost(input: { postId: string; pin: boolean }): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/moderation", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: input.pin ? "pin_post" : "unpin_post", id: input.postId }),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

/** Tag or Untag a post for Claude to read and act on: the owner's alone (app/api/community/tags). */
export async function tagCommunityPost(input: { postId: string; tag: boolean }): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/tags", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ postId: input.postId, tag: input.tag }),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

/** Mute the author of a post or reply, or a profile by @handle. */
export async function muteCommunityAuthor(input: {
  postId?: string;
  replyId?: string;
  profileHandle?: string;
}): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/mute", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

/** Unmute, by the mute's own id (from the list) or a profile's @handle. */
export async function unmuteCommunityAuthor(input: { id?: string; profileHandle?: string }): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/mute", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

export type MutedReader = { id: string; muted_name: string; created_at: string };

/** The readers this account has muted; null when the list could not be read. */
export async function listMutedReaders(): Promise<MutedReader[] | null> {
  try {
    const res = await apiFetch("/api/community/mute", { method: "GET" });
    if (!res.ok) return null;
    const json = (await res.json()) as { mutes?: unknown };
    if (!Array.isArray(json.mutes)) return null;
    return json.mutes.filter(
      (m): m is MutedReader => !!m && typeof (m as MutedReader).id === "string" && typeof (m as MutedReader).muted_name === "string",
    );
  } catch {
    return null;
  }
}

// ── Moderation ───────────────────────────────────────────────────────────────

export type ModAction =
  | "remove_post"
  | "remove_reply"
  | "restore_post"
  | "restore_reply"
  | "dismiss_report"
  | "approve_hold"
  | "keep_hold"
  | "remove_hold"
  | "clear_profile"
  | "reset_handle";

export type ModHold = {
  id: string;
  post_id: string | null;
  reply_id: string | null;
  reason: "words" | "spam" | "links" | "new_account" | "reports";
  detail: string | null;
  original_title: string | null;
  original_body: string | null;
  hits: number;
  created_at: string;
  post: { id: string; kind: string; title: string | null; body: string | null; quote_text?: string | null; author_name: string; author_handle: string | null; status: string } | null;
  reply: { id: string; post_id: string; body: string; author_name: string; author_handle: string | null; status: string } | null;
  /** A prayer request's words (1.7.1): who asked, and the words as others see them now. */
  profile?: { handle: string | null; name: string | null; intention: string | null } | null;
};

export type ModReport = {
  id: string;
  post_id: string | null;
  reply_id: string | null;
  is_profile?: boolean;
  reason: string | null;
  created_at: string;
  post: { id: string; kind: string; title: string | null; body: string | null; quote_text: string | null; quote_source: string | null; author_name: string; status: string } | null;
  reply: { id: string; post_id: string; body: string; author_name: string; status: string } | null;
  profile: {
    handle: string | null;
    name: string | null;
    bio: string | null;
    status: string | null;
    banner_url: string | null;
    parish: string | null;
    /** What their prayer request asks for (1.7.1). */
    intention?: string | null;
  } | null;
};

export type ModLogLine = {
  id: string;
  actor_name: string;
  action: string;
  target_kind: string | null;
  target_id: string | null;
  summary: string | null;
  created_at: string;
};

export type ModQueue = {
  holds: ModHold[];
  reports: ModReport[];
  log: ModLogLine[];
  me: { name: string; admin: boolean };
  /** Prayer campaigns waiting and reported (1.9). Absent unless campaigns are open for this moderator. */
  campaigns?: CampaignQueue;
};

export async function fetchModQueue(): Promise<{ ok: true; queue: ModQueue } | { ok: false; status: number; error: string }> {
  try {
    // A build with no pictures says so, and is sent none (lib/campaigns/partsHere.ts).
    const res = await apiFetch(`/api/community/moderation${partInThisBuild("pictures") ? "" : "?pictures=0"}`, { cache: "no-store" });
    const json = (await res.json().catch(() => ({}))) as Partial<ModQueue> & { error?: string };
    if (!res.ok) return { ok: false, status: res.status, error: json.error ?? "The queue could not be read." };
    return {
      ok: true,
      queue: {
        holds: Array.isArray(json.holds) ? json.holds : [],
        reports: Array.isArray(json.reports) ? json.reports : [],
        log: Array.isArray(json.log) ? json.log : [],
        me: json.me ?? { name: "", admin: false },
        // Without its pictures in a store build cut without them (lib/campaigns/partsHere.ts).
        ...(json.campaigns ? { campaigns: queueInThisBuild(json.campaigns) } : {}),
      },
    };
  } catch {
    return { ok: false, status: 0, error: NETWORK_ERROR };
  }
}

/** How many things wait, for the moderators' button; null when unknown. */
export async function fetchModWaiting(): Promise<number | null> {
  try {
    // A build with no pictures says so, and they are left out of the count: a number is never shown for what the page cannot draw.
    const res = await apiFetch(`/api/community/moderation?summary=1${partInThisBuild("pictures") ? "" : "&pictures=0"}`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { waiting?: number };
    return typeof json.waiting === "number" ? json.waiting : null;
  } catch {
    return null;
  }
}

/**
 * One of the moderators' actions. `code` is a removal's reason from the list
 * its notice says (lib/community/removal.ts): sent only where one has to be
 * chosen, which the server says by refusing with the code "reason_needed".
 */
export async function moderate(action: ModAction, id: string, reason?: string | null, code?: RemovalReason | null): Promise<CommunityResult> {
  try {
    const res = await apiFetch("/api/community/moderation", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, id, reason: reason ?? null, ...(code ? { reason_code: code } : {}) }),
    });
    return readResult(res);
  } catch {
    return NOT_REACHED;
  }
}

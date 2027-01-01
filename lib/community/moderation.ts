import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { tellOfApprovedNote } from "@/lib/campaigns/notices";
import { takeDownPicture } from "@/lib/community/avatarFile";
import { deleteBannerFiles } from "@/lib/profile/bannerFile";
import { NO_NAME } from "@/lib/profile/readerName";
import { tidyNames } from "@/lib/profile/readerNameServer";
import { identity } from "@/lib/profile/server";
import { isColumnAbsent } from "@/lib/supabase/columnAbsent";

import { standingOf, type CommunityUser } from "./adminStanding";
import { DANGER_NEEDS_REASON, DANGER_NEEDS_REASON_CODE, DANGER_NOT_QUOTED, repliesHeldForDanger } from "./dangerHolds";
import { dropHeldFeeds } from "./feedMemo";
import { insertNotifications, notifyClergyOfQuestion, notifyMentions, notifyOfReply } from "./notify";
import { setPinned } from "./pinning.server";
import { DEFAULT_REMOVAL_REASON, writeRemovalNotice, type RemovalReason } from "./removal";
import { isWithdrawn } from "./withdrawn";
import { STAFF_BADGES } from "./trustServer";

// Moderation, once, for everyone who moderates: the team's console
// (/admin, behind the email allowlist) and readers holding the Moderator
// badge, who work the same queue from their phone (/community/moderate).
// Every action is written to community_mod_log with who took it.
//
// Service role throughout. A moderator never learns a reader's auth id or
// email from any of this: reports and holds are addressed by their own ids.

export type ModActor = {
  /** Null for the filters acting on their own. */
  id: string | null;
  name: string;
  email: string | null;
  /** An admin by email: the team's console, word lists, pins. */
  admin: boolean;
};

export const AUTO: ModActor = { id: null, name: "Auto-moderation", email: null, admin: false };

/**
 * The signed-in reader as a moderator, or null when they are not one. An
 * admin's account whose session has not passed the panel's second step, once
 * that is asked of Community (lib/community/adminStanding.ts), moderates
 * neither as an admin nor by any badge it holds.
 */
export async function moderatorFor(admin: SupabaseClient, user: CommunityUser): Promise<ModActor | null> {
  const standing = standingOf(user);
  if (standing === "held") return null;
  const byEmail = standing === "admin";
  if (!byEmail) {
    const { data, error } = await admin
      .from("user_badges")
      .select("badge")
      .eq("user_id", user.id)
      .in("badge", [...STAFF_BADGES])
      .limit(1);
    if (error || (data ?? []).length === 0) return null;
  }
  const { data: row } = await admin.from("profiles").select("id, handle, display_name, avatar_url").eq("id", user.id).maybeSingle();
  const name = row
    ? (await identity(admin, row as { id: string; handle: string | null; display_name: string | null; avatar_url?: string | null })).name
    : "Moderator";
  return { id: user.id, name, email: user.email ?? null, admin: byEmail };
}

/**
 * What a line of the log may be about. "campaign" and "picture" are prayer
 * campaigns' (lib/campaigns/moderation.ts); the table's own list takes them
 * with the rework's SQL (docs/1.9-build/notes/campaigns-fable.md, 5.2), and
 * until it has run a line about one is simply not written (logMod is best
 * effort).
 */
export type LogTarget = "post" | "reply" | "profile" | "report" | "hold" | "term" | "clergy" | "campaign" | "picture";

/** Write one line to the log. Best effort: a missing table never fails an action. */
export async function logMod(
  admin: SupabaseClient,
  actor: ModActor,
  entry: { action: string; target: LogTarget | null; targetId?: string | null; summary?: string | null },
): Promise<void> {
  try {
    const { error } = await admin.from("community_mod_log").insert({
      actor_id: actor.id,
      actor_name: actor.name.slice(0, 80),
      actor_email: actor.email,
      action: entry.action.slice(0, 60),
      target_kind: entry.target,
      target_id: entry.targetId ?? null,
      summary: entry.summary ? entry.summary.replace(/\s+/g, " ").trim().slice(0, 300) : null,
    });
    if (error && !isTableAbsent(error)) console.warn("[moderation] log not written", error.message);
  } catch (e) {
    console.warn("[moderation] log not written", e instanceof Error ? e.message : String(e));
  }
}

export type ModLogRow = {
  id: string;
  actor_name: string;
  action: string;
  target_kind: string | null;
  target_id: string | null;
  summary: string | null;
  created_at: string;
};

/** The latest log lines. The team's console also sees the address that acted. */
export async function readModLog(
  admin: SupabaseClient,
  opts: { limit?: number; withEmail?: boolean } = {},
): Promise<{ rows: (ModLogRow & { actor_email?: string | null })[]; live: boolean }> {
  const cols = `id, actor_name, action, target_kind, target_id, summary, created_at${opts.withEmail ? ", actor_email" : ""}`;
  const { data, error } = await admin
    .from("community_mod_log")
    .select(cols)
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 60);
  if (error) {
    if (isTableAbsent(error)) return { rows: [], live: false };
    throw new Error(error.message);
  }
  return { rows: (data ?? []) as unknown as (ModLogRow & { actor_email?: string | null })[], live: true };
}

// ── The queue ───────────────────────────────────────────────────────────────

export const HOLD_COLS =
  "id, post_id, reply_id, reason, detail, original_title, original_body, hits, created_at, post:community_posts(id, kind, title, body, quote_text, quote_source, author_name, author_handle, status), reply:community_post_replies(id, post_id, body, author_name, author_handle, status)";
/** And a prayer request's words (docs/1.8-build/sql/prayer-request-intention.sql). */
const HOLD_COLS_PROFILE = HOLD_COLS.replace("reply_id, ", "reply_id, profile_id, ");
/** Before 20261005: no reason or detail, every hold is the word filter's. */
const HOLD_COLS_BEFORE_REASON = HOLD_COLS.replace("reason, detail, ", "");

/**
 * The reader beside each hold on a prayer request: their handle, their name
 * and the request's words as others see them now. Read separately for the
 * same reason as a reported profile (withReportedProfiles): profile_id points
 * at auth.users, which PostgREST cannot follow to public.profiles. The id
 * itself never leaves: a moderator acts on the hold by its own id.
 */
async function withHeldProfiles(admin: SupabaseClient, rows: Record<string, unknown>[]): Promise<Record<string, unknown>[]> {
  const ids = [...new Set(rows.map((r) => r.profile_id).filter((v): v is string => typeof v === "string" && v.length > 0))];
  const byId = new Map<string, { handle: string | null; display_name: string | null; prayer_request_intention: string | null }>();
  if (ids.length > 0) {
    const { data } = await admin.from("profiles").select("id, handle, display_name, prayer_request_intention").in("id", ids);
    const people = (data ?? []) as { id: string; handle: string | null; display_name: string | null; prayer_request_intention: string | null }[];
    // A row with no name reads as the reader's handle, as everywhere.
    for (const p of people) p.display_name ||= NO_NAME;
    await tidyNames(admin, people, { name: "display_name", id: "id" });
    for (const p of people) byId.set(p.id, p);
  }
  return rows.map(({ profile_id, ...rest }) => {
    const p = typeof profile_id === "string" ? byId.get(profile_id) : undefined;
    return {
      ...rest,
      profile:
        typeof profile_id === "string"
          ? { handle: p?.handle ?? null, name: p?.display_name ?? null, intention: p?.prayer_request_intention ?? null }
          : null,
    };
  });
}

/** The writers' names on what a row of the queue is about (lib/profile/readerNameServer.ts). */
async function tidyWriters(admin: SupabaseClient, rows: readonly Record<string, unknown>[]): Promise<void> {
  const about = rows.flatMap((r) => [r.post, r.reply]).filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object" && !Array.isArray(x));
  await tidyNames(admin, about, { name: "author_name", handle: "author_handle" });
}

/** Everything waiting for a decision, newest first. */
export async function readPendingHolds(admin: SupabaseClient): Promise<{ rows: Record<string, unknown>[]; live: boolean }> {
  const read = (cols: string) =>
    admin.from("community_text_holds").select(cols).eq("status", "pending").order("created_at", { ascending: false }).limit(100);
  let { data, error } = await read(HOLD_COLS_PROFILE);
  if (error && isColumnAbsent(error)) ({ data, error } = await read(HOLD_COLS));
  if (error && isColumnAbsent(error)) {
    ({ data, error } = await read(HOLD_COLS_BEFORE_REASON));
    if (!error) data = ((data ?? []) as unknown as Record<string, unknown>[]).map((r) => ({ ...r, reason: "words", detail: null })) as never;
  }
  if (error) {
    if (isTableAbsent(error)) return { rows: [], live: false };
    throw new Error(error.message);
  }
  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  await tidyWriters(admin, rows);
  return { rows: await withHeldProfiles(admin, rows), live: true };
}

const REPORT_COLS =
  "id, post_id, reply_id, reason, created_at, post:community_posts(id, kind, title, body, quote_text, quote_source, author_name, author_handle, status), reply:community_post_replies(id, post_id, body, author_name, author_handle, status)";

/**
 * The reported profile beside each profile report: its handle, name and the
 * reader-written parts a moderator might clear. Read separately rather than
 * embedded, because community_reports.profile_id points at auth.users and
 * PostgREST cannot follow that to public.profiles.
 */
async function withReportedProfiles<T extends { profile_id?: string | null }>(admin: SupabaseClient, rows: T[]) {
  const ids = [...new Set(rows.map((r) => r.profile_id).filter((v): v is string => Boolean(v)))];
  if (ids.length === 0) return rows.map((r) => ({ ...r, profile: null }));
  const read = (cols: string) => admin.from("profiles").select(cols).in("id", ids);
  // A prayer request's words arrive with docs/1.8-build/sql/prayer-request-intention.sql,
  // parish with 20261002000000_community_social.sql; before each, without.
  let { data, error } = await read("id, handle, display_name, bio, status_text, banner_url, parish, prayer_request_intention");
  if (error && isColumnAbsent(error)) ({ data, error } = await read("id, handle, display_name, bio, status_text, banner_url, parish"));
  if (error && isColumnAbsent(error)) ({ data, error } = await read("id, handle, display_name, bio, status_text, banner_url"));
  type P = {
    id: string;
    handle: string | null;
    display_name: string | null;
    bio: string | null;
    status_text: string | null;
    banner_url: string | null;
    parish?: string | null;
    prayer_request_intention?: string | null;
  };
  const people = (data ?? []) as unknown as P[];
  for (const p of people) p.display_name ||= NO_NAME;
  await tidyNames(admin, people, { name: "display_name", id: "id" });
  const byId = new Map(people.map((p) => [p.id, p]));
  return rows.map((r) => {
    const p = r.profile_id ? byId.get(r.profile_id) : undefined;
    return {
      ...r,
      profile: p
        ? {
            handle: p.handle,
            name: p.display_name,
            bio: p.bio,
            status: p.status_text,
            banner_url: p.banner_url,
            parish: p.parish ?? null,
            intention: p.prayer_request_intention ?? null,
          }
        : null,
    };
  });
}

/**
 * Open reports on posts, replies and profiles, each with what was reported.
 * The profile_id itself is dropped before anything leaves: a moderator acts
 * on a profile by the report's id.
 */
export async function readOpenReports(admin: SupabaseClient): Promise<Record<string, unknown>[]> {
  const query = (cols: string) =>
    admin.from("community_reports").select(cols).eq("status", "open").order("created_at", { ascending: false }).limit(100);
  const first = await query(`${REPORT_COLS}, profile_id`);
  const result = isColumnAbsent(first.error) ? await query(REPORT_COLS) : first;
  if (result.error) throw new Error(result.error.message);
  const rows = await withReportedProfiles(
    admin,
    (result.data ?? []) as unknown as ({ profile_id?: string | null } & Record<string, unknown>)[],
  );
  await tidyWriters(admin, rows);
  // The auth id leaves here as a yes or no, never as itself.
  return rows.map(({ profile_id, ...rest }) => ({ ...rest, is_profile: Boolean(profile_id) }));
}

// ── The actions ─────────────────────────────────────────────────────────────

export const MOD_ACTIONS = [
  "remove_post",
  "remove_reply",
  "restore_post",
  "restore_reply",
  "dismiss_report",
  "approve_hold",
  "keep_hold",
  "remove_hold",
  "clear_profile",
  "reset_handle",
  // Announcements, from a post's own menu (his word, 2026-12-08: "add a pin
  // button for me (ensure only moderators and owners can have this)"). Only
  // a moderator reaches runModAction, so a reader can never pin.
  "pin_post",
  "unpin_post",
] as const;
export type ModAction = (typeof MOD_ACTIONS)[number];

export type ModResult = { ok: true } | { ok: false; status: number; error: string; code?: string };

type Hold = {
  id: string;
  post_id: string | null;
  reply_id: string | null;
  /** A prayer request's words (docs/1.8-build/sql/prayer-request-intention.sql). */
  profile_id?: string | null;
  reason?: string | null;
  original_title: string | null;
  original_body: string | null;
  status: string;
};

const PLAIN_HANDLE = () => `reader${Math.floor(100000 + Math.random() * 900000)}`;

function excerpt(text: string | null | undefined, max = 80): string {
  const flat = (text ?? "").replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

async function resolveHolds(
  admin: SupabaseClient,
  actor: ModActor,
  target: { post_id?: string; reply_id?: string },
  status: "approved" | "removed",
  only?: (reason: string) => boolean,
): Promise<string[]> {
  const column = target.post_id ? "post_id" : "reply_id";
  const id = (target.post_id ?? target.reply_id) as string;
  const { data, error } = await admin.from("community_text_holds").select("id, reason").eq(column, id).eq("status", "pending");
  let rows = (data ?? []) as { id: string; reason?: string | null }[];
  if (error && isColumnAbsent(error)) {
    const legacy = await admin.from("community_text_holds").select("id").eq(column, id).eq("status", "pending");
    rows = ((legacy.data ?? []) as { id: string }[]).map((r) => ({ ...r, reason: "words" }));
  } else if (error) return [];
  const chosen = rows.filter((r) => !only || only(r.reason ?? "words"));
  if (chosen.length > 0) {
    await admin
      .from("community_text_holds")
      .update({ status, resolved_by_email: actor.email ?? actor.name, resolved_at: new Date().toISOString() })
      .in(
        "id",
        chosen.map((r) => r.id),
      );
  }
  return chosen.map((r) => r.reason ?? "words");
}

async function closeReports(
  admin: SupabaseClient,
  actor: ModActor,
  target: { post_id?: string; reply_id?: string; profile_id?: string },
  status: "actioned" | "dismissed",
) {
  const [column, id] = Object.entries(target)[0] as [string, string];
  await admin
    .from("community_reports")
    .update({ status, handled_by_email: actor.email ?? actor.name, handled_at: new Date().toISOString() })
    .eq(column, id)
    .eq("status", "open");
}

const HELD_AT_WRITE = (reason: string) => reason === "spam" || reason === "links" || reason === "new_account";

async function removePost(admin: SupabaseClient, actor: ModActor, id: string, reason?: string | null, code?: RemovalReason | null): Promise<ModResult> {
  const { data: post } = await admin.from("community_posts").select("id, user_id, title, body, author_name, status").eq("id", id).maybeSingle();
  if (!post) return { ok: false, status: 404, error: "That post is gone." };
  // Its writer deleted it after others replied: nothing of theirs is left to
  // remove, and a removal would tell them "we removed your post" for words
  // they took down themselves (./withdrawn.ts).
  if (isWithdrawn(post as { status?: string })) return { ok: false, status: 409, error: "Its writer already deleted it." };
  const { error } = await admin
    .from("community_posts")
    .update({ status: "removed", removed_reason: reason?.trim() || null, removed_by_email: actor.email ?? actor.name })
    .eq("id", id);
  if (error) return { ok: false, status: 500, error: error.message };
  // At once, before the rest is written down: it is in nobody's next feed.
  dropHeldFeeds();
  await closeReports(admin, actor, { post_id: id }, "actioned");
  await resolveHolds(admin, actor, { post_id: id }, "removed");
  const p = post as { user_id: string | null; title: string | null; body: string | null; author_name: string; status?: string };
  await tidyNames(admin, [p], { name: "author_name", id: "user_id" });
  await logMod(admin, actor, { action: "remove_post", target: "post", targetId: id, summary: `${p.author_name}: ${excerpt(p.title || p.body)}` });
  // Its writer is told why (the Terms, "What we may remove"; lib/community/removal.ts),
  // once: a second removal of what was already removed tells nobody again.
  if (p.user_id && p.status !== "removed") await writeRemovalNotice(admin, { userId: p.user_id, target: "post", reason: code, postId: id, excerpt: p.title || p.body });
  return { ok: true };
}

async function removeReply(admin: SupabaseClient, actor: ModActor, id: string, reason?: string | null, code?: RemovalReason | null): Promise<ModResult> {
  const { data: reply } = await admin.from("community_post_replies").select("post_id, user_id, status, body, author_name").eq("id", id).maybeSingle();
  if (!reply) return { ok: false, status: 404, error: "That reply is gone." };
  const r = reply as { post_id: string; user_id: string | null; status: string; body: string; author_name: string };
  await tidyNames(admin, [r], { name: "author_name", id: "user_id" });
  if (isWithdrawn(r)) return { ok: false, status: 409, error: "Its writer already deleted it." };
  // Words the safety line held (./dangerHolds.ts): removed only for a reason
  // a moderator chose, and never for the one that stands for none, so that
  // the notice its writer is sent is true. Asked before anything is changed.
  const danger = (await repliesHeldForDanger(admin, [id])).has(id);
  if (danger && (!code || code === DEFAULT_REMOVAL_REASON)) {
    return { ok: false, status: 400, error: DANGER_NEEDS_REASON, code: DANGER_NEEDS_REASON_CODE };
  }
  const { error } = await admin
    .from("community_post_replies")
    .update({ status: "removed", removed_reason: reason?.trim() || null, removed_by_email: actor.email ?? actor.name })
    .eq("id", id);
  if (error) return { ok: false, status: 500, error: error.message };
  // The parent's counter follows only a reply that was being counted.
  if (r.status === "visible") await admin.rpc("community_bump_reply_count", { p_post_id: r.post_id, p_delta: -1 });
  await closeReports(admin, actor, { reply_id: id }, "actioned");
  await resolveHolds(admin, actor, { reply_id: id }, "removed");
  // The log says what was done, and for such words it does not say the words.
  await logMod(admin, actor, { action: "remove_reply", target: "reply", targetId: id, summary: `${r.author_name}: ${danger ? DANGER_NOT_QUOTED : excerpt(r.body)}` });
  // Its writer is told why (the Terms, "What we may remove"; lib/community/removal.ts),
  // once. A reply in a prayer campaign's thread is that campaign's comment,
  // and is named so (lib/campaigns/thread.ts, which imports this file, so it
  // is fetched when needed rather than at the top).
  if (r.user_id && r.status !== "removed") {
    const { isCampaignThread } = await import("@/lib/campaigns/thread");
    const comment = await isCampaignThread(admin, r.post_id).catch(() => false);
    await writeRemovalNotice(admin, { userId: r.user_id, target: comment ? "comment" : "reply", reason: code, postId: r.post_id, replyId: id, excerpt: r.body });
  }
  return { ok: true };
}

/**
 * Put back something that was hidden: held by the spam filter, or hidden by
 * reports. It stays up after this, whatever more reports say, until someone
 * removes it by hand. What was held when it was written also sends, now, the
 * notifications it would have sent then.
 */
async function restorePost(admin: SupabaseClient, actor: ModActor, id: string): Promise<ModResult> {
  const read = (cols: string) => admin.from("community_posts").select(cols).eq("id", id).maybeSingle();
  const first = await read("id, user_id, status, title, body, author_name, author_handle, group_id, category");
  // category arrives with 20261005; before it, no post is a question.
  const { data } = isColumnAbsent(first.error)
    ? await read("id, user_id, status, title, body, author_name, author_handle, group_id")
    : first;
  const post = data as unknown as {
    id: string;
    user_id: string;
    status: string;
    title: string | null;
    body: string | null;
    author_name: string;
    author_handle: string | null;
    group_id: string | null;
    category?: string | null;
  } | null;
  if (!post) return { ok: false, status: 404, error: "That post is gone." };
  if (post.status !== "held") return { ok: false, status: 409, error: "That post is not hidden." };
  await tidyNames(admin, [post], { name: "author_name", id: "user_id" });
  const now = new Date().toISOString();
  const { error } = await admin.from("community_posts").update({ status: "visible", mod_cleared_at: now }).eq("id", id);
  if (error) return { ok: false, status: 500, error: error.message };
  await closeReports(admin, actor, { post_id: id }, "dismissed");
  const reasons = await resolveHolds(admin, actor, { post_id: id }, "approved", (r) => r !== "words");
  if (reasons.some(HELD_AT_WRITE)) {
    await insertNotifications(admin, [
      { user_id: post.user_id, kind: "approved", post_id: id, actor_name: "Purify", excerpt: post.title || post.body },
    ]);
    await notifyMentions({
      admin,
      texts: [post.title, post.body],
      postId: id,
      actorId: post.user_id,
      actorName: post.author_name,
      actorHandle: post.author_handle,
      groupId: post.group_id,
    });
    // A question waited with its notifications: clergy hear of it now.
    if (post.category === "question" && !post.group_id) {
      await notifyClergyOfQuestion({
        admin,
        postId: id,
        actorId: post.user_id,
        actorName: post.author_name,
        actorHandle: post.author_handle,
        excerpt: post.title || post.body,
      });
    }
  }
  await logMod(admin, actor, { action: "restore_post", target: "post", targetId: id, summary: `${post.author_name}: ${excerpt(post.title || post.body)}` });
  return { ok: true };
}

async function restoreReply(admin: SupabaseClient, actor: ModActor, id: string): Promise<ModResult> {
  const { data } = await admin
    .from("community_post_replies")
    .select("id, post_id, user_id, status, body, author_name, author_handle")
    .eq("id", id)
    .maybeSingle();
  const reply = data as {
    id: string;
    post_id: string;
    user_id: string;
    status: string;
    body: string;
    author_name: string;
    author_handle: string | null;
  } | null;
  if (!reply) return { ok: false, status: 404, error: "That reply is gone." };
  if (reply.status !== "held") return { ok: false, status: 409, error: "That reply is not hidden." };
  await tidyNames(admin, [reply], { name: "author_name", id: "user_id" });
  const { error } = await admin
    .from("community_post_replies")
    .update({ status: "visible", mod_cleared_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, status: 500, error: error.message };
  await admin.rpc("community_bump_reply_count", { p_post_id: reply.post_id, p_delta: 1 });
  await closeReports(admin, actor, { reply_id: id }, "dismissed");
  const reasons = await resolveHolds(admin, actor, { reply_id: id }, "approved", (r) => r !== "words");
  // The parent is read here as it always was, and now for its state too. A
  // note under a prayer campaign is told of in the campaigns' own way, never
  // as a reply to a post: its thread is no post a notice could open
  // (lib/campaigns/thread.ts). A comment tells nobody; an update that was
  // held and is now shown tells the readers who carry the campaign and asked
  // to be told (lib/campaigns/notices.ts, which is off until the inbox has
  // words for it).
  const { data: parent } = reasons.some(HELD_AT_WRITE)
    ? await admin.from("community_posts").select("group_id, status").eq("id", reply.post_id).maybeSingle()
    : { data: null };
  const underCampaign = (parent as { status?: string } | null)?.status === "campaign";
  if (underCampaign) await tellOfApprovedNote(admin, { replyId: id, threadId: reply.post_id, writerId: reply.user_id });
  if (!underCampaign && reasons.some(HELD_AT_WRITE)) {
    await insertNotifications(admin, [
      { user_id: reply.user_id, kind: "approved", post_id: reply.post_id, reply_id: id, actor_name: "Purify", excerpt: reply.body },
    ]);
    const told = await notifyOfReply({
      admin,
      postId: reply.post_id,
      replyId: id,
      actorId: reply.user_id,
      actorName: reply.author_name,
      actorHandle: reply.author_handle,
      excerpt: reply.body,
    });
    await notifyMentions({
      admin,
      texts: [reply.body],
      postId: reply.post_id,
      replyId: id,
      actorId: reply.user_id,
      actorName: reply.author_name,
      actorHandle: reply.author_handle,
      groupId: (parent as { group_id?: string | null } | null)?.group_id ?? null,
      skip: told ? [told] : [],
    });
  }
  // Words the safety line held are not quoted in the log, approved or removed (./dangerHolds.ts).
  const danger = (await repliesHeldForDanger(admin, [id])).has(id);
  await logMod(admin, actor, { action: "restore_reply", target: "reply", targetId: id, summary: `${reply.author_name}: ${danger ? DANGER_NOT_QUOTED : excerpt(reply.body)}` });
  return { ok: true };
}

/**
 * A prayer request's words, held by the word filter (1.7.1). Approving puts
 * them back as written, keeping leaves them masked, and removing takes the
 * words down and leaves the request up: asking for prayers is no fault. The
 * hold is decided either way, and the log says by whom.
 */
async function decideRequestHold(
  admin: SupabaseClient,
  actor: ModActor,
  action: "approve_hold" | "keep_hold" | "remove_hold",
  hold: Hold,
  profileId: string,
): Promise<ModResult> {
  const { data: who } = await admin.from("profiles").select("handle").eq("id", profileId).maybeSingle<{ handle: string | null }>();
  let error: { message: string } | null = null;
  if (action === "approve_hold" && hold.original_body) {
    ({ error } = await admin.from("profiles").update({ prayer_request_intention: hold.original_body }).eq("id", profileId));
  } else if (action === "remove_hold") {
    ({ error } = await admin.from("profiles").update({ prayer_request_intention: null }).eq("id", profileId));
  }
  if (error) return { ok: false, status: 500, error: "That could not be done. Nothing changed." };
  await admin
    .from("community_text_holds")
    .update({
      status: action === "approve_hold" ? "approved" : action === "keep_hold" ? "kept" : "removed",
      resolved_by_email: actor.email ?? actor.name,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", hold.id);
  await logMod(admin, actor, {
    action: action === "approve_hold" ? "approve_words" : action === "keep_hold" ? "keep_masked" : "remove_request_words",
    target: "profile",
    targetId: hold.id,
    summary: `${who?.handle ? `@${who.handle}: ` : ""}${excerpt(hold.original_body)}`,
  });
  return { ok: true };
}

/** A reader's request words a moderator no longer needs to decide on, because they came down with the rest. */
async function closeRequestHolds(admin: SupabaseClient, actor: ModActor, profileId: string): Promise<void> {
  const { error } = await admin
    .from("community_text_holds")
    .update({ status: "removed", resolved_by_email: actor.email ?? actor.name, resolved_at: new Date().toISOString() })
    .eq("profile_id", profileId)
    .eq("status", "pending");
  // Before docs/1.8-build/sql/prayer-request-intention.sql there is no such hold.
  if (error && !isColumnAbsent(error) && !isTableAbsent(error)) console.warn("[moderation] request holds not closed", error.message);
}

async function decideHold(admin: SupabaseClient, actor: ModActor, action: "approve_hold" | "keep_hold" | "remove_hold", id: string, code?: RemovalReason | null): Promise<ModResult> {
  const readHold = (cols: string) => admin.from("community_text_holds").select(cols).eq("id", id).maybeSingle();
  // Newest columns first: a prayer request's (1.7.1), then a reason (20261005).
  let first = await readHold("id, post_id, reply_id, profile_id, reason, original_title, original_body, status");
  if (first.error && isColumnAbsent(first.error)) first = await readHold("id, post_id, reply_id, reason, original_title, original_body, status");
  let hold = first.data as unknown as Hold | null;
  if (first.error && isColumnAbsent(first.error)) {
    const legacy = await readHold("id, post_id, reply_id, original_title, original_body, status");
    hold = legacy.data ? ({ ...(legacy.data as unknown as Hold), reason: "words" } as Hold) : null;
  }
  if (!hold) return { ok: false, status: 404, error: "That item is not in the queue." };
  if (hold.status !== "pending") return { ok: false, status: 409, error: "Already decided." };
  if (hold.profile_id) return decideRequestHold(admin, actor, action, hold, hold.profile_id);
  const reason = hold.reason ?? "words";

  if (action === "remove_hold") {
    return hold.post_id ? removePost(admin, actor, hold.post_id, "Held for review", code) : removeReply(admin, actor, hold.reply_id as string, "Held for review", code);
  }

  if (reason !== "words") {
    // Held from everyone: approving shows it, and there is nothing to keep.
    if (action === "keep_hold") return { ok: false, status: 400, error: "Approve or remove this one." };
    return hold.post_id ? restorePost(admin, actor, hold.post_id) : restoreReply(admin, actor, hold.reply_id as string);
  }

  // The word filter's: the post is up with words masked.
  let error: { message: string } | null = null;
  if (action === "approve_hold") {
    // As written: the original words back in the public row.
    if (hold.post_id) {
      ({ error } = await admin
        .from("community_posts")
        .update({ title: hold.original_title, body: hold.original_body })
        .eq("id", hold.post_id));
    } else if (hold.reply_id && hold.original_body) {
      ({ error } = await admin.from("community_post_replies").update({ body: hold.original_body }).eq("id", hold.reply_id));
    }
  }
  if (error) return { ok: false, status: 500, error: "That could not be done. Nothing changed." };
  await admin
    .from("community_text_holds")
    .update({
      status: action === "approve_hold" ? "approved" : "kept",
      resolved_by_email: actor.email ?? actor.name,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", hold.id);
  await logMod(admin, actor, {
    action: action === "approve_hold" ? "approve_words" : "keep_masked",
    target: hold.post_id ? "post" : "reply",
    targetId: hold.post_id ?? hold.reply_id,
    summary: excerpt(hold.original_title || hold.original_body),
  });
  return { ok: true };
}

async function profileAction(admin: SupabaseClient, actor: ModActor, action: "clear_profile" | "reset_handle", reportId: string): Promise<ModResult> {
  const { data: rep } = await admin.from("community_reports").select("profile_id").eq("id", reportId).maybeSingle<{ profile_id: string | null }>();
  const profileId = rep?.profile_id ?? null;
  if (!profileId) return { ok: false, status: 400, error: "That report is not about a profile." };
  const { data: before } = await admin
    .from("profiles")
    .select("handle, banner_url, avatar_url")
    .eq("id", profileId)
    .maybeSingle<{ handle: string | null; banner_url: string | null; avatar_url: string | null }>();
  let error: { message: string; code?: string } | null = null;
  if (action === "clear_profile") {
    // Their picture with the rest (1.9): it was left up, on the profile and
    // on everything that had copied it.
    ({ error } = await admin.from("profiles").update({ bio: null, status_text: null, banner_url: null, avatar_url: null, parish: null, social_links: [] }).eq("id", profileId));
    if (error && isColumnAbsent(error)) {
      ({ error } = await admin.from("profiles").update({ bio: null, status_text: null, banner_url: null, avatar_url: null, parish: null }).eq("id", profileId));
    }
    if (error && isColumnAbsent(error)) {
      ({ error } = await admin.from("profiles").update({ bio: null, status_text: null, banner_url: null, avatar_url: null }).eq("id", profileId));
    }
    // The banner picture goes too. Which file that is comes from the server's
    // record of who uploaded what (lib/profile/bannerFile.ts). The address
    // their row held is not proof on its own: it could name another reader's.
    if (!error) await deleteBannerFiles(admin, profileId, before?.banner_url ?? null);
    // And the profile picture's copies, its metadata and its own files, by the
    // same proof (lib/community/avatarFile.ts).
    if (!error) await takeDownPicture(admin, profileId, before?.avatar_url ?? null);
    // And a prayer request's own words (1.7.1), with any of them still
    // waiting for a moderator. The request itself stays up: asking is no fault.
    if (!error) {
      const words = await admin.from("profiles").update({ prayer_request_intention: null }).eq("id", profileId);
      if (words.error && !isColumnAbsent(words.error)) console.warn("[moderation] request words not cleared", words.error.message);
      await closeRequestHolds(admin, actor, profileId);
    }
  } else {
    // A few tries: a clash on six random digits is unlikely, not impossible.
    for (let i = 0; i < 5; i++) {
      ({ error } = await admin.from("profiles").update({ handle: PLAIN_HANDLE(), handle_changed_at: new Date().toISOString() }).eq("id", profileId));
      if (!error || error.code !== "23505") break;
    }
  }
  if (error) return { ok: false, status: 500, error: error.message };
  await closeReports(admin, actor, { profile_id: profileId }, "actioned");
  await logMod(admin, actor, {
    action,
    target: "profile",
    targetId: reportId,
    summary: before?.handle ? `@${before.handle}` : null,
  });
  return { ok: true };
}

/** Run one moderation action as `actor`. By the time anyone is told it is done, the feed held on the server has let go of it. */
export async function runModAction(...asked: Parameters<typeof act>): Promise<ModResult> {
  try {
    return await act(...asked);
  } finally {
    dropHeldFeeds();
  }
}

async function act(
  admin: SupabaseClient,
  actor: ModActor,
  action: ModAction,
  id: string,
  reason?: string | null,
  /** Why, from the list the reader's notice says (lib/community/removal.ts); "rules" when none was chosen. */
  code?: RemovalReason | null,
): Promise<ModResult> {
  switch (action) {
    case "remove_post":
      return removePost(admin, actor, id, reason, code);
    case "remove_reply":
      return removeReply(admin, actor, id, reason, code);
    case "restore_post":
      return restorePost(admin, actor, id);
    case "restore_reply":
      return restoreReply(admin, actor, id);
    case "approve_hold":
    case "keep_hold":
    case "remove_hold":
      return decideHold(admin, actor, action, id, code);
    case "clear_profile":
    case "reset_handle":
      return profileAction(admin, actor, action, id);
    case "dismiss_report": {
      // Dismissing is recorded, not deleted: a post reported five times and
      // dismissed five times reads very differently from one reported once.
      const { data: rep } = await admin.from("community_reports").select("id, status").eq("id", id).maybeSingle();
      if (!rep) return { ok: false, status: 404, error: "That report is gone." };
      const { error } = await admin
        .from("community_reports")
        .update({ status: "dismissed", handled_by_email: actor.email ?? actor.name, handled_at: new Date().toISOString() })
        .eq("id", id);
      if (error) return { ok: false, status: 500, error: error.message };
      await logMod(admin, actor, { action: "dismiss_report", target: "report", targetId: id });
      return { ok: true };
    }
    case "pin_post":
    case "unpin_post": {
      // The rules are lib/community/pinning.server.ts's, shared with the team's console.
      const res = await setPinned(admin, id, action === "pin_post", actor.email ?? actor.name);
      if (!res.ok) return res;
      const { data: post } = await admin.from("community_posts").select("title").eq("id", id).maybeSingle();
      await logMod(admin, actor, { action, target: "post", targetId: id, summary: (post as { title?: string | null } | null)?.title ?? null });
      return { ok: true };
    }
  }
}

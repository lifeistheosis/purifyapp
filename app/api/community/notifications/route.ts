// The reader's own inbox.
//
// GET  -> their notifications, newest first, plus the unread count.
// POST -> mark every unread one read (the inbox does this on open).
//
// Authenticated only, and scoped to the caller by RLS rather than by a
// filter we could forget: community_notifications has a select policy of
// `auth.uid() = user_id`, so this deliberately uses the REQUEST-scoped
// client and NOT the service role. A service-role read here would bypass
// that policy and one wrong `.eq()` would serve somebody else's inbox.
// The one service-role read below is not of notifications: it looks up the
// campaign of a thread post the reader's own rows already name
// (withCampaignIds).

import { NextResponse } from "next/server";

import { corsPreflight, withCors } from "@/lib/api/cors";
import { readClergyNews } from "@/lib/community/clergyNewsRead";
import { communityEnabled } from "@/lib/community/flags";
import { tidyNames } from "@/lib/profile/readerNameServer";
import { ipKey, rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isColumnAbsent } from "@/lib/supabase/columnAbsent";
import { createClientFromRequest } from "@/lib/supabase/server";

const COLS =
  "id, kind, post_id, reply_id, actor_name, excerpt, read_at, created_at";
// actor_handle arrives with 20261002000000_community_social.sql.
const COLS_WITH_HANDLE = `${COLS}, actor_handle`;
// A removal notice's two fields arrive with supabase/migrations/20261110204814_removal_notices.sql.
const COLS_WITH_REMOVAL = `${COLS_WITH_HANDLE}, target_kind, reason`;

type Row = { kind?: string; actor_name?: string; actor_handle?: string | null; read_at: string | null; target_kind?: string | null; post_id?: string | null; campaign_id?: string | null };

/**
 * The notices 1.9 added are handed only to an inbox that asks for them with
 * "inbox=2": a notice about a prayer campaign (a moderator approved yours, or
 * one in your prayers has an update) and the care note (lib/community/
 * careNote.ts). An app built before them would draw one as "replied to your
 * post", and a campaign's would open a thread Community does not show, so it
 * never sees one, and its unread count leaves them out too.
 */
function asksForNewNotices(req: Request): boolean {
  return inboxLevel(req) >= 2;
}

/**
 * Which notices this inbox can draw: 1 before 1.9 (no `inbox`), 2 from 1.9
 * (`?inbox=2`, the 1.9 and 2.0 apps), 3 from 2.1 (`?inbox=3`), which can draw
 * the notice that Purify took a post into account ("tagged", lib/community/
 * notify.ts, notifyOfTag), and 4 from the bell's revamp (`?inbox=4`), which can
 * draw a like and a share (docs/plans/v2.1/notifications-revamp/). An app asks
 * with its own number, so an app that would name a row it does not know
 * "replied to your post" never gets one: build 113, given a like, said "Maria
 * replied to your post".
 */
function inboxLevel(req: Request): number {
  const asked = Number(new URL(req.url).searchParams.get("inbox"));
  return Number.isInteger(asked) && asked >= 2 ? Math.min(asked, 4) : 1;
}

/**
 * "clergy=1": whether the team verified this reader as clergy comes back too (lib/community/clergyNews.ts), so a
 * priest is welcomed when they next open Purify. Asked with the inbox's first read and then once an hour; an app that
 * does not ask is answered as it was.
 */
function asksClergy(req: Request): boolean {
  return new URL(req.url).searchParams.get("clergy") === "1";
}

/** A notice an app built before 2.1 cannot draw. */
function isTagNotice(r: Row): boolean {
  return r.kind === "tagged";
}

/** A notice an app built before the bell's revamp cannot draw. */
function isLikeOrShare(r: Row): boolean {
  return r.kind === "like" || r.kind === "share";
}

/** A notice an app built before 1.9 cannot draw. */
function isNewNotice(r: Row): boolean {
  return r.target_kind === "campaign" || r.kind === "care";
}

/** What a question to the database can be narrowed by, as far as onlyDrawn needs it. */
type Question = {
  neq: (column: string, value: string) => Question;
  not: (column: string, operator: string, value: string) => Question;
  or: (filters: string) => Question;
};

/**
 * What this inbox can draw, said to the database, and said the same way to the list and to the count of the unread. The
 * list used to take the newest fifty and only then leave out what an older app cannot draw, while the count left it out
 * of the whole table: a reader of 1.9 or 2.0 with fifty likes on top was told of three notices, opened an empty bell,
 * and the three were marked read (docs/plans/v2.1/apps-routes.md, fault 2). `campaigns` is false where the removal
 * notice's two columns are not there yet, and so no campaign's notice either.
 */
function onlyDrawn<Q>(level: number, question: Q, campaigns: boolean): Q {
  // Each of these answers the same question, narrower: the client's own type for it is too deep to be handed round.
  let q = question as unknown as Question;
  if (level < 3) q = q.neq("kind", "tagged");
  if (level < 4) q = q.not("kind", "in", "(like,share)");
  if (level < 2) q = q.neq("kind", "care");
  // A null target_kind is every older kind, so it is kept by name.
  if (level < 2 && campaigns) q = q.or("target_kind.is.null,target_kind.neq.campaign");
  return q as unknown as Q;
}

/**
 * Each campaign notice that names a post, with the campaign the post is the
 * thread of, so a tap opens the campaign's updates. Read with the service
 * role, because a campaign's thread is not a post Community lets a reader
 * read; and only for the post ids already in this reader's own rows, which
 * RLS chose, so it can tell them nothing about anyone else's. A row it
 * cannot place keeps campaign_id null and opens Your campaigns.
 */
async function withCampaignIds(rows: Row[]): Promise<Row[]> {
  const ids = [...new Set(rows.filter((r) => r.target_kind === "campaign" && r.post_id).map((r) => r.post_id as string))];
  if (ids.length === 0) return rows;
  let byPost = new Map<string, string>();
  try {
    const { data } = await createAdminClient().from("community_posts").select("id, campaign_id").in("id", ids);
    byPost = new Map(
      ((data ?? []) as { id: string; campaign_id: string | null }[])
        .filter((p) => p.campaign_id)
        .map((p) => [p.id, p.campaign_id as string]),
    );
  } catch {
    /* each row opens Your campaigns instead */
  }
  return rows.map((r) => (r.target_kind === "campaign" ? { ...r, campaign_id: (r.post_id && byPost.get(r.post_id)) || null } : r));
}

async function handleGET(req: Request) {
  if (!communityEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const supabase = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in." }, { status: 401 });
  }

  // Keyed on the user, not the IP, and applied after auth for that reason.
  // The badge polls this once a minute while the app is in the foreground,
  // so the budget has to clear that comfortably; an IP key would collapse
  // every reader behind one carrier NAT into a single bucket, which is the
  // problem app/api/campaigns/image/route.ts already documents.
  if (await rateLimited(`community-inbox:${user.id}`, 3600, 240)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  // Beside the inbox, not after it. It never throws.
  const clergyRead = asksClergy(req) ? readClergyNews(supabase, user.id) : null;
  const withClergy = async () => (clergyRead ? { clergy: await clergyRead } : {});

  const level = inboxLevel(req);
  const list = (cols: string) =>
    onlyDrawn(level, supabase.from("community_notifications").select(cols), cols === COLS_WITH_REMOVAL)
      .order("created_at", { ascending: false })
      .limit(50);
  let { data, error } = await list(COLS_WITH_REMOVAL);
  if (error && isColumnAbsent(error)) ({ data, error } = await list(COLS_WITH_HANDLE));
  if (error && isColumnAbsent(error)) ({ data, error } = await list(COLS));

  // Absent table (migration not yet applied) reads as an empty inbox rather
  // than an error, so the badge simply never appears and nothing breaks.
  if (error) {
    return NextResponse.json({ notifications: [], unread: 0, ...(await withClergy()) });
  }

  const asksNew = asksForNewNotices(req);
  // Said again here, so that no older app is ever handed a row it cannot draw, whatever the question above became.
  const rows = ((data ?? []) as unknown as Row[]).filter((r) => (level >= 3 || !isTagNotice(r)) && (level >= 4 || !isLikeOrShare(r)));
  // A notice keeps the name it was written with, and its reader's handle of that day (lib/profile/readerNameServer.ts).
  await tidyNames(createAdminClient(), rows, { name: "actor_name", handle: "actor_handle", handleAsWritten: true });
  const notifications = asksNew ? await withCampaignIds(rows) : rows.filter((r) => !isNewNotice(r));

  // Count over the whole table, not over the fifty rows we just fetched.
  //
  // This used to be `notifications.filter((n) => !n.read_at).length`, which
  // is only correct while a reader has fewer than fifty notifications. Past
  // that, someone whose newest fifty are all read was told they had none
  // unread while older unread rows sat behind the window. The partial index
  // community_notifications_unread_idx was built for exactly this query and
  // was going unused.
  //
  // `head: true` sends no rows back, so this costs one index scan and no
  // payload. RLS still scopes it to the caller. An inbox is not told of an
  // unread notice it cannot draw (onlyDrawn, the list's own question).
  const unreadOf = (campaigns: boolean) =>
    onlyDrawn(level, supabase.from("community_notifications").select("id", { count: "exact", head: true }).is("read_at", null), campaigns);
  let { count, error: countError } = await unreadOf(true);
  // Before the removal notice's SQL there is no target_kind, and so no campaign's notice to leave out.
  if (countError && !asksNew && isColumnAbsent(countError)) ({ count, error: countError } = await unreadOf(false));

  const unread = countError
    ? notifications.filter((n) => !n.read_at).length
    : (count ?? 0);

  return NextResponse.json({ notifications, unread, ...(await withClergy()) });
}

async function handlePOST(req: Request) {
  if (!communityEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (await rateLimited(`community-notif-read:${ipKey(req.headers)}`, 3600, 120)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const supabase = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in." }, { status: 401 });
  }

  // One statement for the whole inbox. The function is security definer but
  // filters on auth.uid() internally, so it can only ever touch the
  // caller's own rows.
  const { error } = await supabase.rpc("community_mark_notifications_read");
  if (error) {
    return NextResponse.json({ ok: false });
  }
  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  return withCors(await handleGET(req), req);
}
export async function POST(req: Request) {
  return withCors(await handlePOST(req), req);
}
export const OPTIONS = corsPreflight;

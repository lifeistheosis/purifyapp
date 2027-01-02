import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getMessages } from "@/lib/i18n";
import { COMMUNITY_PUSH_KEYS, communityPushCopy, nightPushCopy, type CommunityPushKind } from "@/lib/push/copy";
import { NIGHT_KIND } from "@/lib/push/lifetime";
import { isNight, NIGHT_MAX_HOURS } from "@/lib/push/schedule";
import { broadcast, type NamedPayload, type NativeToken, type WebSub } from "@/lib/push/send";
import { rateLimited } from "@/lib/security/ratelimit";
import { pageAllIn } from "@/lib/supabase/pageAll";

// Community notifications on the reader's own devices: a reply, a mention, a
// name day greeting, a gift, an answer from clergy. Sent after the inbox row
// is written (lib/community/notify.ts), to every device the reader
// has turned notifications on for, and only to a reader who turned
// community notifications on (profiles.push_community, 20261005). Asked for,
// never on by default (CONTRIBUTING's reminders bar, clause 1): from
// 20261101 a new profile starts off, and a reader whose setting cannot be
// read is sent nothing.
//
// The words come from lib/push/copy.ts and nowhere else, like every other
// push, in the reader's own language (profiles.preferred_language, the
// catalogs' push.community.* keys), and they name nobody: the other reader's
// name is in the inbox row, inside the app, and never on a lock screen, so it
// is not even handed to this module. Best effort throughout: a push that
// cannot go never fails the request that caused it, and the inbox row is
// already there.
//
// Never at night: from ten to seven on a device's own clock nothing here
// makes a sound on it. The bell has each notice at once, as by day, and what
// is still unread when the night ends is told then, once (sendAfterNight,
// carried by the ten-minute run in lib/push/deliver.ts). What Purify sends by
// hand, and the alerts to the owner, go by other doors and are not held.

/** At most this many community pushes reach one reader in an hour. */
export const PUSH_PER_HOUR = 12;

/**
 * What the bell alone keeps, and no device sounds for. A like and a share
 * come in bursts, and a phone that sounded for each would be noise. A new
 * follower asks nothing of the reader, and is there when the app is next
 * opened (docs/plans/update-notes/admin/README.md, 3).
 */
export const BELL_ONLY = ["like", "share", "follow"] as const;

export type PushRow = {
  user_id: string;
  kind: CommunityPushKind;
  post_id?: string | null;
  /** The address of the actor's profile, opened after the phone is unlocked; never shown. */
  actor_handle?: string | null;
};

type Prefs = { id: string; push_community?: boolean | null; preferred_language?: string | null };

/**
 * Who turned community notifications on, and each reader's language.
 *
 * Read with the language when the column is there (20260719), and without it
 * when it is not: asked for together on a database without it, the read
 * would fail, and a failed read sends nothing at all. Before 20261005
 * push_community is absent too, and nobody has asked: nothing is sent.
 */
async function readPrefs(admin: SupabaseClient, ids: string[]): Promise<Prefs[]> {
  const withLanguage = await admin.from("profiles").select("id, push_community, preferred_language").in("id", ids);
  if (!withLanguage.error) return (withLanguage.data ?? []) as Prefs[];
  const without = await admin.from("profiles").select("id, push_community").in("id", ids);
  return without.error ? [] : ((without.data ?? []) as Prefs[]);
}

/** Where a notification opens: the post when there is one, else the person. */
function targetOf(row: Pick<PushRow, "post_id" | "actor_handle">): string | null {
  return row.post_id ?? row.actor_handle ?? null;
}

/**
 * A notice's name in a browser (lib/push/send.ts, NamedPayload): its kind and
 * what it opens. So a second answer under one post takes the first one's
 * place, and an answer under another post, or a mention, stands beside it.
 */
export function noticeName(row: Pick<PushRow, "kind" | "post_id" | "actor_handle">): string {
  return ["community", row.kind, targetOf(row)].filter(Boolean).join(":");
}

/** The readers' devices that a notice may sound on at `at`: each one whose night it is not. */
async function devicesOf(
  admin: SupabaseClient,
  userIds: string[],
  at: Date,
): Promise<Map<string, { webSubs: WebSub[]; tokens: NativeToken[] }>> {
  const [web, native] = await Promise.all([
    admin.from("push_subscriptions").select("user_id, endpoint, p256dh, auth, timezone").in("user_id", userIds).limit(200),
    admin.from("device_push_tokens").select("user_id, token, platform, timezone").in("user_id", userIds).limit(200),
  ]);
  const out = new Map<string, { webSubs: WebSub[]; tokens: NativeToken[] }>();
  const slot = (id: string) => {
    if (!out.has(id)) out.set(id, { webSubs: [], tokens: [] });
    return out.get(id)!;
  };
  type Kept = { user_id: string; timezone: string | null };
  for (const r of (web.data ?? []) as (WebSub & Kept)[]) {
    if (!isNight(at, r.timezone)) slot(r.user_id).webSubs.push({ endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth });
  }
  for (const r of (native.data ?? []) as (NativeToken & Kept)[]) {
    if (r.platform !== "ios" && r.platform !== "android") continue;
    if (!isNight(at, r.timezone)) slot(r.user_id).tokens.push({ token: r.token, platform: r.platform });
  }
  return out;
}

/**
 * Send one push per row, to readers who have devices and have not switched
 * these off. `at` is when the rows were written: what came at night is the
 * night's, however late this runs.
 */
export async function sendCommunityPushes(admin: SupabaseClient, rows: PushRow[], at: Date = new Date()): Promise<void> {
  try {
    const ids = [...new Set(rows.map((r) => r.user_id))];
    if (ids.length === 0) return;
    const prefs = await readPrefs(admin, ids);
    // On only where the reader turned them on: never a default, never a guess.
    const on = new Set(prefs.filter((p) => p.push_community === true).map((p) => p.id));
    const language = new Map(prefs.map((p) => [p.id, p.preferred_language ?? null]));
    const wanted = rows.filter((r) => on.has(r.user_id));
    if (wanted.length === 0) return;
    const devices = await devicesOf(admin, [...new Set(wanted.map((r) => r.user_id))], at);
    for (const row of wanted) {
      const targets = devices.get(row.user_id);
      if (!targets || (targets.webSubs.length === 0 && targets.tokens.length === 0)) continue;
      // A burst (a popular post, a busy name day) reaches the inbox in full
      // and the lock screen only so often.
      if (await rateLimited(`community-push:${row.user_id}`, 3600, PUSH_PER_HOUR)) continue;
      const words = communityPushCopy(row.kind, targetOf(row), getMessages(language.get(row.user_id)));
      await broadcast(admin, { ...words, kind: noticeName(row) }, targets);
    }
  } catch (e) {
    console.warn("[community] push not sent", e instanceof Error ? e.message : String(e));
  }
}

// ── When the night ends ─────────────────────────────────────────────────

/** One of a reader's devices with the clock it keeps, as the ten-minute run reads them (lib/push/deliver.ts). */
export type ReadersDevice = { user_id: string; timezone: string | null } & ({ web: WebSub } | { native: NativeToken });

/** What a run told of the night: devices told, pushes sent and failed, and the reads that failed. */
export type NightRun = { devices: number; sent: number; failed: number; errors: string[] };

type NightRow = PushRow & { id: string; created_at: string };

/** Every kind a device sounds for by day. */
const SOUNDS = (Object.keys(COMMUNITY_PUSH_KEYS) as CommunityPushKind[]).filter((k) => !(BELL_ONLY as readonly string[]).includes(k));

/**
 * What one device is told of its night: a single thing by its own notice,
 * which opens it, and several by one line. Three answers under one post are
 * one thing. A gift is told by itself: it waits in the reader's account, not
 * in Community.
 */
export function afterNight(rows: PushRow[], words?: Readonly<Record<string, string>>): NamedPayload[] {
  const things = [...new Map(rows.map((r) => [noticeName(r), r])).values()];
  const own = (r: PushRow) => ({ ...communityPushCopy(r.kind, targetOf(r), words), kind: noticeName(r) });
  const gift = things.find((r) => r.kind === "gift");
  const said = things.filter((r) => r.kind !== "gift");
  return [...(gift ? [own(gift)] : []), ...(said.length > 1 ? [{ ...nightPushCopy(words), kind: NIGHT_KIND }] : said.map(own))];
}

/**
 * Tell the devices whose night ends now what came in it. `waking` is those
 * devices alone, so most steps of a day ask the database nothing. Told is
 * what would have sounded by day and is still unread: a reader who looked at
 * the bell in the night, or turned Community off, hears nothing in the
 * morning.
 */
export async function sendAfterNight(admin: SupabaseClient, now: Date, waking: ReadersDevice[]): Promise<NightRun> {
  const run: NightRun = { devices: 0, sent: 0, failed: 0, errors: [] };
  if (waking.length === 0) return run;
  try {
    const since = new Date(now.getTime() - NIGHT_MAX_HOURS * 3_600_000).toISOString();
    const rows = (await pageAllIn(waking.map((d) => d.user_id), (some, from, to) =>
      admin
        .from("community_notifications")
        .select("id, user_id, kind, post_id, actor_handle, created_at")
        .in("user_id", some)
        .in("kind", SOUNDS)
        .is("read_at", null)
        .gte("created_at", since)
        .order("id")
        .range(from, to),
    )) as NightRow[];
    if (rows.length === 0) return run;
    const prefs = (await pageAllIn(rows.map((r) => r.user_id), (some, from, to) =>
      admin.from("profiles").select("id, push_community, preferred_language").in("id", some).order("id").range(from, to),
    )) as Prefs[];
    // Asked for, as by day: on only where the reader turned them on.
    const on = new Map(prefs.filter((p) => p.push_community === true).map((p) => [p.id, p]));
    for (const d of waking) {
      const reader = on.get(d.user_id);
      if (!reader) continue;
      // This device's own night: what came before it, or after, sounded as it came.
      const came = rows.filter((r) => r.user_id === d.user_id && isNight(new Date(r.created_at), d.timezone));
      if (came.length === 0) continue;
      run.devices++;
      const targets = "web" in d ? { webSubs: [d.web], tokens: [] } : { webSubs: [], tokens: [d.native] };
      for (const payload of afterNight(came, getMessages(reader.preferred_language))) {
        const r = await broadcast(admin, payload, targets);
        run.sent += r.web.sent + r.native.sent;
        run.failed += r.web.failed + r.native.failed;
      }
    }
  } catch (e) {
    run.errors.push(`after the night: ${e instanceof Error ? e.message : String(e)}`);
  }
  return run;
}

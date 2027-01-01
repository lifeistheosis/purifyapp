import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { commemorationsOn } from "@/lib/calendar/orthodox";
import { identity } from "@/lib/profile/server";
import { isColumnAbsent } from "@/lib/supabase/columnAbsent";

import { communityDay, feastThreadText, type FeastCalendar } from "./feastText";
import { dropHeldFeeds } from "./feedMemo";

// The day's feast threads: one conversation for each day's feast or saint,
// opened by @purify and pinned above the feed for that day. Made the first
// time anyone reads the feed on a new day (app/api/community/posts, after the
// response), so it needs no cron; a unique index keeps it to one however many
// servers race to open it.
//
// Two a day from 2.0 (his word of 2026-12-05), one for each calendar: the New
// Calendar's, as there has always been, and the Old Calendar's, marked
// feast_calendar = 'old' (20261205011818_feast_calendar.sql). A reader is shown
// the one for the calendar they chose (lib/community/feastText.ts,
// feastShownTo); Purify's staff see both. The builds before 2.0 are sent the
// New Calendar's alone, as before (the route's `feasts` parameter). Until that
// migration has run, the database refuses the Old Calendar's post and the day
// goes on with the New Calendar's, as before.
//
// The day is New York's, the same choice the Sunday email makes
// (lib/email/weekly.ts): one shared feed can only keep one day. When the next
// day's opens, yesterday's steps down from the top, and the feed no longer
// reads it (his word of 2026-12-05: "can you automatically delete the saint of
// the day when it goes on to the next day?", and on hiding it rather than
// deleting it, "yeah hide it off the feed"). It is not deleted: readers'
// replies live under it, and a notice about one still opens it (`?post=`).

/** The official account the thread is opened by. */
export const OFFICIAL_HANDLE = "purify";

/** The day this server last saw both threads for, so most reads skip the check. */
let confirmed: string | null = null;

type Official = { id: string; handle: string | null; display_name: string | null; avatar_url?: string | null };

export async function ensureFeastThread(admin: SupabaseClient, now: Date = new Date()): Promise<void> {
  const day = communityDay(now);
  if (confirmed === day) return;
  try {
    const { data: existing, error } = await admin.from("community_posts").select("id").eq("feast_day", day).limit(1);
    if (error) {
      // Before 20261005 there is no feast_day. Stop asking until tomorrow.
      if (isColumnAbsent(error)) confirmed = day;
      else console.warn("[community] feast thread check failed", error.message);
      return;
    }
    const needNew = !existing || existing.length === 0;
    const needOld = await oldCalendarMissing(admin, day);
    if (needNew || needOld) {
      const { data: official } = await admin
        .from("profiles")
        .select("id, handle, display_name, avatar_url")
        .eq("handle", OFFICIAL_HANDLE)
        .maybeSingle();
      if (!official) {
        confirmed = day;
        return;
      }
      const who = await identity(admin, official as Official);
      // The New Calendar's first: its failure (other than a race) is tried again on the next read.
      if (needNew && !(await openFeastPost(admin, { day, calendar: "new", userId: (official as Official).id, name: who.name, now }))) return;
      // The Old Calendar's: its failure never holds the New Calendar's day.
      if (needOld) await openFeastPost(admin, { day, calendar: "old", userId: (official as Official).id, name: who.name, now });
    }
    // Yesterday's threads step down from the top; the feed reads only today's.
    await admin
      .from("community_posts")
      .update({ pinned_at: null, pinned_by: null })
      .lt("feast_day", day)
      .not("pinned_at", "is", null);
    confirmed = day;
  } catch (e) {
    console.warn("[community] feast thread failed", e instanceof Error ? e.message : String(e));
  }
}

/**
 * Whether today has no Old Calendar thread yet. False while the column for it is absent (the
 * migration has not run), so nothing is opened that the database would refuse.
 */
async function oldCalendarMissing(admin: SupabaseClient, day: string): Promise<boolean> {
  const { data, error } = await admin
    .from("community_posts")
    .select("id")
    .eq("feast_day", day)
    .eq("feast_calendar", "old")
    .limit(1);
  if (error) return false;
  return !data || data.length === 0;
}

/**
 * Opens one calendar's thread for the day: its feast if it has one, else its first saint, by
 * that calendar's own reckoning (the Old Calendar's day is the civil date thirteen days on, as
 * Today reads it). True when the thread stands (opened here, or by another server a moment ago),
 * or when the day names nobody.
 */
async function openFeastPost(
  admin: SupabaseClient,
  o: { day: string; calendar: FeastCalendar; userId: string; name: string; now: Date },
): Promise<boolean> {
  const [y, m, d] = o.day.split("-").map(Number);
  const all = commemorationsOn(new Date(Date.UTC(y, m - 1, d, 12)), o.calendar);
  const headline = all.find((c) => c.kind === "feast") ?? all[0];
  if (!headline) return true;
  const text = feastThreadText(headline);
  const { error } = await admin.from("community_posts").insert({
    user_id: o.userId,
    kind: "discussion",
    category: "feast",
    feast_day: o.day,
    feast_slug: text.slug,
    title: text.title,
    body: text.body,
    author_name: o.name,
    // The picture comes from the profile, by trigger (20261003).
    author_avatar: null,
    pinned_at: o.now.toISOString(),
    // Not an admin's address: the thread pinned itself.
    pinned_by: "feast-thread",
    // The New Calendar's is written as it always was, so a database before the column takes it;
    // there the column's default names it.
    ...(o.calendar === "old" ? { feast_calendar: "old" } : {}),
  });
  // 23505: another server opened it a moment ago, which is the same thing.
  if (error && error.code !== "23505") {
    console.warn(`[community] feast thread (${o.calendar}) not opened`, error.message);
    return false;
  }
  dropHeldFeeds();
  return true;
}

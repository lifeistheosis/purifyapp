import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import { createTrafficSeries, type DayPoint } from "./trafficSeries";

/**
 * The days analytics_daily_buckets counts, kept once per server for every
 * reader of them (the owner's word, 2026-11-29, on Supabase's Disk IO
 * warning: "let's fix it").
 *
 * WHY. pg_stat_statements on production, 2026-11-29: analytics_daily_buckets
 * was the database's heaviest statement by far, 12,924 calls at 957 ms each
 * on average and about 85% of every block read from disk. The function
 * counts every page view from its window's first day to now, each time it is
 * called. Traffic has kept its days since 2026-11-04 (lib/admin/trafficSeries.ts),
 * but Goals (from 2026-11-24, polled every five minutes while open) and the
 * goal email behind the ten minute heartbeat (app/api/cron/hourly-goals)
 * asked it afresh for their whole window, up to 800 days, and the owner's
 * digest for 28.
 *
 * WHAT THIS DOES. One memory of days for the whole server, Traffic's own: a
 * day that is over is counted once and kept, the day still running is
 * counted again at most every half minute, and a window that ends yesterday
 * (Goals', the digest's) needs no count at all once its days are held. The
 * first reader after the server starts counts the window once, as every
 * reader used to; the numbers are the same function's numbers, read less
 * often.
 *
 * Every reader here asks for whole UTC days. Goals and the digest used to
 * ask from a moment `days` ago, so their first day held only the hours after
 * that moment; it now holds the whole day. Neither shows its first day on its
 * own: Goals starts eight days before the first kept event, and the digest's
 * first day is the oldest of the 28 it looks through for a change.
 *
 * The owner's brief and the weekly letter (lib/admin/briefFigures.ts,
 * lib/admin/weeklyLetter.ts) read it too, from 2026-11-30: their days are all
 * over, so a server that has counted them does not count them again. No
 * reader asks the function itself any more.
 */

type Row = { day: string; visitors: number | string; views: number | string; signups: number | string };

async function countDays(sinceIso: string, days: number): Promise<DayPoint[]> {
  const { data, error } = await createAdminClient().rpc("analytics_daily_buckets", {
    p_since: sinceIso,
    p_days: days,
  });
  if (error) throw new Error(error.message ?? "aggregation failed");
  return ((data ?? []) as Row[]).map(
    (r): DayPoint => ({
      // The RPC returns Postgres `date`, which serializes to "YYYY-MM-DD".
      date: String(r.day).slice(0, 10),
      // Postgres `bigint` arrives as a string in the supabase-js JSON;
      // coerce defensively so no reader gets strings for numbers.
      visitors: Number(r.visitors) || 0,
      views: Number(r.views) || 0,
      signups: Number(r.signups) || 0,
    }),
  );
}

/** The one memory: Traffic reads its windows from it (`series`), the others theirs (`readDayRows`). */
export const dayCounts = createTrafficSeries(countDays);

/** One day, in the function's own row shape, with numbers for numbers. */
export type DayRow = { day: string; visitors: number; views: number; signups: number };

/** `days` whole UTC days from `firstDay` (YYYY-MM-DD), oldest first. Throws when they cannot be counted. */
export async function readDayRows(firstDay: string, days: number): Promise<DayRow[]> {
  const { points } = await dayCounts.range(firstDay, days);
  return points.map((p) => ({ day: p.date, visitors: p.visitors, views: p.views, signups: p.signups }));
}

# Supabase's Disk IO warning (2026-11-29)

His word, 2026-11-29, with Supabase's warning that the project was using up its Disk IO budget: "let's fix it". Then, on holding the second fix until the first is measured: "recommended yes".

## Where the reads came from

He ran this in the SQL editor and pasted the answer:

```sql
select round(total_exec_time::numeric / 1000, 1) as total_seconds,
       calls,
       round(mean_exec_time::numeric, 1) as avg_ms,
       shared_blks_read + temp_blks_read + temp_blks_written as disk_blocks,
       left(regexp_replace(query, '\s+', ' ', 'g'), 140) as query
from pg_stat_statements
order by disk_blocks desc
limit 15;
```

The baseline, 2026-11-29:

| Statement | Calls | Total seconds | Average ms | Disk blocks |
| --- | --- | --- | --- | --- |
| `analytics_daily_buckets(p_since, p_days)` | 12,924 | 12,369.7 | 957 | 10,576,099 (about 85% of all) |
| PostgREST's schema read (Supabase's own) | 629 | | | about 1.2 million |

`analytics_daily_buckets` counts every page view from its window's first day to now on each call (`20260608000000_analytics_daily_buckets.sql`: `where ts >= p_since`, no upper bound). Traffic had kept its days since 2026-11-04 (`lib/admin/trafficSeries.ts`), but the goal email behind the ten minute heartbeat (`app/api/cron/hourly-goals`, from 2026-11-24) read every goal, and so up to 800 days of counts, on every run, before it looked at his switch; Goals itself asked for the same every five minutes while open, and the owner's digest for 28 days.

## Fix 1: count a day once (code only; branch `0bbe4716`, main `b0423991`)

- `lib/admin/dayCounts.server.ts`: one memory of days for the server, shared by Traffic, Goals, the goal email and the digest. A day that is over is counted once and kept; the day still running is counted again at most every half minute; a window ending yesterday (Goals', the digest's) asks nothing once its days are held. The first reader after each deploy counts its window once.
- `sendGoalMail` reads his switch first (one row), and the goals at most once an hour.
- The same numbers. Goals' and the digest's oldest day is now a whole day instead of part of one.
- Checked on the live site: the owner report's 28 days came back whole (2026-11-01 to 2026-11-28).
- Left as they were: the owner's brief (daily) and the weekly letter (weekly), a fortnight each.

## Measuring it (in 2 or 3 days)

He runs the same query again. The counters add up from the last reset, so the change is the difference from the baseline above:

- **disk_blocks** for `analytics_daily_buckets` should barely grow: one full count per deploy, and the day still running read through the `ts` index.
- **New average**: (total seconds now minus 12,369.7) divided by (calls now minus 12,924). It should be far under 957 ms.
- **Calls** alone can still climb: the day still running is counted on each read, which is cheap.

Supabase's Disk IO graph should fall from the deploy on.

## Fix 2: kept daily totals (on hold)

Only if the numbers above stay heavy. `analytics_daily_buckets` would take the days that are over from a kept table (as `analytics_daily_counts` already does for Engagement and Content, `20261009000000_analytics_daily.sql`) and count only the days still running. It is a production schema change: the SQL is written to run twice and waits for his yes before it reaches main.

# Cost and safety, before 2.0 (2026-11-30)

His word, 2026-11-30: "The cost and safety stuff, you can do that stuff, send me the SQLs." From `docs/plans/v2.0/suggestions.md`, items 23 and 41.

## Cost: the last repeated counts of the heaviest statement (item 23)

`analytics_daily_buckets` was the database's heaviest statement (pg_stat_statements, 2026-11-29: 12,924 calls at 957 ms each, about 85% of every block read from disk; `docs/plans/v2.0/disk-io.md`). Traffic, Goals, the goal email and the owner's digest already read the server's one memory of days (`lib/admin/dayCounts.server.ts`). **Done:** the morning brief (`lib/admin/briefFigures.ts`) and the Monday letter (`lib/admin/weeklyLetter.ts`) read it too. Their days are all over, so a server that holds them does not count them again. No reader asks the function itself any more; `lib/admin/__tests__/dayCountsReaders.test.ts` holds all six to it.

Also: the Plus for life quote (`app/api/plus-life`), which every visit to the pricing page asks, answers "closed" at once, with no sign-in read and no database read, until it opens.

Still his: the measurement on 2 or 3 December (the same pg_stat_statements query), and the Supabase decision before its grace period ends on 11 December.

## Safety: what is new since 1.9 (item 41)

Read against the store builds' commit (`6700c2e6`, `data/release/live-apps.json`).

| What | Checked | Found |
|---|---|---|
| 13 new API routes | A gate (admin, owner, signed-in or a cron key), a rate limit where the public can call, input checked with zod where a body is read | All gated or public by design. Admin and owner routes take no rate limit, as every admin route does. The two picture and form routes check type and size. |
| 3 new tables (`gift_cards`, `plus_lifetime`, `founding_places`) | Row level security on, policies dropped before made, the server alone writes | All on. `plus_lifetime` lets a member read their own row; `founding_places` is closed to readers entirely; walked on a local Postgres 16 as `anon` and `authenticated` (2026-11-30). |
| New functions | No security definer function callable by `anon` or `authenticated` without a written reason | None. `lib/security/__tests__/functionGrants.test.ts` replays the folder and passes. |
| The new picture bucket (What's new) | Public read only, writes through the admin route | As intended. |
| Secrets in files | Keys, tokens and service keys in the code | None. The only "keys" are fake ones in tests (`sk_live_abc`, `sk_live_123`). |

# Migrations: what a merge does, and how to check

The short rules are in `.claude/rules/data.md`. This page keeps the commands, and how each rule was learned, moved whole
from `AGENTS.md` on 2026-12-25.

## What merging does

- **Merging a migration to `main` runs it against production. That became true on 2026-10-03 and was not true before.** A Supabase GitHub integration is wired to project avbqyvjgcrucjwevwixt and runs on every push to `main`. It shows on the commit as the "Supabase Preview" check; on a pull request the same check reports `skipping`, which is the preview branch declining. The run lists `supabase/migrations/` by filename, takes the leading digits of each name as that file's version, skips every version already in `supabase_migrations.schema_migrations`, and runs the rest in order, each file in one transaction that ends by recording its version. The first file that fails stops the run, and nothing after it is applied. From 2026-07-04 to 2026-10-03 no run succeeded: the folder was named by date, two files were dated `20260527`, and recording the second hit that table's primary key, so 257 of the 258 runs on `main` in that time failed at that one file. No merge applied anything; what reached production was run by hand in the SQL editor, which is what the migration headers record. (This bullet once said "the merge is the apply", on the strength of a function answering on production minutes after a merge on 2026-08-12. The integration's run on that merge, `6446b6db`, failed like every other.) On 2026-10-03 the files were renamed to unique versions, the owner rewrote the history table to match, and the run on `040681fa` was the first ever to succeed. Three rules follow, and all three are new:

  - Treat opening a PR that touches `supabase/migrations/` as proposing a production schema change, and get the owner's sign-off on the SQL before the merge, not after.
  - Never edit the SQL of a migration that has reached `main`. Its version is recorded and it will not run again, so the edit never reaches production and the file stops describing what production has. Write a new file.
  - Write every file so that it can run twice. The owner may run it by hand before the merge runs it again, and a file that fails on its second run stops the integration for every file after it. Six of the old files could not (`create policy` with no `drop policy if exists` ahead of it).

  The check can break again, so read it instead of assuming:

  ```
  gh api repos/lifeistheosis/purifyapp/commits/<sha>/check-runs \
    --jq '.check_runs[] | select(.name == "Supabase Preview") | .conclusion, .output.summary'
  ```

  `success` means that push applied every file newer than the history. `failure` means the run stopped part way, and the file it stopped on and everything after it were not applied, whatever the diff held; the summary gives the error and the statement, not the file's name. While it is failing, a migration reaches production only when the owner runs it by hand, and its header should say so. You cannot run ad-hoc SQL against production yourself, so every schema change goes in a migration file. The record of the repair is `docs/audit/findings.yaml` F-28 and the 2026-10-03 addendum of `docs/audit/continuation-ledger.md`.

## Naming

- **Name a migration `<YYYYMMDDHHMMSS>_<name>.sql` and make it sort last.** Fourteen digits from the current UTC time (`date -u +%Y%m%d%H%M%S`), shared with no other file, and later than every file already in the folder: a file that sorts before the newest recorded version can be refused as out of order. One eight-digit prefix among fourteen-digit ones can stop every run after it too, because the folder is listed by name and the history by version, and those two orders agree only while every version is the same width. `lib/supabase/__tests__/migrationVersions.test.ts` refuses a shared or misshapen version. The 83 files that were in the folder on 2026-10-03 kept their date and gained `HHMMSS` in their old order, so a date in a comment such as `(20261005)` still leads to its file; only `admin_extensions` moved, from `20260528` to the end of `20260529`, because it alters a table that the 29th creates and could not run on an empty database where it stood.

## A new table names the server's rights

Since October 30, 2026 Supabase gives a new table in `public` to nobody, our own server included (`service_role`), unless its SQL says so (https://supabase.com/changelog/45329, read 2026-12-26). A table that forgets it answers the server with 42501, permission denied. Tables made before keep their rights, and on this project a new one still got them by itself on 2026-12-16. So every file with a `create table` in `public` ends with `grant select, insert, update, delete on public.<table> to service_role;`, and what `anon` and `authenticated` may do is written out beside its policies. Worked through, with its proof: `docs/plans/v2.1/leaderboard/recording.sql` and `prove.sh`. No test refuses a file without it yet: it comes with that recording, after 2.1.

## Never infer that a file ran

- **The folder is not uniformly applied, so never infer state from the file existing.** Verified 2026-08-12: `20260801000000_community_notifications.sql` and `20260802000100_revoke_public_user_id.sql` had been on `main` for over a week without being applied, while everything around them by date had been. **`20260802000100_revoke_public_user_id.sql` was applied by hand on 2026-08-12 and its own header records that**, after the original four REVOKE lines turned out to run and do nothing silently, which is why that file was rewritten. This paragraph described it as a live hole for longer than it was one; treat the migration headers as the record and this file as commentary. Probed 2026-10-02: `20260527000100_profiles_calendar_matrix.sql`, the file every run died on, and `20260801000000_community_notifications.sql` had never been applied at all, after four and two months on `main`. And being recorded is not the same as having run: the 2026-10-03 repair wrote all 83 files into the history, the calendar matrix file among them, while its `profiles.calendar_tradition` column did not exist. It exists now only because the owner ran that file by hand later the same day. Probe before you claim, in either direction:

  ```
  curl -s -o /dev/null -w "%{http_code}\n" \
    "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/<table>?select=<column>&limit=1" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY"
  ```

  404 means the relation is absent. 200 on a column a migration was supposed to revoke means the revoke has not run. Test a column revoke against a table that HAS rows, or an empty result will read as success either way. For everything at once, the owner runs `supabase/catalog-dump.sql` in the SQL editor: one read-only query that returns the migration history and the name of every table, column, function, policy, trigger, index and constraint in `public`, in a single cell.

## The SQL he reads

- Copy-pasteable SQL for the owner is what runs a migration whenever the integration's check is red, and the record of what was signed off when it is green. Produce it either way.

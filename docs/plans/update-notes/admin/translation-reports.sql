-- "Report a translation" (N81). Ven's Yes of January 1, 2027, 15:55 UTC, is to
-- the plan (report-a-translation.md).
--
-- NOT SIGNED OFF YET. This SQL waits for his typed yes in the chat. Then it
-- goes to supabase/migrations/ under that day's own time, and the push to main
-- runs it. Nobody pastes it by hand.
--
-- Written to run twice: every statement is "if not exists", or the same again.
--
-- WHY. No record says that a native speaker has read our translations, in any
-- language, so the first to tell us of a bad line will be a reader.
--
-- WHAT IS KEPT: the day, the language, the page, the words that are wrong, and
-- what they should say if the reader knows it. Never who sent them: no
-- account, name, email or address. An email address or a phone number in the
-- words is taken out before they are kept (lib/i18n/translationReport.ts).
--
-- FOR HOW LONG: 180 days, then the daily job deletes them (lib/ops/prune.ts).
--
-- WHO CAN READ OR WRITE IT: our own server alone. Row level security is on
-- with no policy, so no reader, signed in or not, can do either.
--
-- TO TAKE IT BACK: drop table if exists public.translation_reports;
--
-- After it has run (200 with an empty list means it is there):
--   curl -s -o /dev/null -w "%{http_code}\n" \
--     "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/translation_reports?select=id&limit=1" \
--     -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY"

create table if not exists public.translation_reports (
  id bigint generated always as identity primary key,
  -- The day, not the time.
  day date not null default current_date,
  -- The language of the page: "de", "fil".
  locale text not null check (char_length(locale) between 2 and 12),
  -- The page: "/prayers/morning". Never the part of an address that names a reader.
  page text not null check (char_length(page) between 1 and 200),
  words text not null check (char_length(words) between 1 and 300),
  should_say text check (should_say is null or char_length(should_say) between 1 and 300)
);

create index if not exists translation_reports_day_idx on public.translation_reports (day desc);

alter table public.translation_reports enable row level security;

-- No policy of any kind, on purpose: our server alone.

comment on table public.translation_reports is
  'Translations readers reported (N81): the day, the language, the page, the words, and what they should say; never who sent them. Kept 180 days. Our server alone.';

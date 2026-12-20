-- Taps on our own tagged links (his word, 2026-12-19: "yes to counting taps", docs/overseer-log.md 19:56; the record
-- is docs/plans/v2.1/release-email-tag/). One count for each email's link tag (the mailing that carried the link,
-- lib/analytics/tag.ts), each page it opened and each UTC day. It counts taps, never readers: no account, session,
-- device or address is kept, and nothing joins a count to a visit. Written only by the service role
-- (app/api/track/tap/route.ts) through count_link_tap; read by the admin's Mailings
-- (app/api/admin/email/tracking/route.ts). Safe to run twice.
-- His yes to this SQL, the privacy page's words and the Mailings card: 2026-12-20, 01:38 UTC, "yes to the email tap
-- counter", typed in the overseer's chat (docs/overseer-log.md).

create table if not exists public.link_taps (
  tag  text    not null check (tag ~ '^[a-z0-9]([a-z0-9._-]{0,38}[a-z0-9])?$'),
  path text    not null check (path ~ '^/' and length(path) <= 200),
  day  date    not null,
  taps integer not null default 0 check (taps >= 0),
  primary key (tag, path, day)
);

comment on table public.link_taps is
  'Taps on the links in our emails: per email''s link tag, page and UTC day. Counts only, never a reader.';

-- No policy: only the service role reads or writes it.
alter table public.link_taps enable row level security;
revoke all on table public.link_taps from anon, authenticated;

create or replace function public.count_link_tap(p_tag text, p_path text)
returns void language sql security definer set search_path = public as $$
  insert into public.link_taps (tag, path, day, taps)
  values (p_tag, p_path, (now() at time zone 'utc')::date, 1)
  on conflict (tag, path, day) do update set taps = public.link_taps.taps + 1;
$$;

revoke execute on function public.count_link_tap(text, text) from public;
revoke execute on function public.count_link_tap(text, text) from anon;
revoke execute on function public.count_link_tap(text, text) from authenticated;
grant execute on function public.count_link_tap(text, text) to service_role;

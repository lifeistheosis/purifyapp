-- Feasts and fasts, the sixth switch (N55). Ven's Yes to the switch itself: January 1, 2027, 15:54 UTC.
--
-- NOT SIGNED, AND NOT RUN. This file lies under docs/ on purpose: in supabase/migrations/ it would run on production
-- with the next push to main. It goes there, under a fresh time, only at Ven's typed yes to this SQL.
--
-- ASK FOR IT ONLY IF THE PHONE DOES NOT REMIND BY ITSELF (the-phone-reminds.md). A phone that reminds by itself works
-- out each day from the calendar it already holds, and then nothing here is needed for the apps.
--
-- WHAT IT ADDS. One column on each of the two tables that hold a reader's devices. It says both things at once: that
-- this device asked to be told of the feasts and fasts, and by which calendar. Empty means it did not ask, as an empty
-- morning_time means no morning reminder (20260531000000_push_subscriptions.sql).
--
--   new      the New (Revised Julian) Calendar
--   old      the Old (Julian) Calendar: the fixed feasts come thirteen days later
--   western  the New Calendar with the Western Pascha: the Orthodox Church of Finland alone
--
-- WHY THE CALENDAR, AND NOT A PLAIN YES. Our server has no other way to know a reader's day: the calendar is kept on
-- the device, and the privacy page says so ("Your calendar style stays on this device"). So that sentence changes with
-- this file, in English and in German, at his word. Both changes stand in feasts-and-fasts.md.
--
-- WHO CAN READ AND WRITE IT. Nobody new. The rows keep the rules they have: a reader sees their own and no one else's,
-- and a browser's row is written by our server alone (20261010000000_push_subscriptions_server_writes.sql).
--
-- THE APPS IN READERS' HANDS. They neither read nor send it: their rows stay empty, which is off.
--
-- Safe to run twice: a column that is there is left as it is. No row is written. Tried on a copy of the two tables on
-- January 1, 2027: run twice, the rows from before stay and are off, a word that is no calendar is refused, and no
-- reader sees another's.

alter table public.push_subscriptions
  add column if not exists feasts_calendar text check (feasts_calendar in ('new', 'old', 'western'));

alter table public.device_push_tokens
  add column if not exists feasts_calendar text check (feasts_calendar in ('new', 'old', 'western'));

comment on column public.push_subscriptions.feasts_calendar is
  'This browser asked to be told of the feasts and fasts, by this calendar. Empty: it did not ask.';
comment on column public.device_push_tokens.feasts_calendar is
  'This phone asked to be told of the feasts and fasts, by this calendar. Empty: it did not ask.';

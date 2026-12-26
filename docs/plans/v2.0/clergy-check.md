# Priests verified by a church email and the directories (2.0)

His words, 2026-11-29: "we need more ways to verify if they are a preist. we need a newe system to incorporate in our onboarding verification (maybe verified preist email verification or something) and a way to verify existing requested users (some type of notification they see in their notification bar)". His pick of the ways put to him: **"Church email + directory check"**. Seven readers are waiting for the seal today (admin, Readers, Marks: the clergy seal).

Plan only. Nothing is built until his yes on this page and on its SQL.

## Today

A priest or deacon answers the welcome questions (rank, country, jurisdiction, and in the United States a parish); the answers go to `clergy_verifications` as a request (`lib/onboarding/clergyRequest.ts`, `app/api/profile/clergy`), and the team verifies or declines it by hand in admin, with nothing to go on but those words.

## The check, in two parts

1. **A church email, proven.** The reader gives an address at their parish or jurisdiction (fr.john@stnicholas.org, someone@goarch.org); Purify sends a six-digit code there; they type it back. That proves they hold the address, not only that they know it. Free mail (Gmail, Outlook, iCloud, Yahoo, Proton and the like) is not taken as a church address; a priest without a church address goes on to the second part alone.
2. **The directories, read by the team.** Beside each request, admin shows the request's name, parish and jurisdiction with ready searches of the public clergy and parish directories of the jurisdictions in the United States (the Assembly's members: OCA, the Greek Orthodox Archdiocese, the Antiochian Archdiocese, ROCOR, the Serbian, Romanian, Bulgarian and Carpatho-Russian dioceses, and others as named), and abroad the national Church's own. The team opens one, finds the priest or doesn't, and records the page as the evidence. No page is read by a machine: directories sit behind bot walls and their terms, and a wrong match would be worse than none.

**The seal** is still the team's word, now with the two facts in front of them: the church address proven (and its domain), and the directory page found. Either is enough to verify with a good conscience; neither is a reason to look harder.

## The seven waiting, and everyone after

- In the bell, under From Purify (`lib/notifications/`, "One bell for everything"): "Finish your clergy check: confirm your church email", opening the profile's clergy card at the new step. Sent once to each request still open, and to every request from now on that has neither part.
- In the welcome questions, after the parish: the church email step, skippable ("I have no church email address").

## What it needs

**One migration, for his yes** (`supabase/migrations/<stamp>_clergy_church_email.sql`, every statement able to run twice):

```sql
alter table public.clergy_verifications
  add column if not exists church_email text check (church_email is null or char_length(church_email) <= 254),
  add column if not exists church_email_verified_at timestamptz,
  add column if not exists directory_url text check (directory_url is null or char_length(directory_url) <= 500),
  add column if not exists directory_checked_at timestamptz,
  add column if not exists directory_checked_by text;

create table if not exists public.clergy_email_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null check (char_length(email) <= 254),
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  sent_at timestamptz not null default now()
);
alter table public.clergy_email_codes enable row level security;
revoke all on public.clergy_email_codes from anon, authenticated;
```

The reader reads their own row as today (self-read), so they see the address they gave; the codes table is the service role's alone, and a code is kept hashed, for 15 minutes, 5 tries.

**Routes:** send a code (rate-limited per reader and per address, free mail refused), check a code; admin records the directory page. **Screens:** the welcome step and the profile card (drawn from their own components, checkMock, his yes), and admin's request row. **Tests** for each, and the route held to the apps' contract (`scripts/apps-compat.mjs`).

## Risks, named

- **Privacy:** a church address is new personal data. The privacy page needs a line saying it is asked of clergy only, used for this check and for nothing else, and how to have it removed. That line is legal wording: his.
- **Spoofing:** a code proves the address, not the man; a parish's shared inbox could be read by a layman. The directory check is the second fact, and the team's word stays the seal.
- **Mail:** a code to an address we have never written to can land in spam; the screen says to look there, and a resend waits a minute.

## Cost

About 6 to 9 hours, roughly $15 to $25 of usage, after his yes on this page and the SQL. The screens come to him as stills first.

## His word of 2026-12-23, and what it adds

"We also need a better way to check if someone is actually a priest also. Can you mark that down? Maybe add that to like the notification, you know, verify your priesthood, etc." Nothing above was built by then. It comes right after the harness (`docs/plans/after-upgrade.md`), at his go.

Put to him by the overseer, and his yes the same day ("Yeah, I think these are all good"):

- **The gap in the plan above.** It lets the directory page be enough alone. A directory proves that the priest exists, not that the reader asking is that priest: anyone can copy a name from it.
- **So two things are proven, always.** The priest is real: the name stands in the official directory of a Church on Purify's own list. And it is really them: the code sent to the church email, or, without one, the parish's own word, asked through the contact details the directory gives and never through the ones in the request.
- **The bell** says it in his words, "Verify your priesthood", to every reader with an open request, with one button to finish.
- **Checked again every year**, and the seal comes off if their Church suspends them.
- **No photo of an identity document or an ordination paper is asked for:** easy to fake, and a risk to keep.

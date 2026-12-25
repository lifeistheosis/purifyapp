---
paths:
  - "supabase/**"
  - "app/api/**"
  - "lib/supabase/**"
  - "lib/shop/**"
  - "lib/billing/**"
  - "lib/entitlements/**"
  - "lib/premium/**"
  - "lib/gifts/**"
---

# Data and money

Read `docs/audit/findings.yaml` before touching billing, a webhook, cancelling or CI, and update it after. Anything marked `requires-*` there is his to decide.

## Money and data safeguards

- A client sends product slugs and quantities only. The server prices everything (`lib/shop/checkout.ts`) and never trusts a subtotal, a price or an entitlement from a client.
- Entitlements are written by the service role alone, through `upsert_entitlement`. A reader can only read their own row.
- A privileged write goes through an API route: zod, a rate limit, then the service role. RLS proves who owns what a reader reads.
- The checkout's `termsAccepted: true` is required by the schema and stays.

## Migrations

**Merging a migration to `main` runs it on production.** So:

- Get his yes on the SQL before the merge, not after, and give him the SQL to read. No chat runs SQL on production by hand: it goes as a migration at his yes, or he pastes it himself.
- Never edit a file that has reached `main`: it will not run again. Write a new one.
- Write each file so it can run twice (`drop policy if exists` before `create policy`). One that fails on a second run stops every file after it.
- Name it `<UTC time from date -u +%Y%m%d%H%M%S>_<name>.sql`, later than every file in the folder. `migrationVersions.test.ts` checks this.
- After the push, read the commit's "Supabase Preview" check. `failure` means it stopped part way, and nothing after that file was applied.
- A file in the folder is no proof that it ran, and a row in the history is not either. Probe the table or column before saying so. The commands, and how each of these was learned: `docs/DATABASE.md`.

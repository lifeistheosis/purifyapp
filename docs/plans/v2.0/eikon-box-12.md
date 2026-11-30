# Pro's EIKON Box: twelve a year, sent, not claimed (2.0, for his yes)

His words, 2026-11-30: "for pro users, they get 12 boxes in total for their whole year. But the standard would be 1 box per month, but some users, right, their boxes may get delayed, or not even delayed, it might get packaged with their next box ... include this in the terms of service. And yes, if needed, send out when version 2.0 drops that there's new terms." Asked whether boxes stay claimed in the app or are sent, his pick: **"12 guaranteed, sent"**.

Status: plan only. Nothing changes until his yes on the wording, the build and its SQL.

## What changes

Today (`components/legal/TermsText.tsx`, Purify Pro): each month a box is opened, a Pro member claims it in the app inside a window, and a box not claimed in time is lost; "we may cancel a drop before it ships". From 2.0: every month of Pro brings a box, sent to the address saved on the account, with nothing to claim; a box may ship late or two together; a box owed is never lost.

## The terms, drafted (his yes on the words)

Replacing the EIKON Box paragraph:

> Purify Pro includes the EIKON Box: one box for each month you are a Pro member, twelve for a year of Pro. Boxes are sent to the shipping address saved in your account; there is nothing to claim. We aim to send one box each month. A box may ship later than its month, or two months' boxes may come together in one package, and a package that holds two boxes counts as both. If no address is saved when a month's box is sent, that box waits and ships with your next one once you add an address. Contents are a curated selection that varies month to month; no specific item is promised. A box owed for a month you paid for is still sent if your subscription ends before it ships. We ship to United States addresses at present, and you are responsible for the accuracy of the address you give us. If a box comes back to us as undeliverable we will write to the email on your account; we may reship once at our discretion, and we are not obliged to reship a second time. Boxes are not refunded or exchanged for cash or credit.

In Billing, cancellation, and refunds, the box clause becomes:

> canceling Pro ends new boxes once your paid period ends; a box owed for a month you paid for will still be sent, and a box already shipped is not refundable.

The same change in the pricing page's Pro note (`lib/premium/plans.ts`, `proNote`, in its three languages) and the box's line on the Plus and Pro page ("you claim yours in the app" goes).

## The build (ours, at his yes)

1. **One database change, for his sign-off** (written to run twice): when a drop opens, a box is made for every active Pro member with a saved address; a member with none is owed it, and their owed boxes are made, to ship together, the moment they save an address. Built on the tables there are (`eikon_drops`, `eikon_drop_claims`, `member_addresses`).
2. **The EIKON Box screen** says where the next box ships and offers Change; the Claim button goes.
3. **The phones on 1.9 keep working.** Their Claim button meets a box already made, and `claim_eikon_box` answers "already", which they show as claimed (`supabase/migrations/20260731000000_eikon_box.sql`). Checked against the store builds before main moves (his crucial rule).
4. **Admin, EIKON Box:** the shipping list is every box made, with the members who have no address listed apart, so they can be asked.
5. **A note in the bell** to a Pro member with no address: add one, so the box can ship.
6. Tests that fail on the claim model, and a walk on the export.

## The notice when 2.0 drops

- `TERMS_VERSION` moves to the drop's day, and the terms' effective date with it; the next sign-in records each reader's acceptance of the new version (`lib/legal/serverAcceptance.ts`), as now.
- What's New says the terms changed, as section 15 of the terms promises.
- An email to Pro members, the readers it touches, and the same in the bell.
- On main only on drop day, so the terms and the way the boxes work change together.

## Risks, named

- **Cost:** no box is forfeited any more, so every Pro member costs every box. Each box stays inside the budget band per member (`lib/premium/boxBudget.ts`: 20% to 35% of what a member's month brings in after the store's cut), which already counts twelve boxes for a yearly member.
- **The date:** this is new scope in a release whose date is its biggest lever. About a day of work and one export run; it must be done before the terms take effect, so with 2.0.
- **Legal:** terms are his to accept. A lawyer's read is optional for a change this size.

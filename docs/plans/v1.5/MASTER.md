# v1.5 programme: the board

Owner: Edgar. Started 2026-10-02 from `main` at b9dc3004, every branch with
work not yet on main, and the docs, the way the 1.4 board was kept
(`docs/plans/v1.4/MASTER.md`). One list, so nothing is in two heads.
Tiers: 🤫 silent (admin, plumbing, no note), 📝 soft (readers see it, gets a
note line), 🚀 hard (the drop: versions, gates, store builds).

What has already landed is in **[since-1.4.md](since-1.4.md)**, filed under
the six categories of `docs/UPDATE-HIERARCHY.md`. That file is the note's
raw material; this one is the plan.

## Where 1.5 stands, 2026-10-02

- **1.4 shipped on 2026-09-27** (the note, 76c32e26). Every version
  identifier still says 1.4.
- **40 commits on main since.** The website deploys from main, so all of it
  is live on purifyapp.net. The phone and iPad apps get none of it until the
  1.5 store builds, apart from what runs on the server (prices, the feed,
  emails, avatars). The 1.4 builds ran green in Actions on 09-27 ("Android
  build" at 381f4643, "iOS build (signed)" at 4216d623); whether each store
  approved and serves them is not recorded (row 25).
- **Not cut.** No 1.5 note, no checklist, no version bump.
- **Every migration this cycle is live, all applied by hand.** The Kitchen
  (09-28), ambassadors and cart notes (09-30), profiles and badges (live:
  every post in the public feed carries a handle, probed 10-02), shop offers
  (10-02). The integration that should apply them on merge fails on every
  push (row 28).

## The board

| # | Item | Tier | State |
|---|---|---|---|
| | **On main, live on the web, apps with 1.5** | | |
| 1 | Walking with Job, all 42 chapters | 📝 | Live on the web since 09-29. |
| 2 | Old Testament Greek: the Septuagint interlinear, words linked to the English | 📝 | Live. 805 of 1,048 chapters pair. |
| 3 | Plus study tools: cross-references, the journal, reading plans, the Greek word study | 📝 | Live. |
| 4 | Premium redrawn in antique gold, Plus shown locked | 📝 | Live. |
| 5 | The adaptive first run (onboarding) | 📝 | Live on the web; the apps' Day 1 card comes with 1.5. |
| 6 | Motion, one rule per platform | 📝 | Live on the web; the phone-app rule comes with 1.5. |
| 7 | Every sheet follows the finger, the backdrop blurs in | 📝 | Live. |
| 8 | Saved, Your reading and the Florilegium, redrawn | 📝 | Live. |
| 9 | Saints filters on one line, the century timeline; St. Arsenius's icon | 📝 | Live. |
| 10 | The Kitchen: recipe catalogue, photos, reviews | 📝 | Live. |
| 11 | Community profiles, badges, Plus profile looks | 📝 | Live, probed 10-02. |
| 12 | Shop: redesign, EIKON boutique, the set at 15%, 10% from three pieces, the cart ladder, feast drops, offers beside an order | 📝 | Live; set and multi-buy verified 10-02. |
| 13 | Ambassador program | 📝 | Live, invite only. Monthly payouts off until switched on. |
| 14 | Cart notes (two emails) | 📝 | Gated: off until switched on in Admin, Revenue. Not readable from the repo. |
| 15 | Mobile website sends phones to the app; phone front page; one top bar | 📝 | Live, web only. |
| 16 | Fixes: reader settings sheet, Android avatars, focus ring, Chat tab, Strong's definitions | 📝 | Live. The avatar fix reached installed apps. |
| 17 | Push delivery | 📝 🤫 | Server live. Android banners need the 1.5 Android build. iPhone delivery unverified: it depends on the APNs key and `APNS_PRODUCTION` on Render. |
| 18 | Windows app 1.4.1 | 📝 | Released, `desktop-v1.4.1`. |
| 19 | Admin: order board, stock alerts, revenue retention, deals, badges | 🤫 | Live. |
| | **In flight, not on main** | | |
| 20 | Community, second pass | 📝 | Another session, `feat/community-2`. Nothing committed yet. |
| 21 | Admin v8: design system, regrouped rail, command palette | 🤫 | `feat/admin-revamp`, 4 commits, "production build passed" 10-01, not merged. |
| | **Planned for 1.5, not started** | | |
| 22 | Family system: Domestic Church Matrix, Catechumen Corner | 📝 | Decided for 1.5 (DECISIONS, 09-25), members 13 and older. Spec only (`docs/design/family-matrix-and-catechumen-corner.md` v2.2): no route, table or migration. One ASK open (question 2). |
| 23 | Fulfillment QA (`fulfillment-qa.md`) | 🤫 📝 | Plan only, 09-12. Partly overtaken: the order board shipped. Still open: the webhook reads the shipping address from one place only and writes null otherwise (`lib/shop/webhookSettlement.ts`); check that paid orders have addresses before building more. |
| | **Carried from 1.4** | | |
| 24 | Catechism and Study Collections | 📝 | On main, dark: the question bank and the collection list are still empty. Owner. |
| 25 | Store prompt numbers | Owner | `lib/appUpdate/release.ts` is 0 for both stores, so no installed app is told about a newer build. Set each once its store serves it. |
| 26 | Desktop prerequisites | Owner | Discord application id, signing certificates, the privacy line, the Supabase redirect URL (`docs/DESKTOP.md`). Not checkable from the repo. |
| 27 | The licensed Bible is off, and 1.4 did not say so | Owner | NIV, NKJV and NLT off since 09-26 (`d1666719`); a saved choice falls back to the public-domain text. Question 3. |
| | **Broken** | | |
| 28 | Migrations do not apply on merge | 🤫 | The Supabase check fails on every push at a duplicate version, 20260527, so it never reaches newer files. Workaround so far: run by hand, then commit a record. A fix is offered as a separate task and needs the owner's sign-off on every command. AGENTS.md still says the merge is the apply. |
| | **The drop** | | |
| 29 | 1.5 | 🚀 | Not started. Steps below. |

## The drop, step by step

AGENTS.md's release ritual, with what 1.5 adds.

1. Settle the scope (question 1).
2. Write the note from `since-1.4.md`, every line filed under its
   category. Save it as `docs/plans/v1.5/patch-note-1.5.json`, propose it
   with `node scripts/patch-notes.mjs propose --file docs/plans/v1.5/patch-note-1.5.json --apply`,
   accept it in `/admin?tab=patch-notes`, then
   `node scripts/patch-notes.mjs pull --apply`. Claim nothing gated off
   (rows 14 and 17).
3. Add `data/changelog/checklists/1.5.json` (proposal below).
4. Bump the six identifiers: `lib/whatsNew/version.ts`, `public/sw.js`
   CACHE_VERSION, `android/app/build.gradle` versionName, MARKETING_VERSION
   twice in `ios/App/App.xcodeproj/project.pbxproj`, and the entries in
   `data/changelog/patches.json` and `entries.json`. `release.test.ts` also
   holds `versionName` in `lib/appUpdate/release.ts`.
5. Gates: typecheck, unit tests, `npm run build:android` then
   `npm run build:ios` (never at once), the web build, a browser walk. On
   10-01 a local Android export crashed in Turbopack's CSS step while the
   machine was overloaded; run it on a quiet machine.
6. Push main, which deploys the site. Then run "Android build" and "iOS
   build (signed)" in GitHub Actions.
7. Once each store serves 1.5, set its number in `lib/appUpdate/release.ts`
   (row 25).
8. The week's board message can carry the release.

## The Update Hierarchy checklist, proposed

| Category | Proposed | Why |
|---|---|---|
| fixes | shipped | The reader settings sheet, Android avatars, Strong's definitions, the phone top bar, the focus ring. |
| saints | owner's call | One icon, St. Arsenius. No new lives or hymns. Shipped on one line, or skipped with that reason. |
| library | shipped | Walking with Job, the Old Testament Greek, the first run, the sheets. |
| shop | shipped | The set and multi-buy prices, the redesign, the EIKON boutique. |
| perks | shipped | Cross-references, the journal, reading plans, the word study, profile looks. |
| stats | shipped | Count at release from live data. |

## Questions for the owner

1. **Scope.** Cut 1.5 now from what is on main, and give Family its own
   release? Or hold 1.5 for Family? Recommendation: cut now. The website
   already runs all of it, the apps have none of it, and Family is a spec.
2. **Family and Plus** (the open ASK): the organizer holds Plus and members
   join free (the default), every member needs Plus, a Family plan, or free
   for all.
3. **The licensed Bible:** should 1.5 say NIV, NKJV and NLT are off until
   licensed?
4. **Switches:** are the cart notes and ambassador payouts on? The note can
   only claim what is.
5. **Stores:** is 1.4 live on Play and the App Store? If so, set the two
   numbers now (row 25).
6. **Migrations:** approve the fix for the Supabase integration (row 28).
7. **Saints:** one icon as "shipped", or skip the category this time?

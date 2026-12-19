# Baton: the admin panel (session_01VuYTwctVARf1vpxtfHD7NW, from 2026-12-09)

Written 2026-12-17, about 18:45 UTC, by the admin panel chat at the overseer's ask (CLAUDE.md, "Nothing lives only in
a chat's machine"). The older baton of an earlier admin chat follows below, kept for its gotchas.

## Role and scope

- The admin panel's pages and look, web only: `app/admin`, `components/admin`, `lib/admin` and their API. Branch
  `ccr-07896cf2-bo0afd`. A change goes live "taken alone" at his word: cherry-picked onto main alone, pushed through
  the guard, main merged back into the branch, the deploy watched, `docs/NOW.md` written.
- The roster, from 2026-12-17 (the overseer): once photos per style is done, new shop features belong to the EIKON
  shop chat (session_01VuYTwdaausMGwfmRDYZdV3, `docs/handoffs/eikon-shop.md`). The admin's look stays here.
- A live push is the Updates chat's (one website push per round, at most one a day, CLAUDE.md); a live line carries the page's link
  ("Live means a link": the admin's tab, as `https://purifyapp.net/admin#tab=email`).
- His standing rules for this chat: simplified mode (short, plain, each item says what and why), every design
  justified and answered yes or no, no em dashes, nothing changes without his yes.

## Live on main (this chat's, newest first)

- `d5429335` and `08676bb1` (the round's push of 2026-12-19, seen in the live build `440c63c3`): "Waiting for an
  answer" on the admin's Home (https://purifyapp.net/admin#tab=today; `docs/plans/v2.1/answer-queue/`) and the four
  phone faults (Content's whole names and 44px links, Services' times at the end, Traffic's days 44 by 44, More's You
  card; `docs/plans/v2.1/overseer-ui-10/phone/`).
- `1c59a444` (2026-12-18, seen live 20:00 UTC, at his word "Yes put it live"): the Email page redrawn (what is going
  out first, its count as two facts, the send as one choice with its letter folded, the month in one figure, the
  rest as one list; `docs/plans/v2.1/email-page/`). The 2.0 release email's "3766 sent of 3758": nobody got it twice.
- `3adccf28` (2026-12-17, seen live 22:07 UTC, at his word "Put it all live"): the UI review's 8, 9 and 10
  (Traffic's two live figures, More as one list, figures in the words' face with no glow) and its three faults
  fixed (Content fits a phone, Services' heartbeat its own row, Clergy review one line an area).
- `23dbd56e` (2026-12-17, seen live 19:09 UTC, at his word "Put it live"): photos per style. In the editor each
  photo can be given to one of a product's styles; the product page shows the chosen style's photos and those for
  every style. Its migration (`shop_product_media.option_value`) ran on production by the Supabase Preview check
  (success); the column answers 200 to the anon key. From here, new shop features belong to the EIKON shop chat.
- `22dcc404` (2026-12-17): the rail shows no dollar figure on Money.
- `260c0aad` (2026-12-15): Sources counts every visit for All time, not the first 40,000 (`pageAllCounted`,
  `lib/supabase/pageAll.ts`).
- `442de7cb` (2026-12-15): the product editor's Photos: paste, drop, drag, one cover.
- `27400664` (2026-12-14): ip-api.com dropped; a reader's address goes to ipwho.is alone, over https.
- `ce2dfc73` (2026-12-14): the period switches are 44px on a phone.
- `76e70984` and the Live commits before it (2026-12-13): the Live screen redrawn at his yes.
- Before those: the Strategy page and the update minimum, the import of a Temu listing (photos, video, prices), the
  listing video and its player, the packing slip. Their records are in `git log origin/main`.

## Waiting on his word

- **The email tap counter** (his yes 2026-12-19 19:56 to counting taps and to the email opening the app; per email
  and per link, never per reader; Resend's tracking off). On the branch: `935b5be2` (the count, the route, the
  tracker, Mailings), `74395c88` and `020162dc` (the overseer's three drawing fixes), `23b3da1c` (an email's links to
  What's New and the home page through `/go/`, agreed with the Updates chat, whose side is `bd78bf1da`). **Waits on
  his yes** to its SQL (`supabase/migrations/20261219195844_link_taps.sql`), the privacy page's paragraph (drafted
  in `docs/plans/v2.1/release-email-tag/README.md`, English and German; add it to `components/legal/PrivacyText.tsx`
  at his yes) and the Mailings drawing (`img/` there). The counter and the privacy words go up in one push. The
  Android link also needs the reader app's Play signing SHA-256 in `assetlinks.json` (the Updates chat asks him; the
  same step makes the EIKON card's `/gift` QR open the app), and the iPhone his Associated Domains step.

## Done, his to act on (no code)

- **EIKON packaging**: `docs/shop/packaging.md` (six sizes, his yes; where to buy, his choice "Temu plus Uline", with
  links checked live 2026-12-15), the box look `docs/shop/packaging-look/`, the seal sticker's print files
  `docs/shop/packaging-look/seal/`. Ordering is his.
- **Week one's posts**: `docs/brand/kit/editor/` (drawn by the app's share renderer).

## Gotchas found this round

- **One website push per round, at most one a day** (his word, 2026-12-19, CLAUDE.md): this chat no longer pushes to main. Work ready
  for the website is named to the overseer (its commits, and any migration, whose SQL still needs his yes here); the
  Updates chat carries every chat's ready commits to main in one push, at his word. The "taken alone" pattern below
  is the Updates chat's now.
- **Never take `6db6f39e3` to main before the 2.1 drop** (the overseer, 2026-12-18, `docs/overseer-log.md`): it names
  the version 2.1 for test build 113. A live push takes this chat's own commits alone, cherry-picked onto
  `origin/main`, never a merge of the branch.
- A drawing of a shop page on the native export needs the export cut as the store build cuts it:
  `node scripts/gate/export.mjs` does that (the public key, and every NEXT_PUBLIC switch the workflow writes).
  Built without `NEXT_PUBLIC_SHOP_ENABLED`, every `/shop` page is a 404 in the export; without
  `NEXT_PUBLIC_SITE_URL`, the export calls purifyapp.onrender.com (`lib/site.ts`).
- On the export a product is `/shop/icons/detail/?slug=<slug>`, the slash before the query included.
- The admin previews on `next dev` need the public key too (the proxy makes a Supabase client), and never while a
  native build runs (it sets `app/admin` and `app/api` aside).
- After `next dev` and a native build, the guard's typecheck can fail on stale `.next/dev/types`:
  `rm -rf .next && npx next typegen`, then push.
- `lib/build/__tests__/androidOptimization.test.ts` had two failures on 2026-12-17 with or without this chat's
  changes (Android sign-in and resource keep rules): not this lane's, named here so no one takes them for it.

---

# Earlier: Admin panel 3 (the admin panel's side of the Admin role, 2026-11-13)

Written 2026-11-13, about 05:50 UTC, by session_01VuYTwdp6mhe99XWbxc6bLH, and brought up to date about 06:30 UTC after the arbiter's second round. The job (sections 2 and 3 of `docs/plans/owner-desk.md`, then the kit's look in the letters) is pushed; the next admin-panel job starts from here.

## Role and scope

The admin panel, web only: `app/admin`, `components/admin`, `lib/admin` and their API, and the owner's mail (`lib/email` where the panel sends). Card: `docs/roles/admin.md`. Branch `ccr-07896cf2-bo0afd`. None of it is in the apps' export; it goes live when 1.9 merges to main.

## Done and pushed

- `5b3a0a41`: the owner's desk, on his two answers of 2026-11-13. The commit after the baton set the brief to the design kit's email rules: headings in sentence case, every link a 44px target on its own line, running text 16px.
  - **The owner's brief**: one email a day at 7:30 AM New York time, the weekly one on Monday, both settings (Calendar, The owner's desk). Today first (what needs him, what goes out with its Hold), then yesterday or the week: readers, money by source in the money chart's colours, Plus, opened most, Community, searches not found, errors; on Monday also what sold Plus, what worked and what did not, three things worth his attention; after a release, a drop or a sale it opens with how it went. Replaces the morning board email and the Monday letter on the heartbeat.
  - **The sends**: the Sunday email, the monthly note and the feast shop email go out by themselves, the switch on by his word. A piece goes only when that day's brief named it at least two hours before, he has not held it, the board still has it due, at the sends' hour (12 noon) and before 6 PM. The start is the panel's own Send, now shared (`lib/email/campaignStart.ts`).
  - **The board message**: on its day the brief saves a draft from the week as that week's draft row if the week has none. Never publishes.
  - **A fault fixed on the way**: the monthly note sent on the 1st ticked the previous month's task (`monthlyRuleOf`, `lib/admin/plannerEvidence.ts`).
- The arbiter's second round:
  - `6193982d`, **the first-send guard**: `lib/email/look.ts` holds the reader emails' look (`READER_EMAIL_LOOK`). When it differs from the look he cleared (`site_settings`, `owner_desk_look`), the first automatic send goes to him alone (`first_look:<look>`, the readers' exact email) and nothing goes to readers by itself until he taps "I have seen it in my inbox" on the desk.
  - `6193982d`, **the Sunday email's names**: a feast is said by its own name, never by the saint it honours (`lib/email/weekly.ts`); the week's saint card keeps the saint's name.
  - `6193982d`, **three owner alerts** open their tabs (`#tab=orders`, `#tab=shop` for low stock, `#tab=goals`); `lib/admin/__tests__/adminLinks.test.ts` holds every admin link in app, lib and components to `#tab=<a live view>`.
  - `9dd697e8`: the psalms move's record copy (`docs/1.9-build/sql/psalms-113-115-move.sql`) carries the migration's signed header word for word; `psalmMove.test` had failed since `4758941b`.
  - `c98aa063`, **the reader emails in the kit's look**, on his "yes look": the Sunday email, the monthly note, the shop emails and the release letter (`lib/email/kit.ts`, the kit's pieces held to its builder character for character by `kit.test.ts`; `lib/email/kitLetters.ts`, each letter's body in them). Each day's fast in the Sunday email; Night sky, its night and "Nativity Fast · day N of 40" in the fast; a saint's picture left out when on the heritage list (`lib/email/saintCard.ts`); pictures in `public/email/`. `READER_EMAIL_LOOK` is "2", so the guard is armed.
  - The commit after this baton line, **the owner's brief in the kit's look**: `lib/admin/ownerBrief.ts` draws it with the kit's pieces (the day's figures three across, the week's columns, money as one bar always in cents, one figure to a row, what could not be read gathered at the end); `briefCharts.ts` and the email theme's chart colours are gone. The Nativity Fast's forty nights are in `public/email/` (drawn by the kit's own code, which redraws its days 1 and 8 byte for byte), and the native build drops `public/email/` from the apps' export by name.

## Open

| What | Owner | Next step |
|---|---|---|
| The brief and the reader emails in Gmail, Apple Mail and Outlook, light and dark | him, with the first real brief and the first reader email in the new look after the merge | Drawn in Chromium at 390, dark and light, and held by tests; real clients need his inbox or a testing service on his OK. |
| The kit's label and value rows: a short value sits at the left of its column when the values in one list differ in length | the Fable designer, through the arbiter | The kit's `pairs()` in `docs/brand/kit/email/build.mjs` gives the value cell no `text-align:right`. The brief now keeps one figure to a row, which hides most of it. The fix is at the source, then `lib/email/kit.ts` follows in the same commit (`kit.test.ts` holds the two together). |
| Directional questions in the brief | the arbiter, if he wants a channel of their own | For now a task added to the Calendar reaches him under "Needs you". |
| Subscription history before the merge | his choice | A RevenueCat key with `charts_metrics:charts:read`. Offer it with the brief. |
| The strip's words for his items | if he asks | `lib/admin/attention.ts`. |

## Gotchas

- Every hour on the desk is New York's (`OWNER_ZONE`), bounded (`BRIEF_HOURS`, `SEND_HOURS`, `SEND_UNTIL` 6 PM) so his date and the UTC date the board and the drafts use are the same. Do not widen them without moving those to his day.
- What the brief names is written (`site_settings`, `owner_desk_announced`) only after it was sent. No announcement, no send. A desk or board that cannot be read sends nothing.
- The Hold link opens the desk (`#tab=calendar`). Never make an email link that acts by itself: link checkers press links.
- `site_settings` is on production (the baseline found it), so there is no migration. Without it the writes answer 409 and nothing sends itself.
- Plus, searches not found and errors read "not kept yet" until 1.9's migrations run.
- The walk: `next dev` with dummy `NEXT_PUBLIC_SUPABASE_*` values, `/admin/shell-preview`, set `location.hash` after load, answer `/api/admin/desk` with sample JSON in the route's shape. After it, `rm -rf .next && npx next typegen`, or typecheck trips on stale types under `.next/dev/types`.
- The native export cannot run in a container without the main web's public Supabase key: `/shop/[store]` builds its pages from the live database and stops with no stores. Reading that key was his permission to Admin 2 for the re-check only.
- The old senders (`plannerDigest.ts`, `sendWeeklyLetter`) stay, off the clock. Putting one back on the heartbeat means two emails a morning.
- The test helper `lib/admin/__tests__/fakeDb.ts` honours eq, in, gte, lt and lte, and pages by range.

## His words that still apply

- 2026-11-13 04:38 UTC: "and yes ok for the owners brief"
- 2026-11-13 04:39 UTC: "yes auto but also we need to work on designs"
- 2026-11-13 05:45 UTC: "yes look" (the kit's look in the owner's brief and the reader emails; the first reader email in it to him alone)
- 2026-11-12 about 21:51 UTC: "I don't just want the same reoccurring spam email that gets sent to me."
- No gold or yellow (since 1.7.1). Spend only what was asked. No em dashes, side stripes, sparkle or light rays.

## Where things are

- Plan and state: `docs/plans/owner-desk.md` (sections 2 and 3 marked built), `docs/NOW.md`, `docs/OPERATIONS.md`.
- The brief: `lib/admin/ownerBrief.ts` (pure), `briefFigures.ts`, `briefToday.ts`, `ownerBriefSend.ts`. The desk: `ownerDesk.ts` (rules), `ownerDeskStore.ts`, `autoSends.ts`, `boardDraft.ts`, `boardRead.ts`; `components/admin/planner/OwnerDesk.tsx`; `app/api/admin/desk/route.ts`. The heartbeat: `lib/ops/maintenance.ts`.
- The look: `lib/email/kit.ts` (the kit's pieces), `lib/email/kitLetters.ts` (the reader letters), `lib/email/look.ts` (the guard's version), `lib/email/saintCard.ts`, the palettes in `lib/email/theme.ts` (`KIT_*`), the pictures in `public/email/`. The source is `docs/brand/kit/email/` (the Fable designer's).
- Tests in `lib/admin/__tests__/`: `ownerDesk`, `ownerBrief`, `briefFigures`, `briefToday`, `autoSends`, `ownerBriefSend`, `deskRoute`, `adminLinks`; in `lib/email/__tests__/`: `kit`, `kitLetters`.

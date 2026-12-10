# Now

The state of the work, in one page. Rewritten at each change of state: history goes to the log (`docs/1.9-build/HANDOFF.md`) and his words to `docs/1.9-build/BRAINSTORM.md`. The pages before this one are kept whole: `docs/1.9-build/NOW-to-2026-11-20.md` and `docs/1.9-build/NOW-to-2026-11-27.md`. Read a line of them only when a step needs it.

Updated 2026-12-08 about 20:40 UTC by the one chat (session_01VuYTwc1qekL8Gg5GoJmqaf): 2.0 is out on both stores. The goal below is his of 2026-11-28 ("5k in 3 months", "5k total unspent").

## The goal (his word, 2026-11-28)

**$5,000 unspent in the bank by about 28 February 2027.** His words: "we have a new major goal. 5k in 3 months", then "5k total unspent". Every piece of work is weighed against it. The plan, the arithmetic and the first moves: `docs/plans/goal-5k.md`. Today Purify spends about $60 a month more than it earns, and store money lands 2 to 6 weeks late, so the cash has to come up front (founding membership, Christmas gifts) in December and January.

## How we work (his word, 2026-11-20; CLAUDE.md, "The new system")

- **One chat,** which is also the worker. A second only at his yes, for one named job, with a cap. Nothing is scheduled.
- **Talk, a plan in the repo, his yes, then work.** The cost is named before anything that costs.
- **Super simplified mode is on** (his word, 2026-11-27, about 07:33 UTC: "super simplified mode"): the fewest words, a line or two, emojis welcome, no em dashes. It replaces extra simplified mode (2026-11-20). Only the talk changes, never the work. **"es"** in his message means extremely simplified: answer in a line (his word, 2026-11-27).
- **One branch:** `ccr-07896cf2-bo0afd`. Main is the website and moves only at his word.
- **A fresh chat reads** CLAUDE.md, this page and `docs/plans/v2.0/SCOPE.md`, then only what its step needs.

## The state (probed 2026-12-08)

- **Stores:** 2.0 on both, from commit `39cdaf15` (`data/release/live-apps.json`). Google Play serves build 111 since 2026-12-07; the App Store serves 2.0, build 40, since 2026-12-08 07:51 UTC (Apple's public lookup; his word the same evening: "just confirmed v2.0 is fully out on ios"). Apple's lookup can answer from a stale cache: it said 1.9 at 20:31 UTC that evening and 2.0 with a cache-buster (`&t=<now>`) at 20:36, so add one before trusting a "not yet".
- **The main web** runs main `4a9edc25` since 2026-12-10, at his word ("make it live"): the label printer's packing slip (`docs/shop/print-helper.md`; the routes answer 503 until he sets PRINT_HELPER_TOKEN), two commits taken alone from the branch. Before it, runs main `76f5179c` since 2026-12-09 about 21:00 UTC, at his word ("yes"): Releases' Mark it anyway, for a tick the phone-walk rule holds back, and 2.0's App Store promo text recorded as set; one commit taken alone from the branch. Before it, `111b3323` (about 20:10 UTC), at his word ("push"): the admin's long text made short on every page (`docs/plans/v2.0/admin-text.md`), one commit taken alone from the branch. Before it, `1510679e` (about 18:55 UTC), at his word ("only admin yes and push"): the admin's new Strategy (eras, goals, the story in two charts, badges, the next update's counter) and the minimum every update keeps, three commits taken alone from the branch; the branch's 2.1 size work is not on it. Checked live: `/api/admin/next-update` 403 signed out, `/api/app/release` 200. Before it, `942d342b0` (05:58 UTC): Tag in a Community post's menu for the owner (`docs/community-tags.md`), and the SSM board's door, which hands the board's own site a one-time pass once `SSM_LINK_SECRET` is set on both services (the board's server is purify-ads `ssm/server/`, waiting on his Render setup). Before it, `0d3c20150` (04:12 UTC): the SSM board in the owner's switcher, the release email in one tap, a notification's review that no longer spins, Bartholomew's line, the story cards and the where-to-find card in Releases, live-apps.json's iOS 40. Main moves at his word.
- **The SSM board** is live on its own at board.purifyapp.net (Render service `ssm-board`, purify-ads `ssm/server/`), his alone: he signs in from the admin's switcher, checked 2026-12-09. It is empty until a new chat moves it in (he says "move the SSM board in"; the steps are purify-ads `ssm/server/README.md`, "Moving in"); the claude.ai board stays until then.
- **2.0:** `docs/plans/v2.0/SCOPE.md` is what is in it, the cut line and the order; `docs/plans/v2.0/RELEASE.md` is the steps that ship it. **Out** on both stores (above). What goes out and when: Admin, Releases, from `docs/plans/v2.0/drop.json`; the release email from Admin, Email.
- **2.1, started 2026-12-08 at his word** ("While we wait for the iOS to release, we're going to already start working on the next update"): first the saints readers asked for (his list to come), then a big list of chants, with his transliterations where he sends them and ours, made by rule and checked, where he does not. `docs/plans/v2.1/` (the checklist, from `release.mjs new 2.1`). Chants follow `docs/chants/ADDING-A-CHANT.md`: the recordings upload from his PC (`Homebase/tools/r2/upload.mjs`).
- **Two planning documents from him for 2.0** (a growth framework, a growth and money model, 2026-11-22) are confidential and not in this repository, which is public. Ask him when a step needs them.

## Waiting on him

0. **The goal's first moves** (`docs/plans/goal-5k.md`): the founding membership's price and cap; **the gift of Plus, built at $59.99 (2026-11-28)**: his yes to its SQL, the gift alone to the main web ahead of 2.0, and Stripe Tax on or off; the goal on the Goals tab. Play's payout is on its way; Apple's waits for the same account's switch to the company (his word, 2026-11-28).
0a. ~~**The LLC's exact address in every email**~~ Done 2026-12-08 at his word: "335 NE 51st St, Miami, FL 33137", the registered address, in `lib/legal/entity.ts` beside the name (Purify Orthodox LLC, as Mercury verified it); on the website since main `82e0b54ae`; the old `EMAIL_POSTAL_ADDRESS` setting is no longer read. The new email look (look 4) shipped at his yes the same day: `docs/plans/v2.0/email-look-4/`.
0b. **The fast for Catholics and Protestants** (built 2026-11-27, SCOPE C6): his calls on the calendar, the Fast page, the widgets and "Candlelight in the fasts"; and which of the tailoring ideas to build (`docs/plans/v2.0/tailored-roads.md`).
1. ~~**The update prompt (R6)**~~ Both right since 2026-12-08: Render's `ANDROID_VERSION_CODE` 111 and `IOS_BUILD_NUMBER` 40 are what each store serves (`https://purifyapp.net/api/app/release`, probed 20:36 UTC). Left: the name an iPhone's pop-up shows reads 1.9 until live-apps.json's iOS 40 reaches main (above).
2. **Supabase's free quota:** the grace period ends 11 Dec 2026. Watch the Usage page (egress must fall under about 0.13 GB a day) and decide by about 5 Dec whether to pay for one month. Details in the kept page of 11-27, "Waiting on him", item 0.
3. ~~**2.0's cut line**~~ Done: frozen at his yes of 2026-12-02 (SCOPE, "Frozen"); Studio Audio off every list that sells Pro at his word of 2026-11-29, "Move it out until it ships" (C2, `lib/premium/plusRows.ts`).
4. ~~**Section 5's choices**~~ Answered 2026-12-03: "I went" (mock-up 15), yes, built and checked on the export the same day (`2e41f7a7`); "Done for today" lit for every reader, with the privacy page's sentence; the Plus card's day waits for its test's end (5.5). 5.4 is (b), in 2.0 at his yes of 2026-12-02, drawn next as mock-up 16 (`docs/plans/onboarding-2.0.md`, "Section 5, after day seven: the plan", "What is his").
5. **Keeping members:** his note to the members set to end (Admin, Money, Members), and Google Play's cancel survey in Play Console.
6. **From the onboarding work:** the privacy page's two drafted sentences (`docs/plans/reader-map.md`, section 12); a lifetime price; whether the Plus card's test runs to 2027-02-09; the readers' email look on his desk (`lib/email/look.ts` stands at "4" since the clean letter shipped on 2026-12-08, so each automatic list email goes to him alone until he clears it); a picture of Admin, Onboarding, for the baselines; the "to" line of the three copies of the 1.9 email.
7. **Promo edits:** posted by him (his word, 2026-11-27). No tracking of what TikTok brings (his word the same day: "don't worry about what tiktok brings in").
8. **Silver Night, the app's own art (2.0):** built dark, Testers mode shows it (`docs/brand/art/IMPLEMENT.md`, screens in `docs/brand/art/shots/`). His to do: yes or no on the screens; the missing pictures from https://claude.ai/artifact/7LsSMiwAobQMRvpoDYL7Lm (the section heads, Theology's three subjects, the rest of onboarding, the banners). All twelve of Discover's doors and ten places' heads have theirs (2026-11-27).
9. **1.9's other after-release steps, if not done:** R2a the board message and the 1.9 note, R2b the terms notice, R2c the faith answers' SQL, R5c open campaigns, and the Psalms 113 to 115 count (`docs/handoffs/arbiter-fable.md`, section 3C).

## Running

| Chat | Session | State |
|---|---|---|
| This chat | session_01VuYTwc1qekL8Gg5GoJmqaf | The one chat: the 2.0 drop (the release email, the story cards, the Releases and Email pages) |
| The meek edit | session_01VuYTwarkvEwcFB2CvvjsLA | Idle since 2026-11-26. It pushed to `ccr-8ee9c64a-ex1e9n`; its four commits were brought onto the branch on 2026-11-27 |
| Store build, then edit 3 | session_01VuYTwcTkdWjfVG9Mi39XAx | Idle since 2026-11-25; the Cradle's film sent |
| Two-week goals review | session_01VuYTwaU1wvNXTzsfDMk1iv | Idle; its report given |
| Cloudflare and keeping members | session_01VuYTwbGuypFaiAN1DaWnZQ | Idle; done and on main |
| Company guide | session_01VuYTwcFgb1g1Py4mRbRNrD | Archived; its role went to the LLC chat on 2026-12-04 |
| LLC: books, receipts, taxes | session_01VuYTwcEEnLNpdfaaGUpN5p | Started 2026-12-04 at his word ("move this chat into a llc chat and lets continue working on purify"). No repository: his money stays out of this public repo. Waits on Temu's refunds; code it needs comes to this chat through him |
| The 1453 journey board | session_01VuYTwe8mv9JDj8JN88Mbvx | Done 2026-12-07 and on the website (`e98500ac`, `2dbf45c3`): the board centred on a computer, its phone stutter measured and mended. Archived. Left: the ground redrawn in each frame of a travel, his phone walk to say if it is felt (`docs/plans/v2.0/history-journey.md`) |
| His Sound editor, online and on his PC | session_01VuYTwdJpszuE9whEZaajU1 ("RC", on his PC) | Started 2026-12-07 at his word ("i want this whole shystem of the editor online and pc transferabble"): the October editor (on his PC only) made to work on the online board too, on one set of edits; the online board's hand edits carried into purify-ads first. Plan first, his yes before building. Baton: `docs/handoffs/sound-editor-online.md`. Online editor: https://claude.ai/artifact/JMfexNgpSMWnBVpwFt1kEk (the computer view by RC; the phone view added by the arbiter at his word, v11, checked in the viewer; RC builds on the live files) |
| The 2.0 drop trailer | session_01VuYTwaMCRN3cBUq4rWKShZ | Started 2026-12-07 at his word ("make a new chat solely dedicated on making this new drop trailer video"): an edit, then an explanation of 2.0, premium. The Fable designer's card. Baton: `docs/handoffs/trailer-2.0.md` |
| Purify 2.1 updates | session_01VuYTwbeHrdh46zsjppvCih | Started 2026-12-09 at his word ("make a new chat also for v2.1 updates"): 2.1 from its scope to its drop, plan first and his yes before building. Baton: `docs/handoffs/v2.1.md` |

An idle chat costs nothing. Each is archived at his word.

## Spend

- **The rate** (worked out 2026-11-20): about $0.50 for a million tokens read from the cache, $10 for a million written to it, $25 for a million written as output. A step costs about $0.05 for each 100,000 tokens of context, and coming back after more than an hour writes the whole context again, about $1 for each 100,000.
- **Token efficient, whatever a chat's size** (his word, 2026-11-27: "stop worrying about chat limits in your criterias from now on. just be token efficient in general"): no hand-over for size; outputs cut short, files read in part, nothing read twice.
- **The weekly limit** resets on Fridays at 08:00 UTC; it read "allowed" at 07:00 UTC on 2026-11-27.

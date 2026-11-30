# What we have done since 1.9

One entry per change readers can see, under its category, with the commit and whether it is live, gated, or waits for the store builds.

Kept from 2026-11-28 on, at his word that day ("when v2.0 comes out incorporate it into the patch notes"). What 2.0 carries from before then is in `SCOPE.md` (A to C); the note is written from both. Each entry's first line is the reader's line, as the note will say it.

## Fixes

- **"Listen on the Verse of the Day plays only the words the card shows."** A long verse shown in part played whole (his word, 2026-11-28). `9ccf5a90`, `55031420`. Waits for the store builds.
- **"On a computer, the tour moves smoothly."** The quiet over the page darkens it, where it greyed it: the grey was drawn again over the whole screen on every frame of a move (his word, 2026-11-29: "the take the tour system is laggy on pc"). Through the seven stops of 1.9 at 1402 by 886: 135 frames over 25ms before, 45 after; phones keep the grey. `lib/whatsNew/__tests__/tourCalm.test.ts`. Website: at his yes on the look ("yes push", 2026-11-29).
- **"Today at the foot of every page opens the Today screen."** It opened the calendar (his word, 2026-11-29: "the today button sends you to the calendar rather then the today screen"). `lib/nav/__tests__/footerToday.test.ts`. Website: with the next push. purifyapp.net/today as an address was left alone at his word ("lets not do this maybe"); it can be added to the website alone, without touching the apps, if he wants it.
- **"What's new says each release once."** The weekly "This week at Purify" message left the top of What's new, where it said again what the release and the tour above it say (his word, 2026-11-29: "we can either remove it or just replace it with a better message"; removed, as his rule of each thing once on a screen asks). It stays in the bell, which opens What's new, and in the content pack the store builds read. `lib/whatsNew/__tests__/boardOnce.test.ts`. Website: with the next push.
- **"Compare shows the right verse at the turns where Bibles number otherwise."** Found by the side chat that set the Greek beside the WEB, 2026-11-29: Compare showed the WEB's Genesis 5:31 and Psalm 13:5 twice, and the map maker had made the same slip in every Bible: Genesis 3:1 and 6:1, Psalm 13 (and the Patriarchal's whole Psalm 12, a verse off), 1 Samuel 20:42 and Isaiah 64:1. Each was read in both texts and set in the map maker's own list (`READ_BY_WORDS`, `scripts/bibles/compare-map.mjs`), so a rebuild keeps them; a verse whose words lie across a chapter's end is left unplaced, as Compare does elsewhere. `lib/bible/__tests__/compareMap.test.ts` fails on the old maps. The 1.9 apps carry their own maps; the website's Compare takes it with the next push, the apps with their batch.

## Saints

## Library

- **"On a computer the Bible's words stand in the middle, and a click on a verse opens the same tools as on a phone."** The hover circles beside every verse are gone (his word, 2026-11-29). Website: at his yes on the screens.

- **"Discover on a computer shows every place in the library with its picture, as the app does."** The pills and icon cards gave way to the phone's doors, side by side (his word, 2026-11-28: "push out the discover redesign update"). `66b50939`. Website only: on the main web from `c3ae34f2` (2026-11-28, his word: "make the ui desk top changes public"; the way back is `1aea88f7`), cut from main with Silver Night's tiles left out, since main has none.
- **"On the website's front page, the verse stands on white."** Nahum 1:7 on the palette's own white, where it stood on black (his word, 2026-11-28: "make this places background white rather than black"). `1c3ed590`. Website only: on the main web from `23d85812`, in the same push.
- **Learn by heart, by topic: sets** (his word, 2026-11-29: "there should be presets so the system's more clear on what it shows"; "sure plus"; "yes to all"). The Symbol of Faith, the Seven Councils, the Essence and the Energies, and the Theotokos, a line at a time on Today's card, each line a carried text's own words, with a finish when a set is known. In Plus. **On**, released marked for a priest's later reading at his "yes" of 2026-11-30 (`docs/plans/v2.0/learn-sets.md`, clergy queue item 33): the main web from that day, the apps with 2.0.

## Shop

## Perks

## Stats

## Community and plain lines

- **"Your account's list is simpler: What's new, Purify Plus, Settings, Privacy, About, Support, Sign out."** Your rule and Prayer campaigns left the list, on a computer and on You (his word, 2026-11-29: "Remove Your Rule button and incorporate the names into the prayer section (And Schedule this buttons removal in the settings for v2.0)", the same for Prayer campaigns). **"The names you carry are counted on Prayers' Your rule."** Website: live at his "yes silent push these changes live". The apps: with 2.0's batch, as he asked.
- **"On a computer, the Reader's panel scrolls, and every window opens smoothly."** (his words the same day: "make the reader scrollable", and "everytime something like this window pops up its laggy": a centred window no longer blurs the whole page behind it; measured 60 frames a second and a worst frame of 17ms, from about 40 and 67ms). Website: live with the above.

- **"Edit your campaign whenever you open it: change its icon and what you ask prayers for. Its name stays as it was started."** Also on a computer, where the campaign's ••• menu was missing. Edits after a moderator's read stay up, and the moderators are told (his word, 2026-11-28). Website: on the main web from `5abe8e6a` (2026-11-29, his "yes", with "ensure it doesnt interfere with already existing mobile builds (crucial rule)"; the way back is `a43e26d4`). Read against the store builds' own code first: they read campaign answers without strict checks, so `banner` and `editable` are ignored there, and their change sheet still saves its words (a renamed title is refused). The apps: with their next batch. Photos: after his P1 to P3.
- **"Add one of your prayer campaigns to your post, and readers open it from the feed."** Only a campaign you started that every reader can open, and never into a circle's thread; the card goes when the campaign is held or taken down, and the post stays (his word, 2026-11-29: "allow a user to attach their prayer campaign into their own community post"). `900cda26`, `801b84ba`. Gated on `supabase/migrations/20261129005240_post_attached_campaign.sql`, which he ran by hand on 2026-11-29 ("yes push I ran the sql"); without it the route refuses an attachment plainly (`campaign_attach_not_ready`) and every post reads as before. Website: with the push of 2026-11-29 below, for his account alone while campaigns open to testers. The apps: with 2.0's batch.

## Silent: admin and plumbing

- The weekly message follows each release by itself (his word, 2026-11-29: "whenever a new update comes out ensure it automatically update this too (incorporate it into the drop kits also (crucial rule)"). The newer of the admin table's message and the release's own (`data/changelog/board.json`, written by `release.mjs board` and held to the release's note by `lib/whatsNew/__tests__/board.test.ts`) is the one the bell and the apps' content pack carry: the table still said "1.7 is here" three weeks after 1.9. Admin's card says which is live; the drop kit's piece is "The board message in the bell". For the 2.0 drop: the bump and the board message reach main on drop day, not when the store builds are cut, or the website's bell announces 2.0 early.

- Refunds take a reason (his word, 2026-11-29: "allow us to input reasons and preset responses for the reason (all i can think about right now is a sold out option)"). The refund window (Orders, the support console, Make it right) offers Sold out, which fills the reason kept with the refund and the line the buyer reads in their refund email and the drafted reply; both can be changed, or written from nothing. After a refund for Sold out the window offers each piece's Mark sold out and Hide from the shop, one click each (his word: "the option for update the item on the shop as sold out (and a hide item option also if necessary)"). No migration: the reason column keeps its checked values and the reason rides in the request's details. `lib/shop/refundReasons.ts`, tests in `lib/shop/__tests__/refundReasons.test.ts` and `lib/admin/__tests__/neededRoutes.test.ts`. Website: with the next push; the apps carry no admin.

- **Sold elsewhere** (his word, 2026-11-29: "allow us to put custom bought # on product items (admin panel)"). Each product in Shop has a "Sold elsewhere" number for real sales made off the site (in person, a parish table, an event, another shop); the public "N sold" adds it to the paid orders the webhook counts. Its own save, logged with the number it replaced. SQL `20261129212813_shop_sold_elsewhere.sql`, run by him first ("sql done"); on the main web from `0182b606`.
- **The database's heaviest count, read once** (his word, 2026-11-29, on Supabase's Disk IO warning: "let's fix it"). pg_stat_statements put `analytics_daily_buckets` at about 85% of all disk reads: it counts every page view from its window's first day on each call, and the goal email behind the ten minute heartbeat asked it for up to 800 days every time, whether the email was on or off. Now Goals, the goal email, the digest and Traffic share one memory of days (`lib/admin/dayCounts.server.ts`): a day that is over is counted once per server, and a window that ends yesterday asks nothing more. The goal email reads his switch first and the goals at most once an hour. Same numbers; Goals' and the digest's oldest day is now a whole day instead of part of one.

## The website on 2.0

- From `a43e26d4` (2026-11-28) the main web runs 2.0, in silence, at his word: "keep the website public on v2.0 and drop mobile in announcement update batches. (so silently drop v2.0 updates)". The way back is `c3ae34f2`. Every entry above that the website draws is live there from that push; what the apps draw waits for their batch. The store builds are still 1.9 (`data/release/live-apps.json`), held by `scripts/apps-compat.mjs` on every push to main. The gift of Plus went live with it: its table run by hand by the owner, Stripe Tax off, as the shop's checkout has it.
- 2026-11-29, at his "yes push I ran the sql": the tour on a computer, the footer's Today, What's new without the weekly message, the refund reasons, and a campaign with its writer's post (its SQL run by hand by him first). The way back is `b8325151`. Read against the store builds first: `/api/community/posts` gains a `campaign` field the 1.9 apps ignore (they read posts without strict checks, `lib/community/client.ts` at `6700c2e6`) and an optional `campaignId` they never send; the two admin routes gained optional fields only.

## For the 2.0 merge

- Done in `fc83f475`: main merged into 2.0, and 2.0 pushed to main as `a43e26d4`. Main and the branch are one line again; a mobile batch is cut from the branch as before.


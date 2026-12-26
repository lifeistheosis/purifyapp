# The admin, page by page: his review

His word (2026-12-08, after the 2.0 drop): "we're gonna refine the emails too ... just like each section on the admin panel. We're gonna go through it. We're gonna critique each and every one. Yes, each and every one, and all their sections. We're gonna talk about it, how we can improve it, the design, the use, the UX, all of it."

How it runs: one page at a time, in the order below. For each page, what it is for, what he uses on it, what he never uses, what reads wrong or works badly on his phone, and what it should become. His words go under the page as he says them; nothing is changed until he says yes to that page's fixes, and each fix is drawn for his yes first (CLAUDE.md, "Every design is justified"). The calm rules (`docs/plans/v2.0/admin-calm.md`) and the text design standard (CLAUDE.md) hold every page.

The drop kit (Releases) is on the list, with his notes from the 2.0 drop day ("a lot of just boxes we didn't really need").

## The pages and their parts (`lib/admin/pages.ts`)

1. **Home:** Today, Goals, Calendar
2. **Traffic:** Overview, Map, Live, Sources, Onboarding, Screens, In use
3. **Money:** Overview (Revenue, Subscriptions, Costs folded in), Before the LLC
4. **Readers**
5. **Orders:** Orders, Live carts, Abandoned checkouts
6. **Messages**
7. **Catalogue**
8. **Releases:** the drop kit (Patch notes and Push folded in)
9. **Email**
10. **Content:** Content (Catechism, Ratings, Chant words, Clergy review folded in)
11. **Community:** Community (Ambassadors folded in)
12. **EIKON Box**
13. **Services:** Services (Library files folded in)
14. **Audit log:** Your week, Record
15. **Strategy:** The plan, Counted (The model, Markets folded in)
16. **Everywhere:** the top bar, the bell and its pop-ups, search, the rail and the phone's tab bar

## His notes

### 15. Strategy, taken first (2026-12-09)

He opened the review on Strategy, with a picture of The plan on a computer (not kept here: it carries his email). His words: "owner section revamp. i want goals cleanly listed. clean minimalist charts. achievemnts badges plainly listed. i want roadmaps. eras. and clean charts that easily tell the story. and yes clean animations."

What is there today, from the code and his picture:

- **The plan** (`components/owner/InvestorPanel.tsx`): one chart of revenue a year on a log scale, the plan dashed and today's counted point alone (nothing keeps revenue month by month, so the chart has no past to tell); its labels in a typewriter face; three doors (Counted, The model, Markets); the investor page's figures folded under a disclosure.
- **Counted** (`components/owner/OwnerDashboard.tsx`).
- **Goals live on Home, not here** (`components/admin/goals/GoalsView.tsx`): the ladder (Pays its own bills, a tenth, a quarter, halfway, his marks), quests, a streak, nine badges coloured by tier (`lib/admin/milestones.ts`), records, and Seasons (the releases).
- **What reads wrong:** a dashed warning box leads the page (OWNER_EMAILS is unset on the website, so Strategy falls back to the admin list); the same gap is one sum in the heading and a dollar more on the chart; "Year 1 needs 97% a month for 6 months" reads as an alarm with no way to act on it; a code file's name (lib/invest/plan.ts) in the chart's foot; a log scale a person has to decode.
- **Not there at all:** a roadmap, eras.

**The proposal (2026-12-09), one column, phone first:** Goals as a plain list (name, target, a thin bar, the day reached or what is left); the story in two clean charts on a plain scale in the admin's own face (Plus income a week since 1.9 against the plan, and paying members), both from what is already kept, no new table; badges plainly listed (name, how, the day earned, the rest quiet, no tier colours); the roadmap; the eras, the present one lit; Counted, The model and Markets one tap away at the foot, nothing deleted. Motion: each chart draws in once on opening at a steady speed with no bounce, figures count up once, still under reduced motion. OWNER_EMAILS named to him as his to set on Render.

**His answers, the same day (each the recommended one):**

- **Eras:** past and ahead. The eras lived (launch in May 2026, the Beta, 2.0) and the levels ahead (Pays its own bills, then his own mark), the present one lit.
- **Goals:** they move to Strategy (goals, badges, records); Home keeps one line that opens them, so each thing stands once.
- **Roadmap:** both on one line of time: the releases ahead with their main points (planned, building, shipped) and the money goals ahead.

**The drawing (2026-12-09), for his yes.** `app/admin/strategy-preview` (`components/admin/strategy/StrategyPreview.tsx`), on made-up numbers (the repository is public; the release names, days and 2.1's parts are real), from the admin's own parts: `Head`/`SubHead` (rule 10), the goals page's `Row` and `Bar`, the admin's `LineChart`, `Seal`, `Lock` and `ChevronRight` from `components/ui/icons`. Pictures at 390 px: `admin-review/strategy-1-eras-goals.jpg`, `2-charts`, `3-badges`, `4-roadmap`, `5-light`.

The choices, each for his yes:

1. **Eras lead, as one line of time** (five short bars, the present lit, the lived ones grey, the ones ahead faint, a name and a time under each). It answers "where is Purify" before any figure, in one glance and two lines of height.
2. **Goals next, plainly** (no tiers, no colours): each goal its name, its amount a week, one quiet line (members to go, the day at this pace, the era it opens), and a thin bar; the next one bold with a thicker bar. Goals with a day under them. What he checks most sits highest.
3. **The story in two charts**, the admin's own line chart in its own face on a plain scale: income a week since 1.9 with the plan dashed, and paying members. Both from what is already kept (the Plus events), so no new table.
4. **Badges plainly listed**: the earned ones in the ink with their day, the rest quiet with what earns them; then Records, the same way.
5. **Roadmap**: 2.1's parts, each with its state on the right ("Your list" where it waits on him, "Planned").
6. **What the plan rests on**, last, as rows that open: the investor plan (today's log chart and the investor page's figures, nothing deleted), Counted, The model, Markets.

Two places the drawing departs from his answers, named to him:

- **The roadmap holds the releases alone.** The money goals ahead already stand in Goals with their days, so on the roadmap they would stand twice ("each thing once"). If he wants them on the roadmap, they leave Goals' list there instead.
- **The eras ahead are numbered, not named** ("Era 4", "Era 5"); the goal that opens each says so. He can name them, as he names his marks.

Checks: `checkMock` at 390 px on the dark theme, every rule passes; no sideways scroll and no page errors in either theme; typecheck and lint clean.

When built (after his yes): Home's Goals view folds (its link keeps working) and Home keeps one line that opens Strategy's goals; the past eras come from the releases' days, the ones ahead from the goals; the roadmap from a small file each release's chat keeps; one figure for the gap (today $4,353 and $4,354 on one screen). Motion: the bars and the eras fill once, the lines draw once, the figures count up once, at a steady pace with no bounce, and all of it stays still under reduced motion or the admin's Motion off. Size: a medium change, of medium difficulty, with some risk (the goals page moves; every figure it shows is held by a test before it ships). His step, separate: OWNER_EMAILS on Render.

**A minimum for every update, and its counter (his word, 2026-12-09):** "we must have a sustainable minimum for every single update. (i.e guaranteed 50 saints added every update), etc and a counter for the next or upcoming update)", then, the same hour: "actually lets do 10-20 saints". Read as: at least 10 new saints in every update, 20 the aim.

- **Where it stands today:** 321 saints in the app; 1.9 to 2.0 added 51 saints, 2 chants, no history story and no prayer (counted by id from the two store builds' commits, `data/release/live-apps.json`, with `scripts/lib/content-ids.mjs`). An earlier count here said 229 saints and 1 added: a line pattern that miscounted the saints' list, caught by the test that holds the reading to the app's own list, and said to him the same hour.
- **What each saint takes:** a Life from public-domain sources, verbatim and named; an icon whose rights are recorded, or the saint goes on the list of permissions awaited (the pre-build gate); its place in the saint web. The icons travel inside the apps (264 icons, 11 MB, about 40 KB each), so 20 saints are about 1 MB of the 10 MB of room under the 85 MB ceiling after 2.1's size work: about ten updates at the aim before icons have to come from the website, as the chants do.
- **How it holds (proposed):** a test refuses the version bump when fewer new saints than the minimum stand against the last store build's list, as the Update Hierarchy test refuses a bump today; the update's day moves instead, by his rule that a release ships finished.
- **The counter (drawn):** Strategy's Next update leads with the update's name, the days to its drop day (from its drop file) and each minimum as a counter with a bar: "New saints, 4 of 10, aim 20". `admin-review/strategy-4-next-update.jpg`. The saints readers asked for are counted there, so they leave the list under it.
- **Waiting on his word:** whether 2.1 is the first update held to it; a minimum for anything else ("etc": chants wait on his recordings, history stories, prayers); and whether readers see the counter too, which would make the minimum a public promise.

**His answers (2026-12-09, the same hour):** the minimum binds from 2.1; it holds saints (10, 20 the aim), chants (2), history stories (2) and prayers (2) (he ticked "Saints only for now" with all three others, read as all four; said back to him); the counter is his alone, in the admin; and the Strategy design: "Yes, build it". Built on the branch the same day: see "Built" below.

**Built (2026-12-09), on the branch.** Strategy's first view is the page he said yes to, drawn by its own component (`components/admin/strategy/StrategyView.tsx`, every line from `lib/admin/strategy.ts`); `app/admin/strategy-preview` now shows that same component on made-up numbers (`?state=loading` before its reads land). Pictures: `admin-review/built-1-eras-goals.jpg` to `built-6-light.jpg`.

- **Goals, badges and records** read the goals' own numbers (`/api/admin/goals`, `lib/admin/milestones.ts`), which now keep a day-by-day series for the two charts (the carried members counted in every day, so the last day is the number). The plan's line is the investor plan's subscriptions a week after the stores' 15%, the same share the number takes off.
- **Eras** from `data/release/eras.json`: an era ahead opens the day its goal is reached and closes the one before it.
- **Next update** from `app/api/admin/next-update` (admins alone): the minimum's four counters against 2.0's own lists (`data/release/content-baseline.json`), the drop day once 2.1's drop file sets one, and 2.1's parts from `data/release/roadmap.json` (the first five, then "Show 6 more").
- **What the plan rests on:** rows to the investor plan (its old view, now `#tab=owner-plan`), Counted, The model and Markets, all folded under Strategy; every old link lands. Goals is folded on Home (its link kept; Strategy's Goals says "In full").
- **Fixed with it:** the plan chart and its heading say one gap, at one moment (the $4,353 and $4,354 of his picture); the warning about OWNER_EMAILS is one plain sentence, not a dashed box.
- **Motion:** the bars and the eras fill once as the page opens (700 ms, no overshoot); still with the admin's Motion off, which is the switch the admin follows.
- **Checks:** `lib/admin/__tests__/strategy.test.ts` (7), `lib/admin/__tests__/nextUpdateRoute.test.ts` (2), `lib/release/__tests__/updateMinimum.test.ts` (6, with the readings held to the app's own lists), the page and tab tests updated; a walk at 390 with touch, 12 checks, all pass, and `checkMock` passes on the page full and loading; typecheck, lint, the whole unit suite.
- **Not seen yet:** the page on the website with his real numbers, which no container can sign in to see. It reaches the website only at his word.

**On the website (2026-12-09), at his word: "only admin yes and push".** The three admin commits alone, taken onto main (`1510679e`, from `942d342b`): nothing else of the branch (the 2.1 size work stays there). On that tree before the push: typecheck, lint, the whole unit suite (17,137), the website build, and the push guard (every store build still served). Live after the deploy: `/api/admin/next-update` answers 403 signed out, `/api/admin/goals` 403, `/admin/strategy-preview` 404, `/api/app/release` 200. He did not answer whether to raise the saints' minimum after the correction (51 in 2.0, not 1), so it stays at 10, 20 the aim, until he does.

**OWNER_EMAILS is set (his word, 2026-12-09: "i already set the email").** Set by him on Render; no container can read it, so it is recorded on his word. With it, Strategy and the owner's money answer his address alone, and the one-line warning at the head of Strategy no longer shows. If that line still shows, the setting has not reached the running service yet.

## All pages: the long text (2026-12-09)

His word: "just go through all the pages look for long unnecessary text that could be simplified". Done on the branch the same day: 171 lines in 65 files rewritten to the text standard, 4,718 words down to 2,305, and the six longest page subtitles cut. Every line, before and after: `docs/plans/v2.0/admin-text.md`. Typecheck, lint and the whole unit suite (17,150) pass. On the website only at his word.

**The text on the website (2026-12-09, about 20:10 UTC), at his word: "push".** The text commit alone, taken onto main (`111b3323`, from `1510679e`); the only clash was this file, taken whole from the branch. On that tree before the push: the whole unit suite (17,137), and the push guard's typecheck, lint and related tests, every store build still served. After: the site, `/api/app/release` and the counter's route answer as before. The new words themselves sit behind his sign-in, so no container can see them live; he can, on any page (Email's subtitle now reads "Every email Purify sends, and who it reached.").

## Releases: a tick the phone-walk rule held back (2026-12-09)

His picture of 2.0's drop, "With the store submissions", and his word: "why doesnt this work", then "you already know v2.0 is out". Tapping App Store promo text was refused by the drop's rule that a store text goes out only after a walk on a real phone (D3.5); no iPhone walk was ever recorded for 2.0, and the page said so with a file's name and offered no way through: a tap that changed nothing. The two texts beside it were ticked only because a chat had recorded them by hand, on his words.

- **Done on his word:** 2.0's App Store promotional text is recorded as set, ahead of a phone walk (`node scripts/drop.mjs sent appstore-promo`, his words "you already know v2.0 is out").
- **The fix, for every drop:** a tick this rule holds back now says so in plain words ("Not marked: no walk of this version on a phone is recorded yet.") and offers **Mark it anyway**, which records the mark as his own call; the check then says it as a warning, not a refusal. Only this rule is lifted that way; every other refusal stands. `lib/drop/live.ts` (`MARKED_ANYWAY`), `app/api/admin/drop/route.ts`, `components/admin/tabs/DropTab.tsx`; the test in `lib/drop/__tests__/dropRules.test.ts` fails on the old code.
- **On the website (2026-12-09, about 21:00 UTC), at his word: "yes".** The fix alone, taken onto main (`76f5179c`); the whole unit suite, the website build and the push guard passed on that tree. After: the site and `/api/app/release` answer, and the drop's route stays closed signed out (403, read and write). The button itself shows only to him, signed in.

## Releases: a release that is out, and cleared (2026-12-12)

His word, on 2.0's page a week after both stores had it: "i need the admin panel to have better context modules. v2.0 is already out and this isnt cleared". The page still said "No drop day yet", "The check refuses one piece", Store day 6/7 and "No phone walk" under each store.

Why it was not cleared, found the same day:

- **The refusal.** The 2.0 note on What's New is missing one line that the file's note has: "History holds every bishop of Constantinople in turn, from Patriarch Bartholomew back to the Apostle Andrew, whom Christ called, from the Ecumenical Patriarchate's own list." It went into the file at his word on 8 December (`abae63e1`) and never into the live table (59 of the note's 60 lines show on purifyapp.net/whats-new). The release's words quote it, so the check refused that point. Readers do not see the line either. The fix is his tap: Release notes queues the file's words and he accepts. No chat holds the key to write the table, and none should.
- **The cards.** "Release cards" still waited on "the card set", made on 8 December (`docs/brand/kit/cards/release-2.0-*.html`). The wait was never lifted, so the piece could not be ticked: Store day stayed at 6/7.
- **The page.** It knew only the days before a release, so it said "No drop day yet" and "No phone walk" after the stores were serving the build.

What changed (on the branch, drawn for his yes; the website waits for it):

1. The line under the release's name says where it stands: "Out since Mon 7 Dec · 1 left", then "Out since Mon 7 Dec · Cleared" (`releaseStanding`, `lib/admin/releasePath.ts`). Out is the first day a store serves the build; cleared is out, with nothing left and nothing refused. Once out, a warning (a store text sent before a phone walk) no longer shows: it is history by then.
2. A refusal whose fix is in a note says so in plain words, with the way there: "What's New is missing a line of the 2.0 note: ..." and **Fix in Release notes** (the finding carries its note, `lib/drop/check.ts`).
3. **Skip**, in an open piece: a piece that will not go out is marked so, never as sent. The row says "Skipped Sat 12 Dec" with a bar across its box, and a tap on the box takes it back. Kept as a "skipped" row in `admin_tasks` (the table already allowed it, so no SQL).
4. Stores: "No phone walk" goes once that store serves the build, and "New build 111" becomes "Build 111".
5. A tick or a skip keeps its step on screen. The last open piece of a step used to move the page to the next step under his finger, so the change he made was never seen.
6. 2.0's Release cards wait on nothing now: the set is made, so he ticks it once posted, or skips it.

Pictures, phone first (`docs/plans/v2.0/admin-review/`): `releases-out-phone.jpg` (2.0 today), `releases-out-refusal-phone.jpg` (the refusal opened), `releases-out-skip-phone.jpg` (Release cards opened, with Skip), `releases-cleared-phone.jpg` (after the line is accepted and the cards are ticked or skipped); `releases-out-desk.jpg` and `releases-cleared-desk.jpg` at the width he works at. Drawn in `app/admin/releases-preview` (`?state=out`, `?state=cleared`), which draws 2.0 as it stood. checkMock on all four phone screens: no contrast, size, stripe, sparkle, ray or dash finding. Its palette rule flags the admin's own colours, as on every admin page (the admin does not take the app's reading palettes), and its dashed-box and mirror rules flag the preview's "Cannot tell" strip, which shows only because the preview's checks answer 403. Walked at phone size with touch: Skip marks the row, the step stays, "1 left" goes, and a tap on the box undoes it.

## Catalogue: the import, filled in by itself (2026-12-12)

His word, on a Temu import: "can we refine the product import design and system and make it more minimalist and easier, and more i say automatic". The form he showed came up with the seller's name for the thing ("vintage orthodox cross pendant necklace men women silvery - Temu"), the same in its web address, filed under Saints as Printed & Mounted (the form's defaults, wrong for a necklace), shipping guessed, and a price he typed over: the import offered 40, 50 or 60% margin while his listings keep about 80%. Twenty fields on one sheet, three of them labelled in the builder's words ("stores 2499 cents", "Classification (what it physically is, honest labels only)").

What changed (on the branch, drawn for his yes; the website waits for it):

1. **It fills itself in** (`lib/shop/importAuto.ts`, tested in `lib/shop/__tests__/importAuto.test.ts`):
   - **Name:** the seller's title without the marketplace, the audience ("men women") or selling words, and never an age a new thing does not have ("vintage", "antique"). A colour that is a finish becomes the variant ("Silver-tone"). What was left out is said under the name. His example comes out as "Orthodox Cross Pendant Necklace, Silver-tone".
   - **Section and what it is:** read from the thing's own words (a cross on a chain goes to Crosses as Cross & Chain; a prayer rope, incense, an icon by its subject and material, a flag, clothing). When the words do not say, the box reads "Pick one" and nothing saves until he does: never a wrong default.
   - **Price:** at the margin his own listings keep (the middle one, once three have a known cost), up to the next .99. Under it, plainly: "Keeps 80% · Temu $4.29".
   - **Shipping time:** the one he gives that seller's pieces most often ("as your other Temu pieces").
2. **One short card.** Paste a link, Import, then one card: photos, Name, Price, Section, What it is, the shipping line, and **Save as draft**. **More details** opens the full form with all of it already in. A draft is never public: it goes live when he says so, as before.
3. **The full form speaks plainly:** "Section", "What it is", "Price" with "Keeps 80% · Temu $4.29" under it (or "$24.99 at checkout" when the seller's price is not known; a slipped digit still shows, as a margin that cannot be right), "Web address" for the slug.
4. **Kept as they were:** the photo rights. Photos stay on the seller's server unless he ticks that the seller lets resellers use them, and a listing whose main picture is on a seller's server stays out of the shop (`lib/shop/imageRights.ts`). The way through a blocked page (paste its source) is unchanged.

Pictures (`docs/plans/v2.0/admin-review/`): `import-empty-phone.jpg`, `import-card-phone.jpg`, `import-card-desk.jpg`. Drawn in `app/admin/import-preview`, on his example with a made-up seller price and the shop's own cross photo; nothing is fetched or written there. checkMock on both phone screens: clean. Walked at phone size with touch: Import fills the card, and Save as draft saves.

A risk named to him: some regional versions of Temu's terms of use say the service is for personal, non-commercial use (Cyprus, Georgia); the US version was not confirmed. Buying from Temu to resell can mean cancelled orders or a closed account, and the risk is his to weigh.

### The import's three prices (2026-12-12)

His word, on his second import, where Temu hid its price and he typed his cost into the price box: "If the price doesn't actually show on the page, I type in the price after shipping, and then you're going to do a cheap ... moderate ... and then a premium price ... and you allow me to choose which one ... and you're gonna include the discounted price ... just in case we do discounts."

- **Cost with shipping**, its own box on the card: the page's price when Temu shows one (he adds shipping), empty when it hides it. It is saved as the piece's cost, so the Catalogue's "keeps" stays true.
- **Three prices** from it (`priceTiers`, `lib/shop/importAuto.ts`): Standard at his usual margin, Moderate ten points under, Premium five over (near the top, five points is already a much higher price), each ending in .99, each with what it keeps and its price at 20% off and what that still keeps. 20% is the deeper of his own "fifteen or twenty percent" for the shop's standing offers (`lib/shop/promotions.ts`). His $3.31: Moderate $13.99 (keeps 71%; $11.19 on sale, 65%), Standard $21.99 (81%; $17.59, 77%), Premium $29.99 (85%; $23.99, 82%).
- A first cost picks Standard; a tap picks another; **Or your own price** takes any other, with what it keeps and keeps on sale.
- **Temu's wall, said once:** when Temu hides its price and photos, the card says so and opens the paste-the-source step in place; the reader's two notes that said the same are not repeated.
- Pictures: `docs/plans/v2.0/admin-review/import-prices-1-cost.jpg`, `import-prices-2-pick.jpg`. checkMock clean on both screens in a fresh page (a full-page screenshot taken first leaves the page measuring as if a mouse were used, which once read the menus as 39px; on a touch screen they are 46.8px). Walked at phone size with touch: a typed cost picks Standard, Premium sets $29.99, a price of his own unpicks the three, the source box opens, Save saves.

The listing's video, his second system, is planned and waits for his yes to its SQL: `docs/plans/v2.1/listing-video.md`.

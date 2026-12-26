# Purify 2.1: what is in it, and the order

For his yes. Nothing here is built until he says so. Written 2026-12-09 by the 2.1 chat (session_01VuYTwbeHrdh46zsjppvCih) from the branch at `06e832db`. The steps that ship it are `RELEASE.md` beside this file; each change readers can see goes in `since-2.0.md` as it is done.

Sizes, not prices (CLAUDE.md, "No money or token estimates"): how big, how hard, how risky, and why.

## His yes (2026-12-09)

"yes measure and see what you can optimize and then we will add stuff optimally". The scope stands as written, and the size comes first: measured the same day, with what can come off, in `size.md` beside this file. The branch's export was already over its ceiling (85.3 MB packed of 85.0), so the size work is the first piece of 2.1, before anything is added.

**Done the same day at his word, "do those fixes"** (`6c5de47d`): 85.3 to 74.8 MB packed, 10.2 MB of room under the ceiling (`size.md`, "Built"). Found on the way: 27 checks of the export walk fail on the branch as it was, before the fixes (sections 30, 33 and 48: the bell's board message, Genesis 1's first verse, Prayers' Practices). Mended at his word "fix those" and walked green (`a9f3ed19`, `a2665477`, `11af452c`; `size.md`, "Read and mended"), and walked green again on 2026-12-13 on the branch's head with the eleven new saints (`73a129c5`: sections 30, 33 and 48, 9, 95 and 86 checks, every one passed).

## A. His asks for 2.1

1. **The saints readers asked for** (his word, 2026-12-08). **His list is his tags of 2026-12-10** (four Community posts: `c6db2640`, `7f4f1372`, `0605a827`, `0485e2b4`). **Built on the branch, 2026-12-13, at his yes ("start adding those saints first"):** eleven new saints (`6d59df8f5`, `b7e9815da`), as St Nicholas Cabasilas and St Job of Pochaev were already in. Two wait on a permission for a picture (St Ivan, the Optina Elders; `docs/1.9-build/ICON-PERMISSIONS.md`); the rare saint of post `7f4f1372` still waits on a Church source. On the website since main `ad93137b` (2026-12-13, 18:08 UTC), at his "yes push out the saints"; in the apps with the 2.1 store builds. New to Purify, proposed for 2.1 (13): Christopher of Lycia; Wenceslas of Bohemia, Ludmila his grandmother and Ivan of Bohemia (the Czech saints asked for; Ludmila is ours to add); Innocent of Kherson; Athanasius of Brest; Symeon of Thessalonica; Nicholas Cabasilas; Job of Pochaev; Ignatius Brianchaninov; Dionysius the Areopagite; Philaret of Moscow; the Optina Elders (one page, their synaxis). **Already in Purify, and each can be chosen as a patron** (nothing to build): John of Kronstadt, Mark of Ephesus, Photius the Great, Tikhon of Zadonsk, Theophan the Recluse, Seraphim of Sarov, John of Shanghai (John Maximovitch). **To verify first:** the rare saint of post `7f4f1372`, whom none of our calendars names: a Church source for him and his movable feast before he is built. **Not on the Church's calendars as saints, so not on the saints list** (his call, and a priest's, whether any of their works belongs in the library, and only where public domain): Fr Seraphim Rose, Archbishop Averky (Taushev), Metropolitan Philaret (Voznesensky) of New York, Patriarch Jeremiah II, Patriarch Dositheos of Jerusalem. Thirteen meets the minimum of ten (D0); seven more reach the aim of twenty, by his picks. Each saint is built as the others are: a Life from public-domain sources, verbatim and named; a picture whose rights are recorded (`lib/saints/iconRights.ts`), or the saint goes on the list of permissions awaited; place in the saint web. Size: medium, by the length of the list. Hard: the sources and the pictures. Risk: some (a saint with no public-domain icon waits on a letter; the app's size, item D2).
2. **A big list of chants** (his word, 2026-12-08). **Waits on him: his list, his transliterations where he has them, and each recording uploaded from his PC** (`Homebase/tools/r2/upload.mjs`). Each follows `docs/chants/ADDING-A-CHANT.md`; the words as sung, one to one, timed word by word (CLAUDE.md, "Chant words as sung"); where he sends no transliteration, ours, made by rule and checked. Recordings stream from R2, so they do not grow the app. Size: medium to major, by the list. Easy to medium each. Risk: some (a holder may ask for words or a recording to be taken down, his accepted risk).
3. **The life of Christ, from the Annunciation to Pentecost** (his word, 2026-12-08). The plan is `life-of-christ.md`; **his four calls there come first** (where it lives, free or Plus, beyond the Gospels or not, the Gospels' order). Then, each at his yes: the list of about 80 steps for him and a priest, one still, the build. Size: major. Hard. Risk: some (doctrine, guarded by the priest; pictures' rights; the app's size).

4. **The minimalist batch** (his yes of 2026-12-14, "yes to all", through the arbiter's session: build before the Dec 16 freeze, 9 to 11 dropped first if time runs short). **1 to 8 and 11's label built on the branch, 2026-12-14**, each with its test; the export walked in 21 sections, 709 checks, none failed. 9 (onboarding to two or three steps), 10 (the phone menu's five and More) and 11's grouping by Father are held. The record and its pictures: `minimal-batch/`.

5. **The fifty's 43 yes** (his word, 2026-12-14, "Put all 43 in 2.1", over the recommendation to keep the redesigns and new features for 2.2). So the Dec 16 freeze no longer holds and 2.1's day moves (D4). The fifty, his answers and his notes: `docs/plans/suggestions/2026-12-14-fifty.md`. In this order:
   - **Fixes**, each built with its test and walked, then shown to him before and after: the website's routes and links (2, 3, 19, 45); each thing once (10, 11, 21, 26, 28, 34, and 47's walk check); readable at every size (4, 9, 38, and 48's walk check); calm (7, 12, 14, 36); You and Community (30, 31, 32, 33); the price where Plus is sold (40, 41).
   - **Words for his yes** before they are built: 37 (what happens to an ask), 44 (the library stays free).
   - **Drawn for his yes** before they are built: 5, 6, 8, 13, 15, 18, 29, 39, 50, and 20 (a maybe he asked to see drawn first).
   - **Majors**, each planned here before it is built: 16 (listen to today's readings), 17 (a feast's eve), 23 (a chapter's own conversations), 46 (one Today), 49 (the app's size, into packs).
   - **Measured**: 42 (the Plus pill on the reading screens) and 43 (Plus after the one-bar change).
   Not in 2.1: 35 (his no) and the maybes 22, 25 and 27. Open: 1 and 24, his answers awaited.

6. **Every section redesigned** (his word, 2026-12-23: "we're going to do a new entire revamp on all the sections ... I'd say you can add that to a version 2.1 checklist"). Our style as it stands, five ways to refine it and the order: `every-section/README.md`. Major, hard, some risk (readers lose their way if everything changes at once). Nothing starts before the Claude upgrade and his go. **Open: 2.1 or 2.2.** Recommended: 2.2 for the apps, and the website section by section, since 2.1 needs only two chants and two prayers for the stores.

7. **The talk of 2026-12-23** (his word: "we're not working on anything. This is noting, talking about it first"): the reader pre-recorded in two voices, Today's audio, a new front page with seasons, readers' saints, Pray together finished, the reading room and its readers. What is there, the suggestions, and what they push to 2.2: `talk-2026-12-23.md`. **Decided the same evening: the next store update is 2.5, with everything in it, told as the chapters 2.1 to 2.4** ("package everything into 2.5"). The rest of the talk is not decided yet.

**His other tags of 2026-12-10** (`docs/community-tags.md`; by post id alone):

- `fa326b4a`, the iPhone widget's patron picture stretched: **done before the tag.** Mended in 2.0 (`d87b6115a`, 2026-11-29: cut to its frame at the face, never blown up), which the App Store serves from 2026-12-08; the post was written on 1.9.
- `edc8d322`, the digital prayer rope missed: **his call.** He took it down on 2026-10-10, in 1.6 (`docs/audit/continuation-ledger.md`, that day); readers' own rope sessions are still on their devices, unread. If it comes back, a design for his yes first.
- `339ca22f`, the Kiev Caves Paterikon in the library: **his call.** No public-domain English translation is known to us; the standard one (Heppell, Harvard, 1989) is under copyright. A search for an older one comes first.
- `52a05550`, a question of doctrine on the Transfiguration: **for a priest**, and none reviews Purify at present (`docs/editorial-standards.md`, note 8). The Church's own words on Christ's two natures are in the app: Chalcedon's Definition of Faith (`data/councils/chalcedon/the-definition-of-faith.json`).

## B. Promised to readers, kept in 2.1

1. **The History journey on a real map in the apps.** The 2.0 story card says it "comes to the apps in 2.1". On the website now; in the apps it comes with the store build. Small, unless the map's tiles grow the app past its ceiling (D2): then measured first. **Built on the branch, 2026-12-13** (`4028baf7`, `8b49f191`; "then carry on with 2.1", his word through another chat): the Fall of Constantinople opens on the board in the apps as on the website; the apps carry its ground and reliefs (0.1 MB, 76.5 MB packed of 85) and ask the website for the pictures and their depth maps; the board stops above the tab bar, so the step's words are never under it (the first export's picture caught that). Walked: History sections 42, 43, 60, 67, 70, 73 and 77, every check passed. Phone pictures: `history-journey-apps/`. It reaches readers with the 2.1 store builds.
2. **Community links in the apps.** Links in posts by moderators and the owner open on the website since `d6dc81a66`; the 2.0 apps draw them as plain words. Small. Moderators' links also wait on **his yes to that SQL** (`docs/plans/v2.0/community-links/README.md`). **Nothing left to build (checked 2026-12-13):** the links are drawn by the same code in the apps (`CommunityClient.tsx`, LinkedText: purifyapp.net addresses open inside Purify, others outside it), so they reach readers with the 2.1 store builds; the owner's work today, moderators' at his yes to the SQL.

## C. Moved to 2.1 from 2.0's cut line (`docs/plans/v2.0/SCOPE.md`)

His word on each decides whether it stays in 2.1 or waits longer. Recommended order below.

1. **The Church's calendars by jurisdiction, with their fasting rules** (D7, "2.1 outright" by his word). OCA first; the tradition chosen in the Calendar and saved to the account. Needs **his sign-off on its SQL** and each rule through the clergy queue. Medium, hard, some risk (doctrine, a migration).
2. **Reminders that need no account** (D5, recommended first of its group). Small to medium. Safe.
3. **A reader's answers on their account, with new terms and the EU step** (D1). Needs a migration (his sign-off), the privacy page, the stores' data forms and **a lawyer's read**; the lawyer sets the date. Medium, risky (legal). Recommended: only if the lawyer reads it in time, else 2.2.
4. **The welcome on Today** (D2, mock-up 13, on hold by his word) and **"What are you looking for?" reworked** (D3; its test place frees on 2027-02-09). Recommended: 2.2, after that test ends.
5. **The plans table** (Plus and Pro line by line). Small. Safe.
6. **Silver Night art.** Discover has it from 2.1 (his word, 2026-12-24: `discover-pictures.md`); the rest is dark and ships when every picture is there; the missing ones are his (`docs/brand/art/IMPLEMENT.md`; `docs/NOW.md`, item 8). Recommended: in 2.1 only if the pictures come.
7. **One iPhone link to the gift and Plus for life** (his yes of 2026-12-03: after the Supreme Court, and a lawyer reads it first; `docs/plans/v2.0/us-buying-rules.md`). Recommended: out of 2.1 unless both have happened.

## D. What binds every piece

0. **A minimum for every update, from 2.1** (his word, 2026-12-09; CLAUDE.md, "A minimum for every update"): 2.1 adds at least 10 saints (20 the aim), 2 chants, 2 history stories and 2 prayers that 2.0 did not have, or its day moves. A test refuses the version bump short of it. His saints and chants lists (A1, A2) are where the first of them come from.

1. **Plan, his yes, then build.** Designs drawn from the app's own components, passing `checkMock`, each with its reasons.
2. **The app's size.** Measured and made room for on 2026-12-09: 74.8 MB packed of the 85 MB ceiling, about 10 MB free (`size.md`). Saints' icons, the Holy Land map and the History map add to it: each is weighed as it is added, and anything large (the life of Christ's icons above all) streams from the website as History's pictures do, unless he chooses to carry it.
3. **The store builds in readers' hands.** The website runs ahead in silence; every push to main is held to the 1.9 and 2.0 apps (`scripts/apps-compat.mjs`).
4. **A release ships finished.** A fault found while 2.1 is made goes into 2.1; the date moves instead.
5. **The pre-build gate** before any test build reaches him.

## The order, recommended

1. His lists (saints, chants) and his four calls on the life of Christ.
2. ~~The size (D2)~~ done 2026-12-09: 74.8 MB packed of 85. ~~The 27 walk checks that failed on the branch~~ mended the same day (`size.md`). Then B1 and B2 (promised; small).
3. Saints and chants as his lists and recordings arrive, a few at a time.
3b. The fifty's 43 (A5): the words and drawings sent to him first, so his yes comes back while the fixes are built; the majors after.
4. The life of Christ: the list, the still, the build.
5. C1 the jurisdictions' calendars, C2 reminders, C5 the plans table; the rest of C as his word says.
6. The freeze, the note, the gate, the store builds, the drop.

No drop day is set until every piece is done and the gate has passed.

## What is his

- The list of saints.
- The list of chants, his transliterations, and each recording uploaded.
- The life of Christ's four calls (`life-of-christ.md`, "His calls").
- Which of section C is in 2.1.
- The SQL of the community links and of the jurisdictions' calendars.
- His yes to this page.

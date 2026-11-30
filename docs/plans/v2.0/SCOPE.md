# Purify 2.0: what is in it, and the cut line

His words: "1.9 is live we are making v2.0" and "Full 2.0, wait" (2026-11-25, `docs/handoffs/store-build.md`); "organize everything and start working on v2 0" (2026-11-27).

One page: every piece of 2.0, where it stands, whose it is and what it costs. The steps that ship it are `RELEASE.md` beside this file. Costs are estimates from the rate in `docs/NOW.md` (Spend) until measured. Written 2026-11-27 from the branch `ccr-07896cf2-bo0afd` at `ab503faf`.

## Why the date matters

The account step after the welcome is on the main web since 2026-11-25 and reaches phones only with 2.0. Until then sign-ups in the apps stay near 2.7% of visitors, where they were about 5.5% with it (`docs/handoffs/store-build.md`). Level 1, Purify paying its own bills, needs about 36 paying members; there were 17 on 2026-11-24 (`docs/plans/levels.md`). So each open piece below is either needed for 2.0 or moves to 2.1.

## A. Built on the branch: ships with 2.0, needs only the gate

1. **Heart alone:** the phone's own voices gone, the Voice sheet gone, Listen only where Heart's recording is (Updates 98r and 98s).
2. **What's New's line** in 21 languages: seven more Bibles, Purify Plus named.
3. **Gate 6c's fix round:** 98t, 98u, 98v (`docs/handoffs/updates-98t.md` to `98v.md`).
4. **Onboarding rows 0 to 3** (`docs/plans/onboarding-2.0.md`): the week's card mended on Today; Find a parish with the guide's card and the reader's region first; "Done for today" on all 63 days of the weeks, dark until lit (`DAY_FRAME_LIVE`); Admin, Onboarding by road and first pick; the brief's line for each test.
5. **Keep Plus:** "Your Plus ends on <day>" and Keep Plus on the Plus page (`0517bbd7`). Owed: a still for his yes, and a look on a real phone with renewal off.
6. **From main, reaching phones only with 2.0:** the account step after the welcome (`aefe1114`), the first Liturgy guide's mend (`60c400d3`), fewer calls to the database, Buy Me a Coffee gone.

## B. Known faults: all in 2.0

His rule: a release ships finished, and a fault never waits for a point release. Each mend comes with a test that fails on the old code. About $20 to $40 together, with one export to check them.

1. **Mended 2026-11-27:** German and Urdu: "2 weitere" on Today under 4.5 to 1 (now the house's secondary strength, `text-paper/65`); in German the Creed's row, also on council pages, cut short (its title now wraps). Tests: `lib/today/__tests__/readingsMoreContrast.test.ts`, `lib/theology/__tests__/rowTitlesWhole.test.ts`.
2. **Mended 2026-11-27:** Pentecost's page showed "Paul's missions" twice: "Earlier" and "Later" now pass over what the chain of events already names (`lib/history/alongTheLine.ts`, its test over every published event).
3. **Mended 2026-11-27:** `/journal/` reached from You marked Bible: a page with two homes now lights the tab the reader came from (`lib/nav/tabLit.ts`; the journal named in `tabBar.test.ts`'s one exception).
4. **Mended 2026-11-27:** Arabic: PractiseSheet's Change button was 41.9 px wide; both its pills now hold 44 px (`lib/ui/__tests__/practiseTargets.test.ts`). Not walked: the sheet is behind a Plus feature.
5. John 1's Community link goes blank for 211 ms on the way.
6. Four page switches 98t could not reproduce: the Creed into a council document (blank), the Bible to 1 Samuel (cut), the doctrine shelves to vestments (flash), the work pill (26 px).
7. **Mended 2026-11-27:** ChooseSheet's hidden note kept its margin, 98v's Share fault's shape; the rule now holds every component (`lib/ui/__tests__/hiddenLinesNoRoom.test.ts`).
8. The week's card reads "Tomorrow: Pentecost: the Descent of the Holy Spirit", two colons. His word: proposed, the page's own bar name ("Tomorrow: Pentecost").
9. Testers mode only: the Testers mark over the Bible's chapter pill, and cut short for "Another Christian tradition".
10. **Mended 2026-11-27:** the website's hourly heartbeat was cut while it finished a long send, so Render called it failed: the email jobs' share now goes after the answer, as the reminders do (`lib/ops/__tests__/emailAfterAnswer.test.ts`). Reaches the main web with 2.0.
11. **Mended 2026-11-28:** the Verse of the Day's Listen played the whole verse when the card showed part of a long one (his word: "when you click play it starts playing the whole verse rather than what you see", on Luke 10:20). The recordings are timed by whole verses, so each part's start and end were measured from the sound (`scripts/verse-part-times.py`, a speech model for which word is which, then the silence between words) into `data/today/verse-part-times.json`, and Listen plays only that (`lib/today/versePartTimes.ts`). Tests: `lib/today/__tests__/versePartTimes.test.ts` holds every part to its verse and its words, and `verseListen.test.ts` stops at the part's last word. Walked on the export the same day: the card's Listen began at "rejoice" and ran 0.17 s past the end, because the player gives its place only four times a second; every span heard through Listen, today's readings too, now stops on its end by the player's own clock. A pick with a part added later needs the script run again; until then, and for a pick that arrives in a content pack, the whole verse plays.

## C. To build for 2.0 (recommended in)

1. **Onboarding section 5, after day seven:** 5.1 the week's close and 5.2 its next step by road (being drawn now), then 5.3 "I went". About $28 to $47. In because 2.0 lights "Done for today": without a close, a kept week ends on a bare line. The plan: `docs/plans/onboarding-2.0.md`, "Section 5, after day seven: the plan".
2. **"Studio Audio" on Purify Pro** (`lib/premium/plans.ts:217`), a perk promised as coming while Heart is the only voice: keep or remove, his word. The gate fails a line that promises what is not true. Removing it: about $2.
3. **Lighting "Done for today":** the privacy page's sentence saying "kept" (his read, `docs/plans/reader-map.md`, section 12), and lit for every reader or as a tested fork (his word).
4. **New store pictures** from the 2.0 export: the 1.9 set shows old screens. The variants he kept for 2.0 (2026-11-12) only if he wants them. About $10 to $20.
5. **iOS:** Apple needs the iOS 27 SDK for uploads from April 2027, and iPhone Duo pictures for apps built on iOS 27.1 or later. Check the runner now so 2.0's iPhone build is not stopped by either. About $2 to $5.
6. **The fast, not set on a Catholic's or a Protestant's day** (his word, 2026-11-27, about 20:40 UTC: "make it so that protestants or Roman Catholics don't see anything fast related that's applied (but they can still learn about it)"). Built: `fastApplies` in `lib/onboarding/road.ts`, read by Today (the rail, the date line, the Nativity Fast's count), Prayers (the date line, its tone, the day card, the fast day's prayer), the journal's day lines and Settings (no fasting rule to choose). Held by `lib/onboarding/__tests__/fastNotApplied.test.ts`. Stays for them to learn from: the Fast's own page, search, the reading room, Theology, the FAQ, the prayers of the fast. **His call:** the calendar (kept as the Church's year, its fasts shown as reference) and the home-screen widgets (they draw their fast chip always; hiding it is native work and a look on a real phone).
7. **One bell for everything** (his word, 2026-11-28; his yes the same day): Your orders, Pray together, From other readers, From Purify with the weekly announcement (`docs/plans/v2.0/bell/`, `lib/notifications/`). Built and tested; walked on the export with sample rows.
8. **The Christmas gift of Plus** (his words, 2026-11-28: "yes draw the gift page", then "yes build the gift page at 59.99"): built (`lib/gifts/card.ts`, `docs/plans/gift/`). It can go to the main web ahead of 2.0 on its own, at his word, after his yes to its SQL.
9. **Campaigns: the count and the status bar** (his word, 2026-11-28): how many are praying, and one quiet line of what just happened ("__ posted an announcement", "__ just prayed", or "Someone just prayed" for a reader who keeps their name private). Noted; to be drawn for his yes. Needs a reader's choice about their name (a migration, his sign-off).
10. **Editing a campaign, whenever its creator opens it** (his word, 2026-11-28: "allow me to edit my prayer campaign whenever i open it on pc and mobile ... (but not title)"). Built on the branch: Edit in the campaign's menu at any time, its icon (the prayer book's eight) and what it asks prayers for; the title and who it prays for locked, and the start page says so under the title; an edit after a moderator's read stays up and lands in the moderators' open reports (his answer: "stays up updated but notification gets sent to mods anyways"). The menu reaches the computer too: until now the website at 768px and wider drew no ••• on a campaign, so no creator could end or edit one there, nor a reader report one. No SQL: the icon is kept in the column July's picture used. Its words are in English so far. Photos (and a photo as the banner, which the page already wears once one is cleared) turn on after his P1 to P3 (`docs/1.9-build/OWNER-STEPS.md`). Tests: `lib/campaigns/__tests__/routes.test.ts` ("editing a campaign ..."), `change.test.ts`, `carried.test.ts`, `model.test.ts`.
11. **The Bible on a computer: the words centred, the phone's window on a click** (his word, 2026-11-29: "make the text appear in the center and lets redo the desktop editorial tools system to match similar to mobile"). Built on the branch: the hover circles beside every verse are gone (they took about 170px unseen, which put the words left of the centre); a click opens the phone's window, a double click highlights, a drag still marks words, the right-click menu stays, and the verse's keyboard door is on every screen. Walked on the website at 1280: the words centred under the title (571 and 571), a click opens the window (checkMock passes), a double click highlights with no window, a drag opens nothing; on a phone a lone tap still opens nothing. A Father's work (components/saints/ParagraphRow.tsx) keeps its circles: his call.
12. **The account's list in his order, two rows gone, the Reader's panel scrolling, and smooth windows** (his words, 2026-11-29). The computer's account list: What's new, Purify Plus (the Pro perk under it where it shows), Settings, Privacy, About, Support, Sign out; Export your library stands in Settings. Your rule and Prayer campaigns left the computer's list and the phone's You, scheduled into 2.0's batch for the apps; the names a reader carries are counted on Prayers' door to Your rule (components/prayers/NamesYouCarry.tsx). The Reader's panel scrolls within the window. A centred sheet on a computer no longer blurs the whole page behind it (lib/ui/useDraggableSheet.ts), the cause of the stutter: 56 frames in 0.9s with none past 25ms, from 36 with ten. Test: `lib/nav/__tests__/accountOrder.test.ts`.
13. **The Greek beside the World English Bible** (his word, 2026-11-29: "add interlinear greek to the WEB bible version (OT and NT)", then his pick "Both, with word links"): the Greek verse by verse in both Testaments (the Old Testament in whole chapters or the note, about 6 in 10), New Testament word links held to a recorded 300-link check at 97% or left verse by verse, Nestle 1904, and the Interlinear switch hidden on the other six downloaded Bibles, where in 1.9 it shows and does nothing. Plan: `docs/plans/v2.0/web-interlinear.md`, by its side chat (session_01VuYTwam9LBwuhS6VoovfBJ, Opus 5.5 at max, his word). The mock-up first, then his yes, then the build. About $45 to $70.
14. **Priests verified by a church email and the directories** (his word, 2026-11-29: "we need more ways to verify if they are a preist", then his pick "Church email + directory check"): a code to a parish's or a jurisdiction's address, a name and parish matched against the public clergy directories before the seal, and the readers waiting for the seal asked in their bell to finish it. Plan first: `docs/plans/v2.0/clergy-check.md`; its table needs his yes on the SQL.
15. **The Fathers' commentary, short first** (his word, 2026-11-29: "make a system that easily explains what the church father meant in clear english and then its full reading with the exact quotes"; his pick: "Your priest reads each"): a plain summary of what the Father meant at the verse, then his exact words for it, not the whole homily. Drawn first with St Basil on Genesis 1; summaries are drafted and wait in the editorial queue until his priest approves each (docs/editorial-standards.md). If he likes it, a new Opus 5.5 max chat applies it to every Father.
16. **Learn by heart, by topic: sets** (his word, 2026-11-29: "it can realistically be universal, but I still think there should be presets so the system's more clear on what it shows. and schedule this for version 2.0"). Remember's blanks and boxes over chosen sets: The Creed, The Seven Councils, The Essence and the Energies, The Theotokos, each card the Church's own words opening at their place, never a sentence of ours; a quiet "Learn these words" at the end of a council's or a theology page. Built, and released marked at his "yes" (2026-11-30): `learn-sets.md`. In Plus, the Creed as prayed. On the main web now, in the apps with the 2.0 batch; marked for a priest's later reading (clergy queue item 33). No paid compute and no SQL.
17. **Pro's EIKON Box: twelve a year, sent, not claimed** (his words, 2026-11-30: "It shouldn't be a claiming system", "the guaranteed 12, so we can actually budget"). Built on the branch: `eikon-box-12.md`. Waits for his SQL sign-off and the 2.0 drop, when the new terms and their notice go out together.

## D. His call: 2.0 or 2.1 (where the date is decided)

1. **A reader's answers on their account, with new terms and the EU step** (his words, 2026-11-22: "no more local. it stays on their accounts.", "just add it in v2.0 with new terms"). Needs: the reader's yes in onboarding, the privacy page, the stores' data forms, a new table (a migration, his sign-off), and a lawyer's read. About $40 to $80 of work; the lawyer's time sets the date. **Recommended: 2.1.** Today's privacy page says the answers stay on the phone, and that stays true until then.
2. **The welcome on Today** (mock-up 13): on hold by his word. **Recommended: 2.1.**
3. **"What are you looking for?" reworked** (mock-ups 2 to 4): its test place frees on 2027-02-09. **Recommended: 2.1.**
4. **Section 5.4, the Church's own day after day 8:** about $10 to $20. **Recommended: 2.0** if 5.1 to 5.3 go smoothly, else 2.1.
5. **Noted, his to pick:** reminders that need no account, a week that waits, the first prayer in the first minute, a welcome email by first pick. **Recommended: reminders first, in 2.1.**
6. **Campaign pictures and their legal steps** (planned for 1.9.1, his word of 2026-11-11): 2.0 or after.

## E. The release itself

The checklist is `RELEASE.md` here: the list frozen (`since-1.9.md`), the note, the six version numbers, the gates (typecheck, unit tests, both exports, the web build), the pre-build gate on the export (hours of machine; he sets how far each time), his walk of the test build, the drop's words, main at his word, the store builds, then the numbers that tell installed apps. About $45 to $90, most of it the gate.

## The cut line, recommended

**In: A, B, C, and D4. Moved to 2.1: D1, D2, D3, D5. D6 his.** With that, about $110 to $200 of work stands between today and 2.0, one piece at a time, each at his yes.

## The order from here

1. Section 5's drawing (5.1 and 5.2): drawn 2026-11-27, waiting for his yes (https://claude.ai/artifact/JmWyuPSczpraKth8R6pZan).
2. The faults (B), one at a time.
3. Section 5 built (5.1 to 5.3), then 5.4.
4. C2 to C5.
5. The release (E).

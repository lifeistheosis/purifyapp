# Pray together, new (N46)

Ven, December 29, 2026: "fully revamped community prayer design and system also". It is his Yes of December 26 to the three
designs of `docs/plans/v2.1/suggestions/notes/49-pray-together/README.md` (the board, one prayer's page, the word and the
counting), laid on the one design of January 1 (`../../system/system.md`). January 2: everything into the build
(`../../all-in.md`).

## What he had asked for, line by line

| His words | Where it stands |
|---|---|
| "fully revamped community prayer design and system also" (the note) | **Done.** Every page is new: the board, one person's page, tonight's prayer, asking, the three dots, the sheets, the row on a post and on a profile. The system too: one list in place of three lists and two more pages, and Amen |
| "prayer campaigns fully revamped" (December 26) | **Done.** The word went with them: what was a campaign is a prayer request, and it is called by the name of the one it is for |
| "It has to be clean and minimal, and yes mobile and desktop" | **Done.** Two things on the board, one on a person's page. Seen at 360, 434, 820 and 1440 wide and with a phone on its side |
| "The overview should be brief" | **Done.** Tonight's prayer and four names; "See all" opens the rest in place. The filter, the paragraph and the two pages behind it are gone |
| "Especially for mobile, I want it to feel smooth, look smooth, and I want it to be shareable" | **Done.** The icon goes with the finger into the page it opens, and stands still at Amen. Share hands on a picture, "Pray with me", with the link. It names nobody |
| No light behind an icon (the same night) | **Done.** Each hangs whole on the page's own ground |
| "allow me to edit my prayer campaign whenever i open it on pc and mobile. allow me to change the photos and banner (photo and banner only) (and description) (but not title)" (November 28) | **Kept.** "Change the icon or the words", behind the three dots, at any time. The name is shown there and is no field |
| "the title stays locked when you create the campaign and ensure that is mentioned whenever you put in the name of your campaign" (November 28) | **Kept.** Under the name: "A first name only, as the Church remembers them. It can't be changed later." |
| On his phone, December 29: an icon behind the title and the switch | **Gone.** Community begins with its name and the switch, on the page's own ground. On a computer the two stand on one line |
| The same: "Prayer campaigns", a button, "No one is asking for a campaign right now.", two links, "the rest of the page is empty" | **Gone.** With nobody asking, tonight's prayer stands there whole, and "Ask for prayers" beside "Newly asked" |

**Not done, and why.** How many prayed is not said, since nobody is counted yet (below). Nothing marks whom a reader has prayed for
today, and no "next person" stands after Amen: neither was asked for. What an asker writes later is in their own words on the page,
so updates and comments are gone with their doors, as his Yes of December has it.

## The plan

| Where | What stands there |
|---|---|
| Community, Pray together, and `/campaigns` | The Trinity whole, "Tonight at nine", Pray, "Remind me daily" in the apps; then one list: the reader's own, those they carry, their circles', the newly asked. Four rows, "See all" opens the rest in place. "Ask for prayers" on the heading's line |
| `/campaigns/nine`, new | Tonight's prayer: the Trinity carried into it, the Trisagion, Amen, Share |
| `/campaigns/detail` | One person: the icon of their need whole, "For Maria", the asker's own words, one quiet line, the prayer with the name in it, Amen, Share. Report and Block behind •••, with who asked |
| Amen | The words step back and the cross is drawn in their place, "Glory to God."; then Done, "Add to my prayers", Share |
| `/campaigns/new` | Asking on one calm page: for whom, a first name, their words, four rows, the blessing and the two ticks |
| The shared card | The icon whole, "Pray with me", the need and its last day, "Purify App" at the foot. It names nobody |
| Everywhere | "Campaign" goes; where a noun is needed it is "prayer request" |

**Off, and why.** Counting (who prayed at nine, how many prayed for one) needs a table and the privacy page's words: `counting.sql`
and `privacy-line.md` here, for his typed yes. Until then no number is shown and nothing is sent when somebody prays. The pages
take the numbers as soon as a server gives them (`nine` and `prayed` in the answers), and the check `counted` walks them so.

**In a test build alone** (`TEST_BUILD`): the head with the Trinity and tonight's prayer, its reminder, and which icon stands with
which need. A priest reads them (`for-a-priest.md`). Any other build begins with the list, and each need keeps the icon it has today.

**Still for testers alone.** Pray together opens to every reader only when `CAMPAIGNS_OPENING` says so, and that is his word
(`lib/campaigns/flags.ts`).

## How it is built

- `components/community/pray/`: the board (`PrayBoard`, `NineHead`, `NineReminder`, `PersonRow`), a prayer's page (`PrayerFace`, with
  `PrayerPage` and `NinePage` on it), its menu and its sheets, asking (`AskPage`, `AskSheets`), one stylesheet.
- **The first frame is whole.** A page is drawn from what the phone heard last, and the new answer lands behind it
  (`lib/campaigns/answers.ts`): in the app's memory alone, never on the phone, since it is other people's needs.
- **Amen is told to nobody.** No request leaves, and nothing is kept (`amen` in the walk).
- **The reminder** is the phone's own (`lib/push/nine.ts`): one notice each evening at nine, laid on the phone, so nobody is told who
  asked for it. The feasts and fasts (N55) leave it alone, and it leaves them. The notices' plugin woke a sleeping Android phone on
  the first evening alone: `patches/@capacitor+local-notifications+8.2.1.patch` mends it, as the plugin's own version 9 does. A build
  that has no such prayer takes back what a test build laid.
- **Words that may mean their writer is in danger** bring the line with the numbers, to them alone, and it stays after Amen.
- **What was begun and not sent** is there again after the rules, the Terms or a step back, while the app is open. Never on the phone.
- **The old addresses stand:** `/campaigns`, `/campaigns/mine`, `/campaigns/detail`, `/campaigns/new`, `/campaigns/rules`. Every route
  under `/api/campaigns` answers as it did, for the apps in readers' hands.

**Retired** (git keeps them): the board of 1.9, its rows and doors, "Your campaigns", the old page and the old form, twelve files. Kept,
though nothing mounts them: `CampaignPictures.tsx` and `CampaignNotes.tsx` (the asker's own pictures, updates and comments: their
switches are off on the server). A notice of an update that somebody wrote from an older app opens the page, which shows none.

**Words that still say "prayer campaign"**, each another's to change: the free plan's line (`premium.free.campaigns`), the Terms and the
privacy page (legal text, his yes), and what a moderator's log says of old work.

## Checks

`checks/walk.mjs` presses every button on the app's own export, with a finger: twenty-four parts, from the board to the keyboard of
both phones, all of them held. `checks/sample.mjs` has the made-up people. `WORN=1/3` holds each state it stops at to the design's
checker in all 22 looks.

- **The website,** on a made-up house with its real routes and its real tables, at 1440, 1024, 820 and 390 wide: a request written,
  sent, let through by a moderator, prayed for and come back from; its row on the asker's profile; and the door that stays shut for
  a reader it is not open for. A page opened from its link let the website's foot jump as it arrived: it stands still now.
- **An older phone** (the processor six times slower, each answer of the server 200 ms late), beside Android 123: a person's name
  stands on the screen **after 363 ms, where 123 takes 768**. Asking loses 8 frames of 46 as it opens, where 123 loses 11 of 75.
  Scrolled, the board and the asking page lose none. The movement into a person's page loses 10 frames of 46 where 123 loses 4 of 38:
  the page comes in whole, and the old one came in empty and was filled after.
- **Not looked at:** a real phone, an iPhone's own engine, and a whole Android build with the plugin's patch in it. The patch was compiled
  against Android's own classes and run on a stand-in for the phone: both kinds of alarm wake it at nine the next evening.

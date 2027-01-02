# Admin: languages counted, the owner's emails

The Overseer's brief of January 1, 2027, for Ven's notes N80, N53, N55 and N81 (`../notes.md`, his words).

| | Note | Stands at |
|---|---|---|
| 1 | N80, how complete each language is | Done. `docs/languages.md`, written by `node scripts/languages.mjs` |
| 2 | N53, the owner's brief tells what is true | Live since January 1. Every email to him is listed below |
| 3 | N55, what notifications the app sends | Found out: one table, what is wrong, and what I would keep, join or drop. Built since, rows 6 and 8 |
| 4 | N81, "Report a translation" on the website | Ven's Yes to the plan, January 1, 15:55 UTC. Built, proved and used in a browser: `report-translation.patch`. **Ready to ask for:** its table, then its line on the privacy page, each at his typed yes. Part 7 |
| 5 | Three mends for the website's next push | Built and proved: `language-editor.patch`, `digest-plans.patch`, `no-everyone.patch` |
| 6 | N55, each notification with its own switch (Ven's Yes, January 1) | On the branch since January 2 (`47541458f`), the apps and the website alike. The privacy page's sentence alone waits for his typed yes. Part 6 |
| 7 | N80, the languages in his panel (Ven's Yes, January 1, 16:02 UTC) | Built, proved and seen: `languages-page.patch`, for the website's push after today's. Part 8 |
| 8 | N55, the page of those switches, on the one design | On the branch since January 2, with Feasts and fasts. Parts 10 and 12 |
| 9 | N53, every email of his in the new look | On the branch since January 2. He sees them before and after in his checklist, and they go live with a push of the website at his word. Part 13 |

## 1. How complete each language is (N80)

"i actually want my Claude to track the language completion".

**The answer, January 1, 2027, version 2.1.** The menus are in every language, all but 43 lines. Almost everything a reader opens from them is still English.

- **The most complete after English:** Russian and Greek (40 in 100), then Arabic, Portuguese, Serbian and Spanish, level at 37. German stands at 27 and the other 13 at 20.
- **The largest gap:** the saints' works, in no other language. Reading aloud is in none either, prayers in German alone (9 of 27 texts), and 14 languages have no Bible.
- **Every version widens the gap unless translations come with it.** German fell from 2.0 to 2.1, in prayers from 25 to 22: new English prayers came, and no German ones.
- **No record says that a native speaker or a priest has read any of our translations,** in any language. So every figure but the Bible's is ours, unread.

**How it is counted.** From the app's own files, by the words a reader sees, and English on the screen counts as missing. "In all" is five parts, each counting the same: menus, Bible, prayers, saints with their works, audio. The page says what stands outside the five (the commentary, history, the councils, the days' saints).

| File | What it is |
|---|---|
| `scripts/languages.mjs` | Starts it, about three seconds; with `--dry` it writes nothing. The count itself is `scripts/language-completion.mjs` |
| `data/release/languages.json` | The figures, with one row kept for each version. 2.0 was counted too, from its own commit |
| `docs/languages.md` | The page to read |
| `data/release/native-readers.json` | Who has read a translation: "native speaker" or "priest", and the day. Never a name |
| `lib/i18n/__tests__/languageCompletion.test.ts` | Refuses a version that was not counted, a page edited by hand, and a translated file that the count does not know |

It runs with each release: `docs/RELEASE.md` ("The short version", "What refuses a release") and the checklist `docs/release/TEMPLATE.md`.

**Proved:** a second count in Python, sharing no code with the first, gives the same figure for every part. The test was seen to fail on an uncounted version, on a hand edit and on an unknown translation.

### The gaps, in the order I would close them

The largest gap is not the best first step: the works are 6.35 million words.

| | What | English words | Why there |
|---|---|---:|---|
| 1 | The Verse of the Day, from the Bibles already in the app | 0 to translate | It is English for a Spanish, Portuguese, Arabic, Greek, Russian or Serbian reader, though their own Bible is in the app. Only Turkish has it, by machine and labelled so |
| 2 | Each day's saints and feasts | 5,200 | On the first screen, every day, in English for everyone |
| 3 | The prayers | 18,200 | Small, and used daily. N82: a priest or a native speaker reads them before they go live |
| 4 | A Bible for the 14 without one | 0 to translate | From printed editions that Purify may use: Italian and German first |
| 5 | The saints' lives | 95,000 | The short entry first, then the life |
| 6 | The works, and reading aloud | 6.35 million, and a voice for each language | Last, and chosen one by one |

**For the notes that wait on this:**

- **Spanish (N51) and Portuguese (N54)** stand at the same place: every menu, 66 of 78 Bible books (the 12 others, and the Greek parts of Esther and Daniel, are missing), no prayers, 10 of 361 saints begun, no works, no audio.
- **Italian (N54):** every menu and no Bible at all. The rest as Spanish.
- **Since this count** (`../reader/bibles.md`): the Portuguese Bible's 331 misprints are mended, and wait for Ven's yes. The Italian Bible is chosen, the Diodati. Neither moves a figure before it is in the app.
- **Kurdish (N79):** nothing yet. The menus alone are 36,300 words.

### Found on the way

| What | Whose |
|---|---|
| The lives of Mary of Egypt and Seraphim of Sarov in German are another text than the English ones: five paragraphs for four, and a slip ("einen großen schweren Kreuz") | Saint Additions |
| Our German prayers say they stand "in der Tradition der Diözese Berlin und Deutschland". Nothing records that anybody there has read them | Theology |
| The akathist in the app is its first kontakion alone, in English too | Theology |
| 43 lines stand in the code and not in the catalogs, English for everyone (`docs/languages.md` names the files). The count cannot see a few more in plain `.ts` files: "Something went wrong." (`lib/community/client.ts`, `lib/trapeza/client.ts`, `lib/shop/useAsyncData.ts`) and "5m ago" (`lib/community/types.ts`) | Updates |
| The table `locale_status` is read and written by nothing. The file in the repository is the one truth | Nobody's. Leave it |
| `docs/i18n.md` was the plan of v6.4. It now says so, and points here | Done |

## 2. The owner's brief tells what is true (N53)

"it says DROP V1.9 BUT WE ARE ALREADY IN V2.1".

**Why 1.9 still stood there.** A day planned on the Releases page is kept as an open task, and nothing ever closed one: not ticking every piece of the step, and not the next version. Once the next version has its file, that page shows the new one alone, so the old days can be neither ticked nor cleared. His email, the strip and the Calendar say every open task of the last six weeks. So 1.9 was asked until December 31, 2.0 would be until about January 17, and 2.1's six steps would come next.

![The email of December 31, before and after](brief-before-after.jpg)

**The mend, `brief-true.patch`.** One rule, `lib/admin/releaseRows.ts`, for all four places that read the board:

1. A version older than the one being made asks for nothing. Its step counts as done where its pieces went out, and as skipped otherwise.
2. Of the version being made, one step is asked: the first that is not finished. It closes by itself once each of its pieces is sent, done or set aside on the Releases page, and a tick taken back asks again.
3. A step whose pieces all wait, by the drop's own file, is not asked.
4. A version is told on the day readers were told of it. The email said "was published" on the day he accepted its note, which can be days before.

**Why it holds for good:** it asks which version is being made now, and not whether somebody tidied up the one before. Nothing is written to the database.

**Proved:** 15 new cases in `releaseRows.test.ts`, and five in two tests beside it. On the code as it is today, five of the 39 in those three files fail; with the mend, none. The 169 related tests, the types and the lint pass. The patch lies clean on the branch and on the live website's code (`dc16f3d9`). **Not run:** the website's build and the whole unit suite, which its push runs. The real tasks were not seen: the cause is read in the code.

**The risk:** once the next version's file is on the website, the last steps of the one before (a notification, the first week's numbers) are asked no more, done or not. Close a version before the next one's file goes live.

**For Updates:** his word is that 2.1 goes to no store before all of his notes are in, and the drop's file does not say so. Until it does, the email will ask him to submit it. Four lines mend that, for the website's same push: `node scripts/drop.mjs waits <piece> "all of his notes are in"` for `appstore-whats-new`, `appstore-promo`, `step-submit` and `play-whats-new`.

### Every email that goes to him

| Email | When | Out of date |
|---|---|---|
| The owner's brief | Every morning at 7:30 New York, and the week's form on his day. A line on his phone comes with it | 1.9's and 2.0's steps, all of 2.1's steps at once, and the day a version "was published". All three are in the patch |
| New ticket | Each message to support, by the website's form or by email | Its button opens the older page, `/admin/support`, and not Messages. It says "support console", and "Purify Shop support" for all of Purify |
| A store is asking to open | When a seller asks | "The marketplace console" is now Shop, Marketplace, and its button leads to the store's page, not to where he opens it |
| A goal reached | Once for each goal, when it has held for four weeks. His switch for it is on Goals | Nothing |
| The first email in a new look | Once for each new look of the readers' emails, to him before any reader | Nothing |
| A test | Only when he presses for one: a campaign, a gift's letter, the samples | They are the readers' emails, which are not part of this note |
| The planner's reminder, and "Your week" on Mondays | Not since November 13: the brief took their place | The code is still there |

The readers' three new letters (first week, pick up, fasting companion) can go to him alone first. All three are off. What Stripe, the stores, Render and Supabase send him is theirs.

**For the new look,** which is part 13 now:

1. Say what a step is, and lead to it: "Purify 2.1: store texts, then submit both builds", opening Releases. Today it says "2.1 drop: with the store submissions", and "Open the board" opens the Calendar.
2. "Yesterday" stands over today's date.
3. Each of the others in the same look, with its button on the page where the thing is done.

## 3. What notifications the app sends (N55)

Ven said yes to: "Notifications: smart, few and easy to control, so they bring people back."

**The answer.** They are few already: two prayer reminders a day, what others say to a reader in Community, and what Ven sends by hand. The words are calm, and none of them pushes. What is wrong is the control: three of the four switches do nothing unless the prayer reminders are on, and no screen says so.

| Notification | When, and how often | Who gets it | Where it is turned off | I would |
|---|---|---|---|---|
| Morning prayer, Evening prayer | Every day at the reader's own two times (7:00 and 21:00 unless changed), on the ten minutes. Six hours late, it is dropped | Who turned them on, signed in, on that device, in their language | Settings, Notifications: one switch for both | **Keep**, each with its own switch |
| A reply, a mention, an answer from clergy, a gift of Plus | As it happens, at any hour | Who turned Community on | The Community switch, in Settings and in Edit profile | **Keep** |
| Your post was approved; Purify has taken your post into account | Once for a post | The same | The same | **Keep.** Each answers something the reader did |
| A question for clergy | As it is asked | Verified clergy with Community on | The same | **Keep** |
| Someone wished you many years | Each greeting, on the name day | Community on | The same | **Join** into one for the day |
| Someone followed you | Each time | Community on | The same | **Drop** from the phone. The bell keeps it |
| Someone prayed for you | Never: its button ended with 1.9 | Nobody | Settings still promises "prayers" | **Drop** the word, in 21 languages |
| Shop: a new piece | Only when Ven presses Send | Who turned Shop on | The Shop switch, in Settings | **Keep** |
| Updates: a new version or video | Only when Ven presses Send. No video can come yet: the channel's link is not in | Who turned Updates on | The Updates switch | **Keep** |
| Ven's own word to Everyone, Plus, Pro, the website or the apps | Only when Ven presses Send | Every device with reminders on, or its part | Nowhere, but by turning everything off | **Join** with Updates |
| This month's EIKON Box | By hand, once a month | Pro members | Nowhere. An email says the same | **Keep.** They paid for it |
| A fast begins tomorrow; a feast is kept today | Never by itself. The words are written | Nobody | | **Add**, as one switch, off until asked for: 17 a year |
| July's prayer campaign | Never: retired on November 10 | Nobody | | **Drop** for good. Its code goes to the Vault |
| A download: how far it is, and done | While it runs on Android, at its end on an iPhone. The phone's own, nothing is sent | Who started it and said yes | The phone's settings | **Keep** |
| What is playing | While it plays, on the lock screen | Who is listening | Stop | **Keep** |
| To Ven: a sale, stock, a goal, a failed renewal, "Purify today" | As each happens | His own account | Nowhere | **Keep.** No reader gets them |

- **At most:** 14 prayer reminders a week. Community, 12 an hour for one reader.
- **Likes and shares never reach the phone.** The bell inside the app shows everything, whatever the switches say.
- **17 a year** is the app's own calendar: 4 fasts and 13 great feasts, Pascha among them, in 2027 and in 2028.
- **The saint of the day cannot be one.** Our own bar keeps every saint's name off a lock screen (`CONTRIBUTING.md`, "Reminders and streaks", 5).

### What is wrong, in the order I would mend it

| | What a reader meets | How I know | The mend | Size and risk |
|---|---|---|---|---|
| 1 | No record says that a notification was ever seen on an Android phone. Ven, November 10: "the notifications just still don't work on Android" | `lib/onboarding/reminderPromise.ts` keeps Android at "not seen" | The panel's test to his own phone, with the next test build: `docs/1.9-build/OWNER-STEPS.md`, "Android. Do notifications reach your phone?" | Five minutes of his. Nothing else here matters before it |
| 2 | Community, Shop and Updates reach only a device where the prayer reminders are on. Turn the reminders off, and the others stop while their switches still say on | Only `enableReminders` registers a device; `disableNative` and `removeSubscription` take it away | Each switch brings the device by itself, without prayer times. Both routes already take a device without them | The app's code, no change in the database. The phone asks its one question wherever the first switch is turned on |
| 3 | Morning alone, or evening alone, cannot be chosen | `lib/push/times.ts`: an emptied time is not saved | Two switches | With 2 |
| 4 | Community sounds in the middle of the night | `lib/community/push.ts` never looks at the reader's clock, which the server has | Quiet from ten at night to seven. The bell keeps it all, and one line in the morning says that something came | The website's code alone |
| 5 | A reader who is not signed in can have no reminder | Every reminder comes from our server, for an account | The phone reminds by itself: no account, no signal, no server. Proposed on July 27 and again for 1.9, never built | A native part and a store build. The server must stop at the same moment, or the reader is reminded twice |
| 6 | Ven's word to "Everyone" reaches readers who asked for prayers alone | `lib/push/audience.ts` | "Everyone" leaves the panel, and a version's news goes to "Update alerts" | Small. Apple asks for it: "Push Notifications should not be used for promotions or direct marketing purposes unless customers have explicitly opted in" (guideline 4.5.4) |
| 7 | In a browser a second notice takes the first one's place, without a sound | `public/sw.js`: all but the prayers' share one name | A name for each kind, and one for each post's replies | The website's code, small |
| 8 | Nobody can say whether reminders bring readers back | It has been counted since 1.9 (`came_back`, with `reminders`), and no page of the panel shows it | One line on the panel | Admin's, small |

**What Settings would then show:** six rows, each true by itself. Morning prayer with its time, Evening prayer with its time, Feasts and fasts, Community, Shop, Updates. Drawn once the design system has Ven's yes. The fasts' words go to the priest first.

**What I would do first, in 2.1:** 2, 3 and 6, with the word "prayers" gone. They make what is there honest, and change no data. 5 would reach the most readers, and is the largest.

**For the notification of 2.1 itself** (the drop's last step): choose "Update alerts" in the panel, not "Everyone", which stands there first.

**Not checked:** no notification was sent, and none was watched arriving. Whoever had an account before November 1 has Community on without having asked, kept so on purpose that day (`20261101043955_push_community_asked_for.sql`).

## 4. "Report a translation" (N81)

Ven's Yes to the plan: January 1, 15:55 UTC. The plan, on one page: `report-a-translation.md`. What was built from it is part 7.

**Broken on the live website, seen on the way:** https://purifyapp.net/language-editor still says that Purify is in English and German. Nothing on the website leads there. Its mend is in part 5.

## 5. Three mends for the website's next push

The Overseer's word, January 1, 15:00 UTC. They stand by themselves, in any order, and no reader's data is touched.

| Patch | What changes | Who sees it |
|---|---|---|
| `language-editor.patch` | https://purifyapp.net/language-editor opens the contact page. The page is gone, and its texts in 13 languages are in `kept/`, ready for the Vault | Whoever has the old link |
| `digest-plans.patch` | `node scripts/owner-report.mjs` says, for each reading plan, how many devices began it and how many finished it | Ven, and a chat he asks. On May 10 it reads Lent's there |
| `no-everyone.patch` | "Everyone" leaves the notification panel. It opens on "Update alerts", the readers who asked for news, and both routes refuse "Everyone" | Ven |

**Worth knowing:**

- **The redirect is not for good** (307), so the address is free again if Ven wants a page there for those who check a translation (N82).
- **A plan is counted once on a device, and never again.** Who begins the Nativity Fast again next year is not counted a second time. So Lent's figure in May is its first and its truest.
- **The Nativity Fast's forty days on Today are counted nowhere**, only its plan of 25 readings. Lent's forty days are counted by themselves once they are a plan (`READING_PLANS`).
- **"Web push" and "App" stay in the panel, and together they are still everyone.** A quiet line under them says so. They are for what every reader must hear, never for a version's news.
- **Few can have "Update alerts" on yet.** The 2.0 apps have no such switch: until 2.1 is in the stores it can be turned on only on the website.

**Proved, January 1**, on tonight's push as the Overseer laid it at 15:15 UTC, with the three in it: types 0 errors, lint clean, 20,130 tests pass and 10 are skipped, the website builds, it still serves every store build, and the apps' export builds. Five cases of their tests fail on the live website's code, as they should. Walked on that build at 390 and 1280 wide: the old address answers 307 and the contact page opens with its form. The panel was walked on the preview's made-up marks: it opens on "Update alerts", "Everyone" is not in the list, and the line stands under Plus, Pro, Web push and App.

**Not run:** the digest against the live website, which has the new lines only after the push. Nothing was sent.

## 6. Each notification with its own switch (N55)

Ven's Yes: January 1, 15:54 UTC. The page as it looks today; the new look dresses it later.

![A made-up reader on a phone: all five on, a browser that says no, and the welcome](switches.jpg)

**What Ven should know, in two lines:**

- **From ten at night to seven, on the reader's own clock, no phone sounds for Community.** The bell in the app keeps it all. At seven comes one line: the thing itself, or "Something came for you overnight" when it was more than one. Nothing comes if they have read it by then.
- **What he sends by hand is not held.** It goes at the hour he presses.

**Six patches, in this order:**

| Patch | What changes | Goes with |
|---|---|---|
| `notice-names.patch` | In a browser a second notice no longer takes the first one's place. "Someone followed you" stays in the bell | The website's push after today's |
| `quiet-night.patch` | The quiet night, and its one line in 21 languages. After `notice-names` | The same |
| `came-back.patch` | His panel, Screens: of the devices back after a week, how many had reminders on. From 30 returns | The same |
| `switch-words.patch` | The Community switch says "Replies, mentions and greetings". "Follows" and "prayers" are gone, in 21 languages | The same, and the app |
| `switches.patch` | Morning and evening each with its own switch and time. Every switch brings the device by itself, and the last one turned off lets it go | The app, by the chat of the fixes, once the new page is drawn and has his Yes. If that is late, before it |
| `switches-privacy.patch` | The privacy page's sentence, below | The website's push that carries the switches, at his typed yes |

They lie clean on the live website's code (`dc16f3d95`), on tonight's push and on the branch. The switches lie clean before the others too.

**What the website alone gives, and what only a new app has:**

- **With the website's push, for everyone, the 1.9 and 2.0 apps too,** since our server sends: the quiet night, and no notice of a new follower. For browsers: a name for each notice.
- **Only in a new app:** each switch by itself, and the morning apart from the evening. The 1.9 and 2.0 apps keep what they have, one switch for both prayers, and Community, Shop and Updates only while it is on.

**The privacy page,** `/privacy`. It never said that the time zone is kept, nor the day a device was added and last sent to. And it names a phone's device token once, as what Apple's and Google's services need, but never says that we keep it. So the bullet on browsers stays, and before it stands one sentence that says all of it (`switches-privacy.patch`, written anew on January 2):

> **Notifications (opt-in):** for each phone or browser you turn them on in, we keep with your account the address they are sent to (on a phone, its device token), what kind it is (Apple, Android or a browser), its time zone, the times you picked for prayer, and when it was added and last sent to.

The German page says the same. The older bullet only changes how it begins, from "Push reminders (opt-in): if you turn on prayer reminders in /account" to "Notifications in a browser: if you turn them on in /account". Two lines of `lib/admin/__tests__/privacyLines.test.ts` hold it. **It waits for Ven's typed yes.**

**Worth knowing:**

- **An account from before November 1 has Community on without having asked,** and no mark anywhere tells such a one from a choice. It is left as it is: when such a reader turns on Shop, Community begins too, and its switch says so.
- **A device that never told its time zone** has no quiet night.
- **On the first morning after the push,** a reader may be told a second time of something that came that same night before it.
- **"Web push" and "App" in his panel** also reach a device that is here for the alerts alone.
- **Feasts and fasts:** the 17 lines are ready for his priest, `feasts-and-fasts.md`. The SQL beside it is asked for only if the phone does not remind by itself.

### Used in a browser, January 1

The built website, a made-up reader, 434 by 964 and 1280 by 900. The browser's push service and our two routes were stood in for, so no notice was sent.

| Where | What it showed |
|---|---|
| Settings, each of the five switched on first, on a device that was never here | It alone comes on. Morning is kept at 7:00, Evening at 21:00, and an alert brings the device with no prayer time |
| Then the other four beside it | All five on, and they stay on |
| Then off, one at a time | The rest stay on. The device is let go with the last one alone |
| A browser that says no, each of the five | It stays off, nothing is saved, and the page says why |
| Edit profile | Community comes on with the device and is saved with the page. Off and saved, the device is let go. A browser that says no: the reason stands by the Save button |
| The welcome | Its button turns both prayers on. Community stands under them, off until it is tapped. A browser that says no: the reason, and "Try again" |

**A fault of mine, seen only by eye:** at 360 wide the time covered the word "Evening". It now stands under the name. Measured in 21 languages at 320, 360 and 390 wide: the name, the time and the switch each have their own place.

**The apps' own export,** cut from the same code and walked as an Android phone that says yes and then never gives its address (`node scripts/reminders-walk.mjs`): 20 of 20. Each prayer has its switch in Settings, the tapped one says that it did not work, and it can be tapped again. The walk itself needed a mend, which `switches.patch` carries: Testers mode opens on the new first steps since 2.1, and it was never taught them.

**His panel, Screens,** on made-up figures, 1280 and 390 wide: the line stands once on the page. "Of the devices back after a week, 60% had prayer reminders on (54 of 90). Of new devices, 30% turn them on when asked (192 of 640)." With few: "From 30 returns after a week on, this says how many had prayer reminders on."

### Proved, January 1

- **The four parts for the website, alone:** types 0 errors, 20,109 tests pass and 10 are skipped.
- **With the switches:** types 0 errors, lint clean, 20,135 tests pass and 10 are skipped, the website builds, it still serves every store build (`scripts/apps-compat.mjs`), and the apps' export builds.
- **The new lines were read again by a second reader** (a model, not a person who speaks them): a misspelling and some stiff lines were mended. Five of them after the whole run, so for those five only the tests of the words and the switches ran again. Nobody who speaks Georgian has read its two.

**Not run:** no notice was sent, and none was watched arriving. Nothing here was seen on a real phone.

## 7. "Report a translation", ready to ask for (N81)

One quiet link by the language button at the foot of the website, in every language but English, and never in the apps. A reader who has marked the wrong words on the page finds them written in already.

![The link at the foot in Spanish, its sheet with the words marked on the page, a report that could not be sent, and one that was; under them the same on a computer](report-translation.jpg)

**What Ven is asked for, one at a time:**

1. **The table,** `translation-reports.sql`. It keeps the day, the language, the page, the words, and what they should say. Never who sent them. Our server alone can read or write it, and every report is deleted after 180 days. It can be taken back with one line, which stands in the file.
2. **One line on the privacy page,** under "Where it lives", after the line on a search that finds nothing. The page is in English and in German:
   - "When you report a translation, we keep the words you send, the page and the language, never who you are, for 180 days, so we can mend it. Anything that looks like an email address or a phone number is removed before it is kept."
   - "Wenn du eine Übersetzung meldest, behalten wir 180 Tage lang die Wörter, die du schickst, die Seite und die Sprache, niemals aber, wer du bist, damit wir sie ausbessern können. Alles, was wie eine E-Mail-Adresse oder eine Telefonnummer aussieht, wird entfernt, bevor es behalten wird."

**At his two words, in this order:** the SQL goes into `supabase/migrations/` under that day's own time, and `report-translation.patch` goes with it in the same push. Neither goes alone: without its table the patch fails `lib/supabase/__tests__/tablesInFolder.test.ts`, as it should, and a reader would only be told that it could not be sent.

| | |
|---|---|
| **The link** | In the quiet size of the foot's own links. Under the language button on a phone and a tablet, beside it from 1280 |
| **The sheet** | The house's own. Two fields, one button, the words "For words that are wrong. Pages still in English are not translated yet." |
| **Afterwards** | "Reported. Thank you.", said only of what was kept. Under it: "Do you read this language well? Write to us.", the way to the contact page. So we find the readers N82 needs |
| **To read them** | `node scripts/translation-reports.mjs`: each report beside its line in the menus and the English one. `docs/translation-reports.md` says who mends what |
| **Ven** | A row in his daily email, by language, on a day that some came. Never the words |

**Three things the plan did not say:**

- **150 a day from one connection,** beside its 30 an hour and 500 a day from everyone. Without it one person could fill everyone's 500.
- **A search that finds nothing is cleaned by the same rule now.** It lets less through than before: web addresses go too, and digits in every script.
- **Years written "1054-1204" are taken out,** since they look like a phone number. Privacy first.

### Used in a browser, January 1

The built website, signed out. Where a report had to be kept, the route was stood in for, so nothing was written anywhere.

| What was done | What it showed |
|---|---|
| The foot, in 20 languages, at 320, 360, 390, 434, 768, 1024, 1280 and 1440 wide | The link stands on one line, 44 high, over nothing else. In English it is not there |
| The sheet, in Spanish, Arabic, Georgian, Romanian, Ukrainian and Urdu on phones, Spanish and Arabic on a computer | The words marked on the page stand in it. Too many, not kept, no connection: each says so, and nothing written is lost. Closed by mistake and opened again, it is all there. Sent: "Reported. Thank you." |
| What goes out | The words, what they should say, the page and the language. No cookie, and no sign-in |
| By the keyboard alone | Enter opens it in its first field, Tab goes to the second and to Send, and closing it gives the place back. The robots' field is never reached |
| The real route, with no table to write to | 503, and "Reported" is not said. Another website is refused. A robot is thanked, and nothing of it is kept |
| The house's rules (`checkMock`, with pixels) on each of the eight | All passed |

**Two faults of mine, seen only here and mended:** the robots' field was too small for the house's rule on touch sizes, and a keyboard reader was left at the top of the page when the sheet closed.

**Proved on tonight's push,** with the languages' page (part 8) in it: types 0 errors, lint clean, 20,216 tests pass and 10 are skipped, the website builds, and it still serves every store build. **One test fails until the table's SQL goes with it,** and passes with it (55 of 55 of the database's tests). The apps' export builds too, and opened as an Android phone it has neither the foot nor the link.

**Not run:** the script against the live website, which has the route only after the push. It says so plainly today. No native speaker has read the six new lines; a second reader (a model) has, and the Georgian ones want a Georgian.

**Seen on the way, not mine:** the notice for readers who ask for less motion (`components/ui/MotionNotice.tsx`) stands over any open sheet on a computer and covers its button. And the house's sheet takes no focus when it opens: each one that opens by the keyboard has to do it itself, as this one does.

## 8. The languages, in his panel (N80)

Ven's Yes: January 1, 16:02 UTC. Releases has a second view, Languages.

![Languages in his panel, on a computer with German open, and on a phone](languages-page.jpg)

- **It reads `data/release/languages.json` as it stands in the build,** the same figures as `docs/languages.md`. It says the day they were counted, and for which version. A release that was not counted again is refused (`languageCompletion.test.ts`), so the page cannot grow old by itself.
- **Seven languages have more than the menus, and stand first.** The other 13 have the menus alone, so they wait behind one tap.
- **One opens to its six parts,** each with what is there and what is missing: "All but 43 of 5,964 lines", "None of 78 books", "65 of 361 pages begun". Under them, whether anybody who speaks it has read what we translated. Nobody has yet, in any language.
- **No reader's figure is on it,** and nothing is asked of a server.

| Choice | Why |
|---|---|
| A view of Releases, and not a fifteenth page of his rail | His rail holds 14 at most, as he picked it. So it is beside the releases, as the ask said, and his rail does not grow |
| Whole figures in the list, a tenth in the open one | 39.9 and 39.5 are both "40%" to the eye. The tenth matters only beside the version before it |
| "begun", for prayers and saints' pages | A page counts from its first translated word. Only its share says whether it is whole |
| Never 100% of what is not whole, and never 0% of what is begun | 99.4% would read as done |

**How it goes:** with the website's push after today's, and **after N80's own files** (`e6ad661c5`: the count, its test and the figures), which are on the branch and not yet on `main`. On the branch, or on a tree that has them, the patch lies clean.

**Proved,** with part 7, on tonight's push. **Used in the panel's preview** at 360, 390, 434, 800, 1032 and 1280 wide, in its dark and its light look: a tap and the keyboard open a language, the 13 others come with one tap, nothing scrolls sideways. In the picture the strip of checks is left out, since the preview has no server to ask.

## 9. Parts 6, 7 and 8 together

Laid on tonight's push in this order: N80's own files, `report-translation`, `languages-page`, then the six of part 6 as they stand there. They lie clean with the six first too.

**Proved as one tree, January 1, 18:23 UTC:** types 0 errors, lint clean, 20,270 tests pass and 10 are skipped, the website builds, and it still serves every store build. The one test that fails waits for the table's SQL (part 7). On that build both walks pass in a browser, every line of them.

**The walks are kept in `walks/`,** with how to run them. Whoever lays one of these patches on a newer tree runs its walk again: it takes minutes, and nothing in it is real or sent.

## 10. The page of his switches, on the one design (N55)

January 2, 2027. Settings, Notifications (`/account/notifications`). In the first test build cut after this push.

![Android 124 beside the new page, in Dark and in Light](new-page.jpg)

**What stands there, and why:**

| What | Why |
|---|---|
| The two prayers first and large, each on Today's own drawing of its hour | They are what a reader comes here for. On, the picture is lit. Off, it is faint. One look says which is on |
| The time is the largest thing in the tile, and a tap on it opens the phone's own clock | It is the one thing about a prayer that a reader changes, and every phone has a clock for it already |
| Community, Shop and Updates: three rows, and all of a row is its switch | They are alike, so they look alike, and a thumb cannot miss |
| Email in the same rows, under its own heading | It had another kind of row. One page, one shape |
| Two quiet lines: the hours in which Community stays quiet, and the emails that always come | What a reader could wonder about, said once |
| A phone that was told no: one card over it all, with a button to the phone's settings | A phone asks once. The page used to say so and leave the reader to find the way |
| A switch that was tapped stands in the middle until the phone or the server has answered | It never says on before it is on |
| The text about "no third-party notification provider" is gone | The privacy page says it. Here it stood before the switch |

**His note, line by line** (`../notes.md`, and his Yes of January 1):

| His words | |
|---|---|
| "To check first: what notifications the app already sends." | Done: part 3 |
| "smart" | Done. Community is quiet from ten at night to seven, and one line at seven says what came. Each alert reaches the phone by itself |
| "few" | Done. Two prayers a day at the most, and all is off until it is asked for. A new follower stays in the bell |
| "easy to control" | Done: this page |
| "so they bring people back" | His panel will say how many of the phones that came back had prayer reminders on. With the website's next push |
| Feasts and fasts, as a switch of its own | Done, in his own builds alone until his priest has read its words: part 12 |

**What waits:**

- **His typed yes to the privacy page's sentence** (part 6). Until then a browser on the website brings Community, Shop and Updates only beside a prayer, as it does today, and says so. The apps bring each by itself (`lib/push/alerts.ts`, `forAlertsAlone`). With his yes: lay `switches-privacy.patch`, and take that line and `notices.withPrayer` out.
- **Settings' row** can say when the prayers come: `useNotificationsLine()` (`lib/notifications/line.ts`). The builder's.

**Found on the way, and mended:** opening this one page decoded the reader's whole sign-in 71 times, and read all that the app keeps on the device each time. So did the page before it. It is taken apart once now, and again only when it changes (`lib/supabase/localSession.ts`). Every page that asks who the reader is gains by it.

### Proved, January 2

| Asked | Seen |
|---|---|
| Every switch by itself, a prayer's time, a phone that says no and then yes, a phone that gives no answer, opened again as it was left | Used on the app's own export, with the phone's part stood in for (`walks/phone.mjs use`): all as they should be |
| The house's rules in all 22 looks: lit, dark, and with a phone that says no | All hold (`walks/phone.mjs looks`) |
| 360 wide, letters at their largest, both at once, Arabic, German, motion off, a phone on its side, a tablet; each in Dark and in Light | Nothing runs over its width, and each was looked at by eye (`walks/phone.mjs see`) |
| An older phone, opened six times from the same Settings as the page it replaces | A third less work than that page (506 ms against 756), and it stands a little sooner. A scroll loses no frame (`scripts/slow-phone.mjs`) |
| The website as it is built, at 390, 360 and 1280 wide, and by the keyboard | All as they should be (`walks/switches.mjs`) |
| The older walk of the reminders | 16 of 16 (`scripts/reminders-walk.mjs`). Today shows one card at a time since this night, so the walk puts the kept day's card away first |
| Types, lint and the whole suite, 02:47 UTC | Types and lint clean. 20,802 tests pass; two fail, and neither is of this page: they look for the class names of before `9dfdfe9eb` (told to the fixes' chat) |

**Not seen:** the page on a phone in the hand, and a notification that arrives. The first test build cut after it is for that.

## 11. The new pages in the other twenty languages

January 2, 2027. By `all-in.md` each chat writes its new words in English alone, and Admin writes the other twenty languages when the page is pushed. A store build is refused while a part waits (`lib/i18n/waiting/`).

| Part | Of what | Lines |
|---|---|---|
| `notices` | Settings, Notifications (N55) | 8 |
| `securityNew` | Settings, Security (N40) | 5 |
| `pickerNew` | The Bible's picker (N4) | 4 |
| `widgetsNew` | The verse's widget with a picture (N71) | 1 |
| `todayNew` | Today: the saint's story, the streak's steps (N33, N21) | 24 |
| `chantsNew` | Chants' first screen (N15) | 2 |
| `florNew` | The Florilegium (N12) | 10 |
| `libraryNew` | The Library and a book's own page (N24) | 8 |
| `prayersNew` | Prayers (N25) | 8 |
| `profileNew` | The profile's editor (N41, N42) | 5 |
| `prayers.rule.lords-prayer` | The Lord's Prayer, its name and its line (N25) | 2 |
| `journalNew` | The journal (N13) | 8 |
| `wrappedNew` | Purify Wrapped (N85) | 148, the three newest by its own chat and read here. 11 more are the try-out's own, for Ven alone, and stay English |
| `communityNew` | A post's own page (N44) | 2 |
| `plusNew` | The page of Purify Plus (N72) | 16. Two more are a test build's own look at Plus as a member, and stay English |
| `learnNew` | "What will you learn?" (N32) | 3 |
| `ambienceNew` | Ambience: ten sounds, two side by side (N36) | 25 |
| `readOn` | "See", the verb before a link in the dictionary (the fixes) | 1 |
| `prayNew` | Community's "Pray together": a request, its days, the prayer at nine (N46) | 66 |
| `vaultNew` | Your Vault, the page and its door on You (N86) | 38 |

Each part was written for its place on the screen, in the words the pages round it already use, and **read a second time** by a fresh reader who knew only the lines and their places. Each thing such a reader found was weighed, and most were taken. Wrapped was read as a whole story, from its first card to its last, in each language. The two lines of Community were not read a second time: they are words that stand on other pages already.

**Still to come:** `come`, "Come with me" (N28). Its 33 lines are written in all twenty languages and read twice, and lie in `come-languages.json`: they go in once his priest has read the English, and a line he changes is written anew first. And the lines of Wrapped that his priest may change (`../wrapped/for-his-priest.md`). `newcomer` ("Start here" and the first Liturgy, N31 and N27) and `clarity` (the councils in plain words, N39) come after his priest too: their own chat says when.

**Worth knowing:**

- **The wooden board of Mount Athos has its own Church name** where readers know it: "τάλαντο" in Greek, "било" in Russian and Ukrainian, "клепало" in Serbian and Bulgarian, "toacă" in Romanian, "ناقوس" in Arabic, "simandre" in French, "simandro" in Italian. Elsewhere it is a wooden board, as in English.
- **A line that tells a reader which button to press names it by the word on it** in that language ("Hold a verse, then Study, then Gather"). When such a button gets another name, the line goes with it: `florNew.howBibleLine` and `florNew.howFathersLine` quote `bible.strip.study`, `bible.gatherToFlorilegium` and `study.gather`.
- **No native speaker has read them.** They are menus and short lines, no prayer and no Scripture. The ones I would show a native reader first: **Georgian, Nepali and Filipino**, then Urdu. What I would ask them:
  - Nepali: "ब्याज" is our word for a badge, and it is also the word for interest on a loan (15 lines). Would "बिल्ला" be better?
  - Arabic: is an entry of the journal "تدوينة" or "مداخل"? And is St. Augustine "القديس" or "المغبوط"?
  - Turkish: is the Dormition "Uykuya Yatışı" or "Uykuya Dalışı"?
  - Greek: "Ο προστάτης άγιός σας" stands before a woman saint's name too.
- **A reader's own gathering has one word in each language,** on the Florilegium's page, on the Plus page and in Study: "recopilación" in Spanish, "tipon" in Filipino, "kumpulan" in Indonesian, "сборник" in Russian, "збірка" in Ukrainian. Each had two or three. The sets of questions and the themes keep their own word.
- **Georgian has no capital letters.** The code raised a line's first letter in every language, and in Georgian that gave an old letter which many phones draw as an empty box. One place raises it now (`lib/i18n/capital.ts`), it leaves Georgian alone, and a test keeps every other file from doing it by hand. In Greek the month that opens a sentence has its plain form now.
- **Every language speaks to the reader in one way now** (January 2). Twelve had mixed two, so one page was warm and the next one formal. The voice is the one that most of that language's own lines had already:

  | | The reader is | Lines brought to it |
  |---|---|---|
  | German | "du" | 170 |
  | Romanian | "tu" | 400 |
  | Hungarian | "te" | 235 |
  | Greek | "εσείς", the polite form | 120 |
  | Spanish | "tú" | 104 |
  | Bulgarian | "вие", the polite form | 94 |
  | Serbian | "ви", the polite form | 88 |
  | Georgian | "თქვენ", the polite form | 72 |
  | Turkish | "siz", the polite form | 70 |
  | Filipino | "ka" | 59 |
  | Ukrainian | "ви", the polite form | 27 |
  | Indonesian | "Anda", the polite form | 4 |

  French, Italian, Polish, Portuguese, Russian, Nepali and Urdu had one voice already, and Arabic has no such pair of words. The first four were asked for; the other eight were found while those were being read, and are the same mend.

  Each line was read a second time by somebody else, old beside new. **What stays formal:** the page that greets a priest who has just been verified. **What stays short:** a button in Bulgarian, Serbian and Turkish is one bare command ("Отвори", "Kaydet"), as those languages word their buttons. **What was not touched:** prayers, Scripture, hymns, and the shop's page of shipping and returns, which is legal text. In Greek three of its lines say "you" the warm way, and in Romanian and Hungarian seven and six the formal way: a mend of their own, at Ven's word. The line of the sign-up page that leads to the terms says the same as before. A test holds nineteen languages, with each exception by name and reason (`lib/i18n/__tests__/oneVoice.test.ts`). What no test can tell apart (Spanish "su" is "your" and "their") was read by eye. **Not yet looked at on a screen.**
- **Wrong words mended with them:** the sign-up page in Romanian promised "the series of prayers" where the English says highlights; the ambassador's page in Hungarian said a paused link counts nothing "while it is resumed".
- **How long ago something was** ("this minute", "3 hours ago") is said by the phone or the browser itself. The Chromium of this machine knows no such words in Georgian and Nepali, and says them in English: the Florilegium's "Last synced", a post's age. To look at once on a real phone.
- **The Lord's Prayer** has its name in each language from that Church's own prayer book, and no word of the prayer itself was written by us.
- **Older lines mended on the way:** in Arabic the line under a book's title mixed its order, in three places; in Turkish the Great Fast had two names; "About" on a prayer's page said "About the chant" in five languages and has a key of its own now (`prayers.reader.about`); "Cappadocian" is the place's own name in Russian and Ukrainian, which fits its tile; a book's page counted its chapters as English does, so 86 of them had the wrong ending in Russian, Ukrainian and Polish (now by each language's own rule, and a test holds it for every page); Greek minutes broke onto two lines in the Library's time picker and are "λ." now.
- **"Its days are over" must never be said of a person.** When the days of a request in Pray together have run, the page says so under the name of the one who is prayed for. In most languages the same little word means "its" and "her" or "his", and in Polish and Russian the line read as the news that she had died. The second reader caught it before anyone saw it: each language now names the request ("Dni tej prośby minęły"). Whoever writes such a line again names the thing.
- **On the page of heresies** the line "See the councils" borrowed the word for a bishop's see, so all twenty languages said "bishop's seat". It uses the verb now (`readOn.see`), and the words round its link read as one sentence in Serbian, Hungarian, Polish, Russian and Ukrainian.
- **Left, and small:** the Library's "About this book" borrows the Bible's line, which in Arabic and Polish is the word for a book of Scripture. It wants a line of its own when the Library is next opened.
- **"St." has its full stop in every English line of the catalog** (29 had none), on the first Liturgy's page, in the ages of history, and where the Florilegium names a line's author (`lib/saints/fullStop.ts`, with its test). A line gathered before is shown so and kept as it was. **The study pages, the dictionary and the history pages still write it both ways, in our own words.** Another job, by script, with every quotation left alone.

## 12. Feasts and fasts, and a switch with no signal (N55)

January 2, 2027. On the branch since 04:53 UTC (`f2ed6994a`), so **the first build for Ven that holds it is 130**: 128 was cut before, and 129 was the run below.

### Feasts and fasts

The sixth row of the page, with the next one on a leaf of the calendar. The phone says seventeen short things in a year, at six in the evening before each, and nothing is told to us. What they say, the five questions for his priest and how it is built: `feasts-and-fasts.md`.

- **In test builds alone.** `CHURCH_DAYS_HERE` (`lib/notifications/churchDaysKept.ts`) opens it, and a store build shows nothing of it.
- **Its phone part is one commit by itself,** "Feasts and fasts, the phone's own part". A store build cut before the priest's word is cut without it.

- **With no account too** (the checker's find 11 on build 130). The phone says these days by itself, so whoever holds it must reach their switch: turned on and then signed out, it went on saying them and nothing was left to stop it. In the apps, Settings has the row Notifications for a reader with no account as well, its line reads "Feasts and fasts", and the page holds that one switch and the way to sign in for the rest. Every other screen of the account still leads to sign in. One answer for the three places: `lib/notifications/withoutAccount.ts`.
- **A store build takes back what a test build laid** (found by Community). Put on over a test build, it went on saying the days for the rest of the year. Now it takes them back once, as the app opens it.
- **One rule of the page was dear on a computer** (found by the app's walk, section 88): it made the browser work out every drawing of a page again whenever anything on it came or went, 575 of them on Psalm 118. It names the two it means now.

### A switch says only what is so

The checker's find 12 on build 126, and older than it: a reminder turned off with no signal said "off" and rang on. Looking for it, two more like it were found: the last reminder turned off with no signal was never told to the website again, on a phone and in a browser.

Now what was turned off or moved with no signal is kept, and goes up by itself when the signal is back or the app is opened again. Until then the page says **"Waiting for a signal"** under the two prayers. Seven new tests, and all seven fail on the code before.

**Worth knowing:** with no signal at all, the phone's last switch turned off goes up as two empty times, and the phone itself stays on our list until the next visit with a signal. Nothing rings. That it can be let go by its token alone comes with the website's next push (`../fixes/patches/phone-leaves.patch`).

### Proved, January 2

| Asked | Seen |
|---|---|
| Feasts and fasts turned on and off, by the Old Calendar, on a phone that says no, with its channel shut in the phone's settings, and after the evening has come | As they should be, in the app's own export with the phone stood in for (`walks/phone.mjs use`) |
| The same with no account: from Settings with a finger, on and off, turned on before the reader signed out, a phone that says no, and the account's other screens | As they should be (`walks/phone.mjs alone`), and the house's rules hold in every look |
| The year the phone is given | Held by tests to the app's own calendar on each day of fifty years, for both calendars and for Finland |
| The phone's own part, in a real build | Run 129 of the Android builds (05:04 UTC, nothing published): it compiles and is signed. Nobody has installed it |
| A switch turned off with no signal, and the signal back | It is off at once, the page says that it waits, and the website hears of it with nothing tapped. The same for the last one off |
| All looks, and the page with six rows at 360 wide, largest letters, Arabic, on its side, a tablet | All hold, and each was looked at by eye (`looks`, `see`) |

### Never seen with a real account or a real phone

Everything above was used in the app's own export with the phone's part and the website's answers stood in for. **So these are for the first build in Ven's hand:**

- a notification that arrives, of any kind: a prayer, Community, Shop, Updates, a feast;
- the quiet night, and the one line at seven;
- Feasts and fasts at six in the evening, after the phone was off, and after it was started anew;
- its own name in the phone's settings, and what the page says when it is shut there;
- a tap on such a notification, and the day it opens;
- a switch turned off in flight mode, with a real account;
- all of it on an iPhone.

### The note, line by line

| Of N55 | |
|---|---|
| What the app already sends, looked up first | Done: part 3 |
| Each kind with its own switch, morning and evening apart | Done: parts 6 and 10 |
| Nothing sounds from ten at night to seven | Done, and waits for the website's next push: part 6 |
| Feasts and fasts | Done, in his own builds. Waits for his priest |
| The page itself, new | Done: part 10 |
| A switch says only what is so | Done: above |
| The privacy page says what is kept | Written, and waits for his typed yes: part 6 |
| Whether it brings people back | His panel counts it from the website's next push on: part 6 |

## 13. Every email of his in the new look (N53)

"revamped owner email designs". His picture of December 31 shows the brief on a computer: a narrow column of small gray lines and underlined links on a wide black page.

![The morning brief on a computer before](emails/day-computer-before.webp)
![and after](emails/day-computer-after.webp)

All of the figures, names and words in the pictures are made up (`lib/email/ownerSamples.ts`).

| The email | Now |
|---|---|
| The morning brief | What needs him and what goes out today, and yesterday beside it on a computer, under it on a phone |
| The brief of a quiet day | One short page |
| Monday's, his week | The same, with three things worth his attention, what worked and what did not, and seven days as columns |
| A goal reached | The mark and the words he had said yes to, in the new letters and corners |
| A new message | Named by who wrote and what about, with the whole message, and "Answer it", which opens that very message |
| A store that asks to open | Named by the store, with its storefront and its seller a tap away, and "Open the marketplace", where it is opened |

Not among them: the first email in a new look and the tests he presses for. They are the readers' own emails.

### Why each choice

| The choice | Why | What it does for him |
|---|---|---|
| Today first, and in it what needs him | The Hold is the one thing in it with a clock | The first screen is everything he must act on |
| Two columns on a computer, one on a phone | The old one was a narrow column on a black page, and yesterday began a screen further down | What he must do and how yesterday went are on one screen |
| Each thing named, then what to do: "Purify 2.1", "Store texts, then submit both builds" | "2.1 drop: with the store submissions" is our word for it | He knows it at a glance, without opening anything |
| The whole row is the link, with the sign that page wears in his panel | A line and then "Open orders" under it was two things to read and a small thing to tap | One tap, in the right place |
| The day is the heading, and the date under it | "Yesterday" stood over today's date | It says which morning it is |
| One figure to a row, large, with what it did under its name | Three boxes said it in small letters broken over three lines, and Plus's new members stood there and again below | He reads down one edge, and each figure once |
| What a figure is held against is said once, under the last | It stood in every line | Less to read |
| Money as one bar in the three greys he chose, each part in words, given back in red, then what was kept | His words: "better color for this" | Where it came from, and what stays |
| Saints with their own picture, a prayer with the app's sign | A name alone is slower to find | He sees what readers open |
| The best day of the week in white, and every day's number over it | The last day was white, and only its number was said | One look finds the best day, and what each came to |
| One full button, at the end | Two would ask him to choose | It always opens the panel |
| What could not be read is said so, never as 0, and never as "nothing needs you" | The old brief was silent where his board could not be read | He can trust it on a bad day too |
| Dark always, on the roles of the one design | His words: "keep all the emails default Purify colors" | It looks like the app |

### Found on the way, and mended

- **The brief could say "nothing needs you" when it had not been able to look.** Where his board, the messages, the refunds or the orders could not be read, it kept silent, and the day could even be called quiet. Now it names each one under "Could not be read".
- **The store's button led to the storefront, and the message's to the old support page.** Both open the panel now. `#tab=marketplace` is new: it opens the Marketplace, in Catalogue.
- **A reader's endless word, or a long link in a message, made the whole email wider than the phone.** It breaks at the line's end now.

### How it is built

`lib/email/ownerKit.ts` holds the pieces, `lib/admin/briefEmail.ts` the brief, `lib/email/ownerLetters.ts` the two short ones, `lib/email/goalHit.ts` the goal's. What a thing that needs him is called: `lib/admin/needWords.ts`. What the figures say: `lib/admin/ownerBrief.ts`, as before. The signs are the panel's own icons as small pictures, since Gmail shows no SVG (`node docs/brand/kit/email/owner-art.mjs` writes them to `public/email/`).

**They go live in one push, code and pictures together.** A mail app asks the website for the pictures, so an email sent before they are there would have empty places. No setting, no table, no address of the apps is touched.

### Proved, January 2

| Asked | Seen |
|---|---|
| The six emails at eight widths, 320 to 1440; in a mail app that counts no widths, one that shows no pictures, with letters a third larger, and with words as long as a reader can write | 108 drawings, nothing to mend (`walks/emails.mjs`), and looked at by eye |
| Their words | Types, lint, and the whole suite: 21,588 tests, 1,811 files, none failed. New: the brief's letter, what needs him in words, the pieces, the two short letters |
| The size | The week is the heaviest at 81 KB. Gmail cuts a letter at 102 |
| The website with them in it | It builds. The new pictures carry the header that lets another site show them, and each address in the six emails opens its page of the built panel, seen with a made-up owner |
| The live website with them on it | `owner-emails.patch`, cut on `74e1dd3ae`: code and pictures in one. It lies clean there and over all twenty-three rows of the next push, and on that whole tree every check of `scripts/overseer/prove.mjs` says yes (January 2, 06:49 UTC). Not in that push's list yet: the Overseer's to add |

**Not seen: a real mail app.** They are drawn in Chromium with the letters a phone has. His first brief after the push is the first real one. In his panel, Email, Samples sends all of them to one address, marked as samples, before that.

### The note, line by line

| Of N53 | |
|---|---|
| "revamped owner email designs" | Done for all six, on the branch. Live at his word |
| "and content context. (i.e it says DROP V1.9 BUT WE ARE ALREADY IN V2.1)" | Done, and live since January 1: part 2 |
| Which other emails it covers, which I asked myself | All that go to him alone: the table above |

# Admin: languages counted, the owner's emails

The Overseer's brief of January 1, 2027, for Ven's notes N80, N53, N55 and N81 (`../notes.md`, his words).

| | Note | Stands at |
|---|---|---|
| 1 | N80, how complete each language is | Done. `docs/languages.md`, written by `node scripts/languages.mjs` |
| 2 | N53, the owner's brief tells what is true | Built: `brief-true.patch`, for the website's next push. Every email to him is listed below. The new look waits for the design system |
| 3 | N55, what notifications the app sends | Found out: one table, what is wrong, and what I would keep, join or drop. Nothing is built |
| 4 | N81, "Report a translation" on the website | Ven's Yes to the plan, January 1, 15:55 UTC. **Written and half proved:** `report-translation.patch`. Its own tests pass; the browser, lint and the whole suite are next. Its table (`translation-reports.sql`) and its line on the privacy page wait for his typed yes |
| 5 | Three mends for the website's next push | Built and proved: `language-editor.patch`, `digest-plans.patch`, `no-everyone.patch` |
| 6 | N55, each notification with its own switch (Ven's Yes, January 1) | Built, proved, and used in a browser and on the apps' export. Four small patches are for the website's push after today's; the switches are for the app. Part 6 |
| 7 | N80, the languages in his panel (Ven's Yes, January 1, 16:02 UTC) | **Written, not yet seen on a screen:** `languages-page.patch`. It goes with the website's push after today's, and needs N80's own files (`e6ad661c5`) before it |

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

**For the new look,** once the design system is there:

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

The plan, on one page: `report-a-translation.md`. One quiet link beside the language button at the foot of the website, never in the apps. A reader sends the words that are wrong and what they should say. We keep no name, and no correction goes in on one reader's word.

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

**The privacy page,** `/privacy`, "Push reminders". It never said that the time zone is kept, and it has been from the first day.

- **Before:** "Push reminders (opt-in): if you turn on prayer reminders in /account, the browser's native Web Push API negotiates a subscription endpoint with your push service (...). We store that endpoint, the keys it returned, and the two times you picked, in a push_subscriptions table."
- **After:** "Notifications (opt-in): if you turn on prayer reminders or other notifications in /account, the browser's native Web Push API negotiates a subscription endpoint with your push service (...). We store that endpoint, the keys it returned, your time zone, and the times you picked for prayer, in a push_subscriptions table."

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

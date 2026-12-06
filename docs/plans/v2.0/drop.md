# Purify 2.0: the drop

Written out by `node scripts/drop.mjs kit` from `drop.json`. Do not edit this
file: change `drop.json` and write it out again. The rules are in `docs/DROP.md`.

Your first weeks, kept day by day, and many more of the Fathers. Covers 2.0, carried by the 2.0 builds (Android 0, iOS 0).

## The day

No drop day set yet. `node scripts/drop.mjs days` lists the next ones on the Church's calendar.

## What the release is

- 🗓️ **Your first weeks, a day at a time.** Each day of the guided weeks ends with Done for today. When your first week is kept, it closes with a moment of its own and a next step on the road you chose.
- 📜 **The Fathers, told briefly.** The Fathers' longer notes on Scripture open with a short summary in plain words, then the Father's own words. More Fathers stand beside the Scriptures, among them St Bede on the whole Apocalypse.
- 🔔 **One bell for everything.** Your orders, praying together, word from other readers, and news from Purify, all in one place.
- 📚 **Your books.** Every book you have begun, each where you left it, then the books you have finished. Open it from You, or from Continue reading in Reading.
- 🎧 **Listen, in Purify's own recording.** Purify's own recorded reading, wherever a text has one. The phone's built-in voices are gone.
- 📖 **Two whole books join the library.** The Didache, the Teaching of the Twelve Apostles, in the English of 1891, and St John of Damascus's Disputation Between a Saracen and a Christian, in the English of 1935.
- 🎶 **Two new chants.** Agni Parthene, sung in Greek, and The Terrifying Judgement, a song of the Last Judgment in Serbian, every word timed as it is sung.
- 📝 **Learn by heart, by topic.** In Purify Plus: the Symbol of Faith, the Seven Councils, the Essence and the Energies, and the Theotokos, a line at a time on Today's card, each in the Church's own words.
- ℹ️ **The questions readers ask most.** Tap the i in a section's top bar to open them.
- 👋 **Welcome back.** When you update, Purify greets you, by your name when your profile has one, and walks you to what is new. Skip it whenever you like.

Also:

- After the Sunday you chose for the Liturgy, Purify asks once whether you went: say I went, or choose the next Sunday in one tap.
- The Golden Chain beside Luke and John: the Fathers' words, gathered verse by verse.
- The Fathers stand beside the World English Bible too.
- The seven Bibles you download have the verse's own tools: highlight, note, copy, share and picture.
- In the Greek Old Testament, thousands more words open their card, and "most high" lights as one.
- Change how a chant's words show right on the player's Words screen.
- If you are Roman Catholic or Protestant, Purify no longer applies the Orthodox fast to your days. The fasts stay in the app to learn about.
- Find a parish opens with the guide's card and your own region first.
- Switch accounts in Settings: each account signed in on this device stays a tap away in the app.
- Edit your prayer campaign whenever you open it: change its icon and what you ask prayers for. Its name stays as it was started.
- Add one of your prayer campaigns to your post, and readers open it from the feed.
- In Community, the saint of the day follows the calendar you keep, the New or the Old, and leaves the feed when the day turns.
- Doctrine, Foundations, Heresies and Apologetics each hold ten more.
- The Holy Twelve Apostles have their page, kept on June 30.
- St Theodora the Empress has her page, kept on February 11.
- With Purify Pro, the EIKON Box is sent to your door each month, twelve a year, with nothing to claim.

## What may not be said

- "journey": the History journey on a real map (the Fall of Constantinople) is the website's until 2.1: the apps' export leaves it out (components/history/EventArticle.tsx, IS_STATIC_EXPORT; docs/plans/v2.0/history-journey.md)
- "patriarchates": only Constantinople's line of patriarchs is built; the other nine lines are not (docs/plans/v2.0/patriarchs-lineages.md), and the apostolic succession page is in no 2.0 note line yet
- "Church's own day": section 5.4 of onboarding (the Church's own day after the first week) is chosen for 2.0 but not drawn or built (docs/plans/onboarding-2.0.md)
- "Plus for life": sold on the website only: the 2.0 apps carry no buying link (his yes of 2026-12-03 to the US buying-rules memo, docs/plans/v2.0/us-buying-rules.md)
- "year of Plus": the Christmas gift of Plus is paid for on the website only, which the stores do not allow inside the apps; opening a gift stays in the apps (scripts/native-build.mjs)
- "Studio Audio": moved out of every card until it ships, at his word of 2026-11-29 (SCOPE C2)
- "Silver Night": the art comes with 2.1, when every picture is there (SCOPE)
- "jurisdiction": the Church's calendars by jurisdiction, with their fasting rules, are 2.1 at his word of 2026-11-30 (SCOPE D7)
- "phone voice": the phone's own voices are gone from the app: Heart's recording is the only voice (the 2.0 note's own line)

## The notes

- 2.0: written

## Before anything goes out

*First, so every link leads to the right note.*

### The 2.0 note

`note-2.0` · The note in the app · Admin, Patch notes · Yours · Not filed yet

~~~text
Accept it in Admin, Patch notes. Until the notes are accepted, What's New shows the release before this one, and there is no release email to send.
~~~

### Bring the accepted notes back into the app

`step-pull-notes` · A step · Ours, on your word · To do

~~~text
After the notes are accepted, or edited in Admin: node scripts/patch-notes.mjs pull --apply, then commit. The apps carry the files and never the tables, so an edit that is only in Admin is not in a build.
~~~

### Everything in 2.0, in one note

`notes-all` · Every line of the release, in one note · Wherever the whole list is wanted · Ready

> Written out from the notes themselves each time the kit is made.

## With the store submissions

*When the builds are handed to Apple and Google.*

Each build is walked on a real phone before it goes to its store, from [docs/PHONE-WALK.md](../../PHONE-WALK.md):

- Android not walked yet
- iPhone not walked yet

### What's new, for Google Play

`play-whats-new` · Google Play, What's new · Play Console, the release, Release notes · Ready · 471 of 500 characters

~~~text
Purify 2.0: Your first weeks, kept day by day, and many more of the Fathers.

• Your first weeks, a day at a time
• The Fathers, told briefly
• One bell for everything
• Your books, where you left them
• Purify's own recorded reading
• The Didache, and a Disputation
• Two new chants, every word timed
• Learn by heart, in Purify Plus
• An i on every section
• A welcome back, and a walk to what is new

The Scriptures, the saints, the prayers and the calendar stay free.
~~~

### What's New in This Version, for the App Store

`appstore-whats-new` · App Store, What's New in This Version · App Store Connect, the version, What's New in This Version · Ready · 3396 of 4000 characters

~~~text
Purify 2.0: Your first weeks, kept day by day, and many more of the Fathers.

Purify 2.0 walks with you through your first weeks a day at a time, closes your first week with a moment of its own, and asks after the Liturgy you chose.

YOUR FIRST WEEKS, A DAY AT A TIME
Each day of the guided weeks ends with Done for today. When your first week is kept, it closes with a moment of its own and a next step on the road you chose.

THE FATHERS, TOLD BRIEFLY
The Fathers' longer notes on Scripture open with a short summary in plain words, then the Father's own words. More Fathers stand beside the Scriptures, among them St Bede on the whole Apocalypse.

ONE BELL FOR EVERYTHING
Your orders, praying together, word from other readers, and news from Purify, all in one place.

YOUR BOOKS
Every book you have begun, each where you left it, then the books you have finished. Open it from You, or from Continue reading in Reading.

LISTEN, IN PURIFY'S OWN RECORDING
Purify's own recorded reading, wherever a text has one. The phone's built-in voices are gone.

TWO WHOLE BOOKS JOIN THE LIBRARY
The Didache, the Teaching of the Twelve Apostles, in the English of 1891, and St John of Damascus's Disputation Between a Saracen and a Christian, in the English of 1935.

TWO NEW CHANTS
Agni Parthene, sung in Greek, and The Terrifying Judgement, a song of the Last Judgment in Serbian, every word timed as it is sung.

LEARN BY HEART, BY TOPIC
In Purify Plus: the Symbol of Faith, the Seven Councils, the Essence and the Energies, and the Theotokos, a line at a time on Today's card, each in the Church's own words.

THE QUESTIONS READERS ASK MOST
Tap the i in a section's top bar to open them.

WELCOME BACK
When you update, Purify greets you, by your name when your profile has one, and walks you to what is new. Skip it whenever you like.

ALSO
• After the Sunday you chose for the Liturgy, Purify asks once whether you went: say I went, or choose the next Sunday in one tap.
• The Golden Chain beside Luke and John: the Fathers' words, gathered verse by verse.
• The Fathers stand beside the World English Bible too.
• The seven Bibles you download have the verse's own tools: highlight, note, copy, share and picture.
• In the Greek Old Testament, thousands more words open their card, and "most high" lights as one.
• Change how a chant's words show right on the player's Words screen.
• If you are Roman Catholic or Protestant, Purify no longer applies the Orthodox fast to your days. The fasts stay in the app to learn about.
• Find a parish opens with the guide's card and your own region first.
• Switch accounts in Settings: each account signed in on this device stays a tap away in the app.
• Edit your prayer campaign whenever you open it: change its icon and what you ask prayers for. Its name stays as it was started.
• Add one of your prayer campaigns to your post, and readers open it from the feed.
• In Community, the saint of the day follows the calendar you keep, the New or the Old, and leaves the feed when the day turns.
• Doctrine, Foundations, Heresies and Apologetics each hold ten more.
• The Holy Twelve Apostles have their page, kept on June 30.
• St Theodora the Empress has her page, kept on February 11.
• With Purify Pro, the EIKON Box is sent to your door each month, twelve a year, with nothing to claim.

The Scriptures, the saints, the prayers and the calendar stay free.
~~~

### Promotional text, for the App Store

`appstore-promo` · App Store, promotional text · App Store Connect, the version, Promotional Text · Ready · 154 of 170 characters

> This one can be changed at any time without a new review.

~~~text
Purify 2.0 walks with you through your first weeks a day at a time, closes your first week with a moment of its own, and asks after the Liturgy you chose.
~~~

### Submit both builds for review

`step-submit` · A step · Yours · To do

~~~text
Android build 0 in Play Console, iOS build 0 in App Store Connect, each once it has been walked on a phone (docs/PHONE-WALK.md).
~~~

## The announcement

*The day you tell people, once the note is showing on the website.*

### The board message in the bell

`board` · The weekly board · Admin, Patch notes, the board message · Ready · 163 of 900 characters

> Eyebrow: This week at Purify. The first line is the headline, the rest is the body.

~~~text
2.0 is here

Purify 2.0 is here.
Your first weeks, a day at a time.
The Fathers, told briefly.
One bell for everything.
Your books, where you left them.
The full note is below.
~~~

### The announcement

`discord-announcement` · Discord · Discord, #announcements · Ready · 1950 of 2000 characters

~~~text
Purify 2.0 is here 🕯️

Purify 2.0 walks with you through your first weeks a day at a time, closes your first week with a moment of its own, and asks after the Liturgy you chose.

🗓️ Your first weeks, a day at a time. Each day of the guided weeks ends with Done for today. When your first week is kept, it closes with a moment of its own and a next step on the road you chose.
📜 The Fathers, told briefly. The Fathers' longer notes on Scripture open with a short summary in plain words, then the Father's own words.
🔔 One bell for everything. Your orders, praying together, word from other readers, and news from Purify, all in one place.
📚 Your books. Every book you have begun, each where you left it, then the books you have finished. Open it from You, or from Continue reading in Reading.
🎧 Listen, in Purify's own recording. Purify's own recorded reading, wherever a text has one. The phone's built-in voices are gone.
📖 Two whole books join the library. The Didache, the Teaching of the Twelve Apostles, in the English of 1891, and St John of Damascus's Disputation Between a Saracen and a Christian, in the English of 1935.
🎶 Two new chants. Agni Parthene, sung in Greek, and The Terrifying Judgement, a song of the Last Judgment in Serbian, every word timed as it is sung.
📝 Learn by heart, by topic. In Purify Plus: the Symbol of Faith, the Seven Councils, the Essence and the Energies, and the Theotokos, a line at a time on Today's card, each in the Church's own words.
ℹ️ The questions readers ask most. Tap the i in a section's top bar to open them.
👋 Welcome back. When you update, Purify greets you, by your name when your profile has one, and walks you to what is new. Skip it whenever you like.

The Scriptures, the saints, the prayers and the calendar stay free.

Read the whole note: https://purifyapp.net/whats-new

The iPhone, iPad and Android apps get 2.0 once the stores approve the new builds. We will say so here when they do.
~~~

### The short one

`discord-short` · Discord · Discord, #general or a ping · Ready · 224 of 2000 characters

~~~text
Purify 2.0 is live on the web: your first weeks a day at a time, the Fathers told briefly, one bell for everything, and your books where you left them. The apps follow once the stores approve. https://purifyapp.net/whats-new
~~~

### Purify's own post in Community

`community-post` · Purify's own post in Community · Community, signed in as Purify · Ready · 1903 of 4000 characters

~~~text
Purify 2.0 is here

Purify 2.0 walks with you through your first weeks a day at a time, closes your first week with a moment of its own, and asks after the Liturgy you chose.

🗓️ Your first weeks, a day at a time. Each day of the guided weeks ends with Done for today. When your first week is kept, it closes with a moment of its own and a next step on the road you chose.
📜 The Fathers, told briefly. The Fathers' longer notes on Scripture open with a short summary in plain words, then the Father's own words. More Fathers stand beside the Scriptures, among them St Bede on the whole Apocalypse.
🔔 One bell for everything. Your orders, praying together, word from other readers, and news from Purify, all in one place.
📚 Your books. Every book you have begun, each where you left it, then the books you have finished. Open it from You, or from Continue reading in Reading.
🎧 Listen, in Purify's own recording. Purify's own recorded reading, wherever a text has one. The phone's built-in voices are gone.
📖 Two whole books join the library. The Didache, the Teaching of the Twelve Apostles, in the English of 1891, and St John of Damascus's Disputation Between a Saracen and a Christian, in the English of 1935.
🎶 Two new chants. Agni Parthene, sung in Greek, and The Terrifying Judgement, a song of the Last Judgment in Serbian, every word timed as it is sung.
📝 Learn by heart, by topic. In Purify Plus: the Symbol of Faith, the Seven Councils, the Essence and the Energies, and the Theotokos, a line at a time on Today's card, each in the Church's own words.
ℹ️ The questions readers ask most. Tap the i in a section's top bar to open them.
👋 Welcome back. When you update, Purify greets you, by your name when your profile has one, and walks you to what is new. Skip it whenever you like.

The Scriptures, the saints, the prayers and the calendar stay free.

Tell us what you find, and what breaks. We read everything.
~~~

## The day a store has it

*Each store on its own day, when it shows the version.*

### Tell installed apps there is a newer build

`step-update-prompt` · A step · Ours, on your word · To do

~~~text
When a store shows 2.0: its build goes into data/release/live-apps.json (version 2.0 with that store's number), which names 2.0 in the update pop-up for that store's readers, and its number goes into lib/appUpdate/release.ts (Android 0, iOS 0) or Render's ANDROID_VERSION_CODE and IOS_BUILD_NUMBER, committed and pushed on the owner's word. Each store on its own day, and never before the store is serving the build.
~~~

### In the stores

`discord-stores` · Discord · Discord, #announcements · Ready · 348 of 2000 characters

> If one store approves first, post for that store alone and name it.

~~~text
Purify 2.0 is in the App Store and on Google Play 📱

Update Purify to get it inside the app:
• Your first weeks, a day at a time
• The Fathers, told briefly
• One bell for everything
• Your books, where you left them

App Store: https://apps.apple.com/app/id6798897857
Google Play: https://play.google.com/store/apps/details?id=net.purifyapp.purify
~~~

### The release email

`email-release` · The release email · Admin, Email, the release email · To do

> It needs the release's note accepted. Before a store has the build it describes things a reader in the app cannot open yet.

~~~text
Its words are in lib/whatsNew/releaseEmail.ts, so the email that is read is the email that is sent. Read it first: node scripts/release.mjs email. Send it from Admin, Email, in place of that week's Sunday email.
~~~

### A letter to people who should hear it from you

`letter` · A letter from your own mail · Your own mail, one address at a time or in BCC · Ready

~~~text
Purify 2.0 is out

[Name],

Purify 2.0 is out, on purifyapp.net and in the stores. Purify 2.0 walks with you through your first weeks a day at a time, closes your first week with a moment of its own, and asks after the Liturgy you chose.

What is new, briefly:
- Your first weeks, a day at a time. Each day of the guided weeks ends with Done for today. When your first week is kept, it closes with a moment of its own and a next step on the road you chose.
- The Fathers, told briefly. The Fathers' longer notes on Scripture open with a short summary in plain words, then the Father's own words. More Fathers stand beside the Scriptures, among them St Bede on the whole Apocalypse.
- One bell for everything. Your orders, praying together, word from other readers, and news from Purify, all in one place.
- Your books. Every book you have begun, each where you left it, then the books you have finished. Open it from You, or from Continue reading in Reading.

The Scriptures, the saints, the prayers and the calendar stay free.

If anything in Purify is wrong, or could serve you better, tell us. We read everything.

Edgar, the Purify Team
purifyapp.net
~~~

### The release cards

`cards` · The cards · Instagram and TikTok, from the files · Waits

Waits on: the card set has not been made yet (purify-ads, the social team)

### The caption for the cards, on Instagram

`instagram-caption` · Instagram caption · Instagram, the caption · Ready · 301 of 2200 characters

~~~text
Purify 2.0 is here. Your first weeks, a day at a time. The Fathers, told briefly. One bell for everything. Your books. The Scriptures, the saints, the prayers and the calendar stay free. Find Purify: Orthodox Hub on the App Store and on Google Play. #orthodox #orthodoxchristian #bible #saints #prayer
~~~

### The caption for the cards, on TikTok

`tiktok-caption` · TikTok caption · TikTok, the caption · Ready · 187 of 2200 characters

~~~text
Purify 2.0 is here: your first weeks a day at a time, the Fathers told briefly, and one bell for everything. Find Purify: Orthodox Hub. #orthodox #orthodoxchristian #bible #saints #prayer
~~~

## A few days later

*Once most phones have updated.*

### A notification to every reader

`push` · A notification · Admin, Push · Ready · 31 of 300 characters

> Opens /whats-new. A notification may carry no digits, so it cannot name the version. Send yourself one first.

~~~text
A word from Purify

There is something new to read.
~~~

### Try this first

`discord-try` · Discord · Discord, a thread under the announcement · Ready · 636 of 2000 characters

~~~text
Three things to try in 2.0:

1. Your first weeks, a day at a time. Each day of the guided weeks ends with Done for today. When your first week is kept, it closes with a moment of its own and a next step on the road you chose.
2. The Fathers, told briefly. The Fathers' longer notes on Scripture open with a short summary in plain words, then the Father's own words. More Fathers stand beside the Scriptures, among them St Bede on the whole Apocalypse.
3. One bell for everything. Your orders, praying together, word from other readers, and news from Purify, all in one place.

Tell us what you find, and what breaks. We read everything.
~~~

## A week later: the numbers

*Once the release has had its first week.*

- Not read out yet.

### The first week's numbers

`numbers` · Read-only SQL · Supabase, the SQL editor · Yours · To do

> Run it in Supabase and read us the rows: we keep them in your words with node scripts/drop.mjs numbers 2.0 --words "...". It only reads. Written out from lib/drop/numbers.ts each time the kit is made, so it counts this drop's own week. Which version an app is on is not in the database: Play Console and App Store Connect show that.

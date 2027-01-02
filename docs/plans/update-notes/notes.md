# The update notes, word for word

His notes N1 to N87, kept by another chat from December 29 to 31, 2026, and given to the Overseer on January 1, 2027 as one PDF. His words stand in quotes. What stands under them was written down by that chat: what was seen, what was agreed, and what is open. "Claude" there is that chat. The order is the PDF's: the shared design system first, then the pages (N57).

N75, N77 and N78 are not work for this repository: he has them in the chat. Where each note stands and whose it is: `status.md`. **A line that says Open is asked of him, never guessed** (`README.md`, "What needs him").

## 1. Foundation

Themes and design system, overlays and bars, press effect, speed, accessibility.

**N57** (Dec 31), suggested by Claude, Ven said yes: Build order: one shared design system first, then the pages, so nothing gets redone.
- Applies to every redesign note on this list. Goes with Note N14 (theme design system).

**N14** (Dec 29): "full theme redesigns (all themes) and all the themes must now be following a theme design system so it's compatible with the app so there isn't any sections that are weirdly contrasted, missing, and unaccounted for. this contrasting system is so the theme fits the ecosystem."
- Seen on: Android, You tab, Settings, Reading mode page.
- Themes visible in the screenshots: Dark, Light, True black, 2026 Christmas, Night sky, Dawn, Incense, Candlelight, Holy Mountain, Forest, Jordan and at least four Garden themes. More may sit off screen, so the full list has to come from the app.
- Wanted: every theme redesigned on one shared set of color and contrast rules, and every screen and section of the app checked in every theme, so nothing is hard to read, missing or left in the wrong colors.
- Added by Ven (Dec 29): "and the themes and contrasting system must also account for dark images like this"
- Example for that: the Discover tab, where Saints, Reading, Orthodox History and the picture card under them are large, near-black pictures with white titles. The theme rules need to say how pictures like these look in every theme, light ones above all, and keep their titles readable.
- Added by Ven (Dec 29): "and certain themes create a shadow at the bottom that should be removed"
- Example for that: iPhone, TestFlight build, You tab, a pink light theme. A fade above the bottom bar washes out the lower part of the "Where you left off" card, so the Morning prayers row looks faded. Check the bottom of every screen in every theme for it.
- Claude noticed in the same screenshot, not from Ven: the round cross badge under the profile picture has a grey square showing behind it.
- Added by Ven (Dec 29): "an example of the theme issue without the new contrasting system implemented"
- Example for that: Android, Today tab, the same screen in Dark and in Light. In Dark, the church picture runs up behind the top bar and blends into the page. In Light, the picture, greeting and Begin button stay a solid black block with hard edges between a cream top bar and a cream page, and the picture no longer reaches the top.
- Claude noticed, not from Ven: in the Forest preview the plants are cut off in straight edges, and the Jordan preview has no artwork showing.
- On this page the top bar hides when scrolled down. See Notes N1 and N22 for the rule on that.

**N19** (Dec 29): "clicking creates a grey box outline. it should be there"
- Claude's reading: Ven means it should NOT be there.
- Seen on: the Discover tab, pressing a picture card (Reading), from a cropped screenshot sent from Android.
- Screenshot shows: while pressed, the card shrinks a little and a square grey box shows behind its rounded corners.
- Wanted: the press effect follows the card's rounded shape, with no grey box. Check every other card and button that reacts to a press.

**N22** (Dec 29): "it take a while for the top bar to dissaprear going down. but when you move up a little bit the top bar instantly pops up. make a better reveal and showing system that's smoother"
- Seen on: Android, Today tab, while scrolling. The bottom bar hides and shows too.
- Wanted: the bars hide and come back smoothly, following the finger, at the same pace in both directions. No long delay going down and no sudden pop going up.
- Rule, suggested by Claude and agreed by Ven (Dec 29): the bars hide on scroll on long pages, like Today, the Bible and prayers, and always stay on short pages, like Settings and Profile. They ignore tiny movements and always finish fully open or fully hidden.

**N38** (Dec 29): "any overlay UI should be smooth in its revealing and disappearing system also I.e the wind ambience"
- Applies app-wide: anything that floats over a page. Goes with Note N22 (top bar hide and show) and Note N37 (ambience animations).
- Seen on: Android, Discover tab, The Ecumenical Councils, with ambience playing.
- Screenshot shows: the floating player bar (Wind, Ambience, stop button) above the bottom bar. It covers part of the Local and Regional Councils heading, and some text shows in the gap beneath it.

**N56** (Dec 31), suggested by Claude, Ven said yes: Speed targets: test every redesign on an older Android phone before it ships.
- Goes with Notes N37, N44 and N47 (lag).

**N59** (Dec 31), suggested by Claude, Ven said yes: Accessibility: large text, strong contrast and screen reader support.
- Goes with Note N14 (themes) and Note N23 (reader settings).

## 2. Fixes

Alignment, animation glitches, extra scroll, floating link, the iPhone build's warning.

**N1** (Dec 29): "i want the top bar to stay at the top at all times"
- Seen on: iPhone, TestFlight build, You tab, Your Community profile page.
- Screenshot shows: the top bar (back arrow, page title, search) sitting lower than the top of the screen, with an empty gap above it. Agreed with Ven (Dec 29): this note means no gap above the bar whenever it shows. When it hides is set in Note N22.

**N2** (Dec 29): "the John 3 at the top is not aligned with the rest of the top ui"
- Seen on: iPhone, Bible reader, John 3, with the audio player showing.
- Screenshot shows: the "John 3" chapter button sitting slightly higher than the back button and the three-dot button on either side.

**N3** (Dec 29): "opening this screen has the text move for a couple frames weirdly and unoptimally"
- Seen on: Android, opening a chapter from the Bible book list (Romans 1).
- Screenshots show, while it opens: the book list still visible behind the chapter text; the whole page, buttons included, sitting slightly lower and then moving up; the verse numbers turning red and gaining their dots late, which pushes the first line of each verse to the right.

**N6** (Dec 29): "the border of the image turns into a box and then remove the box when it reaches its objective. make it smoother"
- Seen on: Android, You tab, Profile page, the round profile picture with the gold wreath.
- Screenshots show, while the picture moves into place: the wreath is cut off by a square the size of the picture, so only its corners show, and the picture sits a little left of center. Once it lands, the full round wreath appears.
- Wanted: the full wreath stays round and whole for the entire move, with a smooth landing and no box.

**N7** (Dec 29): "extra scroll is not needed"
- Seen on: Android, You tab, Profile page.
- Screenshots show: everything down to "Account and security" already fits on the screen, but the page still scrolls and leaves a large empty space under it.
- Wanted: no extra scroll when the content already fits.

**N8** (Dec 29): "prayer rope animation is bugged on ios"
- Seen on: iPhone, TestFlight build, Prayers tab, Prayer rope page (The Jesus Prayer, knots 13 to 17 of 33). From Ven's screen recording, IMG_14076.mp4, in the talking chat.
- Stills from the recording show: the rope is cut off in straight-edged blocks around the prayer text and along the right side, even while it sits still. After a tap, parts of the rope at the top right disappear and come back. Around knots 16 and 17, straight cut edges also show lower on the rope.
- Wanted: the entire rope drawn cleanly, at rest and while it moves to the next knot.
- Claude saw stills only, so how the movement feels should be checked on a real iPhone.

**N9** (Dec 29): "iOS build alert"
- Seen on: App Store Connect, TestFlight, build upload 2.1 (43). It is a warning (90725, SDK version issue), not an error.
- Apple says the build was made with the iOS 26.5 SDK, and that from April 2027 iPhone and iPad apps must be built with the iOS 27 SDK or later (Xcode 27 or later) to be uploaded or submitted.
- Wanted: move the iPhone build to Xcode 27 before April 2027, then test the app again on a real iPhone.

**N20** (Dec 29): "holding on a section/button creates a floating link (android) (maybe iOS)"
- Seen on: Android, Discover tab, holding the Reading card. The screenshot shows a small grey label floating over the card with the word Reading and a shortened web address ending in /reading/. The grey box from Note N19 shows at the same time.
- Likely cause, not confirmed: the phone treats the card as a web link that can be dragged, the way a browser does.
- Wanted: a long press never shows a link, anywhere in the app. Long presses that do something on purpose, such as holding a verse, keep working.
- Open: whether it happens on iPhone too. Test both phones.

## 3. Today and onboarding

Daily rundown, streak, memorizing, plans, widgets, notifications, store ratings.

**N5** (Dec 29): "the florigelium design on here revamped"
- Seen on: Android, Today tab, the "Your Florilegium" card at the bottom.
- Screenshot shows today's design: a plain grey box with the title, a topic line, six lines of the quote cut off with "...", and the source under it.
- "On the Cross" on the card is the name of one of the saved gatherings (see Note N12), so the quote not matching it is probably not a bug.
- The bottom bar icons differ from the other screenshots, so this one may be from an earlier build.

**N21** (Dec 29): "streak system looks good but could be more technical and 'active'. 7 days to 40 days is impractical for example. and the design could incorporate a better CTA"
- Seen on: Android, the "Your streak" sheet that opens from the flame in the top bar.
- Keep: the overall look, which Ven likes.
- Today's steps: Spark 1 day, Candle 7, Lamp 40, Crown 100, All flame 365.
- Wanted: closer steps between 7 and 40 days, a streak that feels more active, and a clear button for what to do next. The sheet has no button now, only the line "Come back tomorrow to keep it going."
- Claude's suggestion, not from Ven: add steps at 14 and 21 days, and have the button open today's prayer or reading.
- Claude noticed, not from Ven: it says 7 days in a row, but last Thursday's flame is dimmed. If that day was missed, check the count. If it was forgiven, the sheet should say so.
- Asked what "more technical" means, Ven said (Dec 29): "a call to action or a visual hood that keeps the user engaged". Claude reads "hood" as "hook".

**N32** (Dec 29): "the verse remember design system could look way better and so does the widget"
- Read as: both the memorizing feature and its widget need a much better design.
- Seen on: Android, Today tab, the memorizing card, and the "What will you learn?" sheet.
- Card today: "1 of 12 · Purify Plus", The Symbol of Faith, a line with blanks to fill in, "Say the missing words, then check.", and the buttons Show the words, I know it, and Change.
- Sheet today: four pills (A verse, A quote, A set, Your own words). A verse has a reference box, a plain list of verses, and a button "Let each day choose from the verses you kept". A set has a plain list: The Symbol of Faith, The Seven Councils, The Essence and the Energies, The Theotokos.
- Open: "the widget" is read as the card on Today, since that is what the screenshot shows. It could also mean a phone home screen widget.

**N33** (Dec 29): "this section of the image could be revamped in UI design and what it shows. it's supposed to be high retention, engaging, and looks visually appealing and minimalist."
- Seen on: Android, Today tab, the first screen.
- The section, going by Ven's cropped picture: Today's Saint, the Epistle and Gospel readings, and Verse of the Day. The top picture, the greeting and the Begin button are not in the crop.
- Shows today: a small round saint picture with the name, the two readings as plain text side by side, then a cross, the verse, its reference, and buttons for like, play, share and more.
- Wanted: both a new design and a rethink of what it shows. Goals: high retention, engaging, visually appealing, minimalist. Ven's example (Dec 29): "i.e clicking the saint of the day tells its story in a engaging and brief way. 1-10 cards. similarly to a Instagram story card." Then: "kinda like a daily breif rundown". And: "the daily breif rundown should be contextualized to the users personalized options they picked at onboarding and or the questions they answered". Open: whether the rundown is the saint's story alone or the entire day (saint, readings and verse).
- Ignore the grey shape over Discover in that screenshot. It looks like the phone's own "Picture saved" message fading, not an app bug.

**N34** (Dec 29): "this section of today could be revamped and redesigned to yes also look nice have retention and if it needs to be removed and some parts changed then so be it"
- Goes with Note N33 (the section above it on Today) and shares its goals.
- Seen on: Android, Today tab, further down the page.
- The section, going by Ven's cropped picture: Pray (Before sleep, The Prayer Rope Anthem, See all), The Church today with The Fast card, and Today's Readings with Read all 3 and Listen.
- Wanted: a redesign that looks good and keeps people coming back. Ven is fine with parts being changed or removed if needed.
- Overlap to know about: the day's readings also show in the section from Note N33.

**N50** (Dec 29): "and better daily verse reading system rather then playing a section in the full entire book it has its own dedicated sentence played out. and smooth"
- Read as: playing the Verse of the Day should play only that verse, as its own dedicated audio, and play smoothly.
- Goes with Note N33 (Verse of the Day on Today), Note N35 (Bible voice) and Note N49 (player).
- Seen on: Android, Today tab, Verse of the Day (Mark 11:22), the floating player bar, and the full player it opens.
- Screenshots show today's version: pressing play opens the entire chapter's audio at that verse. The player says "Verse 22 of 33", sits at 2:34 with 1:31 left, offers a 20 MB download, and shows the verses before and after.

**N55** (Dec 31), suggested by Claude, Ven said yes: Notifications: smart, few and easy to control, so they bring people back.
- To check first: what notifications the app already sends.

**N70** (Dec 31): "the things the onboard changes aka plans that are given to the user would be the revamping"
- Read as: revamp what onboarding gives the user, meaning the plans and the parts of the app that change from their answers. The focus is the result, not the length of the questions.
- Goes with Note N33 (daily rundown personalized from onboarding) and Note N39 (clarity levels).
- No screenshot with this note.
- Open: whether the onboarding questions themselves should change or get shorter.

**N71** (Dec 31): "revamped home screen widgets"
- Read as: redesign the phone home screen widgets the app has today.
- Goes with Note N32 (the memorizing widget) and Note N14 (theme design system).
- Idea from Claude, not confirmed by Ven: widgets for the saint, verse and fast of the day.
- No screenshot with this note.

**N73** (Dec 31), suggested by Claude, Ven said "reviews is a good idea": Store reviews: ask for an App Store and Google Play rating at a good moment.
- Added after the final list of 72.
- Claude's ideas, not confirmed by Ven: ask after a finished plan, a 7-day streak or a completed prayer rope, and never during prayer, reading or a first visit.
- Use each store's own rating pop-up. Offer no reward for a review, and don't ask only happy users, since the stores don't allow either.
- To check first: whether the app already asks for ratings.
- This is about the app stores, not the book reviews in Note N24.

## 4. Bible and reader

Picker, settings, voice, ambience, the ten reader tools to refine.

**N4** (Dec 29): "i want the Bible book & chapter design revamped/remade"
- Seen on: Android, the book and chapter picker that slides up in the Bible reader (Hebrews 11 open).
- Screenshot shows today's design: search bar on top, books in a long list with chapter counts, chapters as a grid of number boxes, and a bottom row with Today's readings, Reading plans and Your journal.
- Open: what Ven wants the new design to feel like or change first.

**N23** (Dec 29): "better reader settings design and function"
- Goes with Note N10 (Settings) and Note N14 (themes).
- Seen on: Android, Bible reader, Romans 2: the sheet from the three-dot button, and the Reader settings sheet it opens.
- Screenshots show today's version: the first sheet holds Reader settings, Search the Bible, Translation, Interlinear Greek and Bookmark this chapter. Reader settings then opens a second sheet with Night reading, Text size, Font, Line spacing, Reading mode and Candlelight at night.
- Claude noticed, not from Ven: changing the text size takes two sheets; the second sheet covers most of the chapter and blurs the rest, so a change can't be seen on the real text; on and off are shown as the words "Off" here but as switches in Settings; Night reading and Candlelight at night overlap; a stray row of small grey bars shows under the reading modes at the right edge.
- Wanted: fewer steps, changes visible on the chapter right away, and the same controls as the main Settings page.

**N35** (Dec 29): "bible section needs some way to change the voice selected"
- Goes with Note N23 (reader settings).
- Seen on: Android, Bible tab, reading Romans 2 (WEB).
- Screenshot shows today's version: a floating bar with back, Romans 2, forward and a speaker button for listening. No voice choice is visible on this screen.

**N36** (Dec 29): "anbience design could be revamped and more ambience should be added and old ambience redesigned"
- Three parts: redesign the Ambience sheet, add more ambience, and redesign the ones already there.
- Seen on: Android, Bible reader, the Ambience sheet.
- Screenshot shows today's version: six square photo tiles (Rain, Morning birds, Bell and stillness, Cathedral bells, The sea, Wind), with "Last played" on Rain. Most are bright color photos next to the app's dark look.
- Open: whether redesigning the old ones means their pictures, their sounds, or both. Which new ones to add.

**N37** (Dec 29): "anbiece animations also are slow and buggy and android (iOS is fine) but if that will get redesigned and revamped and then just ensure its smooth"
- Goes with Note N36. If the redesign replaces these animations, there is no need to fix the old ones first. The new ones must be smooth on Android.
- Seen on: Android only. Ven says iOS is fine.
- Screenshot shows the sheet while playing: two sounds at once (Wind and Morning birds) with a split picture and a slider for each, a main volume slider, a timer (Off, 15, 30, 60 min), and the six tiles. The slow animation itself can't be seen in a still picture.

**N48** (Dec 29): "also I'd say for the reading system should get additiona (I want the best reading system for the user)"
- Read as: the reading system should get additions, with the goal of being the best reading system for the user.
- Related: Note N23 (reader settings), Note N24 (reading room), Note N35 (Bible voice) and Note N36 (ambience).
- No screenshot with this note.
- Open: which additions, and whether this means the Bible reader, the reading room, or both.

**N60** (Dec 31), suggested by Claude, Ven said yes: Reader tool: tap a word to see its meaning, plus the Greek.
- Notes N60 to N69 are the ten reader tools, best first. All answer Note N48 (best reading system). Scope for all ten (Ven, Dec 31): "those are already added but it's may just need tefining". So refine what is there, and do not build any of them again from scratch.
- The reader already has Interlinear Greek, so build on that.

**N61** (Dec 31), suggested by Claude, Ven said yes: Reader tool: Church Fathers on the verse, as short commentary in a side panel.

**N62** (Dec 31), suggested by Claude, Ven said yes: Reader tool: highlights in colors and notes, all in one place.
- Goes with Note N12 (Florilegium) and Note N13 (journal).

**N63** (Dec 31), suggested by Claude, Ven said yes: Reader tool: pick up where you left off, on any device.

**N64** (Dec 31), suggested by Claude, Ven said yes: Reader tool: listen and follow, with each verse lighting up as it is read.
- Goes with Note N35 (Bible voice) and Note N49 (player).

**N65** (Dec 31), suggested by Claude, Ven said yes: Reader tool: compare two translations side by side.

**N66** (Dec 31), suggested by Claude, Ven said yes: Reader tool: linked verses, to jump to related passages and back.

**N67** (Dec 31), suggested by Claude, Ven said yes: Reader tool: focus mode, with just the text and nothing else.
- Goes with Note N22 (top bar hide and show).

**N68** (Dec 31), suggested by Claude, Ven said yes: Reader tool: sleep timer and speed control for audio.
- Goes with Note N49 (player).

**N69** (Dec 31), suggested by Claude, Ven said yes: Reader tool: verse images, to share a verse as a clean picture.

## 5. Prayers and music

The Prayers section, chants, the player.

**N15** (Dec 29): "redesign of the chants section. I don't like the pills and it doesn't look like a good first impression design"
- Seen on: the Chants page, from a cropped screenshot sent from Android.
- Screenshot shows today's design: a title and one line of intro, a row of language pills (All, English, Arabic, Greek, Serbian), then a chant with a small square icon, a short description, and Play and Words and history as two more pills.
- Wanted: no pills, and an opening screen that makes a strong first impression.
- Claude noticed, not from Ven: the icon's shadow falls onto the top of the white Play button and makes it look dirty, and the last language is cut off at the edge.

**N25** (Dec 29): "prayer section for redesigns and revamp in design". Ven added right after: "i want a full redesign". Read as the entire Prayers section, rebuilt from scratch and not patched. Asked Ven whether it means the entire app.
- Goes with Note N8 (prayer rope) and Note N15 (Chants), which sit inside this section.
- Seen on: Android, Prayers tab, top and middle of the page.
- Screenshots show today's version: a large icon of Christ with "Pray without ceasing" over it, Your rule with a Make your rule button, names you carry, Pray now, a grid of Ways to pray, then The prayer book as a long folding list.
- Claude noticed, not from Ven: the "Pray without ceasing" text runs right across Christ's face in the icon, which should stay clear; Evening prayers shows up twice, in Pray now and in The daily rule; the page mixes four card styles; the Pray now description is cut off.

**N49** (Dec 29): "i want a better music player system also. what shows, how it shows it, the visual aspect, etc"
- Scope: "so yes full revamp" (Ven, Dec 29). Goes with Note N15 (Chants redesign) and Note N38 (smooth overlays, including the floating player bar).
- Seen on: Android, Discover tab, a chant's page (Psalm 135).
- Screenshot shows today's version: an icon picture at the top with the title, singer and type, the tabs Words, About and Versions, a language row (English, Transliteration, Both), words that light up as they are sung, and a player card with the time bar, restart, back 15, play, forward 15 and repeat.
- Also visible: faint square edges around the glow on "English" and on the first lit word.

## 6. Discover

Search, history, the reading room, first Liturgy, parishes, Start here, clarity levels.

**N16** (Dec 29): "same with Orthodox history redesign. i want structure, simplicity, and better formatting and flow"
- Same ask as Note N15, the Chants redesign: a strong first impression and no pills.
- Seen on: Android, Discover tab, Orthodox History page.
- Screenshot shows today's design: the title, "42 events across 11 eras", a link to the bishops of Constantinople, a "Continue at Edict of Milan" link and a Filter pill, all stacked before the timeline starts with the Apostolic age.
- Claude noticed, not from Ven: the timeline only begins about halfway down the first screen, and the three things above it each have a different style.

**N17** (Dec 29): "better redesign for this also"
- Goes with Note N16, the Orthodox History redesign: structure, simplicity, better formatting and flow.
- Seen on: Android, Discover tab, Orthodox History, the "From Bartholomew back to Christ" page (Apostolic succession).
- Screenshot shows today's design: a large title and intro, an era heading (Modern Orthodox history, 1917-2026), Bartholomew as today's patriarch, then a plain list of names and years.
- Claude noticed, not from Ven: it is all text, with no pictures and nothing that shows the unbroken line from one bishop to the next, which is the point of the page.

**N18** (Dec 29): "the universal search system is buggy and unoptimized. it needs a clean smooth redesign"
- Seen on: Android, the Search screen that opens from the search icon.
- Screenshot shows: the search bar sitting in the middle of the screen with a large empty space under it and no keyboard. The space looks reserved for the keyboard, but one still can't show whether the keyboard was opening, closing or stuck.
- Today's design: a Search title, a "Look in" row of picture tiles (Everything, Bible, Saints, Prayers, Reading and more), a line of example searches, then the search bar low on the screen with a down arrow beside it.
- Wanted: a clean redesign that opens, closes and shows results smoothly.
- Open: which other bugs Ven sees, such as slow or wrong results. Test search on both phones before redesigning it.

**N24** (Dec 29): "better reading room system. with reviews. ratings. cleaner UI. new implementations. etc"
- Seen on: Android, Discover tab, Reading: the main page, a book's menu (The Abgar Documents) and its About this book sheet.
- Wanted: reviews, ratings, a cleaner look and new features.
- Claude noticed, not from Ven: in the book menu, the chapter numbers have no heading or names; on the About sheet, the title shows twice, on the cover and right under it; on the main page, the description is cut off with two dots; a thin line shows across the cover where its shading starts.
- Claude flags, not from Ven: reviews need reporting, blocking and someone to moderate them, and the app stores expect that for content users write. Star ratings on the Fathers and other holy texts may also feel wrong to some readers.
- Open: stars or something gentler, such as "This helped me"; who can write reviews; and which new features Ven wants first.

**N26** (Dec 29): he passes on that testers find this section too dark, and adds: "it's fits the purify aesthetic".
- Goes with Note N14, which covers dark pictures in the themes.
- Seen on: Android, Discover tab. Saints, Reading, Orthodox History and Councils are all black and white, near-black pictures.
- Claude's suggestion, not from Ven: keep the scenes and the mood, and add warmth and light, such as candle gold, halo glow and dawn color, so it reads as reverent and not gloomy. The icons elsewhere in the app already bring gold and red.
- Claude noticed, not from Ven: four full-width cards fill the screen, so the sections below need a lot of scrolling to find.
- Open: Ven's own call on keeping, warming or replacing the pictures.

**N27** (Dec 29): "your first liturgy system full revamp"
- Seen on: Android, Discover tab, Your first Liturgy, opening page.
- Screenshot shows today's version: all text, with a title, an intro, a list of five parts (Before you go, When you get there, During the Liturgy, After the Liturgy, Your parish's customs), a line of reassurance, and two buttons: "Yes, I am going" and "Not yet, just reading".
- The entire guide is in scope, not only this page. Only this page was in the screenshot.

**N28** (Dec 29): "come with me on Sunday is alright but all it doesn't is makes a image. I don't like that. concept has potential but could be actualized way better than just a photo. and actualized in a way that can benefit purify more"
- Goes with Note N27 (Your first Liturgy).
- Seen on: Android, Discover tab, Find a parish page, "Come with me on Sunday", and the Invitation sheet it opens.
- Screenshots show today's version: the sheet makes a picture card with a church, the words "Come with me on Sunday", the date, The Divine Liturgy and Purify App, with Look, Words and Size choices, then Save or Share.
- Wanted: keep the concept, make it much more than a picture, and have it bring more to Purify.
- Open: what it should become. Ven has not said yet.

**N29** (Dec 29): "we could implement some type of design here rather than just a long list of text also"
- Goes with Notes N27 and N28 (same area).
- Seen on: Android, Discover tab, Find a parish page, the list of parish directories.
- Screenshot shows today's version: a North America heading, then a long plain list of jurisdictions, each with a name, the countries it covers and a small arrow that opens its website. No pictures or other design.

**N30** (Dec 29): "find a parish should technically be smaller since it's less of a priority then the other buttons."
- Goes with Note N26 (Discover pictures) and Note N29 (Find a parish page).
- Seen on: Android, Discover tab, bottom of the page.
- Screenshot shows today's version: Community, New here? Start here, and Find a parish are all picture cards of the same size. Find a parish is last, above Arrange sections.
- Wanted: a smaller Find a parish card, so that size shows priority.

**N31** (Dec 29): "and new here start here needs a full revamp"
- Seen on: Android, Discover tab, the "New here? Start here" card and the "Start here." page it opens.
- Screenshots show today's version: an icon of Christ, the title, a short intro for people new to Orthodoxy, then seven steps as a plain numbered text list. The first four are Begin with one short prayer, Learn the Sign of the Cross, Keep a simple morning rule, and Read a Gospel. Steps 5 to 7 were not in the screenshot.

**N39** (Dec 29): "certain sections should use a clarity level. i.e people who don't know what Ecumenical councils should get a revised version of the Ecumenical councils section that has a footnote or beginner level system to understand what certain pre assumptions are talking about"
- Read as: a clarity level for sections that assume prior knowledge. Beginners get a version with footnotes or simple explanations of the terms and background it takes for granted.
- First example: The Ecumenical Councils, in Discover.
- Related: Note N33 (personalized from onboarding answers) and Note N31 (New here? Start here).
- Open: which other sections get it, and how a person's level is set (onboarding answers, a switch on the page, or both).

**N87** (Dec 31): "Maybe library would confuse people with the reading room. Instead of just reading in like the reading room, we should just keep it reading, but like call it the library. I feel like the library would fit the reading room so much better."
- Read as: rename the Reading section in Discover to the Library. What it does stays the same.
- Goes with Note N24 (reading room revamp) and Note N86 (the users' Vault, which holds books read and saved).
- To check: every place that says Reading or reading room, in all languages, and that old links still work.

## 7. You and Plus

Settings, Florilegium, journal, Security, paywall, the recap, the users' Vault.

**N10** (Dec 29): "settings page full redesign"
- Seen on: Android, You tab, Settings page, Reading section.
- Screenshot shows today's design: one long raised grey card holding Reading mode, Candlelight at night, Candlelight in the fasts, Font, Text size with a John 1 preview, and Interlinear by default, with glowing switches and sliders.
- Claude noticed, not from Ven: there is a large empty gap under the reading mode choices, and the preview text is cut off at the bottom.
- The full page is in scope, not only the Reading section. Only this part was in the screenshot.

**N11** (Dec 29): "some pages are unessecary for an extra page."
- Goes with Note N10, the Settings redesign.
- Seen on: Android, You tab, Settings page. Below Reading, it lists eight pages: Your account, Your space, Prayers, The calendar, Language, Data, On this device and Purify.
- Example in the screenshot: Prayers opens a full page that holds one choice, Traditional or Modern English.
- Wanted: settings with only a choice or two sit right on the Settings page, and only the bigger ones keep a page of their own.
- Open: which of the other seven pages are that small. Only Prayers was shown.

**N12** (Dec 29): "better florigelium design and system. and design system"
- Goes with Note N5, the Florilegium card on Today.
- Seen on: Android, You tab, The Florilegium page and a single gathering's page (Untitled gathering).
- Claude's reading: redo both how it looks and how it works (saving lines, naming, notes, pages, sharing), with one consistent set of design rules across the card, the main page and each gathering.
- Screenshots show today's version: some gatherings have a picture and some don't; "Begin a new gathering" and "Begin with a gathering" sit close together and read alike; Add note, Write a page and Remove repeat under every line, and drop to a second row when the verse name is long; Write in this gathering and Share are large, plain boxes.
- Open: whether "design system" means Florilegium only or the entire app.

**N13** (Dec 29): "same prompt with the your journal system"
- Same ask as Note N12: better design, better system and a design system, here for Your journal.
- Seen on: Android, You tab, Your journal page.
- Screenshot shows today's version: a large centered title with a two-line intro, a card for today with the saint of the day and two readings to write on, All and Reflections filters, past entries grouped by day, and a floating Write button.
- Claude noticed, not from Ven: the title and today's card fill most of the first screen, so past entries start near the bottom, partly behind the Write button.

**N40** (Dec 29): "full security design revamp"
- Goes with Note N10 (Settings page redesign).
- Seen on: Android, You tab, the Security page.
- Screenshot shows today's version: an account card (email, member since, last signed in, plan), then a Change password form that is always open, with three password boxes, a strength bar and Update password. Another card starts below and was cut off.
- Read as: the design of the page. How passwords and sign-in work is not part of the ask.

**N72** (Dec 31): "a revamped purify plus paywall page"
- Read as: redesign the page where people see and buy Purify Plus.
- Goes with Note N14 (theme design system) and Note N70 (onboarding plans).
- Idea from Claude, not confirmed by Ven: make it clear what people get.
- No screenshot with this note.

**N85** (Dec 31): "You should add every single year at the end of the year, everyone does a 2026 recap. You should do a recap for Purify, and it drops July 1st. So when we drop it in version 2.1, it's pretty much gonna tell the users that already have accounts. I don't think it should be a local thing. I think it should be a website push. So it's a one- time event, and it sticks to the user's account, so it doesn't just replay every time they open the app. So some type of 2026 animation that also starts with, it gives them a badge, a first year badge, because come on, it's the first year of Purify. And then also it should do the animation should be insane, should be top tier. And also it does a whole recap on not only what they've done at Purify, but what we've done as Purify, and pretty much everything we've done to show our progress."
- Overseer: ask Ven for the details before building this. Ven wants it more in depth and expects to be asked.
- What: a yearly recap, starting with 2026, for users who already have accounts.
- How: pushed from the website and not stored on the phone. It plays once per account, and the account remembers that it was seen.
- Order: a 2026 animation that opens by giving a first year badge, then what the user did in Purify, then what Purify itself did this year. The animation has to be top tier.
- Date: July 1st, confirmed by Ven on Dec 31 ("I mean July 1st. Yeah, July 1st, it's going to release all the info for all the users"). Read as July 1, 2027. It is made personal to each user, and it can be replayed from Settings after it plays once. Open: whether it still ties to version 2.1, which should be out well before July.
- To check first, from Claude: Purify's own rule is that prayer is private and it never records who prayed what. So the personal part can only use what is already saved to a person's account.
- Goes with Note N41 (profiles) and Note N38 (smooth overlays).
- **Ven to the Overseer, January 2, 2027, in the chat:** "I also want you to work on a purify yearly rewind, or a purify look into the year, or a purify wrapped. That is the official term we're going to use. Purify 2027 wrapped, which is also Purify's first year existing. ... the Purify wrapped is simply going to be a recap on the user's 2027 wrapped on Purify. So how many times they prayed, the books they've read, how much time they spent on Purify, if that's tracked, you know, and simply if it's a new user and they simply don't have any recap, then all they're gonna receive is a 2027 recap on Purify, and Purify's biggest highlights, its goals, its biggest months, things of that nature. Don't bring up any revenue for the Purify wrapped. So I guess we can make a distinction. Purify wrapped is simply gonna be the yearly recap on the user's experience and activity within Purify, and also Purify recap is going to be within the Purify wrapped, and Purify recap is going to be the recap on Purify's first year activity. So Purify as the company, and there's going to be a distinction with the user stuff. So it's going to be mixed if the user doesn't have any data or insufficient data to show for the Purify wrapped. It's simply only going to show Purify's recap. Now, the way you make this, I want it to be cleanly, highly animated. I want it to be unique to the user and the user's denomination, the user's activity. So add sections and think of it as like an onboarding, right? Whatever the user picked, it's gonna change their experience on what it shows them, the animations it shows. I want the animation to be top tier with our own unique style, and also at the very end, it should be a replayable video that the user can save, and the user should be able to share it on their any platform. So there's a share button, and there's also has to be some type of incentive. For example, if you share it, then you receive maybe a free theme, 2027 theme that's unique to 2026 theme that's unique to 2026. So some type of incentive. No free premium, just stick with that. No, a unique theme to unlock."
- What it changes of his taps of January 1 (`asks.md`, the three `recap-` rows): a video to save and share in place of one picture, and how many times a reader prayed, where it was nothing but the day. What stays: theirs alone until they share it, 2026's days alone, July 1, 2027, and his priest reads the personal words. **Open: whether its name says 2026 or 2027, since he says both.** It is one setting, and he is asked once.

**N86** (Dec 31): "this is going to go alongside their little collection, I guess, of things they can view. We should call it something. Don't call it achievements, because achievements is too small. Maybe inventory, and inside their inventory, or maybe their journal. I'm actually not sure. We need some type of way to pretty much let the user know that there's their achievements, their stats, the books they've read, the books they've saved, the 2026 Christmas, right? The 2026 recap, just things of that nature. Yeah, I'm not sure what to call it, but you already know. Something like an inventory system where they can keep track of all that stuff."
- Read as: one personal place that holds everything a user has earned, read and saved.
- Holds: achievements and badges, stats, books read, books saved, the 2026 recap and special events such as Christmas 2026.
- Goes with Note N85 (recap), Note N21 (streak), Note N41 (profiles), Note N12 (Florilegium) and Note N13 (journal). Your journal already exists as its own page, so that name is taken.
- Name: the Vault. Ven, Dec 31: "for vote actually sounds so nice. So the users vote", a voice message read as "Vault" and "the user's Vault". It replaces Inventory. Careful: "the Vault" is also Ven's own name for where unused work is kept, so say "the users' Vault" in plans and code to keep the two apart.
- Open: whether other people can see any of it. Private unless Ven says otherwise.

## 8. Community

Posts, prayer, profiles, clergy, safety.

**N41** (Dec 29): "better your community profile system. that easily helps show the user what it's changing in realtime and full design revamp and full banner and theme design revamp."
- Three parts: show changes live while the user edits their community profile, redesign the entire profile system, and redesign all the banners and profile themes.
- Related: Note N6 (profile picture wreath) and Note N14 (theme design system).
- Seen on: Android, You tab, Your Community profile. Screenshots show today's version: a live-looking profile card at the top (banner, picture with gold wreath, name, handle, status, patron saint, favorite verse, about me, member since), then the edit form far below it (parish, What you keep close, Links).

**N42** (Dec 29): "another issue is user preference context issue. the user cannot compare the two options that are given because they have to scroll all the way back up to see the change."
- Goes with Note N41. The result of a choice shows at the top while the options sit further down, so people can't compare options side by side.
- Wanted: the user can see the change while choosing, with no scrolling back up.
- Screenshots show the cause: the profile card sits at the top of the page, and once you scroll down to the edit form it is off the screen.
- Open: read as the community profile editor. It may also apply to other settings with choices.

**N43** (Dec 29): "better verified clergy system that isn't buggy and is smooth and that has useful objective options that accurately help use verify their preisthiod/deacon/etc status"
- Two parts: fix the bugs and make it smooth, and ask for objective details that let the Purify team confirm someone's clergy status accurately.
- Seen on: Android, the Verified clergy sheet, with the keyboard open.
- Screenshot shows today's version: a Rank list (Bishop, Priest, Deacon, Monastic), then typed boxes for Jurisdiction and Parish or monastery, and Send request. With the keyboard open, the form is squeezed and the Parish box is cut off behind the button. Any boxes further down were not in the screenshot.
- Open: which proof to ask for, and exactly what is buggy.

**N44** (Dec 29): "full community section revamp. a cleaner, less laggy, minimal design"
- Two parts: a cleaner, minimal design for the entire Community section, and better performance, since it lags today.
- Related: Notes N41 and N42 (community profile) and Note N43 (verified clergy).
- Seen on: Android, Discover tab, Community, Talk together.
- Screenshot shows today's version: a Pray together / Talk together switch, tabs (All, Ask a Priest, Discussion) with a filter button, a Start a discussion box, a Today's Saint post, then a pinned announcement. The gold wreath around the small profile pictures is cut flat at the top, as in Note N6.
- Pray together was not in the screenshot. The lag can't be seen in a still picture.

**N45** (Dec 29): "and a better community system. (i.e making post, liking, commenting, emoji reactions to a post, etc)"
- Goes with Note N44. That one is the look and speed, and this one is how Community works.
- Named by Ven: making posts, liking, commenting, and emoji reactions to a post. The "etc" leaves room for more.
- Today, going by Note N44's screenshot: posts have a like count, a candle button and replies. No emoji reactions are visible.

**N46** (Dec 29): "fully revamped community prayer design and system also"
- Goes with Notes N44 and N45 (Community). Covers both the design and how it works.
- Seen on: Android, Discover tab, Community, Pray together.
- Screenshot shows today's version: an icon picture behind the title and the Pray together / Talk together switch, then Prayer campaigns with a Start a campaign button, Newly asked, "No one is asking for a campaign right now.", and the links See all and Your campaigns. The rest of the page is empty when there are no campaigns.

**N47** (Dec 29): "less laggy profile system and more optimized"
- Goes with Note N41 (community profile redesign), Note N37 (slow animations on Android) and Note N44 (Community lag).
- Seen on: Android, a member's profile sheet, opened from Community.
- Screenshot shows today's version: a sheet over a blurred page, with a color banner, a decorated picture frame, Follow, the tabs About, Badges and Posts, and small drifting light specks across the sheet. The lag itself can't be seen in a still picture.
- To check first, a guess and not confirmed: the page blur, the drifting specks and the picture frame, since they all draw at the same time.

**N58** (Dec 31), suggested by Claude, Ven said yes: Community safety: report, block and moderation tools in place before posting gets bigger.
- Goes with Notes N44 and N45 (Community). To check first: which of these exist today.

## 9. Content and languages

Saints, Spanish, Portuguese, Italian, Kurdish, the tracker.

**N51** (Dec 29): "we need to add a Spanish full revamp on the app and Hispanic saints"
- Two parts: full Spanish across the app, and adding Hispanic saints.
- No screenshot with this note.
- Open: how much Spanish the app has today, whether it covers the Bible text, prayers and audio as well as the menus, and which saints to add.

**N52** (Dec 29): "i want ALL of the saints updated. biography updated (if needed) works updated (if found) and icons uploaded (all saints required)"
- Scope: every saint in the app, with none skipped.
- Biography: check each one and update it where needed.
- Works: add or update each saint's writings where they can be found.
- Icons: required for every saint.
- Goes with Note N51 (Hispanic saints), so new saints need the same three things, and Note N33 (saint story cards).
- No screenshot with this note.
- Open: how many saints there are, how many have no icon today, and which icon sources Purify may use.

**N54** (Dec 31): "full portugues and italian language bible additions and language finalization (prayers, saints and their works etc)"
- Two parts: add the full Bible in Portuguese and in Italian, and finish both languages across the rest of the app (prayers, saints, their works and so on).
- Goes with Note N51 (Spanish across the app) and Note N52 (all saints updated).
- To check first: a Portuguese Bible was already in progress on the website around Dec 24.
- No screenshot with this note.
- Open: which Portuguese and Italian Bible translations to use and whether Purify may use them, and whether audio is included.

**N79** (Dec 31): "add Kurdish to the notes"
- Read as: add Kurdish as a language in the app.
- Goes with Note N51 (Spanish) and Note N54 (Portuguese and Italian).
- Open: which Kurdish to start with. Kurmanji is mostly written in Latin letters, and Sorani in Arabic script, which reads right to left. Also open: whether it covers the menus alone, or the Bible, prayers and saints too.

**N80** (Dec 31): "i actually want my Claude to track the language completion"
- Read as: Claude Code tracks how complete each language in the app is, and keeps that record current.
- Goes with Note N51 (Spanish), Note N54 (Portuguese and Italian), Note N52 (saints) and Note N79 (Kurdish). The Google Play listing says the app is available in 21 languages.
- How, suggested by Claude, Ven said "yep that sounds good": a percent for each language, split by menus, Bible, prayers, saints and their works, and audio. Count it from the app's real files, not by estimate, and update it with every release.
- Do this before the language work in Notes N51, N54 and N79, so the gaps are known first.
- Open: where Ven wants to see it, such as the admin panel.

**N81** (Dec 31), suggested by Claude, Ven said "sounds right": "Report a translation" button, so readers can flag a bad line.
- Scope from Ven: "i think we should make the language reporter website exclusive only". So it goes on the website and not in the phone apps.
- Goes with Note N80 (language tracker).

**N82** (Dec 31), suggested by Claude, Ven said "sounds right": Priest or native speaker check: no prayer or Bible text goes live in a new language without one.
- Applies to Notes N51, N54 and N79.

**N83** (Dec 31), suggested by Claude, Ven said "sounds right": Store pages in each language, on the App Store and Google Play.
- Start with the languages the tracker in Note N80 shows as complete.

**N84** (Dec 31), suggested by Claude, Ven said "sounds right": Right-to-left check: Arabic, Urdu and Kurdish Sorani tested on every screen.
- Kurdish Sorani applies only if Note N79 includes it.

## 10. Owner emails

**N53** (Dec 31): "revamped owner email designs"
- Read as: redesign the emails Purify sends to the owner, starting with the daily owner's brief. Content too (Ven, Dec 31): "and content context. (i.e it says DROP V1.9 BUT WE ARE ALREADY IN V2.1)". So the email should match where Purify is now and drop outdated items, such as the 1.9 drop tasks.
- Seen on: Gmail on a computer, the Dec 31 owner's brief from Purify.
- Screenshot shows today's version: a narrow dark column on a wide black panel, with the logo, "The owner's brief", the title "Yesterday", then a plain "Needs you" list of small gray lines and underlined links (Open the board, Open orders). The rest of the email is cut off in the picture.
- Also visible: the list still shows 1.9 drop items (since Nov 19) and 2.0 drop items (since Dec 6).
- Open: which other owner emails this covers.

## 11. Brand

**N74** (Dec 31), brand, suggested by Claude, Ven said "good": Parish kit: something simple that priests can share with their people.
- Goes with Notes N28 and N29 (Find a parish).

**N76** (Dec 31), brand and app, suggested by Claude, Ven said "keep that going": Great Lent campaign.
- Dates for 2027: the pre-Lent Sundays start February 21, Forgiveness Sunday is March 14, Great Lent starts March 15, Palm Sunday is April 25 and Pascha is May 2.
- First outline from Claude, not confirmed by Ven: pick the main Lent plan in January, build and test it in February, open sign-ups on February 21, have everything ready by March 1, then post daily from March 15 and close with Holy Week from April 26.

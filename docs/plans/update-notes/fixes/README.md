# The fixes: his notes mended for the pair Android 123 and iPhone 44

Begun January 1, 2027. His words: `../notes.md`. Each mend is the least that takes the fault away, and each has a test that fails on the code before it. Seen in the app's own export at his phone's size (434 by 964 at 2.8125, a status bar of 46, a gesture bar of 24), frame by frame, and in WebKit where the note is his iPhone's.

| Note | The cause, in one sentence | The mend | The test | Not seen on a real phone |
|---|---|---|---|---|
| N6 | A picture that travels from page to page is cut to its own box, and a frame stands a fifth past the picture on every side, so the wreath was four corners of a square until it landed. | A face travels by a name of its own, `carried-face`, which nothing cuts. `frames/n6-before.webp`, `frames/n6-after.webp`: the same seven moments. | `lib/ui/__tests__/routeMotion.test.ts` | The landing on his Android. |
| N7 | A page's ground asked for the whole screen's height while it stands under a top bar and over the tab bar's room, so 42 pages that fitted scrolled over nothing: Profile by 129px, each part of Settings by 201. | In the apps a page's ground is as tall as what stands on it. | `lib/ui/__tests__/shortPagesHoldStill.test.ts` | The pull at the end of a short page (Android's own stretch). |
| N20 | A browser lets a held link or picture be dragged, and the apps never told theirs not to: 78 of 139 things held on ten pages came off the page with the finger. | Nothing in the apps is dragged. A hold that does something on purpose (a verse, a prayer's words, Arrange) is the app's own, and is not touched. | `lib/ui/__tests__/nothingLifts.test.ts` | The same hold on his Android and on an iPhone. In the iPhone's engine on Linux, with a hand that presses and moves: 2 of 105 things lifted before, none now (`walks/wkhold.mjs`). |
| N3 | In a Bible that is downloaded each verse asked for the map of its number after it was drawn, so the numbers turned red, took their dots and pushed the lines a moment late; and the page rose 14px as it came. | The words and the map come as one, the book is read as the finger lands, and a chapter comes in where it will stand. | `lib/bible/__tests__/wordsAndMarksTogether.test.ts`, `lib/ui/__tests__/routeMotion.test.ts` | A cold start straight into a chapter, where the book is not read yet. |
| N8 | The rope Up close is drawn from strips of a picture, and a strip that reaches a hair past the picture's own edge is drawn by the iPhone's engine as nothing at all (Android's trims it), so for about eight frames after a tap whole blocks of the rope were gone. | Each strip is cut to the picture before it is drawn. | `lib/prayers/__tests__/ropeGlide.test.ts` | His iPhone. Seen in the same engine on Linux: of the rope at rest, 58% was left at the worst frame before, 99% now (`walks/wkrope.mjs`, `frames/n8-before-after.webp`). |
| N2 | While a chapter is read aloud its name comes up between the way back and the dots, and it stood in a row of 52px while they stand in one of 64 and 2px more. | The name stands in the same row: its middle is at 79.9 with theirs, where it was at 72. | `lib/ui/__tests__/topPlates.test.ts`, `lib/bible/__tests__/dockNamesWhole.test.ts` | His iPhone. Seen in English and Arabic (`walks/n2.mjs`, `frames/n2-before-after.webp`). |
| N1 | An iPhone can leave the page moved after its keyboard goes, with a gap above what is pinned to the top: a fault of iOS 26 that Apple's developers report (forums 797097 and 800125). | When the keyboard has gone, the page is asked to stand where it is again: one pixel, and back. A page that fits the screen has no pixel to give, so it is one taller for that frame. | `lib/ui/__tests__/keyboardFlag.test.ts` | **The gap itself.** It could not be brought about here: the bar stands at the top in every state tried, in both engines (`walks/n1.mjs`, `walks/wkbar.mjs`, `walks/wkbars.mjs` over 79 pages). The cause is read from the reports, not seen, so this one is only proved on his iPhone. |
| N22 | The bars waited for 84px of scroll and then left by themselves in 560 ms; going up they came back after 32px with a fifth of the way in one frame: two switches, neither of them the finger. | They go with the finger, at one pace both ways, and finish at the nearer end. What cannot be drawn half way (the player's card, the reader's pill and round buttons) turns by itself past the middle. | `lib/ui/__tests__/followFinger.test.ts`, `lib/ui/__tests__/onTabBar.test.ts` | The pace under his own thumb, on his Android and on an iPhone. |
| N38 | What floats came with a short rise and left in one frame: what React takes off the page is off it at once. And nothing stood between the player's bar and the tabs, so the page's words showed there. | It leaves a still copy of itself, which sinks a little and fades in 160 ms, as a toast does; the thing itself is closed from the first moment. The tabs' own ground goes up behind the card. | `lib/ui/__tests__/goesSoftly.test.ts` | How it feels on his phone. |
| N19 | Two boxes behind round corners: a pressed card laid 3% of white under itself, square, and Android lays a grey rectangle over whatever is tapped that does not say otherwise. | What is pressed goes darker in its own shape, and the phone's rectangle is drawn on nothing in the apps. What had only that rectangle dims instead. | `lib/ui/__tests__/pressShape.test.ts` | Android's own rectangle: a browser on a computer never draws it, so its going is read from the stylesheet. |
| N47 | The room a member's sheet keeps for its fullest tab was measured while the sheet was still on its way up, so it came out too small and the sheet sank back: 592, 887 and 592px at each member's first opening. | The room is measured against the height the sheet may have. It goes up once and stays, whichever tab is chosen. | `lib/profile/__tests__/doorRoom.test.ts` | How it feels on his phone. |
| The keyboard, Android | The app's window is made shorter for the keyboard, and each rule of the stylesheet that asks the window's height is asked again at every step of it: when one answer changed, the whole page was styled anew, 187 ms in one piece on Community with the processor six times slower, and 151 as it went. | In Android's export those rules ask a mark that is set as the app opens, and again when the window changes for anything but a keyboard. The iPhone and the website are as they were. | `lib/build/__tests__/asksOnce.test.ts` | The keyboard's own coming up on his Android: here the window is made shorter in one step, as if it had. |
| An address with a `#` | The app's start tries an inner address, and a page the bundle does not hold is known by the second load that follows; with a `#` that second load is only a move inside the page, so it never came and the screen stayed empty. | Such an address is asked about first: the bundle has a payload beside every page it has. If it is not there, Today at once. | `lib/nav/__tests__/entry.test.ts` | An iPhone, where a missing payload is a request that fails and not a 404: held by the test alone. |
| Sign out without a signal | The sign-in library asks its server first, and when no answer comes it keeps the sign-in and says so; the page did not listen, and brought the reader to Today. | In the apps the phone forgets the sign-in by itself. The website is as it was: its server clears the cookies. | `lib/accounts/__tests__/signOutHere.test.ts`, on the library itself | Airplane mode on a real phone. |
| A phone's leaving | It is said until it is heard. | The leave is one small mark on the phone until the website answers. It is said again by the phone's own token alone: as the app opens, when the signal comes back, when the app comes to the front. An account that signs in with its reminders on here takes the phone over, and that drops the mark; with them off nobody does, so the leaving is still said. A registration waits for a leave already on its way, five seconds at most, and none is said beside one. The website's half waits as a patch for its next push: `patches/phone-leaves.patch`. | `lib/push/__tests__/phoneLeaves.test.ts`; the website's in the patch | A real phone with a real token: no browser has one. |
| The rope's page | Its two pictures were read into their pixels by the canvas as it first drew them, on the page's own thread: 0.7 of a second in one piece as the page opens, on a phone six times slower than this computer. | They are read as they load, away from that thread, as Up close's are (`lib/prayers/ropePicture.ts`), and given back when the page goes. Opened by a finger at six times slower (`scripts/slow-phone.mjs`, three runs each): 52 frames lost on the glass before, 21 after; the page stood still for 917 ms at the longest, and now for 167. Laid over each other, the two are the same to the pixel at his phone's density and at 2. | `lib/prayers/__tests__/ropePicture.test.ts` | A real older phone. |
| The word about less motion | It stands at the foot of the screen over everything, and a sheet keeps its button at its foot, so it lay on that button. | It waits while anything stands open over the page, at every width, and comes back once that has gone (`usePageCovered`, `lib/ui/overlay.ts`). It is still spent by an answer alone. | `lib/ui/__tests__/motionNoticeWaits.test.ts` | Nothing: it is the website's alone. |
| Export, on the page Data | The apps' web view saves no downloads, and the page said "Exported 12 entries" without asking whether a file was made. | The phone's share sheet, as Export your library has it, by one way for both (`lib/share/takeAway.ts`). It says "Exported" only when the file was taken. A phone's own notifications go into no file now, and no file brings another phone's. | `lib/share/__tests__/takeAway.test.ts` | The share sheet itself: no browser has one. |
| Community's four | Its own: `../community/lag/README.md`. | `step-8`, `step-6`, `step-4` and `tiles`, as they were cut. | Each patch brings its own | There. |
| An icon's name | An icon that is not there is said so for that moment, and not kept. | Each icon is named by its own file where the site says how long it is kept, read from the folder as the site is built. Three icons under one more new name. For the website's next push: `patches/icons-kept.patch`. | `lib/saints/__tests__/iconKept.test.ts` | The live website, before its push. |
| The policy's reports | They name the page and no more. | zod keeps to the site's policy by its own setting for that (`instrumentation-client.ts`), so a page has nothing to tell. A report that does come is kept as the kind of page, as the site's own counting names it (`lib/security/policyReport.ts`), for thirty days. For the website's next push: `patches/policy-reports.patch`, and after it one line of SQL by hand at Ven's yes, `patches/policy-reports.sql`. | `lib/security/__tests__/policyReports.test.ts` | The live website, before its push. |
| Devices | The sign-out goes by the caller's own sign-in, and the accounts server's answer is the answer. | Pressed in the app and asked as the website asks, against Supabase's own accounts server on this machine: the other devices are signed out, this one stays, and a no is told as a no. For the website's next push: `patches/devices.patch`. | `lib/auth/__tests__/devices.test.ts` | The live website, before its push. |
| "Who is this reader?" | Each part of the app asked the account server for itself, and the sign-in library puts the questions in a line, so what a reader has was known only once the line was through. | One answer, shared for half a minute, and only for the sign-in it was asked for (`lib/supabase/askWho.ts`). | `lib/supabase/__tests__/askWho.test.ts`, on the library itself | A real phone on a real network. |
| A late answer about Plus | A page waits three seconds to hear what its reader has, and an answer that came after that was thrown away, so on a very slow first opening a member saw the Plus button until the next page. | The page waits no longer than before, and the late answer is taken when it comes, if nothing newer was asked and the same reader is still here (`lib/entitlements/client.ts`). The plan's own page takes it too. Who may have what is as it was. | `lib/entitlements/__tests__/lateAnswer.test.ts` | A real slow phone. |
| The live feed after a quiet while | The feed held on the server was let go of after 45 seconds, so the first reader after that waited for the whole read, up to 1.9 seconds. | The last one is handed out at once and the new one is read behind it, for as long as nothing has changed since. A post taken down leaves it in that moment. | `lib/community/__tests__/feedAtOnce.test.ts`, `feedLetGo.test.ts`, `feedMemo.test.ts` | The live website, before its push. |
| Three pages that carried node's crypto | A draw of the day's questions and a pattern for a gift's code stood in files of the server, and the browser was sent all that those files stand on: 440 KB. | The two small things stand in files of their own. The day's five are the same five: the browser only looks them up. | `lib/build/__tests__/noNodeInTheBrowser.test.ts`, every file a browser is sent | The size in a built site. |
| A shop piece's film | It lies in the library's storage, and the site's policy named that for pictures alone. | Named for films too, as the line above it does for pictures. | `lib/security/__tests__/cspMedia.test.ts` | The live website, before its push. |

`frames/` has the pictures, `walks/` the scripts that took them. `walks/hand/` has the small tools used on the way. N9, what the move to Xcode 27 asks of us by April: `xcode-27.md`.

## The first week's card, in its new look

His Yes of January 1, drawn in `docs/plans/v2.1/start-card/`. One commit of its own, so the website's round can take it by its id. In the apps and on the website; the card a kept day shows at the end of its page wears it too.

- `card/dark.webp`, `light.webp`, `rose.webp`, `ar.webp`, `360.webp`, `computer.webp`: seven days that wait, six kept, the week's end, in each (`walks/card.mjs`).
- **A name's size:** 22px as drawn. Only where its longest word would be cut in two it is smaller ("Excommunications" on a phone 360 wide), measured over all 30 names in the 21 languages (`walks/words.mjs`).
- **At every width the picture follows the card's height** (`--shape`), and an icon says for itself how wide it may stand on a card wider than a phone's (`whole`, `lib/onboarding/weekPicture.ts`). It had followed the card's width alone: on a tablet, on a phone held on its side and on a computer's kept day it cut Christ's face under the nose, St. Gregory at the brow and the cross off the church. Every picture looked at, waiting and kept, at 560, 612, 700, 768, 820, 834, 964 by 434, 1023, 1024 and 1440 (`walks/cardwide.mjs`); at 360, 390 and 434 nothing moved. `card/wide-820.webp`, `card/wide-1440.webp`: before, and now.
- **Christ's icon** (the sign of the Cross) is held at the top of its picture, so His face is whole.
- **Two things the drawing did not say:** the X on a kept day puts that card away for the day, and tomorrow's comes as it would (`purify:week.away`). The week's end keeps its line "Tomorrow: ..." where a step follows it.
- **St. John and the X.** His head stands at the right of a square picture, where the card has its close: on a phone's kept day the round lay over his eyes, as it had in the old card. He is held by that side now, and on the low card of a kept day drawn larger, past the card's foot (`tall`, `lib/onboarding/weekPicture.ts`): his face is whole from the hair to the beard, and the round meets only the edge of his brow. On a day that waits it lies over the top of his forehead, his eyes free. `card/john.webp`: 360, 390 and 434. In Arabic it is on the other side of his head.
- **The narrowest pages, 337 and less** (a small old iPhone, or a phone with its page drawn larger). There a kept day's words take a line more and the card is taller than its picture is wide: the round lay over one of King David's eyes and, at 260, St. Mary's (the push's checker found them), and St. John was cut through the face. Each says for itself how it is held there (`small`, `lib/onboarding/weekPicture.ts`). Looked at on 260, 289, 300, 320 and 334 (`card/narrow.webp`: 260, 320, 334, and David's day waiting at 260). From 347 up nothing moved but King David, two or three pixels further from the round.
- **The tall cards, in every language** (the checker's second find). St. John was drawn by the card's height alone: where the words take a line more, at the end of a day's own page most of all, he slid into the part that fades, in sixteen languages at 360 and in English from 323 to 332. In Arabic and Urdu he stood in it at every width. The picture is now held to so many times its own width too (`--most`), the narrowest cards hold a day that waits as they hold a kept one, and read from the right his fade stops before him (`rtl`). Christ stands a few pixels lower, so His hair is whole on the low card. Measured for all five faces in the 21 languages, in the three places, on pages from 260 up, in Chromium and in the iPhone's engine: 3,025 of 31,752 cards failed before, none now (`walks/weekall.mjs`). `card/tall.webp`: before over after, drawn by `walks/weeksee.mjs`. The narrow pictures above were taken before this.
- **St. Gregory's hair** is whole on a phone's card too. The pictures above were taken before these two.
- On the website the card's place is held before the page wakes, and is as tall as the card to the pixel, at 390, 430 and 1280 (`walks/held.mjs`).
- The day's frame walked whole in the app (`scripts/gate/day-frame.mjs`): a day opened, kept, put back on Today, with no cut and no flash in its frames.

## N1, every page with a top bar

Looked for on all of them, in the iPhone's own engine with its two strips stood in (47 over, 34 under), signed in: 79 pages, 253 looks: at rest, down the page, back at its top, with a field in use and left (`walks/wkbars.mjs`). The bar was at the top and the tabs at the foot in every one. So the gap is the phone's, as the reports say, and not a page of ours.

- **The pages that fit the screen were missed by the first mend.** The app asks the page to stand again by moving it one pixel and back, and a page with nothing to scroll has no pixel to move: writing in the Journal, a request to the shop, Who said it, Sign in, Forgot. There it is one pixel taller for that one frame. With a keyboard stood in, each now goes 1 and 0, the two bars do not move in any frame, and nothing is left behind (`walks/settle.mjs`).
- **Only his iPhone can show the gap going.** That wants a build in his hand.

## Laid on January 1, and looked at in one build (`r12`)

| What | Seen |
|---|---|
| One clock (N25, `../prayers/clock.md`) | Today's Begin and Prayers' first card at 3:30, 4:10, 11:05, 16:50 and 17:05: evening, morning, midday, midday, evening (`walks/clock.mjs`). The widgets are the phone's own code: nothing here builds them |
| A word's plain meaning (N60), and the Greek in one weight | Its own proof on five words, at his phone's size and at 390, 800 and 1032 (`../reader/proof/plain-meaning.mjs`) |
| A mended Bible | Its own proof, with the Portuguese Bible as it is live and as it is mended: 60 books in quietly, and a lost signal harms none (`../reader/proof/renew.mjs`) |
| Community's four | The first open, a thread left open and found again, Ask a Priest, a kind, a link to one post, the saint of the day for a reader and for staff, and staff's Pin: the same posts, hairlines and order as before, line by line (`walks/community.mjs`, `walks/community-tabs.mjs`) |
| Export, on the page Data | A share sheet that takes the file, one that is shut, and none: "Exported", nothing, "Export failed" (`walks/export-data.mjs`) |
| The word about less motion | A sheet on a phone, a tablet and a computer: away while it stands, back after (`walks/notice.mjs`) |

**The rope's page, one thing more.** On a plain computer screen its pictures are drawn at a third of their size. An `<img>` is softened for that and a bitmap is not, so the page asks for it there. What is left of a difference is at most 18 of 255 in a few hundred points of the wool, and no eye finds it.

**The last proof, all of it in one build (`r13`, January 1, 21:17 UTC).** Types, the whole unit suite and the whole lint pass, and the website builds. Today, Prayers, the rope, Community, a chapter and Data are whole at 390, 800 and 1032 wide, in Arabic and in Light. Both gate walks of a new reader pass (`scripts/gate/week-card.mjs`, `scripts/asked-again-walk.mjs`): they had fallen behind the app, and were brought along.

**An answer that comes after five seconds** (`walks/late.mjs`): the Plus button goes as it comes; before, it stayed. The look that falls back to Dark for that while is another thing. It happens only where the phone has kept nothing yet, and it comes back by itself with the answer, however late.

**For who comes after:**

- `../reader/proof/renew.mjs` takes the old Bible from the tree, and the tree has the mended one now. To run it again, give it `data/bible` as it stands on `main` at `74e1dd3ae`.
- Community's `step-7` no longer lies clean on `NativeBridge.tsx` and `ProfileData.tsx`: `git apply -3`, and both conditions of `takenAlong` are kept.
- The widgets took the one clock in their own code. Android's compiles against Android's own library, and asked at each hour it turns at 4, 11 and 17 and at midnight, as the app does. The iPhone's (Swift) wants a Mac: the pair's build is the first to read it.

## N22, the bars

They set out after 12 to 15px down and 30 up, are there after about 75px more, take 410 to 460 ms under a slow thumb and 270 to 310 after a throw, the same both ways, and no frame moves them more than a seventh (`walks/bars.mjs`, the processor slowed six times). A thumb that rolls back moves nothing.

**Nothing stands half made under a thumb that stops** (`walks/halves.mjs`; each picture is the first try over what is in now):

- **The player's card** goes down with the tab bar whole and turns into its pill in one movement of 340 ms once the bars are three fifths gone; coming back it turns at two fifths. The 14px of scroll between the two are why a thumb that trembles there turns nothing twice. The pill's words begin before the card's have gone, so the plate is never empty (`walks/turn.mjs`). `frames/n22-half-card.webp`
- **The reader's pill, the line over it and the two round buttons** stand whole until then, and go and come back the same way. So does the player in the reader, and the chapter's name between the buttons. `frames/n22-half-reader.webp`
- **The top bar's words** ride up with its edge, in under the strip over the clock, as the tab bar's go down. It costs nothing that could be measured: the same number of frames drawn in each of seven drags, before and after, at six times slower. The strip is see-through on some pages, so each part of the bar is cut where the strip begins, and nothing stands behind the clock. `frames/n22-half-topbar.webp`
- **The tab bar** goes down off the screen whole. It used to fade where it stood.
- **Settings, You and Profile keep their bars, by name** (`keepsBars`, `lib/ui/scrollAway.ts`). On his phone all three are short. At 360 by 640 Settings scrolls a screen and a half, and two with large letters: its bars would have left. You and Profile never come to a screen, with letters half again as large (`walks/short.mjs`, `walks/keeps.mjs`).
- Between the card and the tab bar a gap opens as they go, 8px to 38, since the card stops over the foot and the tab bar goes past it: the page's words pass there for that moment.
- `frames/n22-before-after-light.webp`: the same thumb, the app before this over the first try, five stops down and four up. `frames/n22-john-arabic-rose.webp`: John 1, Arabic at 360 wide, the rose look.

## N38, what floats

The sheets come in 255 to 305 ms and go in 280 to 320, no frame more than a sixth: nothing to mend there. What cut was smaller, and each was looked at going, held at four moments, in dark and in Light (`walks/goes.mjs`): the player's bar at Stop, the Copy pill, a post's menu, the candle's tray, the tools over chosen words, the readings' bar. A review's photo in the shop was looked at in dark. The player's bar, a post's menu and the photo come softly too.

- A card that stood on nearly all of its ground with a blur behind it (the tools over chosen words) goes on its whole ground: what fades has no blur, and the page's words would show through it at once.
- **The gap under the player's bar:** the tabs' own ground goes up behind the card to its middle, so no words show in it. Only behind the card: as the card draws in to its pill, it goes.
- `frames/n38-gap-before-after.webp`; `frames/n38-goes.webp`: the bar going, then, in Light, a menu coming and going, and the tools over chosen words.

## N19, the press

- **Darker, in both looks** (`brightness(0.82)`), and not paler: paled, a dark tile on a light page goes grey, as a thing switched off does. `frames/n19-pressed-dark.webp`, `n19-pressed-light.webp`: at rest, pressed before, pressed now (`walks/pressed.mjs`).
- **It costs no frames.** Three runs of 30 presses each way, the processor slowed six times: darker 11, 9 and 0 late of about 1,100, paler 3, 2 and 5. The late ones fall on whichever way goes first on a fresh page, which was darker twice and paler once (`walks/presscost.mjs`).
- **A scroll that begins on a card does not flash it.** A finger that moves within 160 ms never presses it. One that rests 220 ms first takes it to 0.98 of its light, which no eye sees; one that rests 300 or more has pressed it, and it comes back as the scroll begins (`walks/scrollpress.mjs`).
- **What answers.** 281 kinds of link, button, chip and row held on 20 pages and in 15 sheets, the tab bar with them (`walks/nothing.mjs`). Two answered with nothing, and do now: a reading's name on Today, which was told to shrink and could not, being a word in a line; and the open book in the list of chapters, whose press was paler than the ground it stood on.
- **What still answers with nothing:** a sheet's dark ground, when it is tapped to close the sheet; what fills a card that is laid open as one link; a handle that is held and drawn along. All on purpose. And with Reduce motion on, a small round button or a tab whose only answer was to shrink: it was so before, and is not touched here.

## N7, its second part

A page that stands its words in the middle has to have a middle. Where campaigns are not in a build, "This page is not in our index" is drawn inside the apps' frame: with no height of its own it would stand at the top, and with the screen's it stood 100px too low and scrolled by 150 over nothing. It has the room between the bars now. `frames/n7-not-found.webp`, before and now. At 360 by 780 its own words are taller than that room, so there it still scrolls, and ends with them.

## N47, a member's sheet

Community's patch (`../community/lag/README.md`), as it was drawn there. The sheet's height at every frame of a first opening, the member's words 0.7 seconds late: before 592, 887, 592; now 592, 887 at 434 by 964, 592, 718 at 360 by 780, 592, 776 at 390 by 844, and the same on each of its three tabs (`walks/sheet.mjs`). A member who wrote little has an empty lower half, as at every second opening before: how tall a sheet should be is for the page's drawing.

## The keyboard on Android

The longest stop of the page's own thread, a field in use, the window made 340px shorter and then tall again, the processor six times slower, the middle of five (`walks/kb.mjs`):

| | Comes, before | now | Goes, before | now |
|---|---|---|---|---|
| Community | 187 ms | 55 | 151 | 55 |
| Saints | 173 | none over 50 | 159 | none |
| Prayers | 110 | none | 115 | none |
| Journal | 70 | none | 62 | none |

What is left on Community is the list's own layout. The step is `scripts/lib/asks-once.mjs`, run over the finished export by `scripts/native-build.mjs`, so the source sheet stays as it is written and a new rule on the window's height needs nothing said of it.

- **The mark is asked again** when the window turns, is made narrower or shares the screen, and when it stays short a second after the field is let go of. It is not asked while a keyboard comes, changes or goes (`walks/asks.mjs`).
- **Nothing looks otherwise.** Every element's computed style, and its `::before` and `::after`, before against after: the first steps, step by step, at eleven sizes from 320 by 568 to 1280 by 700, and nine pages at nine sizes (`walks/samesteps.mjs`, `walks/same.mjs`, `walks/samecmp.mjs`). What differed differs between two runs of the same build too: the twinkling stars of the step that chooses a background, a post's "36m" a minute later, and the name each picture's gradient is given at every load.
- **Not covered:** a question asked by a script (`matchMedia`) on the window's height. There is none today.

## An address with a `#` the app has no page for

Find 14 of 2.1's checker. Opened on `/history/no-such-day/#place` and on a saint's that is not there: before, no word and no bar after nine seconds; now Today, with its own address, under half a second. The same from a tap inside the app (`walks/hash.mjs`, `walks/hashtap.mjs`). A verse (`/bible/john/3/#v16`), a part of Settings, a product by its query, an address without a `#` and the front door end where they did, as soon as they did.

## Sign out without a signal

Touched in the app with a signal, with none, with a server that never answers, and with one that answers 500 (`walks/out.mjs`). Before, the account stayed open in the last three, and after the app was opened again with the signal back. Now it is gone from the phone in all four, and stays gone. Home comes as soon as before: two seconds, and six where nothing answers. The accounts kept for the switcher are not touched.

## An icon's name

On a started build of the website: each icon that is there keeps its year or its day, an older name leads on to the newest, and a name that is not there is said so for that moment.

- **Next takes no rule longer than 4,096 letters,** and then does not build the site at all. No unit test said so until the real build did; now one does. Eighty names stand in a rule, which is well under it.
- **St. Anthony's, the Prophet Malachi's and St. Xenia's icons** have one more new name, the same bytes. A journal page that wears either of the first two opens with the newest, whichever name it kept. St. Xenia's asks for its maker's name, so it was never a page's cover and no older name leads to it; her older print stays.

## The policy's reports

Ten pages of a started build of the website, in a browser, have nothing to tell (`walks/policy.mjs`). What is kept of a report that comes, tried on the made-up house's own database:

| Kept | How |
|---|---|
| The page | Its kind alone, such as "bible-chapter" (`lib/analytics/screens.ts`) |
| What was not allowed, and the file that asked | A word ("eval"), one of the site's own files by its path, another site by its name |
| The browser | Its family alone |
| The page before it, and anything that stands for a reader | Not kept |

- A report about a page that is not ours is not kept.
- Rows go after thirty days, in the day's own job (`lib/ops/maintenance.ts`). No migration.
- zod reads the same with the setting as without it; the test runs the installed library both ways, and a new version that names the setting otherwise fails there.

## "Who is this reader?", asked once

Community's find (`../community/lag/README.md`, part 6). The built app opened by a reader with Plus, each answer 150 ms away, before and after in turn (`walks/who-asks.mjs`, `walks/who-sync.mjs`):

| | Before | Now |
|---|---|---|
| Today opens: "who is this reader?" | 27 | 1 |
| and all questions to the accounts and the library | 49 | 23 |
| and what the reader has is known after | 4.0 s | 1.0 s |
| Then Discover, with the library's sync: "who is this reader?" | 24 | 0 |
| and the sync is through after | 4.9 s | 1.9 s |

- **What is given out is the server's own answer,** not what the phone believes. A session whose token could not be renewed reads as "nobody is signed in" to every other question, and a reader with Plus would be told that they have none. So one question is asked, and shared.
- **Never another reader's.** The answer belongs to one sign-in: whose it is, which session, how the account last stood. That is looked up when the answer comes as well as before. Held on the library itself: a sign-in, a sign-out, another account and the first one back, each also in the middle of the question. Walked in the built app in 28 seconds: a reader in, out, and another in by the form; no question carried the wrong name (`walks/who-changes.mjs`).
- **No signal is not an answer.** The next part asks for itself, as before.
- **No write trusts it.** Each row goes with the token of that moment, and the server checks it. No route and nothing on the server uses it: of the places Community named, `social.ts`, `groupAccess.ts` and `blocks.ts` are the website's server, where each caller is asked every time, and they are as they were.
- **The marks of what is new** write back to the account upon what it answers, so they share a question on its way and never an answer already given (`now`).
- **Who still asks for itself** is a list with a reason for each, in the test: a purchase, the linked sign-ins, the shop's forms. None runs as the app opens.
- "Has this reader Plus?" is asked as often as before, 13 times. To share that one is to risk telling a reader who has just bought Plus that they have none, so it is left.

## The live feed, at once

For the website's push after the next one, with the two rows under it. Each is a commit of its own. No app needs a new build for the feed: the phones already out gain it, and the answer they read has the same fields.

| What happens | What the next reader is given |
|---|---|
| Nothing, for however long | The last feed at once, and the new one is read behind it |
| A post comes, goes, is edited, pinned or put back; its writer's page is cleared; the account is deleted; a campaign it carries is taken down | A feed read then, also when an older read was under way |
| A like, an answer's count, a new picture or name | The kept one for its 45 seconds, as before, and after that a feed read then |
| The day turns | A feed read then: yesterday's saint never comes back |

- **A test holds every place that writes what a feed shows** to one of these, or names it with its reason.
- **One look late** is only what the server is not told of: a name changed straight from the phone, a row changed by hand. The next ask, twenty seconds on, has it.
- On a started site with a made-up house's posts: 1.0 second for the first read, 0.02 for an ask after fifty quiet seconds.

## N56, an older phone: one script for every section

`node scripts/slow-phone.mjs <page> [--tap "<button>"]`: his phone's size, the processor six times slower, the page tapped open from a link to it or the sheet from its button, then scrolled by a finger: three flicks down and two up. It prints what was lost; `--against <export>` measures a second build turn about, and a drawing's own file can be given in place of a page. All it takes is at the top of the file.

- **Two counts, since a phone draws on two threads.** On the glass: something should have moved and nothing came, by the browser's own record. In the page: what the page's thread missed, so what comes late or follows a finger by script.
- **What a computer without a graphics chip cannot count is named:** a blur over half of the screen or more, and what moves by being drawn anew (a height, a shadow).
- **Proved on three drawings with known faults:** a clean sheet lost 0 to 2, one that blurs the page and grows by its height was named for both, one whose page is busy for 300 ms read 314.
- **Our older walks read a scroll too heavy.** Playwright puts a touch listener of its own on a page after `waitForFunction`, one the browser has to wait for, and every scroll is then driven by the page's thread. On Saints 183 frames read as lost; with it kept out, 23 on the glass. Before and after measured by the same walk still compare; a number by itself does not. The way to keep it out is `withoutTheToolsOwn` in the script.
- **The numbers are this computer's.** Two tries differ by up to a dozen frames in an opening, so the middle of three is printed, every try beside it, and a difference smaller than theirs is none. The order of two builds turns at each round: with one always first, the same pair read 255 against 176 ms of work one way, and 269 against 299 the other.

## The short line for Android 123

Seven commits on `9ec875ba3`, which the gate had walked; the one design has gone on since, so 123 is cut from the line's last commit, `4c0e71b0b`, and not from the branch. Merged into the branch (`aeaf89d3d`), where step 5's pieces stand and only the sense of the shades is kept. `frames/line-123-before-now.webp`: the Bible's front and Today, before and now, in Light, Roses and 2026 Christmas.

| What | The cause, in one sentence | The mend | The test | Seen |
|---|---|---|---|---|
| The Bible's front in the light looks | The picture faded out before the page's sides, so the dark of its wall stood in the page as a spot. | On a phone it runs to both edges, as Today's does, and its cut is moved so that the book is whole and less of the wall is left. | `lib/bible/__tests__/frontToTheEdges.test.ts` | Eight widths from 360 to 964. Dark, True black and Candlelight the same to the pixel. |
| A black cloud on a pale page | The shade made for the dark looks was worn by the light ones: under The Fast and the prayers on Today, over a sheet's head, under the reader's pill. | The Fast and the prayers are cards of the one design and cast nothing; the sheet and the pill cast the one soft shade. | On the line `softOnPale.test.ts`; on the branch `lib/looks/__tests__/flat.test.ts`, and `lib/ui/__tests__/fifteenScreens.test.ts` | Each in Light, Roses and 2026 Christmas. |
| A shade on words | The same shade under a door of Search and under the picture to share darkened the ground of the words below: 4.08 to one and 3.23. | Both are gone, as the one design took them. | The same two | Every word of both, on the screen's own pixels, in 22 looks: none under 4.5 (`walks/shade-123.mjs`). |
| The top bar over an icon | The bar watched the title it found first, and words that come late (Modern English, another language) bring another, so it took the first as gone and stood solid at the top. | It watches the title that stands on the page now (`lib/ui/followIds.ts`). | `lib/ui/__tests__/followIds.test.ts` | Seven prayers at 434 in English, Modern English, German and Arabic, at 360 and on its side in Modern English, at 390 in German; 19 other pages with this bar the same as before at eight heights (`walks/line-123.mjs bar`, `walks/bars-123.mjs`). |
| Android's Back on the first steps | The steps never asked for it. | It is the arrow. Where there is no arrow it does nothing. And a step that is moved passes under the clock, which then stands on the steps' own ground. | `lib/onboarding/__tests__/phoneBack.test.ts` | Both ways in, at 360 by 640 and 434 by 964 (`walks/line-123.mjs back`, `walks/welcome-123.mjs`). |

Not seen on a real phone: all of it. Left: the words over the face on Prayers and on a chant's page, which is not small and goes to Theology with both pages; and the warm brown shade under the first week's card in Light, which is soft.

One old fault met and not touched: with the phone on its side a path of Theology opens with its title under the screen, and a page that is moved in one jump past it (no finger does) leaves the top bar without its name.

## Three more, for the build after 123 and the website's push after the next

On the branch alone. `frames/three-more.webp`: each before and now.

| What | The cause, in one sentence | The mend | The test | Seen |
|---|---|---|---|---|
| The share button on a small face | The icon of the Fathers of Sinai is rows of small figures, and its place in the band was worked out for the faces of the top row alone, so the button stood on the last face of the fourth row, on 17 days of 2027. | Such an icon says where its rows of faces are, and it is drawn a little larger or smaller, never by more than an eighth, until the button stands on robes. Its top, and Christ's head, stay whole (`placePortrait`, `lib/today/saintFaces.ts`). | `lib/today/__tests__/saintFaces.test.ts`: every width from 300 to 900 and every height a saying gives | January 4, 2027, at seven widths from 360 to 1024 (`walks/fathers.mjs`). |
| Midday prayers in English, without a word | The line that says a prayer is not in the reader's language stands under Begin on the prayer's own page, and a prayer begun from Today or Prayers opens without that page. | The same line stands first there too, over the first prayer. Once for each prayer in each language: it goes as the prayer closes, so nothing moves while it is open. A prayer that is in the reader's language says nothing, and no new words were written. | `lib/prayers/__tests__/notYetLine.test.ts`, in all twenty languages | Begin on Today at ten past noon, in German, Arabic, Russian, Greek and English, the first opening and the second (`walks/midday.mjs`). |
| The prayer rope with the phone on its side | From 768 wide the column of words is centred, and a phone on its side is as wide and not half as tall: what did not fit went up behind the bar, where no finger reaches, and the page then thought it all fitted. | It is centred where it fits, and starts under the bar where it does not, and a finger draws up the rest. At 964 by 434 only "Your rope" is under the tab bar at rest. | `lib/prayers/__tests__/ropeBack.test.ts`, and two sideways phones in `scripts/rope-still-walk.mjs` | 964 by 434 and 844 by 390, at the phone's letters of 100, 150 and 200, in English, German and Arabic (`walks/rope-side.mjs`). |

The rope at 360 by 640 with the largest letters was asked about with these. Nothing was changed there: what does not fit already draws up under a finger, and the last control comes to 519 with the tab bar at 536 (`walks/rope-side.mjs`, letters 150 and 200).

Left as it was: at letters of 200 on that phone, once the page is drawn up, a tap low on the screen passes no knot, since the field that takes the tap goes up with the rope. A tap on the rope itself does.

Not seen on a real phone: all three.

## The home screen widgets (N71, and the widget of N32)

His words: "revamped home screen widgets", and "the verse remember design system could look way better and so does the widget". All eight are drawn anew on Android, on the 2.1 design. `frames/n71-before.webp` is Android 122's own code and `frames/n71-after.webp` the new, by the same engine, on the same day; `frames/n71-light.webp` in Light; `frames/n71-choose.webp` the choice at placing. What each is: `docs/WIDGETS.md`.

| What he sees | Before | Now |
|---|---|---|
| The colors | Night alone | The look he wears, all 22, changed with it |
| The letters | The phone's own | The app's |
| Today | The day's number beside an empty card | The icon of the saint of the day in its frame, his name large, who he was, the fast |
| The week | A row of numbers | Today on its own plate, each fast marked; the large card names every day's saint |
| The verse | On a wall of tiles | Large and whole, alone or beside the open book under the moon |
| Pray now | On a wall of tiles | The hour's own drawing, as on Today, and Begin |
| The streak | A small mark and a thin line | His own flame of that day, the count as large as the card lets it, the seven days checked |
| The countdown | A grey card | The days, very large, by the lamp, the church or the door; a feast that has its icon shows it |
| My saint | The face cut out of the icon | The icon upright and whole in its frame |
| Prayer corner (was Mosaic) | Tiles | The season's icon with its greeting, the cross, or the lampada |
| Remember the verse | Words with lines for the blanks | The blanks are empty places in the line, and three short marks say how far he has come |
| Placing one | A list of names | Each choice drawn as it will look |

**Why it can look so now.** A launcher lays out a widget itself, without the app's fonts, and ends in dots what does not fit. Each face is now drawn by the app at the card's exact size. A card too small for everything leaves out its least line first; no word is cut.

**Looked at, with Android's own engine** (`walks/widgets/`): every one at eight sizes from 110 by 110 to 340 by 340; five of them in all 22 looks; the longest names, feasts and verses of the year; Arabic, Russian, German, Greek and Georgian with the phone's letters at their largest; Android 16 and Android 8.0. Found there and mended: a long feast's name ran over its icon, long names ended in dots on the smallest card, the week left out a name it had room for, "days" was faint over a drawing in the light looks.

**Tests:** `lib/widget/__tests__/androidContract.test.ts` holds the two sides together: no widget reads a word nobody writes, every picture named is in the app, every color comes from the look, no widget has a text view.

**Left:** "With a picture" stands in English until it is translated (`lib/i18n/waiting/widgetsNew`). Not seen on a real phone: a launcher of its own, which may pad a widget in its own way, and the rotating card's turning.

### The same eight on the iPhone

The iPhone's were still the old Night ones, with the walls of tiles. They are the same eight faces now, by the same measures, in the look he wears and the app's letters, each in small, medium and large (`HomeFaces.swift`, `WidgetPen.swift`, `HomeViews.swift`; how they hang together: `docs/WIDGETS.md`, section 5). What only an iPhone asks is seen to: where the phone tints its widgets every part is white by its weight and an icon keeps its colors; on a charging phone's StandBy the face wears Dark; VoiceOver hears a face as one sentence; a picture is never larger than the card's own pixels, since iOS then shows nothing at all.

**One fault found in all of them while drawing these, on Android too:** a long fast ended in dots on the small card ("Ayuno de la Natividad, vino y..."), in Spanish, Greek, Bulgarian, Russian and Filipino at the least. It takes a third line in smaller letters now. Where the smallest card has no room for it beside a long name, the fast stays as its colored mark by the date.

**Looked at:** every face drawn from the widget's own code on this machine (`walks/widgets/iphone/`), at every size, in Dark, light looks, Arabic and the larger letters; and Today and the countdown on every fast rule, every feast and the longest names of the year, in 21 languages, at two letter sizes and four card sizes: 22,848 cards, no word cut and nothing outside its card. Tests: `lib/widget/__tests__/iosFaces.test.ts` (the two phones ask for the same words and the same pictures, and the project builds every file).

**Built and photographed on a Mac** (GitHub's, January 2; nothing signed, nothing uploaded; the `widgets` job of `ios-release.yml`): 288 pictures from the widget's own SwiftUI, looked at one by one: Dark and Arabic in three sizes, Parchment, Russian, Nepali, larger letters and the phone's own tint in two, Greek and Georgian in the small (`frames/n71-iphone.webp`). One fault, and it is mended: where the phone tints its widgets, the three marks of "Remember the verse" stood all full on the small card, and the bar of the countdown hardly showed how far it had come. A bar counts as a mark by itself now, and what is not filled stands back; photographed again at `6b2a4e870`, with one mark of three lit and the bar at its place. **Left:** an iPhone of his own, with a real home screen.

## Small mends for 125, found on Android 124

**The player's switch cut its second word** ("Cover | Wor..."), on every chant and every reading. Cause: its two parts were
equal halves of a well as wide as its two words together (`.ui-choice`'s `flex: 1`), so the longer word had less than it
needed: one word of the two was cut in all 21 languages. Each part is now as wide as its own word. Where the bar is too narrow
for both, the two small pictures go first and then the letters come down, never under 13 px
(`components/ui/BarSwitch.tsx`, `lib/ui/barSwitchFit.ts`). Walked in the browser at 360, 390 and 434 wide with letters at 100,
130 and 200: no word cut in any language, where the old code cut one in each (`walks/switch.mjs`,
`frames/switch-before-after.webp`). Test: `lib/ui/__tests__/barSwitchFit.test.ts`.

**A strip of cut letters under the reading bar** (John 3, Listen). Cause: the mini player got the tabs' own ground behind it
with N38, and the reader's dock, which stands in its place on a page that is read aloud, did not. It has the same now: solid
in the 12 px over the tabs, gone by the card's middle, and it goes as the card draws in to its pill (`.reader-dock-seat`).
Seen in Dark, Parchment and Rose (`walks/dock.mjs`, `frames/dock-before-after.webp`). Test:
`lib/bible/__tests__/readerDock.test.ts`.

**The first week's card cut a long word of its title** with the phone's larger letters. Cause: the title is made small enough
for its longest word, and the phone then makes it larger. That size is divided by the phone's now (`--letters`), and the
width of a word is reckoned by its script and its wide letters, since "Commencez" had always had a little less than it needs.
All 630 names a card can have, on a wide picture and a narrow one: of 1,260, 50 were cut at 434 and 160 at 360 with letters at
130; none now, at 100, 130 and 200 (`walks/weekletters.mjs`, `walks/word-widths.mjs`). At normal letters the longest
few names are smaller than they were, by a pixel at most. Tests: `lib/onboarding/__tests__/weekPicture.test.ts`.

**Morning and Evening on Your rule answered no finger on their upper half** (the checker of 124). Cause: the picture at the
page's head and the shade over it reach below the head's words, where both have melted away and nothing of them is seen, and
there they lay over the tabs. Neither takes a touch now, and no shade or preview that only tints what it covers does, on any
screen: 28 of them did. Touched down the middle of Evening every 3 px, on Android 124's own export: 7 of 15 changed the page
before, 15 of 15 with the picture let go; with the shade alone let go it was still 7 (`walks/ruletap.mjs`). Every control of
166 pages as a guest and 16 as a reader, 390 wide, at thirteen points each: no other lies under a shade
(`walks/touch.mjs`). Test: `lib/ui/__tests__/shadesTakeNoTouch.test.ts`, which reads every screen and finds the next one. It
looked at shades alone; a picture did the same on the saints' pages, below.

**A look's name cut at its tile's edge** ("Candleligh", "Cappadoci") on Reading mode, with the phone's larger letters, and the
page's sample words with it (find 8 of `test-builds/gate-123.md`; landed January 2, at the design's builder's word). Cause: the
name grew with the letters and a word of one piece cannot turn, so it stood wider than its tile and made the tile's inside as
wide. The name grows now as far as its longest word stands whole, beside the check where there is one, and is never smaller
than at ordinary letters (`.look-name` in `app/pieces.css`, `--longest` from `LookTile`); where the phone cannot measure a
tile it keeps its plain size. At ordinary letters nothing changed. Walked on a test build's own export: 22 looks in 21
languages, 434 and 360 wide, letters at 100, 130, 150 and 200, each with and without the check: none cut (`walks/looks.mjs`,
`walks/hand/checks.js`, `frames/look-names.webp`, before and after at 150). Two tests in
`lib/settings/__tests__/readingModeGallery.test.ts` fail on the code before. "Каппадокийская" itself is a shorter word since
`7d31262b83`.

**The foot of a letter cut off in Arabic and Urdu**, in every tab's title ("اليوم"), every page's name in its bar and the names
under the tabs (found beside the looks, January 2). Cause: `truncate` hides what stands outside a line, and these letters hang
lower than a tight line. In these two languages a shortened line is cut at its side alone now (`app/globals.css`). Sixteen
pages in both languages, 360 wide: no box moved, a long name still ends in dots (`walks/hand/artail.mjs`), and of the cut
lines on eleven pages one is left that is seen, a caption of two lines on Theology's front page, by a pixel
(`walks/hand/arink.mjs`). Test: `lib/ui/__tests__/rtlOwnSide.test.ts`.

## Two for 127, found on Android 126

**Life, Writings, Web and Hymns answered only on their lower edge** on the page of every saint who has a wide picture, twelve
of them, the Mother of God, the apostles and the great Fathers (the checker of 126). Cause: the saint's picture ends in the
page's own ground, where nothing of it is seen, and his name, his title and the doors are drawn up over that foot; under a name
on one line the doors begin inside the picture, and it took their touch. No picture that stands under the top bar takes a
touch now: a saint's, a council's, a prayer's, a study's, a campaign's and the gift's; those of Your rule, a plan and How you
feel did not already. Pressed down the middle of every door every 3 px, at 434, 390 and 360 wide: on Android 124's export all
36 pages had a dead part, 13 of 14 points on the most; none now (`walks/doors.mjs`). Then every control of 244 pages at the
three widths, 4,800 at each: no other lies under a picture or a shade (`walks/touch.mjs`; the first walk asked 166 pages and
met none of these saints). Test: `lib/ui/__tests__/shadesTakeNoTouch.test.ts` reads every such picture on every screen, so it
would have caught this one and Your rule's both.

**"In Orthodox history" ran off the screen** on the saints' pages and the councils' (`frames/history-row-before-after.webp`). Cause: in a row nothing gives way but its words, and this
row's words were not marked as such, so a long event stood on one line. The row a deacon or a priest opens to ask for his mark
had the same fault and has the same mend. Test: `lib/ui/__tests__/rowsBreak.test.ts` reads every row of the app.

## The largest letters, on the Midday prayers and the rope

With letters at 200 on a screen of 360 by 640, "Chant" and "Ambience" lay half under the tab bar on a prayer's page and the page did not move; in German, French and Russian its last line too. The page's head had a greatest height, so that its icon would give way: once the words alone were taller, they ran past it and the page never knew. The head has a least height now and the icon grows into what the words leave, and where the words are longer than the screen the page is longer and moves (`lib/prayers/__tests__/prayerPages.test.ts`). Four prayers at five sizes, at 100 and 130, in English and in German in Parchment, before and after (`walks/headsame.mjs`): at ordinary letters, from 360 wide up, every part stands where it stood. On 320 by 568 in German the last line lay under the bar at ordinary letters too, and does not now.

In the same pictures "Speichern" lay over Share's mark, and the two halves of Pray with ran off both sides in German. Each row breaks now where its words do not fit (`lib/prayers/__tests__/designsTwo.test.ts`).

The rope's three buttons were mended with the website of December 28: looked at again in four languages at 130 and 200, each can be drawn clear of the bar (`walks/big.mjs`), and a real finger draws the page up without counting a knot (`walks/finger.mjs`).

## The store's own rating window (N73)

Ven: "reviews is a good idea". The app asked for none. Now, after a finished plan, a week of days kept or a whole prayer rope, each store's own window may come up: the store's card, the store's words, and the store decides whether it shows at all.

**What the stores ask** (read on January 2, 2027):

| | Apple | Google |
|---|---|---|
| When | After something finished, never while somebody is in the middle of it, never on a first visit | At a natural pause, once the app has been used enough |
| How often | It shows three times in 365 days at the most, whatever an app asks | It keeps a count of its own and does not say it; less than a month apart may show nothing |
| Never | As the answer to a button: it may show nothing, and the button would seem broken | The same. And no question before it: no "Do you like the app?", no "five stars?" |

Sources: Apple's Human Interface Guidelines, "Ratings and reviews", and StoreKit's "Requesting App Store reviews"; Android's "Google Play In-App Reviews API".

**How Purify does it** (`lib/review/rules.ts`, pure; `lib/review/store.ts`; `components/review/ReviewHost.tsx`):

- To whom: a week after Purify was first open with this in it, and on four different days at the least. So it stays away in a test build's first openings too.
- Where: on Today, Discover, Prayers or You, the next time the reader comes to one. Never in a prayer, on the rope, in the Bible or over anything that is open, and not while something sounds.
- How: once nobody has touched the page for four seconds. Half an hour after what was finished, the moment is let go.
- How often: once in a version, and 122 days apart, which is three in a year.
- No words of ours before it, no reward, and nobody is left out for what they might say. Nothing is sent anywhere; the phone keeps five small facts (`purify:review`), and no store tells an app whether a star was given.

**On the iPhone** it is ready (`ios/App/App/StoreReviewPlugin.swift`; built on a Mac on January 2). **On Android** nothing is asked yet and nothing is marked as asked: Google's window comes with a small library under Google's own terms, and it waits for Ven's word.

**Tried** in the app's export with a stand-in for the phone's half (`walks/review.mjs`): asked once, after each of the three (`walks/review2.mjs`: a plan's last day, marked by a member; the day that makes seven, and not the sixth; a whole rope), on the next calm page, and never on a first visit, in the first week, twice in a version, in the Bible, under a moving finger, after a part of a rope, or where the phone has no such half. Tests: `lib/review/__tests__/review.test.ts`. **Left:** the window itself. Apple shows none in TestFlight (its own page for `requestReview` says so), so Ven will not meet it in a test build: it is seen first in the app the store serves, or on a Mac's simulator.

## What Google answered, on the sign-in page

From the gate's run on 124: where "Continue with Google" cannot answer, its line of words came in one frame and the page's foot dropped with it, 52px on a screen of 360 by 640 (`walks/oauth.mjs`). The words fold open under the buttons in 240 ms now, as a plan's sources do, and keep their place while they try again (`lib/auth/__tests__/signInScreens.test.ts`).

## The widgets, after the builds' checker looked at them (finds 4, 5, 13 and 14 of `test-builds/check-126.md`)

`frames/n71-mended.webp`, before and after, drawn from the two codes by Android's own engine; `frames/n71-small.webp`, January 9 and 10 two cells by two, and My saint tall and narrow. All of it is for 129, and the iPhone's faces have the same mends, since they are laid out by the same measures.

| | What was wrong | Cause | Now |
|---|---|---|---|
| 4 | From the 10th of a month on, three dots for the day's number on a small card taller than wide | The number grew with the card and was never measured for its room beside the icon | The icon takes half the card's width at the most, and the number is made smaller until it stands. So does the streak's ring, which had dots at 300 by 230 |
| 5 | My saint on a narrow tall card: St. Nicholas' face cut in half | The icon's frame took whatever shape the card left | A frame is never narrower than four to five. On a tall card it stands over the words, which are there now too. All 288 icons a widget can show were looked at in that shape: every face is whole, and a picture wider than tall keeps its width |
| 14 | On the old calendar the Prayer corner dated Theophany January 6, beside a widget that said January 19 | The app handed over one date for both calendars | Each calendar has its own: January 19, and August 28 for the Dormition |
| 14 | "4 дней" under a countdown | Two forms for a word that has three in Russian and four in Arabic | The app hands over the form for each number of days by each language's own rule (`forms`, `daysForms`, `nameDayForms`), and a widget looks it up |
| 13 | With larger letters the quiet lines grew, and the name and the number got smaller | Every line grew by itself, and what was left went to the rest | A face is tried first, and wears the largest letters at which nothing on it is smaller than before. Of 468 cards at 1.3, 116 had something smaller or gone; none has now, and 388 still gain |

**Found beside them, and mended:** in the large week's list a long name had no room and was left out in silence, so on a card 300 by 300 fifteen days of the year had no name, the Exaltation of the Cross and Saints Peter and Paul among them, and on a sharp screen December 25 too (the Nativity's name has 73 letters): a long name takes the room that shorter ones leave. A countdown to a feast on a tall narrow card had its number on the icon itself. "Equal-to-the-Apostles" was broken inside "Equal" on the narrowest card: a line may turn after a hyphen there. Thursday ended in dots in the Arabic week.

**The large card of a day without an icon said its date twice** (found January 2 in the Mac's own pictures of the iPhone's cards): a calendar's leaf with "Tue 14" stood in the icon's place, and "14 Tuesday September" beside it. More than half the days of the table have no icon. Now the number stands there once, large, with the weekday and the month beneath it, on both phones. Tried: the large card on each of the table's 400 days at four sizes, in English at ordinary letters and at 1.3, Russian, Arabic and German, 8,000 cards by Android's own engine, and 2,856 of the iPhone's in 21 languages at both letter sizes: nothing cut, every saint named. The two tests named "never cuts a number" fail on the code before. Before and after in Apple's own simulator: `frames/n71-large-before.webp`, `frames/n71-large.webp`.

**On GitHub's Mac** (January 2, runs 53251351404 and 53256672984): the changed Swift builds into the app, and every two-digit day is whole at four sizes, each calendar has its own date, and with the phone's larger letters nothing on a small or a medium card is smaller or gone. Both runs ended red at the same card, the first whose file's name differs from another's by a capital alone (`today-day-x`, `today-day-X`), which a Mac's disk takes for one: the camera's fault by all signs, mended in `walks/widgets/iphone/photo.mjs`, and it tells now where it stops and why. The third run (53267788614, the same day) ended green with all 450 pictures, and brought what was missing: at the two sizes of a small iPad nothing is cut, smaller or gone with larger letters on any of the thirteen faces, and My saint shows the face whole on all six wide icons (`frames/widgets-iphone-small-ipad.webp`).

**Tried** by Android's own engine (`walks/widgets/whole/`): all eight in 21 languages at 14 sizes, on December 21 at ordinary letters and at 1.3, 7,644 cards: no word and no number cut, where January 20 had 63 of 2,184. Today's two faces on each of the table's 400 days at 12 sizes, 9,600 cards: nothing cut, the day card names its saint on every one, and the week's list names all seven at every size. Only the week's strip leaves out the day's name where a card is too small for both, as it is meant to. By eye: narrow and tall cards in Dark, Parchment and Arabic, both calendars on January 19 and August 28, and six saints whose icons are wide. Tests that fail on the code before: `lib/widget/__tests__/androidContract.test.ts`, `iosFaces.test.ts`, `labels.test.ts`, `dayTable.test.ts`. **Left:** the iPhone's faces were drawn here from their own code, and the part that shows them was read by Swift's compiler without Apple's own frameworks: not yet built on a Mac. Not seen on a real launcher.

## Four small ones, found on Android 127 (the builds' checker, January 2)

| | What was wrong | Cause | Now |
|---|---|---|---|
| A saint's story | With larger letters on a low phone a card opened rolled, so the sixth of St. Anthony's began with its first lines above the screen | The room the words roll in is one for all the cards, and kept its place from the card before | Every card opens at its head (`components/today/SaintStory.tsx`) |
| The same, its last card | The verse the whole story leads to lay under the button, and nothing said that the card rolls | No sign of it | A card longer than its room fades into the side where more of it waits, at the foot and, once rolled, at the head (`story.css`). At the usual letters no card is longer, so none fades |
| A note in the Florilegium | Opened to be changed, it had the writing mark before its first letter | A browser puts it there in a field that comes with its words in it | It stands after the last letter |
| The sheet of a name you pray for | Its foot was the old pair: a round Save, and a bare Cancel | The one sheet the one design had passed over | One wide Save, as at every sheet's foot. The sheet's own close leaves without keeping |

**Found beside them:** with the phone on its side the last card's words were centred by their room, so where they were longer than it, their head stood over its edge and no rolling reached it ("Take this with you today"). They are centred by their margins now, and a long card begins at its head.

**Tried** in the app's export (`walks/six127.mjs`): St. Anthony's nine cards, each rolled to its end before the next, at 360 by 640 with letters at 1.5, in Dark, in Parchment and in Arabic; on its side at 1.3; and at the usual letters, where nothing changed. Tests: `lib/today/__tests__/story.test.ts`, `lib/florilegium/__tests__/gatheringPages.test.ts`, `lib/saints/__tests__/feastIndex.test.ts`.

The Lord's Prayer, its name over Christ's face: gone already with its new page. Prayers' first screen and two of the Wrapped went to their own chats.

## The small finds of Android 128, and the rope (January 2)

Seventeen of the eighteen in `test-builds/check-128.md`; the last, a phone with no room left, was mended by the Wrapped's own chat (`3ab494114b`). And one from the gate on the same build. Each was walked on a phone's page before and after (`walks/found128.mjs`). `frames/found-128.webp`: five of them with larger letters or the keyboard up, each before and after.

| | What was wrong | Cause | Now |
|---|---|---|---|
| 1 | A second thin line round a prayer carried in Your rule | Press-to-copy's ring hung on a mark that three other places also use | It has a mark of its own (`data-press-held`) |
| 2 | With larger letters the name and Play swelled as a chant began | The copies that leave were given the size already made larger, and the phone made it larger again | The phone's letters are taken out first (`lib/chants/fold.ts`) |
| 3 | About stood at its top after Back | While it sings, About rolls in a box of its own, whose place nobody kept | It is kept, as an open fold's is |
| 4 | After "Exit focus" no bar at all | The bars had gone while the reader read on in Focus, and nothing told them it was over | All of them stand at once, the words do not move, and reading on takes them away again |
| 5 | The phone's Back left the journal from its search | It was not told of the search | Back closes it, as Cancel does |
| 6 | The profile's editor let what was unsaved go | It lived as long as the page | It is kept on the phone for a week, for that account alone (`lib/profile/leftUnsaved.ts`). The editor opens where it was left, with it, and says "You have unsaved changes." with Reset and Save |
| 7 | "Elise" did not find "Élise"; a nameday could not be taken away | Plain letters compared; no way back from a choice | Accents are forgiven, and a chosen nameday has "Clear" under its days |
| 8 | A source's writer began with a comma | The name stands on its own line now, the comma had stayed | The name alone |
| 9 | A link's field on the profile had room for a letter or two | Three things on one line | The name has the whole line, as every field there; its kind and Remove stand over it |
| 10 | "Reflection" and "Ehepartner" ran out of their plates; the day lay over Done | Three to a row whatever the letters; the day was laid over the bar | Fewer to a row when a word needs it (`lib/ui/choiceColumns.ts`). The day stands between the two, and takes two lines rather than either's room |
| 11 | Psalm 135's small icon stood low | The lines of the other versions, unseen, held room for the tallest | Once it sings and the letters are larger, they hold none |
| 12 | The Fathers' names ran together | One width for every letter size | As wide as the longest word |
| 13 | The line being written stood on the edge, under the plus | The browser brings a line to the edge of what it may scroll into, and no more | That edge lies clear of the plus |
| 14 | The chapters' sheet sank with each letter | As tall as what it found | One that can be searched keeps its full height |
| 15 | A chip tapped half out of its row stayed so | Nothing moved the row | It comes in, in Arabic too (`lib/ui/chipIntoRow.ts`) |
| 16 | "Centre" | | "Center" |
| 17 | The journal's tile on You showed a page's hidden marks | It printed the page as it is stored | The reader's own words, or the page's title |
| The gate | The rope in German and Georgian with a chant playing, 360 by 780: 13px of the last button under the bar | The words of a prayer are longer there, and only the smallest phones had the closer setting | A screen that finds its words too long takes that setting itself. Every phone and language of `scripts/rope-still-walk.mjs`, with a chant and without: the last button clear of the bar, and nothing to draw up but on the smallest phone (320 by 568) and with a phone on its side, as before |

**Found beside them:** in German at the largest letters "Speichern" ran out of the profile's Save bar: the two buttons stand one over the other there.

**Tests:** `lib/build/__tests__/foundOn128.test.ts`, `lib/profile/__tests__/leftUnsaved.test.ts`, `lib/ui/__tests__/chipIntoRow.test.ts`, `choiceColumns.test.ts`, `scrollAway.test.ts`, `lib/prayers/__tests__/ropeBack.test.ts`.

## A range of verses, a long title, and the dictionary's bar (January 2)

One from the machine check and two of the checker's on Android 130. Each was walked on a phone's page before and after (`walks/found130.mjs`). `frames/found-130.webp`: the bell in German with letters at 1.5, and a word of the dictionary opened from Search, each before and after.

| What was wrong | Cause | Now |
|---|---|---|
| In Greek "5:9-13" could break at its hyphen | The cards on the Bible's tab and the calendar were right. The rows that were not: the day's readings in Search, which lies folded in every page, the journal's "Or write about", and a lesson's offered reading. They wrote the reference as plain text | All three use the house's piece for it, `components/bible/Reference.tsx`. The text is the same letter for letter, so search, sharing and a screen reader notice nothing |
| "Benachrichtigungen" ran under the close of its sheet | One word, longer than its row with the phone's letters at 1.5 | The title is smaller only where its longest word has no room. Everywhere else it is as it was |
| A word of the dictionary opened from Search left Back alone in the bar, the field 9,500 px up | The page had no bar of its own, and the apps' plain one left Search out because the page has a field | It has one. Once the page's own name has gone up, the name and Search stand in the bar: one search on a screen, wherever you are |

**And number 12 of `test-builds/check-130.md`, in the line that names a source** (`walks/source-line.mjs`):

| What was wrong | Cause | Now |
|---|---|---|
| "pp. 144-" and under it "146" | The line wrote the place as plain text | Ranges of pages, with their "pp.", and of verses are whole in every source line, and on the reading room's collections |
| "10, tr. W. H. Fremantle (NPNF II 6, 1893), §10" | Paulus the First Hermit is cited by the sections its edition numbers, and the line added the number again | Said once. The same stood in nine of St. Gregory the Theologian's orations and eight short lives: 409 of the library's 42,964 places. "Sermon 21, §21" stays, since a chapter's number is not a section's |
| "parted for ever" in the story of January 9 | The app writes "forever" | "parted forever", in the story and on his page |

**Found beside them:** the dictionary's "See" borrowed the word for a bishop's see, so German read "Sitz" and Arabic "the chair". It has a word of its own now (`readOn.see`), in English until Admin's chat has put it into the twenty. The heresies page does the same in its note ("See the Councils for the doctrine each error called forth"): told to Theology, whose page it is.

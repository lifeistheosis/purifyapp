# Why Community and a member's sheet lag (N44, N47, N42)

January 1, 2027. Found out and measured, and mended wherever no look changes. No page is drawn.

| | Where it stands |
|---|---|
| Step 1, a member's sheet at one height | On the branch since January 1 (`0c4401206`) |
| Steps 8, 6 and 4, and the editor's tiles | Ready as patches, each with its tests, for the chat of the fixes: part 5 |
| Step 7, the last posts kept on the phone | Ready as well. It waits for its words on the privacy page, and so for Ven's typed yes: part 5 |
| Steps 2, 3, 5 and 9 | With the drawings, on the design system. Ven sees 3 and 9 there |

His words: "full community section revamp. a cleaner, less laggy, minimal design" (N44). "less laggy profile system and more optimized" (N47). "the user cannot compare the two options that are given because they have to scroll all the way back up to see the change" (N42).

Measured on the app's own export at his phone's size, touched by a finger, with the processor slowed six times, in a Community of fifty posts by made-up people. The server answers 0.2 to 0.25 seconds late, as over a fair connection. Each figure is the middle of three runs, and in the tables of the patches of up to eleven. The machine itself is twice as fast at one hour as at another, so a before and an after are always taken in turn, and figures of two different tables are not to be held against each other.

**Figures of a scroll taken before 20:00 UTC on January 1 read too heavy.** The measuring tool (Playwright) puts a touch listener of its own on the page, and with it every scroll runs on the page's own thread. On a phone it does not: the app has no listener of that kind itself (looked at on Community, Saints and Discover). A before against an after, measured the same way, still holds, though a gain can look smaller in it than it is. Here it touched one figure alone, the quick thumb at the end of part 2, and that one is measured again. The sheet pulled down reads the same with it and without. `scripts/slow-phone.mjs` takes the listener away, and so does `measure/open.mjs` now.

## In one look

| What he feels | Why | Before | With its mend |
|---|---|---|---|
| A member's sheet jumps as it opens | It opens before the member's words are there, grows to its full height, and falls back | It stands still 1.9 seconds after the tap | 0.6 seconds, at one height. **On the branch** |
| And it changes its clothes | It opens grey, and learns the member's colors with their words | Its own ground after 1.0 second | From its first frame, at 0.3. **Ready, step 4** |
| Community comes late | All fifty posts are built at once, and all of them again a moment later, when the reader's own likes arrive. The posts of last time are thrown away | Opened again: the first post after 0.96 seconds. Back to the tab All: the screen stands still for 0.59 | 0.58 seconds, in the page's first picture. Back to All: 0.25. **Ready, steps 8, 6 and 7,** the last of them once the privacy page says it |
| The editor is slow to the touch | 58 small looks move in its tiles at once, most of them out of sight | While nobody touches it, the app works 450 to 560 of every 1,000 ms. A choice: 610 to 850 | 8 to 55 at three of its five places. A choice: 220 to 620. **Ready, the tiles.** With the drawing 3 to 11, and 95 to 380 |
| An open sheet is heavy, and so is pulling it down | The banner never stops drifting, above a page that is blurred. So the whole screen is drawn again sixty times a second, for as long as the sheet is open | Of every 1,000 ms, 575 go into drawing. Pulled: 643 | 0. Pulled: 159. **With the drawing** |
| Two looks cannot be compared | The choices stand two to five screens under the card they change | At no choice is one pixel of the card in sight | Its top stays in sight the whole time. **With the drawing** |

**What does not cost.** The frames, the pictures, the icons and the shadow. Without them nothing opens sooner. Only under a quick thumb do the pictures cost: the end of part 2. Nor does the candle, the one frame that moves.

## 1. A member's sheet (N47)

![A member's sheet, eleven moments after one tap, before and after the mend](bounce.webp)

*One tap on a name, eleven moments. Above: before. Below: with the mend.*

**Why it jumped.** A sheet keeps room for the tab with the most in it, so that it does not move when a tab is chosen (his wish of October 2). That room was measured while the sheet was still on its way up, against the height it had just then. It came out too small, the sheet had grown for it already, and it fell back. Each member's first opening did it: 592, 887, 592 pixels. The second opening knew the member already, and was right from the start.

**The mend** (`sheet-stands.patch`) measures against the height the sheet may have (`lib/profile/doorRoom.ts`, `components/community/profile/ProfileDoors.tsx`, a test, and a check in the app's walk). The sheet goes up once and stays, through every tab. A member who wrote little has an empty lower half, as at every second opening before. Whether a sheet should be only as tall as its words is for the page's drawing.

**What each thing costs.** All in milliseconds. "The page" is what the app itself works, the first 1.9 seconds after the tap. "Drawing" is what the screen takes.

| Taken away | The page | Drawing | Drawing while it stands, of each 1,000 | Drawing while it is pulled, of each 1,000 |
|---|---|---|---|---|
| Nothing | 1,222 | 903 | 575 | 643 |
| The jump (the mend) | **849** | 792 | 508 | 560 |
| The blur behind it | 1,156 | **544** | 323 | 361 |
| The banner's drift | 1,159 | 790 | **180** | 428 |
| The drifting specks | 1,031 | 744 | 450 | 508 |
| All that moves | 999 | 689 | **0** | 229 |
| The frame round the face | 1,147 | 907 | 605 | 654 |
| The pictures | 1,266 | 889 | 582 | 641 |
| The shadow | 1,210 | 910 | 627 | 644 |
| The page behind it, put away | 1,062 | 764 | 524 | 578 |
| **The jump, the blur and all that moves** | **840** | **415** | **0** | **159** |

**What stays.** Two stops of about 0.13 seconds, in every row: one at the tap, when the sheet is built (386 parts of a page), and one when the member's words come (692). The second is mostly the tabs nobody has opened: when a tab is built only once it is chosen, it falls from 131 to 89 ms, and to 66 with all of the last row. That goes with the page's drawing, since a sheet must then get its height from somewhere else than its tabs.

**It changes its clothes as it opens.** First grey, then the words, then the member's colors, then the banner's picture: four changes in half a second, seen in the picture above. With step 4 the sheet wears its own ground from its first frame. The words and the banner still come with the member's profile, as they are drawn to. It makes the sheet no quicker and no slower: nine openings each way, 272 and 296 ms to the first picture, 1,697 and 1,740 of work.

## 2. Community (N44)

![Community opened from Discover, before, and with the last posts kept and the first eight built first](opening.webp)

*One tap on Community. Above: before. Below: with the last posts kept on the phone and the first eight built first, as steps 6 and 7 do it. Taken from the trial, one run of each.*

**Before and after the patches,** the same hour, in turn. Ten first openings each way, and eleven second ones.

| | First opening: before | With the patches | Opened again: before | With the patches |
|---|---|---|---|---|
| The first post | 1,508 ms | **1,332** | 959 | **584** |
| The page itself | 648 | 712 | 394, empty | 584, with its posts |
| The longest stop as it opens | 416 | **160** | 278 | **129** |
| Back to All: the longest stop | 368 | **138** | | |
| and the screen stands still for | 590 | **246** | | |
| and the page's work | 1,060 | **732** | | |

A like, a letter, the replies and the other tabs are as quick as they were, or a little quicker.

**What each step gives,** in one sitting of its own:

| | Before | Step 8 | 8 and 6 | 8, 6 and 7 |
|---|---|---|---|---|
| First opening: the first post | 1,115 | 1,222 | **910** | |
| Its longest stop | 288 | 306 | **108** | |
| Back to All: the longest stop | 259 | **111** | 113 | |
| Opened again: the first post | 1,008 | | 735 | **585** |

**Why it lagged.**

- **Fifty posts at once:** 4,691 parts of a page, for the two or three posts a phone shows. Those further down are drawn only as they come near, but all were built. Saints had the same fault, and shows its first rows at once since December (`lib/ui/useRowsNow.ts`). It works here too: step 6.
- **All fifty a second time.** Just after the feed come the reader's own likes and posts (`/api/community/mine`). Each post was handed the whole list of them, so each one was built again for the few that changed: step 8.
- **The tab All was thrown away** when another was chosen, and built from nothing on the way back: step 8.
- **The posts of last time were thrown away.** Every opening began with an empty list and asked the server, though most of the posts are the same. Of the six things Community asks as it opens, only the feed holds the first post back: step 7.

**Seen in the built app, the server half a second late:**

- **Opened again,** the posts stand in the first picture, with the reader's own Amen lit. Before: an empty page for half a second. A post that came since glides in above them.
- **One of the team** used to see the posts at 0.68 seconds and the queue's button push them 74 pixels down at 0.71. Now everything stands in the first picture, and nothing moves.
- **A reader who has scrolled** keeps the post they look at, to the pixel. What is new comes in above once the page is still.
- **A step back** to a place far down is there after 0.08 seconds. Before: the top of the page, after 0.6.
- **With no connection** the last posts are there to read. Before: an empty page.
- **The room held for the other posts** is right to the pixel: the page is 17,086 tall with eight and with fifty.

**On the website too,** built with all five: opened a second time, the first post stands there after 0.46 seconds for a reader signed in on a phone (0.66 before) and 0.49 on a computer (0.66), at the machine's own speed, one run of each. The page wakes with no fault said, and moves no more than it did.

**No look changed.** 36 pictures of Community before and after, at 434 and 390 wide and in Arabic: 24 the same to the pixel. The twelve others stand further down, where posts are laid out at another moment: the same posts looked at by their number are the same to the pixel, 14 of 14. A member's sheet and five places of the editor, at rest: the same, but for at most 113 points of four million by a shade no eye sees.

**What a quick thumb waits for: the faces.** Six throws, about eleven posts far, 158 pictures due. Five runs each, in turn, with the tool's listener away and each post given a face of its own that comes 0.15 seconds late:

| | Pictures in time, of 158 | Missed, by Chrome's own count |
|---|---|---|
| Before the patches | 112 | 83 |
| With them | 120 | 76 |
| With them, the posts laid out ahead as well | 119 | 73 |
| With them, each face there at once, not faded in | **128** | **57** |
| With them, no pictures at all | 138 | 37 |

*The last two rows are from a second sitting, in turn with the row "With them", which read 118 and 75 there.*

So the patches do little for a quick thumb, and laying the posts out ahead does nothing more. Each face is loaded as its post comes near, and fades in for 0.32 seconds in the middle of the throw: that is half of what the pictures cost. It is the whole app's way with a picture, so it stands in part 6.

Two things were wrong here before, both of them mine. The first figures had the tool's listener in them. And the made-up fifty are written by eight people, so the first posts had brought every face already: with those eight the patches seemed to help a good deal (110 in time before, 126 with them), and in a Community of many they do not.

**What is quick already:** a tap on a tab, a like, a letter typed, each answered in 0.03 to 0.08 seconds. Three replies open in 0.14.

## 3. The profile's editor (N42)

![The editor as one strip: the card at the top, and a frame chosen 2.9 screens under it](far.webp)

*The whole page, 5.9 screens long on his phone. A frame is chosen at 1. It shows at 2.*

| Chosen | Screens back up to the card |
|---|---|
| Banner color | 2.0 |
| Profile theme | 2.2 |
| Avatar frame | 2.9 |
| Seasonal | 3.4 |
| Profile effect | 3.7 |
| Name color | 4.1 |
| Animated banner | 4.5 |

For a free reader it is half a screen more. Two frames compared are about nine screens of scrolling: up to see the first, down for the second, and up again. On a computer the card already stands beside the choices.

**There is room for it.** Between his phone's two bars are 763 pixels. The card's top (banner, frame, face, name) takes 206. The frames' own tiles take 437.

**And it is heavy.** Every tile of a frame, an effect or a banner shows its look moving. The app holds them still while they are far away, but as one piece (`holdStillAway` on the whole Plus part, `components/community/profile/ProfileEditor.tsx`): as soon as its first edge comes near, all 58 move, down to those four screens below. No one kind is to blame: one at a time they cost 4 to 140.

**With `tiles.patch`** each tile holds still by itself until it is in sight. Nobody sees a difference. Three runs each way, in turn:

| | At rest, of each 1,000 ms: before | With the patch | A choice: before | With the patch |
|---|---|---|---|---|
| Banner color | 467 | **9** | 741 | 427 |
| Avatar frame | 448 | **55** | 848 | 338 |
| Seasonal | 467 | 493 | 762 | 615 |
| Profile effect | 466 | 345 | 705 | 457 |
| Animated banner | 564 | **8** | 609 | 217 |

Seasonal and the effects stay heavy, because the specks that are in sight are themselves what costs. Where no tile moves at all (step 9) every place is at 3 to 11, and a choice at 95 to 379.

## 4. One way

What changes the look goes in with the pages that are drawn on the design system, which has his yes since January 1.

| | What | It gives | Its risk | Where it stands |
|---|---|---|---|---|
| 1 | **A member's sheet opens at one height** | No jump, and a third of the opening's work | A member with few words has an empty lower half, as at each second opening before | On the branch |
| 2 | **No blur behind a sheet,** a plain dim. The design system says so already (`../../system/system.md`, 5) | About four tenths of the drawing, as it opens and as it is pulled | The page behind stays readable, so the dim has to be dark enough | With the drawings |
| 3 | **What moves on a profile moves once, as it arrives, and then stands** | An open sheet costs nothing | **For Ven, with the drawing.** Moving looks are part of Plus. Whoever wears one is seen with it moving each time the sheet opens, and not for as long as it stays open | With the drawings |
| 4 | **The sheet opens in the member's colors.** The feed brings them along | Its own ground from the first frame | None seen. An app already out does not read the new field | **Ready** |
| 5 | **A tab is built when it is chosen** | The stop when the member's words come: from 131 ms to 66, with the rest | The sheet's height has to come from the drawing, and not from its tabs | With the drawings |
| 6 | **The first eight posts at once, the others behind them** in an idle moment | Stops of 0.16 seconds where they were 0.42, and the first post sooner | A thumb thrown down in the first second meets the room held for them | **Ready** |
| 7 | **The last posts kept on the phone,** shown at once; the new ones take their place as they come | The posts in the page's first picture. Something to read with no network | A post taken down since can be seen until the answer comes. So they are kept for a day, and let go as said in part 5 | **Ready.** It waits for the privacy page |
| 8 | **A post is handed only what is its own, and the tab All is put aside,** not thrown away | Nothing is built twice | None seen | **Ready** |
| 9 | **The editor: the card's top stays in sight while a look is chosen, the tiles stand still, and the chosen look plays on the card** (N42) | Two looks compared with two taps. The app at rest when nobody touches it | **For Ven, with the drawing.** A look is no longer seen moving before it is chosen. On the smallest phones the card's top takes four tenths of the room, so there it has to be lower | With the drawings. Until then `tiles.patch` |

## 5. The patches, for the chat of the fixes

Four go on now, in this order: `step-8`, `step-6`, `step-4`, `tiles`. Later `step-7`, and `step-7-privacy` with it or before it: a test of step 7 fails until the page says it. All six lie on `c2845eaea` as they are, in this order and with the page's words first, and so do `../account/read-days.patch` and every other patch that touches the page.

| Patch | What it changes | Its tests |
|---|---|---|
| `step-8` | `CommunityClient.tsx`, `lib/community/feedRows.ts` (new), `reconcile.ts`, `client.ts` | `feedRows`, `feedStands`, `reconcile`, `feastPlate` |
| `step-6` | `CommunityClient.tsx`, `lib/ui/useRowsNow.ts` | `feedStands`, `useRowsNow` |
| `step-7` | `lib/community/keptFeed.ts` and `lib/ui/whenStill.ts` (new), `CommunityClient.tsx`, `useClergyActive.ts`, `AccountsGuard.tsx`, `ProfileData.tsx`, `lib/accounts/ownership.ts`, the sign-out page, `NativeBridge.tsx` | `keptFeed`, `clergyKept`, `whenStill`, `ownership`, `feedStands`, `addressOpening` |
| `step-7-privacy` | `PrivacyText.tsx`, in English and in German. Legal text: at Ven's typed yes alone | `privacyLines` |
| `step-4` | The feed's and the replies' routes, `authorStatus.ts`, `cosmetics.ts`, `ProfileViewer.tsx`, `ProfileHoverCard.tsx` | `profileCardGrows`, `gateFinalRunOne` |
| `tiles` | `PieceTile.tsx`, `lib/ui/stillWhileAway.ts` | `searchSelectLag` |

**Two faults met on the way, mended in step 8.** When the reader's own likes could not be read again, those on the screen went out, and their own posts lost their menu, until the next time. Now what is there stays. And a post that carries a campaign's card was drawn again at every refresh.

**What is kept, and when it is let go (step 7).** Everyone's posts alone, with the reader's own reactions, for the reader they were read for: never a group's words, nor Following, nor Ask a Priest. They are shown for a day from when they were read. They are let go when the reader signs out, when another account signs in, when they block or mute somebody, when they delete a post of theirs (which is then never kept again), and when Community is closed. 40 KB for fifty posts.

Two things were not right in it until this evening, and both are mended in `step-7`:

- **A copy older than a day was not shown any more, but it lay on the phone** until Community was opened again. Now it goes as soon as Purify is opened, on whatever page, or comes back from behind another app. The look at it takes 3 ms at the most, on the slowed processor.
- **Export, on the page Data, took it along:** it copies every entry of Purify's into a file, so other people's posts would have been in it for good. Now they are left out, and a file brings none in.

Walked in the built app: a mute, a sign-out, another account, a day gone by, and the file. And on the built website a day gone by, at five addresses. After the sign-out no post's words stand anywhere on the phone. The same walk on step 7 as it was before fails in exactly the rows of these two.

**The privacy page's words, legal text: they wait for Ven's typed yes.** I had written here that the page needs no new word. That was wrong, and the Overseer saw it: it tells what stays on the device, and two of its sentences would no longer be quite true. Word for word in `step-7-privacy.patch`:

1. New, at the end of "On this device (no account)":

> Whether you are signed in or not, Purify also keeps on this device a copy of the Community posts you last saw, with your own reactions, so that Community opens at once. The copy is deleted when you sign out, or when you open Purify more than a day later.

> Ob du angemeldet bist oder nicht, Purify behält auf diesem Gerät auch eine Kopie der Beiträge, die du zuletzt in der Gemeinschaft gesehen hast, mit deinen eigenen Reaktionen, damit sich die Gemeinschaft sofort öffnet. Die Kopie wird gelöscht, wenn du dich abmeldest oder wenn du Purify mehr als einen Tag später öffnest.

2. "Signing out never deletes what is saved on the device." Seven words come before it:

> Apart from the copy of Community posts, signing out never deletes what is saved on the device.

> Abgesehen von der Kopie der Beiträge aus der Gemeinschaft löscht die Abmeldung niemals, was auf dem Gerät gespeichert ist.

3. Under "Offline cache (the service worker)", of the answers to a signed-in reader, the words "by the service worker":

> Authenticated API calls (Supabase, our analytics endpoint, the licensed translation API) are never intercepted and never cached by the service worker, so your session stays on the network where it belongs.

> Authentifizierte API-Aufrufe (Supabase, unser Analytik-Endpunkt, die lizenzierte Übersetzungs-API) werden vom Service-Worker nie abgefangen und nie zwischengespeichert, damit deine Sitzung im Netz bleibt, wo sie hingehört.

- **Why not "for a day at most":** while Purify is closed it can delete nothing, so that would be a promise nobody keeps. "When you open Purify more than a day later" is what it does.
- **Why "a copy":** so that nobody reads that their posts go when they sign out. And "apart from" leaves the old promise whole but for this one thing.
- **Held:** `privacyLines.test.ts` has the three places in both languages. And a test of step 7 fails until the words are in, so the app cannot keep the copy before the page says it. The words need nothing of step 7, so they can go to the website first.
- **Looked at, and left as they are:** "They are kept until you delete them", and the app's "It is removed for everyone". A post deleted meanwhile can stand in another reader's copy for the moment until the answer comes, and without a connection for up to a day. The new words tell of the copies. And on the page Data: "Export downloads a JSON file with every Purify entry on this device". It begins with "Take what you've made with you", and other people's posts are not that.
- **2.1's letter** says "The privacy page names two more things we keep." With `../account/privacy-line.patch` and this one they are four, and more with every other line that goes in that day (`docs/release/OWED.md`).

**The apps already out (step 4).** The feed and the replies have one new field, `author_colors`, which they do not read. Over fifty posts there is no other difference in the answer. It is 2 KB longer. No new question to the database, and none for a private profile. A member whose color needs Plus and who shows no mark of it is given no color, and their sheet opens grey as it does today.

**Checked** on `c2845eaea`, which holds the fixes' shared answer (part 6), with all six and `read-days` in: types (0 errors), lint, the whole unit suite (20,379 pass, 10 skipped, none failed). The app was built anew from it with all six (`e57b9f2e4`, the same app code) and walked: the kept posts let go (`letgo.mjs`, all 20 rows), and Community opened in the eight ways of `kept.mjs`. The website's build is from an earlier commit (`f944b465d`): a day gone by at five addresses, and the privacy page looked at in both languages at a phone's width.

On `25b9d9824`, with step 7 before its two mends: the export and the website walked as written in part 2, and step 4 against the built server, one member with colors, two without. In the app's own walk (`scripts/export-walk.mjs`) every check of Community and its profiles passes (sections 47, 49 and 50), and so do 9, 13, 85 and 88. In section 81 four checks fail, with the patches and without them: they count how the tab bar fades, and since N22 it goes down whole. Not run: the walk's other sections, and the iPhone's export, which shares every line of it.

## 6. For the chat of the fixes, the whole app

Found on the way. None of it is Community's alone, so none of it is mended here.

- **In the apps, Export on the page Data saves no file, and says that it did** ("Exported 12 entries."). `components/profile/ProfileData.tsx` makes a download, and neither shell takes one. `components/account/ExportLibrary.tsx` has the way: in the apps it hands its file to the phone's share sheet (`shareFile`). Read in the code of both shells, not tried on a phone. On the website it works.
- **Mended on the branch since January 1 (`ef5ece254`):** "who is this reader?" was asked 25 to 27 times as the app opened, and "has this reader Plus?" 14 to 16 times, each waiting for the one before. What the reader has was known after 1.55 to 4.25 seconds. Now one answer is shared for half a minute (`lib/supabase/askWho.ts`), and by the fixes' own measure it is known after 1.0 second where it was 4.0.
- **A picture fades in under a moving thumb.** Every face, icon and cover that comes over the network fades in for 0.32 seconds (`lib/ui/useArrivingImage.ts`, `.img-arrive`), also in the middle of a throw, where nobody sees it fade. In Community that costs a quick thumb 10 of 158 pictures, and 18 of the 75 that Chrome counts as missed (part 2). *The way:* while the page is being scrolled, a picture that has come whole is shown at once; at rest it fades in as today. *Risk:* small, since it still never comes in bands. But it is a movement he asked for (build 85, note 52), so he sees it first. Measured in Community alone, with the fade taken away in the built app. No code is written.
- **Ten rules in `app/globals.css` end in a bare tag after a `:has()`,** such as `html:has(.you-hero) ... [data-tab-actions] > button`, and the same with `h1`, `footer` and `:is(a, button)`; one more asks `:has(.giftbox:not([data-leaving]))`. So one plain box added anywhere makes the browser style 153 parts of the page again. With the buttons and titles named by a mark of their own: 4. It is worth about 13 of the 127 ms a tap on a name takes, and little more: it comes last of the three. `lib/ui/__tests__/cheapHas.test.ts` and `scripts/lib/dear-selectors.mjs` do not know this form yet.
- **The live feed answers in 0.2 seconds while somebody is using it, and in up to 1.9 after a quiet while** (`FEED_MEMO_MS`, 45 seconds, `lib/community/feedMemo.ts`). If the server hands out the last feed at once and fetches the new one behind it, nobody waits, and the phones already out gain it too. A post taken down has to leave the kept feed in the same moment.

## 7. What was not done

- **No real phone, and no iPhone's engine.** The slowed processor stands for an older phone. Drawing is done here by the processor and on a phone by a chip made for it, so those columns say which thing costs more than another, and not how many milliseconds a phone needs.
- **Steps 2, 3, 5 and 9** are trials in the built app, not written code.
- **How it reads:** the look of an open sheet with a plain dim, and of the editor with the card in sight, belong to the drawings.

The scripts are in `measure/`, with how to run them again and what misleads. Each page drawn for these notes is measured with them, before and after.

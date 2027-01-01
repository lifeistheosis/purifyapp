# Why Community and a member's sheet lag (N44, N47, N42)

January 1, 2027. First step: found out and measured. No page is drawn. One mend is laid: `sheet-stands.patch`. Five more are ready as patches, for the chat of the fixes, in this order: `step-8`, `step-6`, `step-7`, `step-4`, and `tiles.patch` by itself (cut on `b9a55e000`). What each gives is being measured, and comes into this paper next.

His words: "full community section revamp. a cleaner, less laggy, minimal design" (N44). "less laggy profile system and more optimized" (N47). "the user cannot compare the two options that are given because they have to scroll all the way back up to see the change" (N42).

Measured on the app's own export at his phone's size, touched by a finger, with the processor slowed six times, in a Community of fifty posts by made-up people. Each figure is the middle of three runs. Two runs of one thing differ by up to a tenth.

## In one look

| What he feels | Why | Today | Without it |
|---|---|---|---|
| A member's sheet jumps as it opens | It opens before the member's words are there, grows to its full height, and falls back | It stands still 1.9 seconds after the tap | 0.6 seconds, at one height. **The patch is ready** |
| An open sheet is heavy, and so is pulling it down | The banner never stops drifting, above a page that is blurred. So the whole screen is drawn again sixty times a second, for as long as the sheet is open | Of every 1,000 ms, 575 go into drawing. Pulled: 643 | 0. Pulled: 159 |
| Community comes late | All fifty posts are built at once, and all of them again a moment later, when the reader's own likes arrive. The posts of last time are thrown away | The first post after 0.91 seconds. Back to the tab All: the screen stands still for 0.39 | 0.58 seconds. Back to All: 0.17 |
| Two looks cannot be compared | The choices stand two to five screens under the card they change | At no choice is one pixel of the card in sight | Its top stays in sight the whole time |
| The editor is slow to the touch | 58 small looks move in its tiles at once, most of them out of sight | While nobody touches it, the app works 500 of every 1,000 ms. A choice: 700 to 865 | 3 to 11. A choice: 95 to 380 |

**What does not cost.** The frames, the pictures, the icons and the shadow. Without them nothing opens sooner. Nor does the candle, the one frame that moves.

## 1. A member's sheet (N47)

![A member's sheet, eleven moments after one tap, today and with the patch](bounce.webp)

*One tap on a name, eleven moments. Above: today. Below: with the patch.*

**Why it jumps.** A sheet keeps room for the tab with the most in it, so that it does not move when a tab is chosen (his wish of October 2). That room is measured while the sheet is still on its way up, against the height it has just then. It comes out too small, the sheet has grown for it already, and it falls back. Each member's first opening does it: 592, 887, 592 pixels. The second opening knows the member already, and is right from the start.

**The patch** measures against the height the sheet may have (`lib/profile/doorRoom.ts`, `components/community/profile/ProfileDoors.tsx`, a test, and a check in the app's walk). The sheet goes up once and stays, through every tab.

- *What it looks like:* a member who wrote little has an empty lower half, as at every second opening today. Whether a sheet should be only as tall as its words is for the page's drawing.
- *Proved:* the new test and the walk's new check both fail on today's code. With the same change made in the built app, every check of that part of the walk passes, at 390, 434 and 1280 wide. Types, lint and the neighbouring tests pass.
- *Not run:* a fresh build of the patch, the website's build, the whole unit suite. They belong to the chat that puts it in.

**What each thing costs.** All in milliseconds. "The page" is what the app itself works, the first 1.9 seconds after the tap. "Drawing" is what the screen takes.

| Taken away | The page | Drawing | Drawing while it stands, of each 1,000 | Drawing while it is pulled, of each 1,000 |
|---|---|---|---|---|
| Nothing: today | 1,222 | 903 | 575 | 643 |
| The jump (the patch) | **849** | 792 | 508 | 560 |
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

**It also changes its clothes as it opens.** First grey, then the words, then the member's colors, then the banner's picture: four changes in half a second, seen in the picture above.

## 2. Community (N44)

![Community opened from Discover, today and with the last posts kept and the first eight built first](opening.webp)

*One tap on Community. Above: today. Below: a trial, with the last posts kept on the phone and the first eight built first. One run of each, so its times differ a little from the table's.*

| | The first post | The page's work as it opens | Its longest stop | Back to All: longest stop | and the screen stands still for |
|---|---|---|---|---|---|
| Today | 909 ms | 1,505 | 259 | 245 | 387 |
| The first eight posts alone | 803 | 1,120 | 91 | 68 | 156 |
| The last posts kept on the phone | 731 | 1,628 | 253 | 228 | 369 |
| **Both** | **584** | **1,068** | **98** | **69** | **169** |

In the two trials with eight, the other 42 never come. In truth they would follow in the background, and that work is not in these figures.

**Why.**

- **Fifty posts at once:** 4,691 parts of a page, for the two or three posts a phone shows. Those further down are drawn only as they come near, but all are built. Saints had the same fault, and shows its first rows at once since December (`lib/ui/useRowsNow.ts`). It works here too.
- **All fifty a second time.** Just after the feed come the reader's own likes and posts (`/api/community/mine`). Each post is handed the whole list of them, so each one is built again for the few that changed. A post handed only what is its own stays as it is (`CommunityClient.tsx`: `myPostIds`, `myReplyIds`, `myReplyReactions`, `myReplyResponses`).
- **The tab All is thrown away** when another is chosen, and built from nothing on the way back.
- **The posts of last time are thrown away.** Every opening begins with an empty list and asks the server, though most of the posts are the same. Of the six things Community asks as it opens, only the feed holds the first post back.
- **Under a quick thumb one picture in five comes late** (127 and 123 of 158 in time), since each post is laid out only as it comes near. Laid out ahead, one in ten (138 and 143).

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

| | At rest, of each 1,000 ms | A choice | Its longest stop |
|---|---|---|---|
| Today, at five places of the part | 478 to 525 | 697 to 865 | 96 to 213 |
| Each tile moves only while it is in sight itself | 11 to 60 at three places, 433 and 467 at the two with specks | 181 to 577 | 113 to 164 |
| **No tile moves** | **3 to 11** | **95 to 379** | **74 to 161** |

One run of each here: the gap is wide enough.

## 4. One way

In this order. The first is ready and with the chat of the fixes. The design system has his yes since January 1, so what changes the look goes in with the pages that are drawn on it.

| | What | It gives | Its risk |
|---|---|---|---|
| 1 | **A member's sheet opens at one height.** The patch, for the chat of the fixes | No jump, and a third of the opening's work | A member with few words has an empty lower half, as at each second opening today |
| 2 | **No blur behind a sheet,** a plain dim. The design system says so already (`../../system/system.md`, 5) | About four tenths of the drawing, as it opens and as it is pulled | The page behind stays readable, so the dim has to be dark enough |
| 3 | **What moves on a profile moves once, as it arrives, and then stands** | An open sheet costs nothing | **For Ven, with the drawing.** Moving looks are part of Plus. Whoever wears one is seen with it moving each time the sheet opens, and not for as long as it stays open |
| 4 | **The sheet opens in the member's colors.** The feed brings the two of them along | Four changes become one | None seen. An app already out does not read the new field |
| 5 | **A tab is built when it is chosen** | The stop when the member's words come: from 131 ms to 66, with the rest | The sheet's height has to come from the drawing, and not from its tabs |
| 6 | **The first eight posts at once, the others behind them,** built and laid out while nothing is touched | Stops of 0.09 seconds where they were 0.26, and a quick thumb finds the posts ready | A thumb thrown down in the first second meets the room held for them |
| 7 | **The last posts kept on the phone,** shown at once; the new ones take their place as they come | With 6, the first post after 0.58 seconds and not 0.91. Something to read with no network | A post taken down since can be seen until the answer comes. So they are kept for a day at most, and let go when the reader signs out, or blocks or mutes somebody |
| 8 | **A post is handed only what is its own, and the tab All is put aside,** not thrown away | Nothing is built twice | None seen |
| 9 | **The editor: the card's top stays in sight while a look is chosen, the tiles stand still, and the chosen look plays on the card** (N42) | Two looks compared with two taps. The app at rest when nobody touches it | **For Ven, with the drawing.** A look is no longer seen moving before it is chosen. On the smallest phones the card's top takes four tenths of the room, so there it has to be lower |

If the editor is not redrawn for 2.1, the small mend for it is each tile holding still by itself while it is out of sight (one line in `PieceTile.tsx`). Nobody would see a difference, and three of the five places come to rest.

## 5. For the chat of the fixes, the whole app

Found on the way. None of it is Community's alone, so none of it is mended here.

- **"Who is this reader?" is asked 25 to 27 times as the app opens,** and "has this reader Plus?" 14 to 16 times. Each part of the app asks for itself, and each waits in line for the one before (`supabase.auth.getUser()`). Where one answer takes 150 ms, the line is over four seconds long: what the reader has is known after 1.55 to 4.25 seconds. With one answer shared for thirty seconds (a trial in the built app): 0.84 to 1.13 seconds, and 40 to 42 questions in all where there were 66.
  *Where:* `lib/entitlements/client.ts` (4), `lib/sync/` (7), `lib/profile/preferences.ts` (2), `lib/community/social.ts`, `groupAccess.ts`, `blocks.ts`, `PrayerSyncBridge`, `ProfilePrefsBridge`. `lib/supabase/resolveUser.ts` already reads the session without asking, and is the way. *Risk:* small. The server checks every write for itself.
- **Ten rules in `app/globals.css` end in a bare tag after a `:has()`,** such as `html:has(.you-hero) ... [data-tab-actions] > button`, and the same with `h1`, `footer` and `:is(a, button)`; one more asks `:has(.giftbox:not([data-leaving]))`. So one plain box added anywhere makes the browser style 153 parts of the page again. With the buttons and titles named by a mark of their own: 4. It is worth about 13 of the 127 ms a tap on a name takes, and little more: it comes last of the three. `lib/ui/__tests__/cheapHas.test.ts` and `scripts/lib/dear-selectors.mjs` do not know this form yet.
- **The live feed answers in 0.2 seconds while somebody is using it, and in up to 1.9 after a quiet while** (`FEED_MEMO_MS`, 45 seconds, `lib/community/feedMemo.ts`). If the server hands out the last feed at once and fetches the new one behind it, nobody waits, and the phones already out gain it too. A post taken down has to leave the kept feed in the same moment.

## 6. What was not done

- **No real phone, and no iPhone's engine.** The slowed processor stands for an older phone. Drawing is done here by the processor and on a phone by a chip made for it, so those columns say which thing costs more than another, and not how many milliseconds a phone needs.
- **The patch in a fresh build.** It was proved by the same change made in the app as built, and by its tests.
- **The ways of part 4 but the first** are trials in the built app or reckoned, not written code.
- **How it reads:** the look of an open sheet with a plain dim, and of the editor with the card in sight, belong to the drawings.

The scripts are in `measure/`, with how to run them again and two things that mislead. Each page drawn for these notes is measured with them, before and after.


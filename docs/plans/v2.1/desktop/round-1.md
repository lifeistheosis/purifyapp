# The fresh checker's word on round 1

**May it go live: yes, for the tree 89199b988f846833e1883eb9db0d8212227a0eb0.**

Written December 27, 2026, 03:55 UTC, by the fresh checker, who built none of it and mended nothing.

**Why:** nothing is broken, nothing of a reader's is lost, nothing costs anyone anything, no page tells of 2.1 before its day, and the apps in readers' hands find all they ask for. Five things are a little worse than today (List 1). I would hold the round back for none of them. This is a checker's word on the build. The push stands on Ven's own yes.

**What I would do with List 1:** let the round go as it is, and put 1 to 4 first in round 2. Each is a small mend. If one of them goes into this round after all, the tree is another one, and I look at the difference alone.

**With the money mend on top** (`round-1-and-mend.json`, tree `f1b47061293ce29369e2e637237790f0651265d3`): it differs from this tree in nine files, the two payment webhooks' rules on the server, their tests and one document. No page, style, word or address that I walked is among them, so what I say of the pages holds there too. Those nine files I did not judge. Their own checker does.

**What the yes stands on**

- I walked this tree, built, beside `main` at `5002467f2`, built the same way. The live site carries that commit on every page (looked up today), so "today" below is the live site.
- Both stood on a real database of my own with the repository's 133 migrations and made-up readers alone: no name, no picture, a first day, Plus, Plus that ended, the free week, a priest, an ambassador, the owner, one who writes in Arabic, and one who means harm. The live site I only read. It is kept, with my walking tools, for whoever checks next: `made-up-house/README.md`.
- **The tree changed twice while I walked** (`c7799e5d`, `878f588c`, then this one). I read each difference and built again. The last is two files: the app's sheet on a small phone, and the lilies, which are the drawing of today, small and large. Run on this last tree: everything under "The tree itself", the palettes of the new pages, the widths, the languages, the profile's and the editor's controls, the apps, January 1, half of the comparison with today, and the open tab. Done on the one before and not again: the shop's walk to the door of the payment, the keyboard, 200%, less motion, slow and failing answers, the harm tests, and the palettes of the open profile and the Plus window.
- `round.mjs` gave this same id three times, the last time from the branch's head at 03:27 UTC.

## List 1: what is worse than today

Five things, worst first. None loses anything and none misleads.

1. **The reader's own card: a long name without a space is cut at both sides.** From about 24 letters, fewer when they are wide. `konstantinospapadopoulos` (24) loses 17 px a side at 360 wide, 15 at 1024 and 1440, and 2 at 390; a name of 34 letters 51 to 66. Today such a name goes over lines and is whole. Few have one, but it is their own name on their own page. See it: give a made-up reader that name and open `/account/profile` at 360. Where: the name's span in `ProfileFace`, `components/community/profile/ProfileCard.tsx`. Mend: `min-w-0` and `overflow-wrap: anywhere`. Sure, measured on this tree.
2. **The editor on a phone: with such a name typed, "Save" leaves the screen.** From about 36 letters in one word the page grows wider than the phone (429 px at 38 letters, 485 at 44, 612 at 60, on 390) and the bar with "Save" goes with it. From 38 letters it cannot be pressed until the name is made shorter. Today's page holds, since the name is not changed there. The same cause and the same mend as 1. Sure.
3. **The profile, on a device's first visit: shapes in place of the reader until the server has answered.** A phone shows the word "Profile" and two grey boxes: no name, no saint, no days, no way on. On a computer the reader's life stands at once and the left column waits, without the names of the four sections. Today all of it stands at once. On my machine the phone's largest thing came after 0.74 seconds in place of 0.37; on a slow line it takes as long as the answer does, and if the answer never comes it stays so. A refused answer and no network are handled well, and whoever has opened You or the profile on that device before does not meet it. Where: `ask` in `lib/profile/myCard.ts` has no time limit, and `components/profile/ProfileTabClient.tsx` draws only the shapes while it waits. Mend: after a few seconds draw what stands without a card, and draw the days and the row under the shapes at once. Sure.
4. **The shop's front, once more than about twelve pieces are for sale: some are not on it, and nothing says so.** With 17 made-up pieces 12 stood there, with no "See all" anywhere; today 13 of the 17 stand, with "See all". With what is for sale now every piece stands, so no visitor meets it yet. **To mend before the next pieces are added.** Where: line 127 of `components/shop/ShopHomeClient.tsx` hands `frontKinds` the front's short lists and not the whole catalogue, so no kind ever counts more than its four. The plan promises it ("A larger shop", `docs/plans/shop/front-page.md`). Sure.
5. **A black piece on its own page is harder to see.** The light behind the piece is gone, as he asked, but the ground stayed almost black, so the tassel of the black prayer rope melts into it. It was hard to see already; now a little more. The flat grey plate of the lists shows it well. Where: the `#0a0a0a` at the head of `components/shop/eikon/EikonStory.tsx`. Sure, by eye and by its pixels.

**Two crumbs.** In Georgian, on a computer from 1280 to 1440 wide, the last tile of "What you have kept" loses the end of its word. In the editor two of the sample letters "Aa" stand a hair under the measure of contrast (4.35 and 4.47 to 1, where 4.5 is asked).

## List 2: what a visitor sees change

In the order I noticed it.

**The profile, on a computer**

1. A column stands still at the left: the reader's card, the patron saint and the Church in one tray, then "Your account" with Profile, Security, Data and Sessions. The reader's life in Purify is at the right. Today the four sections are a row at the top and all else is one column under it.
2. Names and titles are in the app's sans. They were in a serif.
3. No light behind the picture, and frames do not glow, here or in the pictures on the Plus page.
4. One "Edit profile" in place of two doors. "Back" at the top right is gone, on a tablet too; the browser's own does it.
5. "No Church chosen" stands there with its door, beside "No patron saint chosen".
6. The red card "6-day streak" is a white rope of the week's days. The best streak is said in the window behind it, no longer on the page.
7. The four counts and "Last saved" are gone. In their place: Where you left off, A verse you kept, What you have kept, Your books, Your journal and Your Florilegium.
8. "Account" at the foot runs in two columns.
9. The note about the saint's feast stands in the sheet where the saint is chosen.
10. Data no longer has a second place to choose the patron saint.

**The profile, on a phone**

11. The card comes first, with "Edit profile" on it, then the tray, the days, and one row, "Account and security". Shorter than today.

**The editor**

12. "Display name" is the first field. Today "Edit" on the profile itself changes the name.
13. The frames, effects and themes are larger, in colour, three across, and the chosen one has a ring round it.
14. What belongs to a season can be tried on out of season, and says when it comes. It looks as strong as what is in season now.

**Elsewhere, signed in**

15. An open profile in Community and on its shared page: name and status in the sans.
16. The Plus window shows the editor's tall coloured pieces.
17. You, on a phone: no light behind the days, Where you left off and the kept verse.

**The shop**

18. The front page is a good third shorter on a phone and half as long on a computer. It opens with a few words and one icon that stands free, and the first of "New in", with their prices, are on the same screen.
19. The prayer corner set comes second. Its three pictures carry no names and no single prices; each opens its piece.
20. Then Crosses, Prayer Ropes, Accessories and Flags, and one tray of ways on at the foot. A piece that is sold out does not stand on the front.
21. Gone from the front: the line "Curated Orthodox icons, faithful to the tradition and inspected by hand.", the stars, and how many were sold. Stars and sold counts are still in the lists and on a piece's page.
22. The card in every list: a flat grey plate, the heart without its disc, the cart button on the picture, the price right under the name with "Last one" or "Only 2 left" beside it, then the day it arrives, then the stars.
23. A piece's page, EIKON's page and The stores: flat, no light and no shadow.

**Small mends**

24. The app's sheet on a small phone shows both its buttons whole. Today the second stands below the edge.
25. Arabic and Urdu: a post's menu in Community (Report, Mute, Block) stands on the screen. Today it opens off it. English names stand beside their pictures.
26. The prayer rope counts a tap beside its controls. Today that tap is lost.
27. A new reader's first week is always whole. Today about one set of answers in twelve loses something that was picked.
28. In the admin on a phone, the Traffic row slides to the name that is lit.

## The same on both (already so today)

- The editor on a phone, opened straight, jumps once as it loads (0.48): its waiting frame is taller than the page.
- The sheet where the Church is chosen does not take the keyboard's place when it opens, and words typed in the editor while a save is under way are lost.
- The shop's search field shows no ring for the keyboard, and "Change password" is 21 px tall under a finger.
- With less motion asked for, the app's note about it lies over the button of Keep Plus and over the Plus window until it is closed.
- On the Light palette the top bar's words are nearly unseen over the dark head of EIKON's page.
- At 360 wide the three names over the Plus window's tiles end in dots, and the editor's name in the bar is cut in six languages. At 320 it is cut in English too, with the word "Book" in the choice of a verse.
- The titles of the shop's lists and of a piece are in the serif, now beside a front page in the sans.
- The cross on an empty saint's plate stands in a small light, and so does the icon of the app's sheet. The plate is only larger than it was. His rule says no light behind a mark.
- Small pictures are sent whole: 129 KB for one drawn 32 by 40. So on a computer the profile now brings about 600 KB more of them.

## Checked and well

- **The tree itself.** Types 0 errors, lint 0 errors, the whole unit suite (18,839 passed, 10 skipped, none failed), the website's build, and the Android export, last: 217 MB on disk of the 240 allowed, 80.1 MB packed of 85, every folder back in its place.
- **Beside today's site, to the pixel.** Nothing differs but what was meant: about 25 pages signed out and 12 signed in, on a phone and a computer, 11 on a tablet, 10 on the Light and Black palettes, 12 in Arabic. Among them Today, a chapter, a saint, a prayer, the rope, Discover, the calendar, Community, Settings, What's New and the front page. `/pricing` differs in its three sample pictures alone. Keep Plus opens in the free week's last two days with the same words and leads to the same page.
- **The profile.** Every control of the four sections and the editor, on a phone and a computer. The name saved, refused at the first place and at the second, put back, emptied, only spaces, 60 letters, Arabic, Greek, Georgian, emoji. Every kind of reader above. Each address opened straight, Back and Forward, the keyboard alone, the page at 200%, less motion. A slow answer, a failing one, no network.
- **The 59 pieces** of the editor, for a reader without Plus, with it, and after it ended: each does what it says, and the server itself refuses a Plus frame to whoever has no Plus.
- **The shop.** Front, every list, a kind, a search, a piece, the stores and the cart, to the door of the payment and never through it. Sold out, one left, two left, on sale, no offer. The admin's plate and the ambassador's card, by eye: flat, and every piece can be seen.
- **`checkMock` with pixels.** Profile, editor, the shop's front, the lists, the cart, a piece, You, Data, the open profile and the Plus window, on the seven palettes or the four furthest apart; the front and the profile on the fifteen looks of Plus too, on a phone. No fail but the two "Aa" above and the small "Change password". The open profile and the Plus window, which their builder had only looked at, pass.
- **Widths.** The front, the whole list, the cart, the profile and the editor at sixteen widths from 320 to 1920: nothing cut or running over but what is named above.
- **Languages.** The new pages in all 21, on a phone and a computer: nothing cut or running over but the Georgian tile. In Arabic both new pages by eye, whole: mirrored rightly.
- **What moves while it loads.** The profile hardly at all, where today's jumps (0.002 against 0.35 on a phone, 0.001 against 0.05 on a computer). The shop's front not at all. No other page moves more than today.
- **Speed.** The shop's front is as fast as today and brings as much code. The profile on a first visit: List 1, 3.
- **The console** says nothing on the new site that it does not say on today's.
- **A tab left open while the site changes, and a browser that kept today's site.** Tried at a door of my own that was today's site first and this one after: every link goes on, Back too, the cart keeps its piece, and words typed on the old page are saved on the new site.
- **The shop's page is never kept for all visitors.** It now asks whether a session's cookie is there, and is sent `private, no-store`, as today.
- **As someone who means harm.** By trying, against the repository's own migrations: a signed-in reader writes their own row alone, and in it the name and five small fields. Another's row, a handle, a status, a badge or a plan is refused, and signed out all is. A name with markup or hidden characters is shown as plain words and runs nothing. What a name may say is as free as today, and no seal or badge comes with it: those the server alone gives. In code: the name's new way is the reader's own session under the database's rules, with no new route.
- **The apps in readers' hands.** `apps-compat.mjs --web` on this tree: exit 0. For both store builds no streamed file is missing or changed, and no address they call is gone. I followed the imports of all 296 routes: no route's own code changed, and what they carry changed in words alone (2.1's hidden note, and a soft hyphen in a few names of frames).
- **Nothing of 2.1 before January 1.** 34 pages, signed out and in, a phone and a computer, English and Arabic, on December 31; 18 of them three minutes before midnight in New York: no word, no mark, no title, and the bell tells 2.0. After midnight the marks, the tour and What's New are those of today's site, but for one line changed on purpose (the privacy page).

## What I did not check, and why

- **A real phone, Safari and Firefox.** Only Chromium is here.
- The real Supabase, Stripe, RevenueCat, Render and Cloudflare. After the push I would open the shop once, and the profile once as a signed-in reader, and change a name there and back.
- The live database's own rules: I tried the repository's.
- The Android export was built, not walked, and the iOS one not built. This round is the website's alone.
- The words in the nineteen languages I cannot vouch for: I measured them, and a native reader has not read them here.
- A screen reader by ear, signing in with Google or Apple, and real letters.
- Community with its real posts.
- The money mend, the two prayers and the lilies' source: not mine.

Two older things, neither from this round, went to the Overseer in a message and stand nowhere in this file.

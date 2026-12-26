# 15. The website's front page: one great picture, and first words that change

**His yes: 09:00 UTC on December 26, on his page,** as it is drawn. At 09:16 he typed "put it live once both checks pass": **live since 11:32 UTC the same day** (`327ec1ce8`), with the early website (`../../../website-early/`) and as a commit of its own. The change is `held.patch`; the branch has it since `63e5e3399`, taken in from `main`. What came before it: `kept/`.

His words, all of December 26:

- Of four designs: "not any of these". To "Should it open on one great picture, like your church in the mist?": "Yes".
- Of the first drawing (05:24 UTC): "this is perfect just move the "pray with..." and the open purify button lower and optimally but other than that its perfect. and mobile should have the church in the middle and maybe add moving mist effect looping that matches the image?"
- Of the second (06:46): "make the "[pray with the]" change to different terms like "[learn about the] Orthodox Church every day"", "[read about the]" "and other terms that would fit. with clean animations".
- Before it, to the Overseer (05:39): "can we make all the desktop changes live?"

![On a phone](after-phone.jpg)

![On a computer](after-computer.jpg)

`moving.webp` is what his page shows: a phone and a computer, the mist going and the title once through all its words, 18 seconds that close on themselves. The day in it is Monday, January 18, 2027.

## The first words change by turns

| | It says | Why it is true every day |
|---|---|---|
| 1 | **Pray with the** Orthodox Church, every day. | His. The prayer book and the day's prayers |
| 2 | **Learn about the** | His. The catechism, the Fathers, the history |
| 3 | **Sing with the** | The chants |
| 4 | **Read about the** | His. The saints of the day and their lives |
| 5 | **Discover the** | For someone new |

- **In this order** each change is seen whole: "Pray with the" to "Sing with the" would change one word and look like a mistake.
- **One is truer: "Read with the".** What one reads each day is the Church's own Epistle and Gospel, so she reads and we read with her. His words stand in the drawing; the other is one word to change.
- **Not "Fast with the".** With "every day" it would be untrue.

**How it moves.** The old words leave upward in a fifth of a second. Only when they are gone do the new ones come up from below, in two fifths. Then three seconds of rest, long enough to read the whole line. No typing, no blur, no light, no bounce. Nothing else on the page moves by a point: each term stands on one line on the narrowest phone. Out of sight it rests.

**It is one heading.** Google and a screen reader have "Pray with the Orthodox Church, every day." alone. The title stands on it, still, for a visitor who asks for less motion and in a page the browser has translated.

**In 21 languages each has five whole sentences,** never a piece put before a fixed end. In German, Russian, Ukrainian, Polish, Serbian, Hungarian and Georgian the Church's name changes its form after another verb, so the verbs there are ones that keep it. In Turkish, Nepali and Urdu the verb ends the sentence, so there the last line changes.

## The welcome waits for the tap

Today, on a computer, our welcome's questions cover the front page 2.2 seconds after a new visitor comes, so nobody new sees the page. **Now they wait until someone taps "Open Purify".** Only when they open is changed. Their steps, words and counts are the same (new steps are note 26, after December 29).

- **After it:** who answers goes to their first step, as before. Who skips goes to Today, since they had asked to open Purify; before, a skip left them on the front page.
- **Who left halfway** goes on from there at the tap. Who comes back from a sign-in in the same tab goes on by themselves.
- **As today:** a phone, a tablet, the apps, the Windows app, a signed-in reader, and every other page of the website.
- **How it is measured:** the same counts go on (`onboarding_step`, `onboarding_skipped`, `onboarding_finished`; `route` new, `platform` web). Two weeks before against two weeks after, for each visit of the front page. Fewer will begin, since today it begins by itself; what counts is how many finish.

## The day's row says nothing the calendar has wrong

It tells everyone the day, so where the calendar is known to be wrong it is silent. All of this is worked out in `lib/marketing/frontDays.ts`, with a test for a whole year.

- **The fast is left out** on the days whose rule waits for the priest's word (`docs/editorial/fasting-rule-matrix.md`, A1, A2, A4 to A7). In 2027, on the New Calendar: January 5, January 6 (a Wednesday), May 1 (Great Saturday), August 29, September 14. On the Old: January 2, 3 and 18, May 1, September 11 and 27. December 20 to 24 too, when they are a Saturday or a Sunday. That is two kinds of day more than the four he was told of. A day speaks again by itself once its rule is put right.
- **Pascha, Lazarus Saturday to Great Saturday, the Ascension and Pentecost lead by their own names,** as Today has them. The calendar's first name for May 2, 2027 is the relics of a saint, and the front page would have said that on Pascha.

## The picture, as he asked

- **The church stands in the middle on a phone,** and on a tablet.
- **The line and the button stand level with the church on a computer:** their middle is half way between the top of its cross and its foot. The button ends above the mist, in every language and window tried. The night is lighter there, so "Download for Windows", which only a visitor on Windows sees, is a dark button beside the white one.
- **The mist goes by,** some behind the church and some before its foot. It is his picture's own mist: where it begins is his picture. The church, the moon and the hills stand still.

**How the mist is made and goes.** `scripts/art/front-mist.mjs` takes the mist off his picture by its own light and lays it back in long strips that close on themselves. Nothing was generated. Seven flat layers go back to front, the near mist round in 110 and 166 seconds, the far in 184 and 282, so it never looks the same twice in a visit. It is asked for once the page has nothing left to do. It is never brought to a visitor who asks for less motion or saves data, and a device that stutters gets the still picture back after some ninety frames.

## Each choice, and why

- **The picture is his church in the mist**, the first he called insane (`docs/brand/art/ref/mist-reference.jpg`). Someone Orthodox knows the dome and the cross at once. Anyone else sees a church at night with its lights on and its door open.
- **It is cut by hand for each width** (`scripts/art/front.mjs`), and the church stands whole from 320 to 3440 wide. Church and moon are his, pixel for pixel. Only the empty sky and the hills at the sides are drawn on from its own edges.
- **One button.** On a phone the visitor's own store, from a tablet up "Open Purify".
- **The day, quiet under it:** the date and the fast, the saint or the feast with a face, the Epistle and the Gospel. Each opens its own page. No box and no light, and it is on the first look of every phone.
- **The words stand on the picture's own dark.** No shade, light or box is laid behind them.
- **The picture has no edge.** Where it is darkest it is the page's own ground, on every dark palette. In Light it keeps its own night, and the day stands on the light page.
- **One scale of spaces and sizes,** the one he said yes to for the shop: 8, 12, 16, 24, 40, 64. All in DM Sans, and the top bar as it is.

## The risk

- **It was tried on a machine that plays a slow phone, not on one.** A phone that cannot keep up shows the still picture, and that was tried too.
- **The page no longer opens on the day's saint.** The church is the same every day until there are more pictures like it. The day's row stands close under it for that, but it has a face on 131 days of 2027 alone: on 209 the calendar's first name has no page in Purify, on 16 the picture may not be used here, on 5 there is none, and on 4 the day is Pascha's or its like. Those days are words alone.
- **A strict reading of the web's rules on movement** (WCAG 2.2.2) asks for a way to stop what moves by itself for more than five seconds. Here it is "less motion", on the device or in Purify's Settings, and no button on the page.
- **A phone on its side opens on the church and one line of the title.** The store button begins below the window; on the page of today it begins inside it.
- Smaller: "Free" is no longer on the first look. It stands further down, over the store buttons.

## What leaves the first screen

The "New" chip (What's new keeps its place in the page's foot), the old title and its two sentences, "See today", the big white cross on a computer, and the light behind the phone. On a phone the drawn phone with Today moves down one screen, unchanged. **The rest of both pages is as today,** so its titles are still in Lora while the first screen is in DM Sans.

## Speed

The middle of five first visits on the built website, today's (`186c89e0b`) against this one. The slow phone has 1.6 megabits and a processor four times slower.

| | Today | New |
|---|---|---|
| Slow phone: something is seen, and the largest thing | 3.27 s, 3.27 s | 3.29 s, 3.29 s |
| Computer: the same | 0.64 s, 1.38 s | 0.64 s, 0.64 s |
| What travels to a phone, to a computer | 1,403 and 1,493 KB | 1,462 and 1,546 KB |

- **Nothing jumps** as it loads, on either.
- **The mist comes last:** 38 KB on a phone, 40 on a computer, after everything else is there.
- **It moves smoothly,** tried with the processor four times slower: a phone and a computer at 60 pictures a second with no wait longer than 17 thousandths of a second. A computer with a fine screen gives 57 here and once waits 50, where a program draws what a graphics chip draws on a real one. Nothing is laid out anew as it moves, and out of sight nothing moves at all.

## Checked

On the early website's tree, on a built website unless told otherwise.

- **Tests:** the website builds. 18,772 unit tests pass and one failed: `openedByTap.test.ts`, which this patch does not touch. It waits 20 thousandths of a second and the machine was busy; alone it passes five times of five. Types 0 errors, lint 0. With Keep Plus and the privacy line put back the whole round ran again: it builds, all 18,780 unit tests pass, types and lint 0, and `welcome.mjs` passes. The smoke tests: 58 pass, the two of the welcome among them, written anew for it. Six fail, and the same six fail on today's site here too: `history:26`, `meta-pages:17`, `prayers-today:7`, `seller-console:78`, `mobile-shell:276` and `:460`.
- **After the mend of 10:25 UTC,** on the built website: it builds, types and lint 0, all unit tests pass but one file. `openedParts.test.ts` stops at the early website's own `KeepPlusHost.tsx`, which this patch does not touch; it is mended there since (`2dc8d991f`), and with that laid over it passes. The welcome, the title in 21 languages on five windows, and every space are as before. A phone on its side moves at 60 pictures a second with no wait longer than 17 thousandths, the processor four times slower.
- **The apps:** their export builds without the front's pictures, and Today, a saint, "How you feel", the calendar and Discover open in it without an error. `scripts/apps-compat.mjs` passes, and what it lists to read is the early website's own list, with nothing of this patch in it.
- **The welcome** (`welcome.mjs`): every way in and out named above, and each step counted once.
- **The title** (`title.mjs`), all 21 languages on ten windows from 320 to 1920 wide: each of the five on one line, never two at once, and nothing else moves. On a computer it clears the church by 26 points or more, and by 12 in Filipino at 1024.
- **The words on the picture** (`words.mjs`), against the lightest the mist ever becomes behind them: 5.8 to 1 or more in English on nine windows, 4.7 or more in the other twenty on three. Large letters ask for 3.
- **The day's row** on thirteen days with the server's clock on each: silent on January 5 and 6, May 1, August 29 and September 14, 2027, and speaking on the days beside them. Pascha is Pascha.
- **The spaces** (`ruler.mjs`), eight windows on five kinds of day: all on the scale, every line level, the church in the middle on a phone and a tablet.
- **The picture has no edge** (`edge.mjs`). The front page's checker found one on December 26: in a window 844 to 1023 wide and low, a big phone on its side among them, the picture ended in an upright line before the window did. Now it goes dark at both sides before it ends. 698 windows from 320 to 3440 wide, moving and still, in English and Arabic, and in Light and Candlelight: none has an edge, where 256 of the first 1,396 had one. By eye at 956 by 440, 932 by 430, 844 by 390, 667 by 375, 1023 by 600, 1000 by 700 and 460 by 614, and at 956 by 440 in Arabic, Light and Candlelight.
- **Nothing of the site's own stands on the button or the day.** The notice for a visitor who asks for less motion stood on a phone's one button: it no longer comes on this page, and comes on the next one as before (`notice.mjs`: two phones, a tablet, a computer). On a tablet held upright the round arrow touched the day in Georgian: there the picture gives a little (`arrow.mjs`: 21 languages on ten tablets, all clear).
- `checkMock` with pixels on the seven palettes, on a phone and on a computer: pass.
- **By eye:** from 320 by 568 to 3440 by 1300, a phone on its side too, in Light, Black, Candlelight and Monastery, in Arabic, Urdu, Turkish, Georgian, Greek, Russian and Filipino. And `checkMock`'s list: the parts are the site's own (the store button, "Open Purify", the saint's face, the fast's words, the readings' names, the top bar); no icon is new; Plus stands where the top bar has it and is promised to nobody; no sample words, the day is the calendar's own.

**Not checked:** a real phone, Safari, and the titles read by someone who speaks each language.

## What a checker has to prove, before it goes up

On a built website (`npm run build`, `next start`), with the scripts of this folder. Each was done here once; a second pair of eyes does it again on the tree that will be pushed.

1. **The tree.** `held.patch` goes on the early website's tree as its README names it, and nothing else is in the push: 78 files, all in the patch. It is cut on `15f9ffc9bf0d7e93899f00a7b819ac8df582b362` and makes `3dfc85c1c6e2619bf1dcf6bff9094b7ec535107e` with it. **The tree that goes up (Overseer, 10:28 UTC):** the early website's last, `f77c718bd6ab322f31cab08388bc411080761d12`, takes the patch as it is and makes `fe6b7b2ed73556c9947faaff0aea97e6ef9ad107`. The checker builds that one. Against what the checker had (`676cb593b63d373ed69826c98f36557766accff0`) only two files differ, `app/globals.css` and one line of `components/ui/MotionRoot.tsx`.
2. **Nothing stands over the page until the tap, and every way out of the welcome works.** `welcome.mjs <port>`: eight seconds of waiting, the tap, a skip, the answers to the end, left halfway, back from a sign-in, Control held, the foot's button, the keyboard.
3. **Everyone else meets what they meet today:** a phone, a tablet, a signed-in reader (`welcome.mjs` too), the apps, the Windows app and Testers mode (read `isComputersWebsite` and way 4 in `components/onboarding/FirstRunGate.tsx`).
4. **Each step is counted once,** under today's names, and the server takes it. A headless browser is never counted: give it an ordinary user agent, as `welcome.mjs` does.
5. **The fast is left out on its days and on no other,** and Pascha is called Pascha: `frontDays.test.ts`, then the page itself with the server's clock and the browser's on such a day.
6. **The title is one heading and nothing else moves,** in all 21 languages: `title.mjs <port> all <windows>`, `words.mjs <port> <windows>`. Still with less motion asked for, and in a page the browser has translated.
7. **No error the page of today does not have.** In Georgian and Nepali it has one today: the date over the reviews is written one way by the server and another by the browser.
8. **It is as quick and as smooth as told here:** `speed.mjs today=<port> new=<port>`, `smooth.mjs <port>`.
9. **`node scripts/apps-compat.mjs --web <the commit>`** passes, and the routes it lists are not this patch's.
10. **The apps' export builds,** without `public/front/`, and Today, a saint's page and "How you feel" look as before: the patch touches the stylesheet, the saint's face and the calendar's day, which the apps share.
11. **The picture ends in the dark in every window,** and nothing of the site's own stands on the button or the day: `edge.mjs <port> en,ar` (with `MODE=parchment` too), `notice.mjs <port>`, `arrow.mjs <port> all 768x1024 768x954 834x1194`.
12. **A real phone and Safari.** Not done here. An iPhone and an older Android, on the page itself: the mist, the words, the button under a thumb.

## How it goes up, and the way back

- **With the early website, in one push of two commits,** at his typed word of 09:16 UTC, by the Overseer. On the early website's tree: `git apply --index held.patch`, one commit, no migration.
- **The branch has to have it before the next push made from the branch,** or that push takes the page away again. No app code goes on the branch before December 29, so it is taken in from `main` right after, and before 2.1's own push.
- **The way back** is that one commit undone (`git revert`): the early website's page, and the welcome that opens by itself. Nothing is kept on a server or on a device that the old page cannot read.
- **For two weeks after,** watch what Google sends, since the page's words change, and the welcome's counts.

## For later

- **Note 26's steps** come after the tap, and ask one thing of him there: whether its first step keeps the day's icon now that the page before it is the church.
- **A phone on its side** could have the words beside the church, as a computer has. That is a new arrangement, so he sees it first.
- **A reader's own Church** is kept on the device alone, so this page shows everyone the readings of the Slavic order. Correct it once the page is open, or leave the readings out for a reader who chose another.
- **More pictures for the year,** when he makes them: the same style, his own pick (`docs/brand/art/mist/picked/`). Each is cut by the same script under a new name. The mist's script knows this picture's hills by their rows, so another picture's mist is its own small job, or stands still.
- **A picture on the heritage list is never used** (`lib/marketing/heritagePictures.ts`); on those days the row has no face. A test holds it.
- **What Google is told of the app** still takes its words from `home.heroSubtitle`, which no page shows any more: keep it, or give that line words of its own.
- **Left unused by it,** for the Vault: `HeroChristIcon.tsx`, `WhatsNewChip.tsx`, and the words `home.seeToday`.
- **It mends one thing on the way:** the thin dark sliver over a saint's face on the "How you feel" pages (`centredStyle`). Nothing else in the apps changes its look.

## To draw it again

In a copy (`../README.md`): `git apply held.patch`, start the website, then `../shoot.mjs` with `phone:/@2027-01-18` and `desk:/@2027-01-18`. `film.mjs` takes the moving picture from a built website. `node scripts/art/front.mjs` cuts the picture again, and `node scripts/art/front.mjs mist` its mist. **The dev server can go on serving an old stylesheet** after `app/globals.css` changed: stop it and remove `.next/dev/cache`.

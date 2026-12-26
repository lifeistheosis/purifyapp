# 15. The website's front page: one great picture

**His answer, 05:24 UTC on December 26, Maybe:** "this is perfect just move the "pray with..." and the open purify button lower and optimally but other than that its perfect. and mobile should have the church in the middle and maybe add moving mist effect looping that matches the image?" So three things change and the rest stays; then it is shown to him once more (ask `front-page`). Drawn 2026-12-26 on the website's own code at `186c89e0b`. The change is `held.patch`, and none of it is on the branch as app code. Built after December 29. The four designs before it: `kept/`.

His words, all of December 26 on his page: "not any of these", of the four. Then "Yes" to "Should it open on one great picture, like your church in the mist?", under which he had read: "This is the style you chose for Purify's art: one great picture, one line and one button, with the day quiet under it. The picture can change with the Church's year." So it was begun again from the picture, not from the four.

![On a phone](after-phone.jpg)

![On a computer](after-computer.jpg)

`strip.jpg` is what his page shows: new and today, on a phone and on a computer. The day in it is Monday, January 18, 2027.

## Each choice, and why

- **The picture is his church in the mist**, the first he called insane (`docs/brand/art/ref/mist-reference.jpg`). Nothing new was generated. Someone Orthodox knows the dome and the cross at once. Anyone else sees a church at night with its lights on and its door open.
- **It is cut by hand for each width** (`scripts/art/front.mjs`), and the church stands whole on every screen tried, from 360 to 3440 wide. Church and moon are his, pixel for pixel. Only the empty sky and the hills at the sides are drawn on from its own edges.
- **One line: "Pray with the Orthodox Church, every day."** What one does here, with whom, and how often. "With" lets a stranger in, and nothing in it is less Orthodox. It takes the place of a title and the two sentences under it. It is in all 21 languages.
- **One button.** On a phone the visitor's own store, from a tablet up "Open Purify". On a Windows computer the quiet "Download for Windows" stands beside it, easier to read than today's.
- **The day, quiet under it:** the date and the fast, the saint or the feast with a face, the Epistle and the Gospel. Each opens its own page. It has no box and no light, and it is on the first look of every phone, the smallest too.
- **The words stand on the picture's own dark:** under the hill on a phone, in the night sky beside the church on a computer. No shade, light or box is laid behind them.
- **The picture has no edge.** Where it is darkest it is the page's own ground, on every dark palette. In Light it keeps its own night, and the day stands on the light page.
- **Nothing fades in.** The page arrives whole, and it is the same page without scripts.
- **One scale of spaces and sizes,** the one he said yes to for the shop: 8, 12, 16, 24, 40, 64. All in DM Sans, and the top bar as it is.

## The risk

**The page no longer opens on the day's saint.** The church is always the same until there are more pictures like it, so the page alone gives less reason to come back tomorrow. The day's row stands close under it for that.

Smaller: "Free" is no longer on the first look. It still stands further down, over the store buttons.

## What leaves the first screen

The "New" chip (What's new keeps its place in the page's foot), the old title and its two sentences, "See today", the big white cross on a computer, and the light behind the phone. On a phone the drawn phone with Today moves down one screen, unchanged. **The rest of both pages is as today,** so its titles are still in Lora while the first screen is in DM Sans: the page has two kinds of letters until the rest follows.

## What it does to the page's speed

Both websites were built as the live one is, and opened five times each by a visitor who had never been there (`speed.mjs`). The middle of the five:

| | A slow phone, today | new | A computer, today | new |
|---|---|---|---|---|
| The first thing seen | 3.24 s | 3.21 s | 0.66 s | 0.72 s |
| The largest thing seen | 3.31 s | 3.27 s | 1.38 s | 0.72 s |
| What travels in all | 1,403 KB | 1,456 KB | 1,493 KB | 1,502 KB |
| How much the page moves by itself | 0 | 0 | 0 | 0 |

- **The church is now the first picture a phone loads, and it is light:** 27 KB on a phone, 36 KB on a computer (87 on a very sharp or very wide one). Today the first picture on a phone is 49 KB.
- **On a computer the page is whole in half the time,** since nothing waits to fade in.
- **The saint's face comes last,** at the size it is shown: 21 KB in place of 75.
- **Most of the wait is the site's own code** (900 KB), the same before and after. That is its own job.
- A returning visitor's browser keeps the picture for a year.

## By eye (checkMock's list, answered)

- **From the app's own parts:** the store button, "Open Purify", the saint's face, the fast's words, the readings' names and the top bar are the site's own. New: the picture's place, the title's words and the day's row.
- **Icons:** none is new. Plus stands where the top bar has it and is promised to nobody.
- **Sample words:** none. The day is the calendar's own for that date.
- **New words:** the one line (`home.heroH1`). "Every day" is what the calendar, the prayers and the readings do.

## Checked

- `checkMock` with pixels on the seven palettes, on a phone and on a computer: pass.
- `ruler.mjs`, eight window sizes on five days (a saint, a feast, Holy Thursday, a weekday of Lent, a day with no face): every space on the scale, every line level.
- The words over the picture, measured against its lightest point behind them in seven window sizes and six languages: 11 to 1 or more for the title, 4.6 or more for the small Windows line.
- By eye from 360 by 640 to 3440 by 1300, on seven hard days of 2027, in Light, Black, Candlelight and Monastery, in Arabic, Urdu and Georgian. The title and the row fit in all 21 languages.
- The visitor's own day in seven time zones, one of them with scripts off.
- The typecheck: 0 errors. Lint: clean. Every unit test of the app (18,714): one failed, on the picture's folder, and that is mended and its tests pass.
- The website's build, with the change in.

**Not checked:** a real phone, the apps' export (they never show this page; the picture is set aside from them), and the 21 titles read by someone who speaks each language.

## For the build, after his yes

- **The fasts first.** The row tells the world the day's fast, and four days are known to be wrong: January 5, January 6 when it is a Wednesday or a Friday, August 29 and September 14 (`docs/editorial/fasting-rule-matrix.md`, A4 to A7). They wait on the priest's sheet. If they are not settled, the row leaves the fast out on those days.
- **The welcome must not cover the page.** It begins when a visitor taps "Open Purify" (note 26, his yes).
- **A reader's own Church** is kept on the device alone, so this page shows everyone the readings of the Slavic order. Correct it once the page is open, or leave the readings out for a reader who chose another.
- **More pictures for the year,** when he makes them: the same style, his own pick (`docs/brand/art/mist/picked/`). Each is cut by the same script under a new name.
- **A picture on the heritage list is never used** (`lib/marketing/heritagePictures.ts`); on those days the row has no face. A test holds it.
- **Left unused by it,** for the Vault: `HeroChristIcon.tsx`, `WhatsNewChip.tsx`, and the words `home.heroSubtitle` and `home.seeToday`.
- **It mends one thing on the way:** the thin dark sliver over a saint's face on the "How you feel" pages (`centredStyle`). Nothing else in the apps changes its look.
- **After it is live:** two weeks of watching what Google sends, since the page's words change.

Size: medium. Hard: medium. Risk: it is the front door, so it goes out alone, with the old page one step away.

## To draw it again

In a copy (`../README.md`): `git apply held.patch`, start the website, then `../shoot.mjs` with `phone:/@2027-01-18` and `desk:/@2027-01-18`. `ruler.mjs` measures the spaces, `joined.mjs` makes the strip, `speed.mjs` times two built websites. `node scripts/art/front.mjs` cuts the picture again.

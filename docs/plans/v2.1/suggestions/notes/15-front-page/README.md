# 15. The website's front page: one great picture

**Waits on his yes** (ask `front-page`). Drawn 2026-12-26 on the website's own code, and tried on the branch at `1d4803bfd`. The change is `held.patch`, and none of it is on the branch as app code. Built after December 29. What came before it: `kept/`.

His words, all of December 26 on his page: "not any of these", of four designs. "Yes" to "Should it open on one great picture, like your church in the mist?". Then, of the first drawing of it (05:24 UTC): "this is perfect just move the "pray with..." and the open purify button lower and optimally but other than that its perfect. and mobile should have the church in the middle and maybe add moving mist effect looping that matches the image?"

![On a phone](after-phone.jpg)

![On a computer](after-computer.jpg)

`moving.webp` is what his page shows: both, with the mist going, 12 seconds that close on themselves. The day in it is Monday, January 18, 2027.

## The three things he asked for

- **The church stands in the middle on a phone.** The picture is cut again, as wide on one side of the cross as on the other. On a tablet too.
- **The line and the button stand lower on a computer, level with the church itself:** their middle is half way between the top of its cross and its foot. So the eye takes the church and the words as one thing. The button ends above the mist, in every language and on every window tried.
- **The mist goes by,** some of it behind the church and some before its foot. It is his picture's own mist, so it matches: where it begins is his picture, and nothing jumps when it comes. The church, the moon and the hills stand still.

One thing follows from the lower button: the night is lighter there, and the quiet "Download for Windows" could not be read on it. It is a dark button beside the white one now. Only a visitor on Windows sees it.

## How the mist is made, and how it goes

- `scripts/art/front-mist.mjs` takes the mist off his picture by its own light: first the hills' outlines, then what lies over them. It is laid back in long strips that close on themselves. Nothing was generated.
- **Seven flat layers, back to front:** the far ridge, two strips of far mist, the ground, two strips of near mist, and the dark hill before all. The church is on the still picture under them, and the mist before its foot thins as it climbs the wall.
- **Slow:** the near mist takes 110 and 166 seconds to go round, the far mist 184 and 282. That is 4 to 10 points a second on a phone, 7 to 17 on a computer. No two go together, so it never looks the same twice in a visit.
- **It never holds the page back.** It is asked for once the page has come and has nothing left to do. It stands still when it is out of sight.
- **It is never brought** to a visitor who asks for less motion or saves data. A device that stutters gets the still picture back after some ninety frames.

## Each choice, and why

- **The picture is his church in the mist**, the first he called insane (`docs/brand/art/ref/mist-reference.jpg`). Someone Orthodox knows the dome and the cross at once. Anyone else sees a church at night with its lights on and its door open.
- **It is cut by hand for each width** (`scripts/art/front.mjs`), and the church stands whole on every screen tried, from 320 to 3440 wide. Church and moon are his, pixel for pixel. Only the empty sky and the hills at the sides are drawn on from its own edges.
- **One line: "Pray with the Orthodox Church, every day."** What one does here, with whom, and how often. "With" lets a stranger in, and nothing in it is less Orthodox. It takes the place of a title and the two sentences under it. It is in all 21 languages.
- **One button.** On a phone the visitor's own store, from a tablet up "Open Purify".
- **The day, quiet under it:** the date and the fast, the saint or the feast with a face, the Epistle and the Gospel. Each opens its own page. It has no box and no light, and it is on the first look of every phone.
- **The words stand on the picture's own dark:** under the hill on a phone, in the night beside the church on a computer. No shade, light or box is laid behind them.
- **The picture has no edge.** Where it is darkest it is the page's own ground, on every dark palette. In Light it keeps its own night, and the day stands on the light page.
- **Nothing fades in** but the mist. The page arrives whole, and it is the same page without scripts.
- **One scale of spaces and sizes,** the one he said yes to for the shop: 8, 12, 16, 24, 40, 64. All in DM Sans, and the top bar as it is.

## The risk

**It was tried on a machine that plays a slow phone, not on one.** A phone that cannot keep up shows the still picture, and that was tried too.

As before: **the page no longer opens on the day's saint.** The church is the same every day until there are more pictures like it. The day's row stands close under it for that, but **it has a face on 135 days of 2027 alone.** On 209 the calendar's first name has no page of its own in Purify, on 16 the picture may not be used here, on 5 there is none. On those days the row is words alone.

Smaller: "Free" is no longer on the first look. It still stands further down, over the store buttons.

## What leaves the first screen

The "New" chip (What's new keeps its place in the page's foot), the old title and its two sentences, "See today", the big white cross on a computer, and the light behind the phone. On a phone the drawn phone with Today moves down one screen, unchanged. **The rest of both pages is as today,** so its titles are still in Lora while the first screen is in DM Sans: the page has two kinds of letters until the rest follows.

## What it does to the page's speed

Both websites were built as the live one is (at `186c89e0b`), and opened five times each by a visitor who had never been there (`speed.mjs`). The middle of the five:

| | A slow phone, today | new | A computer, today | new |
|---|---|---|---|---|
| The first thing seen | 3.25 s | 3.27 s | 0.56 s | 0.58 s |
| The largest thing seen | 3.25 s | 3.27 s | 1.36 s | 0.58 s |
| What travels in all | 1,403 KB | 1,461 KB | 1,493 KB | 1,545 KB |
| How much the page moves by itself | 0 | 0 | 0 | 0 |

- **A phone opens it as fast as today's.** The church is the first picture it loads: 30 KB. Today's first is 49.
- **On a computer the page is whole in under half the time,** since nothing waits to fade in.
- **The mist is 38 KB on a phone and 40 on a computer, after everything else.** The phone's is not in the table: it comes later than the table looks.
- **Most of the wait is the site's own code** (900 KB), the same before and after. That is its own job.
- A returning visitor's browser keeps the pictures for a year.

**How smoothly it goes** (`smooth.mjs`, the processor four times slower, the page watched for six seconds): 60 pictures a second on a phone and on a computer, still or moving, and never more than 17 thousandths of a second between two. The page itself does no work for it: nothing is laid out or coloured anew, the layers' places change and that is all. The drawing goes from 1 % to 12 % of one processor on a phone and to 21 % on a computer, here without a graphics chip; a phone's chip does that part. Out of sight it is back where it was.

## By eye (checkMock's list, answered)

- **From the app's own parts:** the store button, "Open Purify", the saint's face, the fast's words, the readings' names and the top bar are the site's own. New: the picture's place, the title's words, the day's row, the mist and the dark Windows button.
- **Icons:** none is new. Plus stands where the top bar has it and is promised to nobody.
- **Sample words:** none. The day is the calendar's own for that date.
- **New words:** the one line (`home.heroH1`). "Every day" is what the calendar, the prayers and the readings do.

## Checked

- `checkMock` with pixels on the seven palettes, on a phone, on a computer and on a feast: pass.
- `ruler.mjs`, eight window sizes on five days (a saint, a feast, Holy Thursday, a weekday of Lent, a day with no face): every space on the scale, every line level, the church in the middle on a phone and a tablet, the words level with it on a computer.
- `words.mjs`, the title against the lightest the mist ever becomes behind it: 5.8 to 1 or more in English on ten windows at 24 moments of the mist, 4.7 or more at six moments in all 21 languages on three windows and in the long titles on six more (large letters ask for 3). The moving mist never comes behind a word: the lightest is the still sky. For this the long titles in Greek, Filipino, Russian and Serbian are a size smaller in a low window.
- The words and both buttons clear the church in all 21 languages on six windows, by 21 points at the least.
- Where the mist begins against his picture: off by less than one step in 255 on average.
- By eye from 320 by 568 to 3440 by 1300, a phone on its side too, in Light, Black, Candlelight and Monastery, in Arabic, Urdu, Georgian, Greek, Russian and Filipino.
- The guards, on a built website: a slow phone, less motion, saved data, out of sight.
- On the branch at `1d4803bfd`: the typecheck 0 errors, lint clean, and 18,781 unit tests pass (three failed at `6ec62c1b2` and are mended: two read the old page's heading, one was the calendar's own). The website's build passed at `186c89e0b`. A new test holds the page's numbers to the mist's files (`frontMist.test.ts`).
- **The number of tests told here before was wrong:** the first drawing's whole run was 18,737 passed, not 18,714 with one mended.

**Not checked:** a real phone, Safari, the apps' export (they never show this page; its pictures are set aside from them), and the 21 titles read by someone who speaks each language.

## For the build, after his yes

- **The fasts first.** The row tells the world the day's fast, and four days are known to be wrong: January 5, January 6 when it is a Wednesday or a Friday, August 29 and September 14 (`docs/editorial/fasting-rule-matrix.md`, A4 to A7). They wait on the priest's sheet. If they are not settled, the row leaves the fast out on those days.
- **The welcome must not cover the page.** Looked at on the live site on December 26: on a computer it covers the front page for every new visitor about two seconds after it opens; on a phone it does not. It begins when a visitor taps "Open Purify" (note 26, his yes), so note 26's step goes with this page or before it. Without it, a new visitor on a computer never sees this picture.
- **Look at it on a real phone,** an old Android one if there is one, before it goes live.
- **A reader's own Church** is kept on the device alone, so this page shows everyone the readings of the Slavic order. Correct it once the page is open, or leave the readings out for a reader who chose another.
- **More pictures for the year,** when he makes them: the same style, his own pick (`docs/brand/art/mist/picked/`). Each is cut by the same script under a new name. The mist's script knows this picture's hills by their rows, so another picture's mist is its own small job, or stands still.
- **A picture on the heritage list is never used** (`lib/marketing/heritagePictures.ts`); on those days the row has no face. A test holds it.
- **The day's small script carries the page's nonce,** as every script of the site must (`lib/security/__tests__/scriptNonce.test.ts`).
- **One main heading,** the opening's, the same on a phone and on a computer (note 39 asks for one). What Google is told of the app still takes its words from `home.heroSubtitle`, which no page shows any more: keep it, or give that line words of its own.
- **Left unused by it,** for the Vault: `HeroChristIcon.tsx`, `WhatsNewChip.tsx`, and the words `home.seeToday`.
- **It mends one thing on the way:** the thin dark sliver over a saint's face on the "How you feel" pages (`centredStyle`). Nothing else in the apps changes its look.
- **After it is live:** two weeks of watching what Google sends, since the page's words change.

Size: medium. Hard: medium. Risk: it is the front door, so it goes out alone, with the old page one step away.

## To draw it again

In a copy (`../README.md`): `git apply held.patch`, start the website, then `../shoot.mjs` with `phone:/@2027-01-18` and `desk:/@2027-01-18`. `ruler.mjs` measures the spaces, `words.mjs` the words against the mist, `speed.mjs` and `smooth.mjs` two built websites, `joined.mjs` lays pictures side by side. `node scripts/art/front.mjs` cuts the picture again, and `node scripts/art/front.mjs mist` its mist.

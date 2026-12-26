# 15. The website's front page opens on the Church's day

**Waits on his yes.** Drawn 2026-12-26 on the website's own code at `52e55463`; the change is `held.patch`, and none of it is on the branch as app code.

His word, December 24: it opens on the real day, the saint's icon filling the screen, and changes with the seasons. The normal day drawn is Monday, January 25, 2027, St. Gregory the Theologian.

| Picture | What it shows |
|---|---|
| `before-phone.jpg`, `after-phone.jpg` | The first screen on a phone, 390 wide |
| `before-computer.jpg`, `after-computer.jpg` | What a new visitor meets on a computer, 1440 wide |
| `year.jpg` | The same page on five other days |
| `whole-phone.jpg`, `whole-computer.jpg` | The whole new page (the ratings and the review are stand-ins) |

## What is weak today

- **On a computer a new visitor never sees the page.** The welcome covers it: a white cross on black and "Begin". Nothing says what day it is, or that Purify is an app.
- **On a phone** the first screen is a line, a button and a small picture of a phone. It is the same every day of the year.
- **On a computer the page under the welcome is long** (7,200 px) and asks "where do I begin" twice.

## The proposal, each choice and why

- **The day's icon fills the first screen.** The Church's day is what no other app opens on, and it gives a reason to come back tomorrow.
- **The day's words are the largest, the date and the fast above them.** The visitor learns something true about today before being asked for anything.
- **One line that never changes: "The whole Orthodox life, in one app."** It says what Purify is, to people and to search. It is the page's one main heading, and it says "app" (note 39).
- **One thing to do.** On a phone the store button. On a computer Open Purify, with "On iPhone and Android" quiet beside it.
- **No words on a face.** The icon starts under the top bar and melts into the page where the words begin, as high as the words stand and no higher.
- **The top bar is the site's own, untouched.**
- **Under it on a phone: the page of December 6, his yes, as it is.** Only its title and store button moved up into the day.
- **Under it on a computer: four doors with pictures, the apps, the verse, one last button.** Half as long (3,300 px). The line icons, the row of category pills, the three paths and the six boxes said the same things again; they go to the Vault.
- **The welcome no longer covers the page.** It begins when a visitor opens Purify (note 26).
- **All in DM Sans.** The verse keeps the reading letter.

**In Google**, the title would say "Purify, the Orthodox prayer app: calendar, Bible and saints" (today: "Purify, Orthodox prayer, calendar, and Scripture"). His yes to this page covers it.

## The year

The name on the page is always the one whose icon it is: never another face under a saint's name.

| The day | The picture | The words |
|---|---|---|
| A great feast, or its season (the Nativity, Pascha to the Ascension, the Dormition) | The feast's own icon | The Church's greeting, or the feast's name |
| Holy Week, and Great Lent on a day with no large icon | Christ of Sinai | The day's own words; the saint named above |
| A saint whose large icon Purify has | It fills the screen | The saint's name |
| A saint with a smaller picture | At its own size, never enlarged: sharp or not at all | The saint's name |
| No picture of anyone the day keeps | Christ of Sinai | "Glory to Jesus Christ. Glory forever."; the saint named above |

**The honest gap.** With the icons Purify has now, of 2027's 365 days 67 fill the screen with the day's own icon, 152 show a smaller picture of the saint, and 146 show Christ of Sinai with the saint named above. So the page changes every day in its words, and on four days in ten not in its picture. What mends it, at the build:

1. **The icon set of 1497** that eleven of our twelve large saints came from (the iconostasis of the Dormition Cathedral, Kirillo-Belozersky Monastery; public domain). It has seven of the twelve great feasts, Pascha and the days around it at 2,000 px, five saints more, and the prophets smaller.
2. **The small pictures, cut again.** About three in four come from public-domain files on Wikimedia Commons whose originals may be larger. Commons was refusing requests on the night this was drawn, so how many is not known yet.
3. **If he likes it, the Church's own week** for the days left: Monday the angels, Tuesday the Forerunner, Thursday the Apostles, each with its icon. New words, so the clergy check reads them first.

## By eye (checkMock's list, answered)

- **From the app's own parts:** yes, the website's own page, top bar, store buttons, phone page and apps section. New: the first screen and the four doors.
- **Icons:** only the site's own arrow, search and menu. Plus stands where the top bar has it, and is promised to nobody.
- **Sample words:** the review and the ratings are stand-ins, and say so.
- **Words:** every line is one the site already has, but the main one, which changes "in one quiet place" to "in one app". It goes into the 21 catalogs with the build.
- **An older rule:** "no big lone figure" is older than his yes to the icon filling the screen, so his yes stands. The icon is the day's, whole, with its name.
- **"Slow depth"**, the icon drifting by a hair as the page is scrolled, is not in a still. It would stay still for a reader who asked for less motion.

## Checked

`checkMock` passes on the seven palettes: the first screen on a phone on January 25, January 17 and May 2, on a computer on January 25 and August 15, and the whole page on a phone. The whole page on a computer passes but for one thing that is today's: the two leaning phone pictures lean the same way in Arabic. By eye at 360 by 640, 390, 412, 768, 820, 1024, 1280 by 640, 1366 by 600, 1440 and 1920, in Light, in German and in Arabic (the new line is still in English there).

**Not checked:** a real phone, and how fast the icon arrives on a slow connection.

## For the build, after his yes

- **Speed first:** the icon is now the largest thing on the page. It is sent at the phone's own size, asked for ahead, and measured on a slow phone before it goes out.
- **The icons:** the ones above through `scripts/fetch-saint-heroes.mjs`, each recorded in `docs/licensing/SAINT_HEROES.md`, each read against `.claude/rules/content.md`. No picture on the page is on the list of works in Greece and Italy (`lib/marketing/heritagePictures.ts`), and a test keeps it so.
- **The day is the visitor's:** the server draws New York's, as the page does now, and the visitor's own takes its place.
- **After it is live:** two weeks of watching what Google sends, since the page's words change.

Size: medium. Hard: medium. Risk: it is the front door, so it goes out alone, with the old page one step away.

## To draw it again

`git apply held.patch` in a copy (`../README.md`), `node pictures.mjs <the copy>`, start the website, then `../shoot.mjs`.

# The player, one system (2.1): the study and the plan, for his yes

His word, 2026-12-12, with a picture of Agni Parthene on a computer: "I like the design overall, right? The actual
assets we use, the colors, the design, but unfortunately, I feel like we could do better on the UI sizing ... on
desktop on the website, um, it's actually not proportioned well, right? You can't actually see the incoming lyrics
that well. The top is super big. The bottom is also, I guess you could say, really big ... Usually, the play button
would be in the middle, but it's actually centered to the left ... And the share button just looks off ... we can
actually use Spotify's design ... Obviously have our own design. But like notice how Spotify has their structured
design. They have playlists and they have distinct category playlists. We need to create our own system that's
consistent throughout the whole thing, and it's repeatable insofar as the music player and the chant players ...
also for mobile, and we have to ensure the system that we have is smooth."

Nothing here is built. This is the study, the plan and, at the end, the drawing of the player (the shelves come after it); nothing ships before his yes.

## What stands now (purifyapp.net, 2026-12-12; the pictures beside this file)

Measured on Agni Parthene, Words open, nothing playing.

| | Laptop, 1366 by 768 (`now-chant-laptop.jpg`) | Phone, 390 by 844 (`now-chant-phone.jpg`) |
|---|---|---|
| Above the words | 430px of 768: the site's bar, the icon (200px), the name, the share button, the doors, the script switch | 400px of 844: the icon (334px, two fifths of the screen) with the name on it, the doors, the switch |
| The words | about 170px: two lines and a half before the player covers them | about 300px |
| The player at the foot | 122px tall, 544px wide | 122px tall |
| Play | 44px left of the player's middle: Repeat alone on the left, the volume and its slider on the right | 27px right of the player's middle: Repeat alone on the left, nothing on the right (this cell said "in the middle" until the drawing's walk measured it) |
| Share | a lone ringed circle under the name, unlike any other button on the page | in the bar at the top |

The chants home (`now-home-laptop.jpg`, `now-home-phone.jpg`) is one large chant of the day (300px wide on a computer,
alone in the middle of the window), its Play and "Words and history", then the languages as chips and the rows. The
library holds six chants today (Agni Parthene, the Paschal Canon, the Prayer Rope Anthem, Psalms 117 and 135, The
Terrifying Judgement), and 2.1 adds at least two with every update (the update minimum).

## The plan: one player for everything that plays

1. **One bar, the same everywhere.** Chants, the read-aloud of the Bible and the Fathers, and the ambience use one
   player bar with the same parts in the same places. It has three zones: what is playing (cover and name), the
   controls, and the extras. The two outer zones are always the same width, so Play stands at the exact middle on every
   screen. On a computer it is one slim bar across the foot of the window, about 72px, as music apps have it: the cover
   and name at the left, back 15, Play and forward 15 with the line and its times under them in the middle, and
   Repeat, the volume and Words at the right. On a phone: the line, then one row with Play in the middle, about 88px;
   Repeat and the rest go to a More button. *Why:* one place for the hand and the eye everywhere, Play where people
   look for it, and the words get the room the bar gives back.
2. **The chant page is Now Playing with its words.** On a computer: a compact head (the icon at about 88px beside the
   name, who sings it and one row of actions), then the doors, then the words filling the window down to the bar.
   That is about 380px of words at 1366 by 768, more than twice today's 170px, so the coming lines show. On a phone:
   the icon folds into a small head as the words begin, so the singing takes most of the screen. *Why:* the words are
   what a reader came to follow; the icon is already on the bar.
3. **Share is one of the head's actions.** Play, Share and More in one row, each the same quiet icon button, 44px to a
   finger. *Why:* the ringed circle alone under the name reads as something else; in the row it is plainly one more
   thing to do with this chant.
4. **The library in shelves.** The chant of the day stays first, smaller. Under it, a shelf for each kind, a row of
   covers with its name and Play all: the Mother of God, the Psalms, Pascha, Lent and the Judgement, prayer, and one
   per language. A shelf shows once it holds two chants, as the home's rule has it now. A shelf plays as a playlist:
   Play all starts its first chant, and the bar's next and previous go along the shelf. On a computer the shelves
   show more covers across; on a phone they scroll sideways. *Why:* a library that grows by two chants an update
   needs a shape that grows with it, and a reader finds a chant by what it is for.
5. **What stays as it is:** the colours, the covers and icons, the light that follows the sung word, the doors
   (Words, About, Versions), the switch between the script, its sound in Latin letters and both, and every way the
   app moves between pages.

The drawing follows the house's rules: built from the app's own components on the export, every name in the app's
sans (the sung words keep a face that has their letters: DM Sans has no Greek, Cyrillic or Arabic), no lone pills,
checkMock on the five palettes, phone first, each thing once on a screen.

## For his word

- The shelves to start with: the ones above, or his own list.
- A shelf plays straight through (next goes to the next chant on the shelf): yes or no.
- Then one drawing, phone and computer, each choice with its reason, for his yes. It takes an export and stills.

## Drawn (2026-12-12), for his yes

He said "draw the player" the same day, before answering the two questions above, so this drawing is the player
alone: a chant's page and its bar. The shelves come after his word on it.

Drawn from the app's own components on the export (`node scripts/gate/export.mjs`) and walked by
`scripts/mock-player-bar.mjs`: a phone at rest and singing, a computer at the head and with About read down.
checkMock passes on every scene with pixels on (contrast on the five palettes, 44px targets, rays, stripes, sparkle,
em dashes, mirroring), and the walk proves the computer's rules (2 and 3 below) and that what plays steps away
with the bar under a phone's keyboard (that check failed on a first version of the bar's code, which said it visible
of itself; the stylesheet's guards caught the same). On the About scene checkMock reads the bar alone: About is not
part of the drawing, and its sources' links are their line's height to a mouse by their own rule (44px to a finger,
`components/chants/ChantAbout.tsx`), on the website today, which checkMock excuses only for a link written inline.
The pictures are
`player-computer-before-after.jpg` and `player-phone-before-after.jpg`. The code is held in `held.patch` beside
this file; none of it is in the app until his yes.

| | Today | Drawn |
|---|---|---|
| Laptop, 1366 by 768: the words | about 170px | 405px |
| Laptop: the bar | 122px, floating 12px over the foot | 96px, across the foot |
| Laptop: Play against the bar's middle | 44px left | at the middle |
| Phone: the words | about 300px | 368px at rest, 418px singing |
| Phone: the bar | 122px | 109px |
| Phone: Play against the bar's middle | 27px right | at the middle |

The phone's "Today" is the website on a phone, and its drawing is the app, with the tab bar under the player: its
words are measured with less of the screen, not more.

Each choice, and why:

1. **One bar, three zones, Play at the exact middle.** What plays, the controls, the extras; the two outer zones
   are always one width, so Play stands in the middle on every screen. Repeat stands in the end zone on every
   screen, beside the volume on a computer. *Why:* his note, Play where the eye looks for it; and one system, the
   same parts in the same places on a phone and a computer.
2. **On a computer the bar runs across the window's foot, 96px.** At its start, what plays; in the middle the chant
   before, back 15, Play, forward 15 and the chant after, with the line and its two times under them; at its end
   Repeat and the volume. Its content stands between the site bar's own edges: the cover under the name Purify,
   the volume ending under Plus. *Why:* the floating panel and its margin cost the words their room, and the foot of
   the window is where a computer's player is looked for. Not the 72px the plan guessed: every control keeps its 44px.
3. **What plays, in the bar always (his choice B).** The first drawing showed the cover and name in the head and
   again in the bar; it was redrawn before it was sent so the bar took them up only once the head had gone up (A),
   for his rule of each thing once. His question, "are you sure its wrong?", and the two side by side (below)
   settled it: the bar always says what plays, as a music app's does, his one named exception to that rule. A
   screen reader hears it once, from the bar's own name. *Why:* one bar that looks the same wherever it plays; and
   with Words open the page is the screen and only the words scroll, so the head never goes up there and A's bar
   stood half empty where readers stay.
4. **A compact head on a computer.** The icon at 96px (was 200) beside the name; the name and the page's headings
   (About's too) are in the app's sans, as on the redrawn store and Calendar, while the words sung and About's prose
   keep their faces. Share is a quiet icon at the head's end, 44px, with no ring. Play is not in the head: the bar
   holds it. *Why:* "the top is super big", and the ringed circle alone under the name "just looks off".
5. **On a phone the icon folds.** It takes three tenths of the screen at rest (was two fifths) and folds to a quarter
   while it sings, in the house's motion (still under reduced motion). The bar is 109px: the line with its two times
   at its ends on one row, then the controls. *Why:* the coming lines; the icon is what the page is, so it stays,
   smaller.
6. **What stays as it is:** the colours, the covers and icons, the controls' marks, the doors (Words, About,
   Versions), the switch between the script, its sound in Latin letters and both, the light on the sung word, Share
   in the phone's top bar, and the chant before and after.

Two trades named:

- From 768 to 1023px (a tablet, or a narrow window on a computer) the bar is the phone's panel, centred, and the
  volume slider shows only from 1024px (it showed from 768). The device's own volume still works.
- The bar stays the chant column's last part, as today's panel is: a reader who scrolls the window itself to the
  site's footer sees the bar end the column above the footer, now as a band the window's width rather than a card.
  The other way, the bar fixed to the window's foot with the footer passing above it, is a larger change (the whole
  page keeps the bar's room) and is his choice if he wants it.

### His question: is the name twice wrong? A or B (2026-12-12)

His word on the drawing: "are you sure its wrong?", of the name said twice (rule 3). By his rule as written it is
twice: the name and icon in the head, and again in the bar. But with Words open the head never scrolls away, so in A
the bar's first zone stays empty on the screen readers use most, and the bar looks different on a chant's page from
everywhere else it will play. Every music app names what plays in its bar, its page's own head or not. So, for his
choice (`player-name-a-or-b.jpg`, both on the same export; B passes checkMock):

- **A, as drawn:** the name once, in the head; the bar takes it up only once the head has gone.
- **B, as Spotify does:** the bar always names what plays, a named exception to each thing once (the player's own
  label, not the page's content). It also takes the scroll watcher out of the held code.

The pick put to him: B. His choice, the same evening: "B".

### Built at his yes, with B (2026-12-12)

His "B" was taken as his yes to the player with B, and said so to him; the website waits for his word.

- `held.patch` applied, then B: the scroll watcher out, and on a computer the bar's first zone always drawn.
- The line comes first in the order a keyboard and a screen reader meet the bar, as a phone draws it and as the bar
  had it before; a computer places each zone by name, so the pictures do not change.
- The six tests that held the old bar rewritten to the new one, each to the same intent:
  `lib/chants/__tests__/chantPage.test.ts` (four), `lib/player/__tests__/volume.test.ts`,
  `lib/ui/__tests__/gateConfirmRun.test.ts`.
- New tests in `chantPage.test.ts`, "the player's bar, one system": the two outer zones one width on a phone and a
  computer; the computer's bar always says what plays, with nothing that hides it, heard once; its padding held to
  the site bar's 1240px and 2rem; the phone's fold and its stillness with motion reduced; Share's quiet 44px icon.
- His exception written into `CLAUDE.md`, under each thing once.
- Found in the build, before it went anywhere: on short phones (320 by 568, 360 by 640, 375 by 667) the chant's name
  ran into the top bar's buttons, by up to 69px, while it sang and, for a long name, at rest. The fold had been tuned
  on a 390 by 844 phone alone. Now on a phone the icon and the name share one cell: the name keeps its place on the
  icon's foot, and where the icon is too short to hold it below the buttons (a small phone, a long name, a larger
  text size), the cell grows and the name stands on the page's ground under the melt. At least 15px clear on every
  size measured, tall phones unchanged; on a short phone the icon does not fold, having no room to. Held by
  `chantPage.test.ts` and the walk, each failing on the first version.
- `scripts/mock-player-bar.mjs` checks B.
- Checked: typecheck and lint clean; the full suite, 17,355 passed and none failed; the export; the walk on it (a
  phone at rest and singing, three short phones at rest and singing, a computer at the head and with About read
  down): every check passed, checkMock on every scene.
- On the website from `dfaad1a4` (deployed 21:57 UTC), at his word ("yes push it to the website"). Checked on
  purifyapp.net: the bar 96px across a laptop's foot, Play 0px from its middle, the bar saying what plays, its edges
  0px from the site bar's, the name in DM Sans, and on a 360 by 640 phone the name 63px clear of the top bar's
  buttons. The apps take it with the next store build.
- Next: the library's shelves (his two answers under "For his word" are still open), and this bar for the read-aloud
  and the ambience.

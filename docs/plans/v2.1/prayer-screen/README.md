# The prayer in a screen of its own

**His word, December 28, 2026, 06:10 UTC, on Android 121:** "rather then making begin do a small scroll down. make a nice smooth animation when you click begin and it makes a dedicated pop up to start the prayer rather then a all in one page scroll screen", and "the begin should automatically lead you to the dedicated pop up to start the prayer rather then another "begin" screen".

**The drawing: `sheet.jpg`.** Waiting for his yes. No app code before it.

Drawn over build 121's own pages at his phone's measure (`draw.mjs`). `checkMock` passes with pixels on the page, the first line and the end, on every palette worn.

## What it is

One movement, half a second. The page sinks into the dark, its icon stays where it is, faint, and the prayer rises over it. As he prays on, the words go up over the icon and only the prayer is left. At the end the icon is there again.

## Each choice, and why

| The choice | Why |
|---|---|
| The page is one still screen: icon, name, one quiet line, Begin, Save, Share, About, Pray with | It has one thing to do. Nothing on it moves from where it stands today; only the prayer's words leave it |
| The icon now reaches the top of the screen | On 121 it begins 34 px down, with a dark strip behind the clock. A fault, met on the way |
| The prayer rises with a soft edge, no corners, no line | The icon already melts into the dark at its foot. The same dark goes on up, so it reads as one movement, not a window put on top |
| The first line stops in the middle, lit, and stays there | His word on build 97, the middle of the screen. Nothing jumps when the movement ends |
| The icon stays faint over the first words, then the words cover it | He begins before the icon. Without it the upper half of the screen stood empty. It is never behind a word |
| From Today, Today goes into the dark first, then the icon comes | Never one picture through another |
| The bar: a way out, the name small, the chant's mark | The player's own arrow in the player's own place. The mark is there also while nothing plays: from Today he never passes Pray with, so it is his only door to a chant |
| The lit line is plain white, with no glow, and no light stands behind the words | His rule of December 26 |
| Titles, labels and the end in DM Sans; the prayer's words in the letters the reader chose | His rule on fonts. The prayer's letters are the reader's own setting |
| The end: the icon again, the candle, "Glory to God", Done | A candle before the icon. The bar has gone, so there is one way out |
| Done stands where Begin stood, quiet | The thumb finds it where it began. It never shines like a thing to buy |
| Sources wait at the foot of the end, closed | His word of December 2: only for who asks |

No count, no bar of progress, no "continue", no place kept.

## Where it is better than what was asked, or other

- The icon does not go away wholly at the first line. It goes as the prayer goes on, and it comes back at the end.
- The chant's mark stands always, not only while one plays.
- The daily question "Pray with chant?" stays on the page and never comes over the prayer.

## Closing

The arrow, a pull down from the top of the prayer, or the phone's Back: the same movement the other way, back to where he was. Today never left, so it stands as he left it.

## Elsewhere

| Where | What it is |
|---|---|
| Tablet | The whole screen, the words in a column in the middle, the same movement |
| Computer | The whole window. Space begins, Space moves on, Shift and Space goes back, Escape closes |
| Arabic | The arrow on the right, the chant on the left. The movement is up and down, so it is the same |
| Light and the light looks | The palette's own ground, not a dark island as the player: the icon sinks into the light |
| Larger letters | The words wrap and the lit line stays in the middle. If the page no longer fits, it scrolls |
| A short phone | The icon gives its height, so Begin and Pray with stay on the screen |
| Less motion | A plain fade, every line at full strength |
| No network | All of it is in the app. Only a chant that is not saved needs a signal |

**Not drawn yet:** all of this table. Each is looked at while it is built, and he sees any that comes out worse.

## How it will be built

- One new screen, `components/prayers/screen/`, over whatever page is there, as the player is. It holds the reader's own parts as they are today (`PrayerStep`, `CommemorationStep`, `RuleEnd`): one reading of the prayer, not a second one.
- The movement is one number that moves two layers, on the app's own curve and time (`--ease-house`, `--duration-slow`). A finger moves the same number.
- On a prayer's page the words stay in the page, closed and unseen, so a search engine reads them and the tap only moves them.
- From Today and Prayers the words come from `lib/prayers/library.ts`, which the app already carries for a reader's own rule. No second copy.
- A tap on a prayer's name or picture still opens its page. A link, a notification and the widget open what they open today.
- One switch, `PRAYER_SCREEN`. Off, the page of today stands whole. Both ways have their tests.

**Size:** medium to large. **Hardest:** the lit line and the count of what is prayed read the page's scroll today, and must read the screen's own. **Risk:** it touches the most used screen three days before the release. The switch is the answer: not proven by December 29, 12:00 UTC, 2.1 goes with it off.

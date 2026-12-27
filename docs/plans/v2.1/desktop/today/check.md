# The checker's word: Today's first screen, "The hour"

**May this go up: yes.**

Written December 27, 2026, 15:54 UTC, by a fresh checker under Updates, who built none of it and mended nothing.

- **What the yes is for:** `today.patch`, blob `038f26505e53a67953ce76cb7110b37efca1352c`. It stays good while that file stays the same. It lies plainly on round 2 alone; it needs nothing of the Bible's page, Theology or Job.
- **`greeting.patch`, laid after it** (points 1 and 2 below), blob `4069aa66`, 16:20 UTC: **no, until one line more.** Its names and lines are right, but on every great feast's day the empty place for the name adds a blank line under the feast's name: 30 points on a phone, 45 on a computer. The next is Theophany, January 6. Its builder has the line, `.tf-who:empty { display: none; }`, tried here on the built page. The yes above does not wait for it.
- **Trees walked:** `321999f0`, then `6f429bfd` and `c6346f2d` as the mends came, and at the end the one that would go up, `518fd744128693430368bd85e10e550fec9db883`. Beside them round 2 without this patch, `5a87742f`. All built and served here, each on the day in question, on a made-up database with made-up readers.
- **Three faults found on the way, all mended by the builder and seen right here:** a name day said to the next person on the device after a sign-out; the old hour or yesterday's feast left standing when the clock turned while the page woke; a page kept for a reader without a signal that said the feast and "Good morning" at once.

| What | How | Seen | |
|---|---|---|---|
| **The free week** | December 28 to January 3, both sites side by side, at 390 and 1440: a guest, a reader in the free week, a paying member, a gift waiting, a first week, a first week with Plus | "Your free Plus ends on January 2", its line, "Keep Plus" and "Not now" on December 31 and January 1: the same words, size and place. The gift's box: the same. The first week's card: the same words and height, 22 points higher on a phone and 17 on a computer. Every way to Plus is there, as many as before | Yes |
| The final tree | December 31 and January 1 again on `518fd744` | The same: every word, window and way to Plus as on round 2, on both days, for all six | Yes |
| **The first paint** | The page read when the script had written and again when React had: New York, Kiritimati, twelve hours behind, Dubai, Arabic, the Old Calendar, signed in, no name, storage refused, less motion, Light, the headers enforced | The same words in the same places, no warning from React, nothing moves on a phone. On a slow phone the first screen is whole after 3.5 to 3.9 s, round 2's after 7.7 to 8.1 s | Yes |
| The hour turning | 03:59, 11:59, 16:59 with the morning prayed, midnight, the end of Theophany; also a page left open, asleep for five days, and a frozen tab | The new hour or day, whole, and nothing left of the old | Yes |
| No signal | The site's own cache: kept on January 4, opened on January 5, 6, 7 and 19; four readers, both calendars | One thing each day, and the right one | Yes |
| A wrong clock, no script | Clocks at 2019 and 2041; scripts off | The date, greeting and prayer at once, the rest as the page wakes. Without scripts the page is blank under its bar, as on round 2 | Yes |
| Sessions and names | A session a year old; names in Arabic, very long, empty, and written as code | "Good morning." without a name, or the name as plain text. Nothing runs | Yes |
| A name day | The first and second opening, then a real sign-out, a guest, the next reader | Said to its own reader alone | Yes |
| A reader's own words in the page's source | A signed-in page beside a guest's | None: they come from the device alone | Yes |
| The site's headers | Enforced, and as they are | The script runs with its nonce and breaks no rule. The one report is older (`eval` in one chunk, on every page) | Yes |
| **What is true of the day** | Thirteen days, New and Old Calendar, against `/calendar` | The saint, the feast, the fast, the Epistle and the Gospel: the same in all 26 | Yes |
| The icons are ours to show | Each looked at beside its record in `docs/licensing/` | The Nativity, the Resurrection and the Dormition are the shop's own works, Pentecost is history's, all in the public domain. The monk and the church are the house's own | Yes |
| As drawn | The morning, the evening and a feast beside the drawing, 390 and 1440 | The same | Yes |
| Widths | 320, 360, 390, 768, 1024, 1440, 1920 | Nothing cut, nothing off the page. On a feast's icon: 3 and 4 below | Yes |
| Finger, mouse, keys | Every control; the keys alone, 16 stops on a phone and 26 on a computer; Back | 43 points high and more, each opens what it says; the order the eye reads, always with its mark; Back lands at the same height | Yes |
| 21 languages | 320, 360, 1440 for all; 390, 768, 1024, 1920 for the longest and for Arabic and Urdu; letters at 1.15 and 1.3 | Nothing cut, nothing missing, from the right in Arabic and Urdu | Yes |
| The seven palettes | The contrast of every word, measured on the picture of the page | The lowest on a phone: 5.6 in Light, 7.3 to 10.6 in the others. On a computer 5.3 and more. On the icons 4 and 5 below | Yes |
| Weight, first visit | The network's own count | The page itself from 23.5 to 28.5 KB, 2 KB of it the small script; scripts 6 KB more, styles 1 KB more, pictures 22 to 25 KB more | Yes |
| Nothing moves as it opens | The browser's own measure | 0 on a phone; 0.001 on a computer, where it was 0.04 | Yes |
| Who else uses what it changes | Prayers, The Hours, a reader's own rule, Account and search, at 01:00, 10:00 and 18:00, on both sites | Word for word the same, but for the one meant: before four in the morning a reader's own rule opens on the Evening, as Today does. The two letters it touches change in their comments alone | Yes |
| The tests hold it | 44 breaks in 19 files | 42 turn red, each for its own reason. One changed nothing a reader sees (a second lock: a great feast's day holds no saint's row); the other is 6 below | Yes |

## Small, and none of it holds the page

All but 2 and 5 are written down by the builder for the version after 2.1. **1 and 2 stand in the page's largest letters: worth sending along if anything else still moves before the push.** 2 is one line of CSS that I have tried, so my yes covers it too, if nothing else changes. 1 touches the script and the page alike, and wants its test and a short look first.

1. **A priest is greeted "Good morning, Fr.."** The greeting takes the name's first word (`lib/today/useFirstName.ts`, and the script in `lib/today/firstPaint.ts`). Round 2 does it too, but in small letters. A word that ends in a full stop wants the next one with it.
2. **"Good" stands alone on its line** for a name of three or four letters ("Good / morning, Nina."), on a computer from 1280 and on a phone of 320, because the title balances its lines (`.tf-title`, `components/today/first-screen.css`). Balance is right for a feast's long name alone (`[data-long]`). Tried on the built page in all 21 languages at seven widths: with plain breaks nothing runs over, and the first word is alone only where the two do not fit at all.
3. **The Dormition's icon loses Christ's face at the top edge** from 768 wide and on a turned phone; Pascha loses it on a turned phone alone (`FEAST_PICTURES`, `lib/today/firstScreen.ts`: a focus near `50% 4%`).
4. **The bar has no ground on a bright icon** between 640 and 1023 and on a turned phone: 1.2 on the Dormition, 1.7 on Pentecost, where 4.5 is the measure.
5. "Shop" in the bar on the Nativity's icon in Candlelight, on a computer: 4.4.
6. **No unit test holds React's half of the turning hour** (`if (said !== at) onTurned(true);`, `components/today/FirstScreen.tsx`): only `checks/turn.mjs` does.

3, 4 and 5 show only on a great feast that has an icon: not before Pascha, May 2, 2027. What the page no longer says on its first screen stands in its README, and I found nothing beyond that list.

**Older than this patch and not its doing:** a sign-in cookie with a broken percent sign takes every page down, not Today alone, on both sites (`lib/supabase/localSession.ts`, `decodeURIComponent`). Theophany says it is a fast on a Wednesday or a Friday, as on January 6, 2027, on both sites: doctrine, already written down for Edgar and the clergy check.

## Not run

- Types, lint, the whole suite, the website's gate and the apps' export on the final tree: the Overseer's and the builder's. I ran the test files of the guards I broke, and `tablet-shell` and `mobile-shell` in a browser (two of the phone's tests are red, and red on round 2 as well).
- The apps' Today tab, which wears the same screen: read in the code, not opened.
- The streak's sheet before four in the morning: its link follows the same hour; read, not pressed.
- A real phone, Safari, Firefox, a screen reader, the browser's own back and forward cache, and the live site. All of the above is Chromium.

The walks themselves are kept in `check-walks/`.

## Pictures

`check-beside-the-drawing.jpg` (drawing, then built; morning over evening), `check-feast-beside-the-drawing.jpg`, `check-widths.jpg` (390, 768, 1024, 1920), `check-free-week-phone.jpg` and `check-free-week-computer.jpg` (round 2, then this), `check-georgian-arabic-urdu.jpg`, `check-palettes.jpg`, `check-feast-icons.jpg` (3 and 4 above).

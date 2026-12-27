# The two bars at a phone's larger letters

Android multiplies every size of letters by what the reader chose in the phone's settings, one a script sets too. The tab bar and the top bar's title work their size out from what is drawn, so it was multiplied twice and the word no longer fitted. `lib/ui/phoneLetters.ts` reads the factor, and what is set is divided by it. The largest size is the reader's own, the smallest is as before: 10 and 13.5 as drawn.

Two more things, at every size: a title that whole pixels would leave cut is measured again to a fraction, and the lit tab's word, bolder than when the row was measured, may take half the space kept between two words.

| File | What it is |
|---|---|
| `bars.patch` | Over the branch, for 2.1 |
| `bars.round.patch` | The same over the end of round 2 |
| `measure.mjs` | The measuring: the app's export opened as the shell opens it, letters made larger as Android does, by a reader with a streak and without Plus. It is Chromium, no real phone |

All 21 languages on the five tabs, 105 titles at each width:

| Letters | Wide | Titles cut, before | After | Languages whose tab bar was cut or touched, before | After |
|---|---|---|---|---|---|
| 1 | 360, 390, 412 | 24, 6, 1 | 24, 5, 0 | 4, 1, 0 | 0, 0, 0 |
| 1.15 | 360 | 53 | 28 | 13 | 0 |
| 1.15 | 390 | 31 | 7 | 4 | 0 |
| 1.15 | 412 | 17 | 1 | 1 | 0 |
| 1.3 | 360 | 60 | 31 | 15 | 0 |
| 1.3 | 390 | 44 | 10 | 14 | 0 |
| 1.3 | 412 | 24 | 1 | 7 | 0 |

At normal letters 307 of 315 readings are the same, number for number. The other eight: the lit word is whole now in es, hu, ka and ro at 360 and in el at 390, Prayers is whole in ar at 390 and in fil at 412, and Prayers in ka at 390 is a quarter pixel smaller. Every title still cut is on Bible or Prayers and stands at its smallest already: the room is short there, beside the round i, the flame, the pill, search and the bell. At 390 those are Bible in ar and tr and Prayers in el, fil and hu; at 1.15 also Prayers in es and ka, at 1.3 also in it, ro and ru. At 412, with larger letters, Bible in ar.

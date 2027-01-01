# Feasts and fasts: the words, for his priest (N55)

Admin, January 1, 2027. Ven said Yes to a switch of its own for these (15:54 UTC), and his priest sees the words first. Nothing here is built.

A reader turns it on, or never hears of it. Then the phone says **seventeen short things in a year**, never two in one day, **at six in the evening on the day before**, by the calendar that reader keeps. A tap opens that day in the calendar.

## The seventeen

| | On the phone | Under it | New Calendar | Old Calendar |
|---|---|---|---|---|
| 1 | **Great Lent** | It begins tomorrow. The rule for it is in the calendar. | March 15 | March 15 |
| 2 | **The Apostles' Fast** | The same | June 28 | June 28 |
| 3 | **The Dormition Fast** | The same | August 1 | August 14 |
| 4 | **The Nativity Fast** | The same | November 15 | November 28 |
| 5 | **The Nativity of the Theotokos** | The Church keeps it tomorrow. | September 8 | September 21 |
| 6 | **The Exaltation of the Holy Cross** | The same | September 14 | September 27 |
| 7 | **The Entry of the Theotokos into the Temple** | The same | November 21 | December 4 |
| 8 | **The Nativity of our Lord Jesus Christ** | The same | December 25 | January 7 |
| 9 | **The Theophany of our Lord** | The same | January 6 | January 19 |
| 10 | **The Meeting of our Lord in the Temple** | The same | February 2 | February 15 |
| 11 | **The Annunciation of the Theotokos** | The same | March 25 | April 7 |
| 12 | **Palm Sunday, the Entry of our Lord into Jerusalem** | The same | April 25 | April 25 |
| 13 | **Pascha, the Feast of Feasts** | The Church keeps it this night. | May 2 | May 2 |
| 14 | **The Ascension of our Lord** | The Church keeps it tomorrow. | June 10 | June 10 |
| 15 | **Pentecost** | The same | June 20 | June 20 |
| 16 | **The Transfiguration of our Lord** | The same | August 6 | August 19 |
| 17 | **The Dormition of the Theotokos** | The same | August 15 | August 28 |

The days are 2027's, from the app's own calendar, and the phone speaks the evening before each. 2028 has the same seventeen.

## Three questions for him

1. **Is each name right as it stands?** They are short, because a phone shows about sixty letters. The calendar behind them keeps the full ones.
2. **May a feast be told the evening before, like a fast?** I recommend yes. In the Church the day begins in the evening, and a reader can still plan to be at the Liturgy. Told on the morning itself, it comes too late for most.
3. **Are these the right seventeen?** They are the four fasts, the twelve great feasts and Pascha. The fasts of one day (the Eve of Theophany, the Beheading of the Forerunner) are not among them.

## Worth knowing

- **Our own bar keeps every saint's name off a lock screen,** since a name can say whom a reader prays to (`CONTRIBUTING.md`, "Reminders and streaks", 5). A feast is the Church's day, the same for everybody who asked, and says no more of a reader than "Morning prayer" does. So I would name them. A bare "A feast is kept today" makes a reader ask which one.
- **June 28, 2027:** on the New Calendar the Apostles' Fast is one day long this year, since Pascha is late. In some years there is none, and then the phone says sixteen.
- **Where two feasts meet on one day,** as the Annunciation and Palm Sunday can, one notice comes with both names. That is next in 2029, and for Finland alone.
- **Finland** keeps the Western Pascha: for a reader of that Church, Great Lent begins on February 8, and Pascha is March 28.

## How it would be built, and what it asks of Ven

**It depends on the phone.** Which day it is hangs on the reader's calendar, and that is kept on the device alone. The privacy page says so: "Your calendar style stays on this device."

| | The phone says it by itself | Our server sends it |
|---|---|---|
| A new column | None | One on each of two tables: `feasts-and-fasts.sql`, his typed yes |
| The privacy page | Nothing changes | That sentence, in English and in German, his typed yes |
| An account, a signal | Neither is needed | Both |
| On the website | Not there: a browser cannot remind by itself | There too |

**I recommend the first** (`the-phone-reminds.md`): the promise stays whole, and no data changes. So the SQL waits, and is asked only if he says No to the phone.

If our server sends it, the sentence would read:

- **English.** "Your calendar style stays on this device, unless you turn on Feasts and fasts: then we keep which calendar you follow, and nothing else of it, to tell you on the right day."
- **German.** "Dein Kalenderstil bleibt auf diesem Gerät, außer du schaltest Feste und Fasten ein: dann behalten wir, welchem Kalender du folgst, und sonst nichts davon, damit wir es dir am richtigen Tag sagen."

**After his priest's word:** the seventeen names and three lines in the other 20 languages, each from the Church's own name for the day in that language. Small work, low risk.

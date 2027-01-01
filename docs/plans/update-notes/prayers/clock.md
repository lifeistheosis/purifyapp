# One clock for the prayers

Ven's Yes of January 1, 2027 (`../asks.md`, `one-clock`). The change is whole and tested, as `one-clock.patch`. It is not on the branch's code: the chat of the fixes puts it on.

**The rule.** Morning prayers from 4:00, Midday prayers from 11:00, Evening prayers from 17:00 until 4:00. It stands in one file, `lib/prayers/ruleForHour.ts`, and every screen asks that file. A reader with a rule of their own is given it first: its morning until 17:00, its evening after. Such a rule has no midday.

![Today at 12:30, before and after](clock.jpg)

## Before and after, by the hour

Measured: each screen drawn at all 24 hours, in today's code and with the change. In bold, what changes.

| From | Today's Begin, and the streak's Pray | Prayers, and Today's list of the day | Both widgets |
|---|---|---|---|
| 4:00 | Morning | Upon waking, now **Morning** | Morning |
| 7:00 | Morning | Morning | Morning |
| 11:00 | Morning, now **Midday** | Midday | Morning, now **Midday** |
| 17:00 | Evening | Evening | Evening |
| 21:00 | Evening | Small Compline, now **Evening** | Evening |
| 0:00 | Evening | Small Compline, now **Evening** | Morning, now **Evening** |

## From 11:00 to 17:00, screen by screen

| Screen | What changes |
|---|---|
| Today, on the website and in the apps | Begin opens the Midday prayers, 5 minutes. It opened the Morning prayers, 8 minutes. The picture stays, and so does "Good morning" until noon |
| The rows under it, in the apps | Whoever has not said the Morning prayers finds them first. Once said, they stand last, with "Prayed today" |
| The website's list of the day, on a computer | The prayer behind Begin leaves the list. That is Midday now, and Morning is back in it |
| Today's prayer, the apps' page behind Prayers | It names the Midday prayers |
| The streak's Pray | It opens the Midday prayers |
| Prayers | Nothing. It said Midday already |
| The widgets | They name the Midday prayers, 5 minutes, and once these are said, "Evening prayers at 5 PM". Before 11:00, once the morning is said, the line is now "Midday prayers at 11 AM" |
| The two reminders | Nothing |

## At the other hours

- **Prayers, from 4:00 to 7:00 and from 21:00 to 4:00.** On a phone this card holds one prayer, so Upon waking and Small Compline stand there no more. Upon waking stays in the prayer book, Small Compline among the Hours. On a computer both follow in the same row.
- **The widgets, from midnight to 4:00,** say Evening prayers. They said Morning prayers while Today said Evening.

## A rule of one's own

Until now Today and Prayers alone knew it, and both stay as they are: on Today it stands behind Begin, on Prayers at the head of the page, and "Pray now" under it names the hour's prayer. Now the streak's Pray opens it too, and both widgets name it: its words, its minutes, "Prayed today" and the tap. A reminder opens it in the apps and in the bell's list. **One exception:** the browser's own notification opens the prayer it names, since it cannot read the rule.

## An app already in a reader's hands

**Nothing changes until it is updated.** 1.9 and 2.0 keep the clock they were built with: on Today, the streak and the widget Morning from midnight to 17:00 and Evening after; on Prayers the old parts of the day. They fetch no hour from the website, and no address, file or notification changes under them.

**After the update, until the app is opened once,** the widget says Morning until 17:00 as before. The old app left it no word for midday, and the card keeps the reader's language.

## What it costs

- **The Midday prayers are in English only.** The other two are in German as well. So at noon a German reader's Begin opens an English page, where it opened a German one; Prayers did so already. I recommend the change all the same. The cure is a German text, read by the priest who reads the other three (N82).
- **A shorter prayer at noon,** for whoever prays what Begin offers. The Morning prayers stand one row under it in the apps, and in the day's list on the website.

**Left as they are:** the Hours and Search's line of the hour, which are the Church's own; the shortcut "Morning prayers" on the app's icon; the picture behind the verse on its widget, which turns at 17:00.

Small things: the Midday prayers now count in the fourteen dots of Today's prayer, as the other two do. A prayer said at 22:00 is not "Prayed today" after midnight, as now. In five languages the widget's name for a prayer becomes Today's own (Filipino, Indonesian, Nepali, Portuguese, Romanian).

## For whoever puts it on the branch

- `git apply docs/plans/update-notes/prayers/one-clock.patch`. It lies clean on the branch of January 1, 20:06 UTC (`2f18bb21a`), and the whole suite, the types and lint pass there.
- **Made anew that hour.** Two import lines had moved under it, in `components/native/NativeBridge.tsx` and `components/prayers/TodayHourRule.tsx`. What it changes is the same, line for line. The live website's tree (`74e1dd3ae`) has the older lines still, and there its first making lies clean: `git show b5c7468fd:docs/plans/update-notes/prayers/one-clock.patch`.
- **It was tried with the 29 waiting patches that fit the branch today,** before and after each: no conflict. The one design changes `components/today/FirstScreen.tsx` and `lib/today/firstPaint.ts` too, and the reminders' `held.patch` changes `lib/notifications/sources.ts`. Whichever comes second goes on with `git apply -3`.
- **Three words in each of the 21 catalogs,** in the same patch.
- **The widgets are the phone's own code,** so they need a new pair of app builds. The website can take the patch before that.

## How it was proved

| | |
|---|---|
| `lib/prayers/__tests__/oneClock.test.ts`, new | 46 checks. It draws Today, its rows, Prayers on a phone and on a computer and the day's list, and asks the streak, both widgets and the reminders, at all 24 hours, for four readers. Each place was then broken on purpose, 18 times, and the test noticed each |
| The whole suite | 20,228 tests. Types and lint are clean |
| The website | It builds. Today and Prayers were opened in a browser at seven hours, on a phone and a computer, with and without a rule of one's own: 56 pages, no error |
| The app's own pages | They build, within their size. Today and Prayers opened in them at five hours, with and without a rule of one's own: the same answers |
| Android's widget | Compiled with stand-ins for Android's own classes, and run at all 24 hours for five kinds of phone, and on the two days when the clocks change |
| The apps in readers' hands | `scripts/apps-compat.mjs`: the website still serves 1.9 and 2.0, and the answer is the same with and without this change |

**Not done:** the iPhone's widget was not compiled, since Swift needs Apple's own tools; the iPhone build does that. The test holds its hours. No phone has shown either widget, so the build's own test looks at both at 11:00, at 17:00 and after midnight.

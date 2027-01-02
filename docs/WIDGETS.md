# Purify's home screen widgets

Written 2026-10-14 for 1.6, and anew on 2027-01-02, when Ven asked for
"revamped home screen widgets" (note 71, 2.1). Android's are drawn on the 2.1
design (`docs/plans/update-notes/system/system.md`), in the look the reader
wears; the iPhone's follow. This file is the contract between the three parts
that build them: the data the build bakes, what the app hands the widgets,
and the widgets on each phone.

## The families

Seven from 1.6, and Remember the verse from 1.9.

A family is one entry in the phone's widget picker. Its variants are chosen
when it is placed (Android: a small configure screen; iPhone: Edit Widget).

| Family | Variants | Tap opens |
|---|---|---|
| Verse | Minimal (default), With a picture | The verse in the Bible |
| Today | Saint and fast (default), The week, Rotating | The Calendar |
| Pray now | one: the prayer of the hour, by the app's one clock (lib/prayers/ruleForHour.ts): morning from 4:00, midday from 11:00, evening from 17:00 until 4:00 | The prayer, ready to begin |
| Streak | Number (default), Ring | Today |
| Countdown | Next fast (default), Next feast, Next Purify update | The Calendar (the update: What's New) |
| My saint | one: the reader's patron saint | That saint's page |
| Prayer corner (`mosaic` in the code) | The season (default), The cross, The lampada | Today |
| Remember the verse (1.9) | one: the day's saved verse at its step | Today, where the card checks the words |

Rules that hold for every one:

- The reader's own look: the eleven color roles of `lib/looks/roles.json`, each
  by its one job, handed over by the app (`look`, below). A widget stands on
  what a sheet stands on in that look. Red for the streak, a fast day and the
  update's last days alone. Never gold or yellow.
- The app's own letters (DM Sans). An icon is never toned, cut across a face or
  written on; a drawing (`public/art/*.v2.webp`) wears the look and melts into
  the card under the words.
- Every word comes from the app: the day's saint and fast from our calendar,
  the verse from the Verse of the Day, the labels in the app's language.
  Nothing is made up on the phone.
- No date arithmetic about the Church's calendar in Java or Swift. The build
  bakes each civil day's answers, in both reckonings; a widget looks up
  today's key and picks a side (lib/widget/dayTable.ts says why).
- Saint names stay English in every language, as in the app.
- No digital prayer rope, no counter widget (banned 2026-10-10).
- Icons: only those with cleared rights (`rightsCleared` in the data). The
  rest fall back to the text version.
- A card too small for everything drops its least line first. No word is cut
  and none ends in dots. A number is made smaller until it stands
  (`WidgetPen.figure`), and never has dots either.
- An icon's frame is never narrower than four to five, whatever the card's
  shape: where a card is tall and narrow the frame stands lower, and the words
  have what is left. A picture wider than it is tall keeps its whole width.
- Larger letters on the phone make nothing on a card smaller, and leave out
  nothing. Before a face is drawn it is tried at the reader's letter size and
  at smaller ones, and wears the largest at which every word is there and none
  is smaller than at ordinary letters (`WidgetPen.roomFor`).
- In the week's list a long name takes the room that shorter ones leave, so a
  feast is never the line without a name.

## 1. What the build bakes: `widget-day-table.json`, version 3

`scripts/emit-widget-data.mjs` writes `public/widget-day-table.json`, which
lands in the app bundle (Android reads it from the APK's assets; the iPhone
extension carries its own copy). It holds 400 civil days from yesterday:

```ts
type WidgetDayTable = {
  version: 3;
  from: string;                         // first civil date, YYYY-MM-DD
  days: Record<string, {
    new: WidgetDay;                     // a New Calendar reader's day
    old: WidgetDay;                     // an Old Calendar reader's day
    verse?: {                           // the Verse of the Day
      text: string;
      ref: string;
      href: string;
      machine?: Record<string, { text: string; ref: string; note: string }>;  // TEMPORARY, below
    };
  }>;
};

type WidgetDay = {
  saint: string;                        // the lead commemoration
  note?: string;                        // its one line, e.g. "†303"
  fastLabel: string;                    // "Wednesday fast", "No fast"
  fastKind: FastKind;                   // "normal" or "fast-free" when there is no fast
  fastRule: FastRuleId;                 // the badge in the app's language: labels["fast." + fastRule]
  icon?: string;                        // the saint's or the feast's icon in the bundle, "public/..."
  from?: number;                        // how much of the file's height to leave out at its head
  season?: { theme: Theme; title: string; line: string; icon?: string; from?: number };
  nextFast?: { name: string; date: string; days: number };
  nextFeast?: { name: string; date: string; days: number; icon?: string; from?: number };
};

type Theme = "pascha" | "nativity" | "theophany" | "dormition" | "lent";
```

The icons (2.1) are files the app already carries, each with its rights settled
(`lib/widget/pictures.ts`); `from` leaves out the empty headroom of the two
icons cut for Today's first screen. Old builds ignore both fields.

`verse.machine` is TEMPORARY (lib/today/machineVerse.ts, from 1.7.1): the day's
verse machine-translated into a language that has no Bible in the app yet,
keyed by language code, with its reference in that language and already in
capitals by that language's rules ("LUKA 4:22"), and `note`, the shortest
honest form of its label ("Makine çevirisi", machine translation). A widget
shows it in place of the English only when the reader's language (the label
`language`, section 2) has an entry with both `text` and `note`, and then
always with the note on a line of its own under the reference. The tap still
opens the English verse in the Bible. Every other reader's widget is as it
was. It goes when the language has a public-domain Bible of its own.

`days` in nextFast and nextFeast is counted by the build from that civil day,
so a widget never subtracts dates. `season` is set only on the days a season
widget turns itself on: Pascha to the eve of the Ascension ("Christ is
risen!" / "Truly He is risen!"), the Nativity to the eve of Theophany
("Christ is born!" / "Glorify Him!"), Theophany to its leave-taking, the
Dormition to its leave-taking, and Great Lent ("Great Lent" / "Day 12 of
40"), each in the reader's reckoning. On other days the Season variant shows
the cross. A season without an icon of its own shows a drawing that stands for
it.

## 2. What the app hands the widgets

The app writes these when they change, and asks every widget to redraw.
Android: SharedPreferences `PurifyWidget`, through the `WidgetBridge` plugin.
iPhone: the App Group's UserDefaults, same keys, through the same plugin name.

The plugin has one method on both phones, `update({ entries })`, where
`entries` maps some of the keys below to string values (JSON already
stringified). It stores only these eight keys, ignores any other, and then
redraws every placed widget. The app's side is `lib/widget/bridge.ts`; it
never calls the plugin on the website and never sends a value that has not
changed since the last call.

| Key | Value | Written when |
|---|---|---|
| `calendarStyle` | `"new"` or `"old"` | the reader's calendar setting changes, and on every open |
| `labels` | JSON object of label strings (below), in the app's language | the language changes, and on every open |
| `look` | JSON `{ family: "dark" or "light", ground: "page" or "card", page, card, fill, line, ink, quiet, accent, on, red, green }`, each a color as `#rrggbb` (from 2.1) | another look is put on, and on every open |
| `streak` | JSON `{ count, keptToday, week: boolean[7], on: "YYYY-MM-DD", flame }`, `flame` being the flame the app draws at this count (`lib/streak/flames.ts`; from 2.1) | the streak changes, and on every open |
| `prayed` | JSON `{ morning, midday, evening }`, each `"YYYY-MM-DD"` or null: the day what stands at those hours was last said, the day's prayer or the reader's own rule in its place | a prayer is finished, or the reader's own rule changes |
| `patron` | JSON `{ slug, name, nameDay: "YYYY-MM-DD", nameDayAfter: "YYYY-MM-DD", icon: "public/..." or null }` or absent | the reader's patron saint is saved in the app, and on every open |
| `update` | JSON `{ name, version, date: "YYYY-MM-DD" or null }` | on every open (from the packs when they carry one) |
| `remember` | JSON `{ none: true }`, or `{ days: { "YYYY-MM-DD": { ref, step, words, line } or { ref, words, line, done: true } } }` | a verse is saved or taken off the bookmarks, Remember the verse is answered, and on every open (from 1.9) |

A value a widget cannot read is treated as absent, and every widget has an
honest absent state ("Open Purify to see your streak", "Choose your saint in
Purify").

`patron.nameDay` is the next name day on the reader's calendar, today on the
day itself, and `nameDayAfter` the one after it, both worked out by the app
(lib/widget/state.ts). A widget drawn at midnight after the name day, with the
app not opened since, counts to `nameDayAfter` instead of asking for the app
(note 85 of build 86; the Android widget does, the iPhone's still shows no
count on those days). The app asks the server for the patron on every open
and hands over a patron saved in the app the moment it is saved
(lib/profile/patronEvent.ts); a 401 while the app still holds a session
leaves the widget's saint as it is, because only a sign-out the app has seen
means there is no saint to show.

`remember` (1.9) is Remember the verse, worked out by the app for the next
seven civil days (lib/widget/remember.ts), since a widget cannot run the
schedule: each day's verse at its step, as the card on Today asks it. `ref`
is the reference with its book in the app's language; `step` is 1 (its longer
words blank), 2 (each word as its first letter) or 3 (said from memory);
`words` is the verse as the widget writes it, blanks as runs of "_", or null
at the third step or when the verse's words were never fetched; `line` is the
card's own line for the step. On the day a verse is answered the face is that
verse whole, `done`, with `line` saying when it comes back. A day with nothing
due has no face, and neither has a day past the seven: the widget then says to
open Purify. `{ none: true }` means no verse is saved. The words are checked
on the card, so a tap opens Today. A phone with a build from before 1.9 drops
the key.

`labels` keys, all optional, English when missing. Every value is a plain
string the widget sets as it is, already in the app's language and already
filled in, so a widget never formats a sentence:

- Faces: `verseOfTheDay`, `todayInTheChurch`, `thisWeek`, `today`, `noFast`,
  `morning`, `midday`, `evening`, `morningPrayers`, `middayPrayers`,
  `eveningPrayers`, `morningMinutes` ("8 min"), `middayMinutes`,
  `eveningMinutes`, `prayedToday`, `afterMorning` ("Midday prayers at 11
  am"), `afterMidday` ("Evening prayers at 5 pm"), `afterEvening` ("Morning
  prayers tomorrow"), `dayStreak`, `keepIt` ("Pray or read today to keep
  it."), `keptToday`, `coming`, `days`, `day` (after the number one only), `forms`,
  `daysForms` and `nameDayForms` (below), `today0` (what a countdown says on the
  day itself), `nextUpdate`, `soon`, `mySaint`, `nameDayToday`,
  `nameDayIn` (with `{n}` for the number of days; with `monthDays` the only
  places a widget fills), `chooseSaint`, `openToRefresh`, `openForStreak`,
  `rememberTitle` (1.9, the card's name, "Remember the verse"),
  `begin` (the button on Pray now), `rememberNone` (1.9, "Save a verse to remember it here.", for a reader
  with no verse saved).
- A word that follows its number: `forms` holds one digit for each number of
  days from 0 to 366, the place of its form in `daysForms` ("день|дня|дней")
  and in `nameDayForms`, each joined with `|`. A widget looks the form up and
  knows no rule of its own. Past 366, or with a build that does not hand them
  over, it says `days`, `day` and `nameDayIn`.
- Dates: `weekdaysNarrow` ("W"), `weekdaysShort`, `weekdaysLong`, `monthsLong`,
  `monthsShort` and `monthDays` (a day of each month as the language writes it,
  "January {d}", "{d} января"; the widget fills `{d}`), each one string joined
  with `|`, Sunday first and January first.
- The app's language: `language`, its code (for example "tr"), the one entry
  that is not a word to show. A widget reads it only to pick the day's verse
  in that language from the table's machine translations (section 1).
- The fast's badge: `fast.<rule>` for every rule id the table carries in a
  day's fastRule (the app's own calendar.fast.<rule>.label), so the chip is
  in the reader's language; the table's English fastLabel when one is missing.
- The configure screen: `variant.verse.minimal`, `variant.verse.mosaic`,
  `variant.today.day`, `variant.today.week`, `variant.today.rotating`,
  `variant.streak.number`, `variant.streak.ring`, `variant.countdown.fast`,
  `variant.countdown.feast`, `variant.countdown.update`,
  `variant.mosaic.season`, `variant.mosaic.cross`, `variant.mosaic.lampada`,
  `chooseLook` (the screen's title), `done`.
- Season words, when the app has them in its language (else the table's
  English): `season.pascha.title`, `season.pascha.line`,
  `season.nativity.title`, `season.nativity.line`, `season.theophany.title`,
  `season.theophany.line`, `season.dormition.title`, `season.dormition.line`.
  Lent sends none: its line counts the days and its theme also covers Palm
  Sunday and Holy Week, so those stay in the table's English.

`update` comes from `data/changelog/next-update.json` (`name`, `version`,
`date`, each null until the owner sets the next update). The content packs
carry the same file as their `release` pack (docs/PACKS.md), and the app
prefers the pack's copy, so a date set or moved there reaches the widgets
with a website deploy and no store build.

## 3. Tapping a widget

A tap opens the app at one screen through the shortcut path
(`ShortcutActivity` on Android): `net.purifyapp.purify://widget/<target>`.
The targets are fixed and checked by `lib/widget/open.ts`, the same way
`lib/shortcuts/shortcuts.ts` checks the icon shortcuts:

- `widget/verse/<book>/<chapter>/<verse>` (book and numbers checked)
- `widget/calendar`, `widget/today`, `widget/whats-new`
- `widget/pray/morning`, `widget/pray/midday`, `widget/pray/evening` (the reader's own rule
  where it has that half)
- `widget/saint/<slug>` (slug checked against the saints the app knows)

Anything else opens Today.

## 4. Android

Package `net.purifyapp.purify.widget`. One provider for each family.

**A face is drawn, not laid out.** A launcher opens a widget's layout itself,
without the app's fonts, and ends in dots what does not fit. So each provider
draws its face at the widget's exact size: `draw` picks a `WidgetFace`, which
says what a tap opens, what a screen reader hears, and draws itself with a
`WidgetPen`. On Android 12 and newer a widget is given one face for each size
its launcher names, so it is right when turned or stretched; before that, one
for each way the phone is held.

- `WidgetPen`: the letters (DM Sans), sizes that follow the reader's own letter
  size, lines broken by words, right to left.
- `WidgetArt`: icons in their frame, drawings in the look with their melt, the
  flame, the cross.
- `WidgetLook`: the `look` entry; Dark until the app has handed one over.
- `widget_face.xml` is two picture sheets over the card's ground: the picture's,
  drawn lighter, and the words', sharp. `widget_turning.xml` holds the three
  that Today's Rotating turns between.
- `WidgetData` reads the day table once and the preferences; `WidgetClock`
  knows today's key and the prayers' hours, and sets one inexact alarm for the
  next midnight or the next hour a family turns at (4:00, 11:00 and 17:00 for
  Pray now); `WidgetRefresh` redraws every family.
- The configure screen shows each choice as it will look, drawn by the same
  code.
- The picker's pictures (`drawable-nodpi/widget_preview_*.webp`) are the widgets
  themselves. Draw them again when a face changes: section 7.

`DayWidgetProvider` keeps its class name, so a widget placed before 1.6 stays
where it is as Today's first variant. No provider's class name may change, for
the same reason. A widget that cannot load its data says so plainly, never
shows an empty card.

## 5. iPhone

A WidgetKit extension (`ios/App/PurifyWidgets`), its own App ID and
provisioning profile, and an App Group shared with the app
(`group.net.purifyapp.purify`). It reads its own copy of the day table and the
App Group's UserDefaults. Apple's side (App ID, App Group, profile) is set up
by the owner; the steps are in `docs/IOS_BUILD_SETUP.md`.

**The faces are Android's, by the same measures.** A change to one is a change
to the other, and `lib/widget/__tests__/iosFaces.test.ts` holds the two to the
same words and the same pictures.

- `HomeFaces.swift`: the eight faces, each saying what a tap opens, what
  VoiceOver hears, and laying itself out with a `Pen`.
- `WidgetPen.swift`: the pen, as `WidgetPen.java` and `WidgetArt.java`. It
  leaves a list of marks, each at its place in points. Neither file knows
  SwiftUI, so both are compiled and looked at on any machine (section 7).
- `WidgetMoment.swift`, `WidgetStore.swift`, `WidgetTimeline.swift`: what a
  widget shows at one moment, where it is read from, and when it turns over.
- `HomeViews.swift` shows the marks. It is what only the phone knows: the app's
  own letters (`DMSans-*.ttf`, the same files as Android's) or Apple's where
  ours lack one, the drawings printed in the look's two colors, the icons cut
  to their frame.
- Where the phone tints its widgets (iOS 18 and newer) every part is white, as
  strong as its job asks, and an icon stays as it is. Where it takes the ground
  away (StandBy, an iPad's lock screen) a face wears Dark.
- WidgetKit draws nothing of a widget whose picture holds more pixels than the
  widget does. Every picture is cut to its box and made a little under it.
- Every family comes small, medium and large. Rotating turns every twenty
  minutes, as its entries change: iOS lets no widget move by itself.
- The lock screen's (`LockViews.swift`): the streak ring, the verse, the days
  to the next fast, and the saint, in the system's own glass.

## 6. Remember the verse (1.9)

His word of 2026-11-09 ("make sure the design is good and optimized for the
user's platform"): its own widget in each phone's gallery, named Remember the
verse. It shows today's face from the
`remember` entry and nothing it has to work out.

- Android (`RememberWidgetProvider`, drawn anew for note 32, "the verse remember
  design system could look way better and so does the widget"): the reference,
  the three steps as three short lines with the day's one lit, and the verse
  with its missing words as empty places to fill in the line. At the last step
  the reference stands large in the words' place; answered, the whole verse
  with the check and when it comes back. A verse too long for the card gives
  way to its reference alone.
- iPhone (`RememberWidget`): the same face, and the lock screen's rectangle:
  the reference over the verse at its step, or the line.
- A reader without Plus sees the same widget: the card on Today shows every
  reader the verse at its step, and the lock on checking the words is in the
  app. The widget never mentions Plus.
- No verse saved: `rememberNone`. A day with no face: `openToRefresh`.

## 7. Seeing them without a phone

`docs/plans/update-notes/fixes/walks/widgets/` draws every Android widget with
Android's own engine (Robolectric's, with its real graphics), from the code that
ships and from what the app's own code hands over, at any size, day, look,
language and letter size. Its README says how.

Its folder `iphone/` does the same for the iPhone: the two Swift files that lay
a face out are compiled for this machine, and a browser measures and draws the
letters. `sweep.mjs` asks Today and the countdown of every fast rule, every
feast and the longest names, in every language, and tells what is cut or stands
outside. What only Apple's own code can show (`HomeViews.swift`) is photographed
in Apple's simulator on GitHub's Mac: the iOS workflow with `widgets` ticked. It
signs, sends and publishes nothing.

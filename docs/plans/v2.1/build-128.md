# Build 128: the small rooms made new

A test build for Ven's own phone, not for a store. The two for the stores stay 122 and 43.

**His word for it** is 124's (`build-124.md`): the newest build with everything that is built, for him to try while it is checked.

## What it is

**2.1, build 128**, Android. GitHub Actions "Android build" run 53248336724, publish on, cut with the inputs `tree` and
`test_build` from `8ff6e5fc375542c1c44aa36862e661fb566113ac`. Ven was told at 04:44 UTC on January 2, 2027, with its check still running.

**Beside what 127 has (`build-127.md`):**

| Page | His notes | Where it is written |
|---|---|---|
| Notifications: each prayer its own picture, switch and time; turned on, its picture lights | N55 | `../update-notes/admin/README.md` |
| The profile's editor: the card stays in sight and wears each choice at once; banners, themes, frames and effects beside each other under it; Before and Now | N41, N42 | `../update-notes/community/profiles/` |
| The journal: today and its saint at the head, each day a leaf, one calm page to write on | N13 | `../update-notes/own/README.md` |
| The reader's settings in one low sheet, each change seen on the words at once; Focus in two taps, where it took four | N23, N67 | `../update-notes/reader/README.md` |
| A book's own title page, with every chapter named | N24 | `../update-notes/library/README.md` |
| 2026 Marble, the look unlocked at the end of the Wrapped: a floor of one stone for each day of his own year | N85 | `../update-notes/wrapped/README.md` |
| The Wrapped's video: the phone makes the year into a film of 52 seconds, upright, while its making is shown; it plays there as often as one likes, with Save and Share, and either one gives 2026 Marble | N85 | `../update-notes/wrapped/README.md` |
| A chant's own page: its icon whole, its name under it, one Play; pressed, the page folds to the singing in one movement | N49, the first part | `../update-notes/chants/README.md` |
| Your rule, those you pray for as a page of its own, and a prayer's own page, each with its own icon whole and nothing on it | N25 | `../update-notes/prayers/README.md` |
| The one design, step 6b: the top bar, the sheets, the bell, the languages, Theology, the Creed, the catechism, the reading plans, sign-in | N57, N14 | `../update-notes/system/built.md` |
| Today: nothing is thrown out of its place on coming back; a saint's story opens on its own day alone; a story for every day from January 2 to 19 but January 6 | N33, N52 | `../update-notes/system/today/README.md`, `../update-notes/saints/README.md` |
| The newest pages in twenty languages besides English | N80 | `../../languages.md` |
| The largest letters on a prayer's page, the sign-in page's foot, the store's own window for a rating (silent on Android, and in a test build) | the fixes, N73 | `../update-notes/fixes/README.md` |

## Read before he was told

- **The file is whole:** net.purifyapp.purify, versionCode 128, versionName 2.1, signed with the same certificate as 122 to 127,
  so it goes over them. No store's file was made, and the last one is off the page.
- **108.7 MB**, 8,200 files of the app. Of its web part 97.1 MB packed. 13.4 MB of that are pictures that ride inside because the live
  website does not have them yet; without them it is 83.7, just under the 85.0 a build for a store may have.
- **Held against an export of the same commit made here:** 8,190 files stand in both. 5,555 are the same to the byte; the other
  2,635 are the same but for the names of the scripts they call and the build's own number. Different: none.
- **Opened as his phone opens it** (434 by 964): 24 pages out of the file itself in Dark, Light, Roses and 2026 Christmas, and 80 pages of the
  branch's exports as each page landed: everything in the table above, in Dark, Light and Roses, most of it at 360 wide too. The Wrapped's
  film was made in the app, saved as the file a reader would share (H.264, 720 by 1280 on this slow machine, 51.8 s, 13.4 MB) and looked at from its
  first picture to its last.

**Not done on this file:** nobody has started it on a phone, placed a widget, signed in on it, bought in it, had a notification from it, or
saved and shared the film with a phone's own gallery and its own sheet.

## Known in it

- The Library's search is not left by the phone's Back: a second Back leaves the Library (old; it is so on the live website too).
- The Bible read aloud: at 360 wide the speed and the sleep timer can fall under the bottom bar (old; not at his size in English).
- On an older phone the reader's settings open in about 400 ms where the old ones took 240.
- The day's widget two by two shows dots for the day's number from January 10 on, and "My saint" narrow and tall cuts a face. Mended for 129.
- A few of the very newest words are still English in the other twenty languages.
- After a saint's story the last door opens the week's Gospel where the saint has his own.
- January's fasts, as in 122 (`theophany-fast/README.md`).

## The check after it

**The unit tests on its own commit:** 20,976 passed, 10 skipped, none failed (two halves, 04:32 to 04:38 UTC).

**The gate on the same commit** (run 53249670542, 04:47 to 06:20 UTC, 83 of its 84 walks with a record): 5,836 controls tapped, 37 failed.
Beside 127's run 100 of its lines are the same, 44 new, 268 gone.

- **One real fault in two places, 32 of the 37:** Back from a book in the Library's rows of lives, and from a canon to the list of a council's
  canons, did not stand where the finger had left it. Mended in 130 (`a031961ce`); tried again on 130's own file: both stand to the pixel.
- **One more, small and real:** on a phone 360 wide, in German and Georgian, with a chant playing, the prayer rope's last button
  ("Deine Gebetsschnur") stands 13 px under the bottom bar. Without a chant it does not, and not at Ven's size. Still so in 130; with the fixes.
- **No faults:** the two parts of the day on Prayers that rise as they are chosen (4 lines), the row of looks in Arabic (mirrored, looked at),
  and what the walks ask of pages that have been built anew since: a book's contents, its title page, a prayer's own page, Settings' old addresses.

**The builds' checker** has walked all of 128's new pages but the Wrapped's film and 2026 Marble: yes to each, sixteen small finds with the
fixes, none of them in Ven's way. Its page: `../update-notes/test-builds/check-128.md`, when it stands.

## His steps

1. 128 goes over what he has.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release
   (sha256 `5a75e66183871bccb604cb4860bce4b9dbe54e9f93237962562cbf770bf0d08f`).

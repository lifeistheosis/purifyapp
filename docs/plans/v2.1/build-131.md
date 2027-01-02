# Build 131: the pages he asked to see made new

A test build for Ven's own phone, not for a store. The two for the stores stay 122 and 43.

**His word for it** is 124's (`build-124.md`): the newest build with everything that is built, for him to try while it is checked.

## What it is

**2.1, build 131**, Android. GitHub Actions "Android build" run 53279642459, publish on, cut with the inputs `tree` and
`test_build` from `6f2ef4f21334dfc8cd19dae789578906919dca45`.

**Beside what 130 has (`build-130.md`):**

| Page | His notes | Where it is written |
|---|---|---|
| The music player: the picture whole, the words beside it, one row of buttons, and a small bar that draws in as one reads | N49 | `../update-notes/chants/README.md` |
| The page of Purify Plus: each part a tile with a real picture of it that opens at a tap, both plans beside each other. No price, no term and no way to pay changed | N72 | `../update-notes/own/README.md` |
| Your Vault: an arch of one's own days, and under it the badges, the books read to the end and the looks | N86 | `../update-notes/own/README.md` |
| Orthodox History: eleven ages, a page for each, pictures at the foot of every event | N16 | `../update-notes/history/README.md` |
| From Christ to today: twelve Churches and one unbroken line for each, every man with a page. **In a test build alone, until his priest has read it** | N17 | `../update-notes/history/README.md` |
| Start here, and Your first Liturgy with its plan of the church. **In a test build alone, until his priest has read them** | N31, N27 | `../update-notes/prayers/README.md` |
| The councils in plain words. **In a test build alone, until his priest has read them** | N39 | `../update-notes/prayers/councils.md` |
| Come with me on Sunday: a page for the friend, in place of a picture. **In a test build alone, until his priest has read it** | N28 | `../update-notes/discover/README.md` |
| Find a parish opens on the lands, with the same rows under them as before | N29 | `../update-notes/discover/README.md` |
| Ambience: each sound is a place, an old painting large and whole. Four new sounds **in a test build alone, until he has heard them** | N36, N37 | `../update-notes/library/README.md` |
| Pray together: people by name, the prayer with the name in it, and one short prayer for everyone at nine. Its head and tonight's prayer **in a test build alone**, and the whole of it opens to readers at his word | N46 | `../update-notes/community/pray/README.md` |
| Writing a post is a page of its own; a like, an answer and an edit say what becomes of them | N45 | `../update-notes/community/write/README.md` |
| The verse of the day in a small player of its own, each verse a recording of its own | N50 | `../update-notes/reader/verse-alone.md` |
| "What will you learn?": a line or a whole prayer, and practising it there | N32 | `../update-notes/system/today/README.md` |
| A story for each day from January 2 to 31 but the 6th, each to its last door | N33, N52 | `../update-notes/saints/README.md` |
| Fourteen saints of Spain and Portugal, in English and in Spanish; twenty-three saints with an old painted icon in place of a small print, **in a test build alone** | N51, N52 | `../update-notes/saints/README.md` |
| Search knows what people call things: "our father", "easter", "log out" | N18 | `../update-notes/discover/README.md` |
| The profile's editor on small phones: the card held, and two rows of choices in sight | N42 | `../update-notes/community/profiles/` |
| A sheet with a field goes up with the keys in one movement | N13, N57 | `../update-notes/own/README.md` |
| Nineteen languages in one voice each | N80 | `../../languages.md` |

And what readers will never notice but should have: **the church calendar names the right saint** on 67 days where it did not
(`../update-notes/saints/README.md`); **St. John Chrysostom on Matthew is whole again**, 28 places, all ninety homilies
(`../update-notes/library/README.md`); the Golden Chain's notes stand in their own writers' words (`../update-notes/reader/README.md`);
the phone's own notice at nine wakes a sleeping phone every evening (`patches/`).

Of the check of 130 (`../update-notes/test-builds/check-130.md`) eleven finds of twelve are mended in it. Left: "Feasts and fasts" cannot be
turned off after signing out (11).

## Read before he was told

- **The file is whole:** net.purifyapp.purify, versionCode 131, versionName 2.1, signed with the same certificate as 122 to 130,
  so it goes over them. No store's file was made, and none is on the page.
- **123.9 MB**, 8,681 files of the app. Of its web part 111.5 MB packed. 24.5 MB of that are pictures that ride inside because the live
  website does not have them yet; without them it is about 87, over the 85.0 a build for a store may have.
- **Held against an export of the same commit made here:** 8,671 files stand in both. 5,945 are the same to the byte; the other
  2,726 are the same but for the names of the scripts they call and the build's own number. Different: none.
- **The plugin's own mend is in it:** the build's log says that `patch-package` laid `@capacitor/local-notifications` 8.2.1.
- **The whole suite on this very commit:** 22,458 tests passed, 10 skipped, none failed.
- **Looked at, in the file itself as his phone opens it:** every new page of the table above, and the ones that landed last in many looks
  and sizes. From Christ to today in 36 views, writing a post in 15, Discover's front in five light and dark looks, the profile's editor at
  320, 360 and his own width, the calendar on February 9 and 28. Nothing wider than its screen, nothing that would stop him.

**Not done on this file:** nobody has started it on a phone, placed a widget, signed in on it, bought in it, had a notification from it, or
saved and shared the film with a phone's own gallery and its own sheet.

## Known in it

- The sheet where a reader picks a voice for the Bible is in the code, and nothing of it shows: one voice alone has read so far (N35).
- No day kept by Pascha is named in the calendar: on Pascha itself it tells of another saint of that day. 36 days are written, for the next build.
- The app is heavier than a store may have it. Three steps are being built, none of which a reader sees (`../update-notes/fixes/weight/README.md`).
- "Nine in the evening" may come up to an hour late: an app without the exact-alarm permission has no better promise from Android.
- A link out of Pray together, opened by somebody else, says "Prayer campaigns are not open yet.": the website answers it, and it is not open there.
- Where English words wait for their translation, Arabic and Urdu set their last mark on the wrong side.
- January's fasts, as in 122 (`theophany-fast/README.md`).

## The check after it

It runs. The gate's and the checker's words are written here when they stand.

## His steps

1. 131 goes over what he has.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release
   (sha256 `7c0c604baf07f8d09a894eebcca3eab7e56c6207ca08d398d4666441fc0a59f5`).

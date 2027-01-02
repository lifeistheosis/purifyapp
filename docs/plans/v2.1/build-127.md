# Build 127: six pages made new, and his own year

A test build for Ven's own phone, not for a store. The two for the stores stay 122 and 43.

**His word for it** is 124's (`build-124.md`): the newest build with everything that is built, for him to try while it is checked.

## What it is

**2.1, build 127**, Android. GitHub Actions "Android build" run 53240410366, publish on, cut with the inputs `tree` and
`test_build` from `aea0204d4f19b50d54ae6739195453a63403444f`. On the download page January 2, 03:21 UTC, and told to him as
right at 03:24 UTC.

**Beside what 126 has (`build-126.md`):**

| Page | His notes | Where it is written |
|---|---|---|
| Prayers: the hour's icon whole with its name and Begin, the other two hours small at its sides, four ways to pray, the prayer book | N25, its front page | `../update-notes/prayers/README.md` |
| Chants: one chant, its icon whole, one Play, its words lit as they are sung. No pills | N15 | `../update-notes/chants/README.md` |
| The Library's first page: an open book where the reader stopped, short reads by the time there is, a Father's answer to how you feel, the season, the Fathers by face. Reading is called the Library everywhere | N24 in part, N87 | `../update-notes/library/README.md` |
| The Bible's picker: the book and its chapter on one screen, two taps to anywhere | N4 | `../update-notes/reader/README.md` |
| The profile: a band of cloth, the face on its hem, one page to scroll | N41 in part | `../update-notes/community/profiles/` |
| The Florilegium: each gathering a cover with the faces of those who speak in it | N12 | `../update-notes/own/README.md` |
| The Wrapped plays the reader's own 2026 | N85 | `../update-notes/wrapped/README.md` |
| The stories of the Prophet Malachi (January 3) and St. John the Forerunner (January 7), seven lives of January; no day on Today with an empty plate | N33, N52 | `../update-notes/saints/README.md` |
| The doors on twelve saints' pages and the tabs of Your rule answer on their whole height; the rows "In Orthodox history" break; the quiet pages on the one design; motion off is still | the fixes, N57 | `../update-notes/fixes/README.md`, `../update-notes/system/built.md` |

**Not in it, on the branch since:** the newly drawn Notifications page (N55) and the new words in twenty languages. They come with 128.
**Being built:** a prayer's own page with Your rule and the Hours, a chant's own page with the full player, Orthodox History, the
reader's settings, Search, Community's page, the profile's editor with its banners, You with the journal and what is saved, the Library's
other pages, Ambience, the Plus page, the first steps, the Wrapped's video with Save and Share and the look of 2026.

## Read before he was told

- **The file is whole:** net.purifyapp.purify, versionCode 127, versionName 2.1, signed with the same certificate as 122 to 126,
  so it goes over them. No store's file was made, and the last one is off the page.
- **102.8 MB**, 8,118 files of the app. Of its web part 91.6 MB packed. 9.1 MB of that are pictures that ride inside because the live
  website does not have them yet; without them it is 82.5, under the 85.0 a build for a store may have.
- **Held against an export of the same commit made here:** 8,107 files stand in both. 5,475 are the same to the byte; the other
  2,632 are the same but for the names of the scripts they call and the build's own number. Different: none.
- **Opened as his phone opens it** (434 by 964): 24 pages out of the file itself in Dark, Light, Roses and 2026 Christmas, and 44 pages of the
  export: the new Prayers, Chants, Library, picker, profile, Florilegium and the Wrapped, in Dark, Light, Roses and Arabic.

**Not done on this file:** nobody has started it on a phone, placed a widget, signed in on it, bought in it or had a notification from it.

## Known in it

- Your rule in the evening: its title lies over Christ's face. The page is the old one; its new one comes with N25's other pages.
- The day's widget made two cells by two shows dots in place of the day's number from the 10th on; "My saint" narrow and tall cuts a face
  (`../update-notes/test-builds/check-126.md`, 4 and 5).
- The Wrapped: "270 of their works, whole" and "Every account made in 2026 keeps this badge" say too much (the same page, 6 and 7).
- In languages other than English the newest pages still hold English words. They are written since, for 128.
- On coming back to Today without an account a drawing at the left jumps down by 26 px.
- The Library: "See all" opens its list in the middle, not at its top. The Community profile's editor is cut at the right on phones narrower
  than 401 px.
- January's fasts, as in 122 (`theophany-fast/README.md`).

## The check after it

**The unit tests on its own commit** (two halves, 03:23 to 03:28 UTC): 20,775 passed, 10 skipped, 3 failed. The three read the old
words of a class that `aea0204d4` changed (the campaign's menu, the councils' head, the prayers' head); they were put right on the
branch the same hour (`504150c5b`, `205fd92c8`). Nothing in the app is wrong by them.

**The checker's first finds in it**, passed on at 03:40 UTC: "See all" on the Library's first page opens its list in the middle; the
editor of the Community profile is 401 px wide on every phone narrower than that (Ven's is 434). The six new pages are each new at a
glance, and 761 of their controls answer on their whole height in Dark at his size.

**The gate on the same commit** (run 53240491132, 03:12 to 04:42 UTC, all 84 walks with a record but one): 5,810 controls tapped, 26 failed.
Beside 124's run 306 of its lines are the same, 62 new, 80 gone.

- **One real fault, 22 of the 26:** in the Library, back from a book in the rows of lives, the page stands some 325 px too low
  (`/reading/`, both languages). With the Library's chat since 04:47 UTC.
- The other four: on Prayers the side icons move under the finger. That is the design: the one that is tapped travels to the middle.
- **Motion:** in the Library "See all", "5 min" and "20 min" change more than half the screen in one frame. With the same chat.
- Tried by hand on the built app and no faults: Begin on Today (filmed: Today fades as the prayer rises, no empty frame); "Your Church" and
  "Modern English" in What's new (each lands on its row in Settings, 174 px from the top; the walk asks for old addresses); Romanian at
  360 wide in Your rule (two lines, whole).
- Most of the other new lines ask for the Library and the Settings as they stood before 125.

**The checker, to 04:44 UTC:** nothing that would stop Ven. Right: the verse to learn, the profile's editor, the Florilegium with and without Plus, the
picker with larger letters and in Arabic, every door of the 222 saints' pages that have them, the Wrapped's own year, both new stories. Its finds, each
with its chat: "Begin" on a treatise opens the reading page too far down (old, live too); the Paschal Canon stands first in Chants from Palm
Sunday on (old, live too; to be mended before April 25); the Florilegium sends to a page that has no Gather; one thing with two names in
three places; the head of "Fear and worry" cuts the Angel's head; the reading bar over a chapter on narrow phones (old). It writes
`../update-notes/test-builds/check-127.md` and goes on with 128.

## His steps

1. 127 goes over what he has.
2. Install `app-release.apk` from https://github.com/lifeistheosis/purifyapp/releases/tag/android-release
   (sha256 `771cc69442e4d45322e33245c33e0b31eec7a0e25c3e08533f4bee2e2e4aaed3`).

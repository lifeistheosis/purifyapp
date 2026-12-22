# Test build 115

His word, 2026-12-20 16:44 UTC, typed in the overseer's chat: "build v2.1 on mobile builds (android only) and send it
to me". It reached him **after the pre-build gate**, as the standing rule has it: Gate 2.1-4
(`docs/handoffs/gate-2.1-4-walks/FINDINGS.md`) walked build 115's tree (`4ac21fa64`) on GitHub Actions, and its
findings were mended, each with a test that fails on that tree, and proved on the export this build is cut from.

## What it is

**2.1, build 115**, Android. GitHub Actions "Android build" run 50916485213 (run 115), local-first, the main web,
publish on, from branch `build/115` at `5d9e25f45`: the walked tree `4ac21fa64` with the gate's mends (`d79b2f64c`,
`ab9681aa0`), the walks' own mends and the records, and nothing else; no other chat's work came to the branch after the
walked tree. Started 22:38 and finished 22:50 UTC on 2026-12-21, published to the android-release download. The store
build numbers in `lib/appUpdate/release.ts` stay 0: no installed app is prompted to fetch it.

What it carries that build 114 did not:

- Round 12 for 2.1 (his yes of 2026-12-20): Discover on one screen, Pray again, the bars that step aside on a long page,
  Settings redrawn and the rest of its items; and, for his yes or no when he tries it, Discover's Arrange list with
  each section's name alone (A).
- The Saints page in three layers, How you feel redrawn, the Hebrew word's meaning, the shop's Christmas note, and the
  other work on the branch after build 114's tree (`fc21d35f1`) up to `4ac21fa64`.
- Gate 2.1-4's mends: a held verse's window stays open on a tablet; Back on Today comes home to where the reader
  tapped; a council's Contents glides to its part; a prayer page's Save stays where the finger left it (it now says
  **Save** and **Saved**, as the Bible does, not "Bookmarked": a word changed, for his yes or no); and on Today with no
  connection, the line under Listen opens without the saying jumping.

## Read before he was told

The APK is whole (unzip finds no errors): net.purifyapp.purify, **version 2.1, build 115** (versionCode 115),
91.7 MB (build 114's was 88.3 MB), 7,853 files in its export (7,762 in 114's). In its
bundle: the saying's band cut with clip (`.today-band{...overflow:clip}`), the offline line's own room under Listen
(`rise-in pt-2.5`), the council contents' glide (`scrollIntoView` in its chunk) and the prayer head asking for "Saved"
(`common.saved`; no code asks for "Bookmarked", which stays only in the 21 languages' word lists).

Read after it was cut: the minifier kept only the last of the band's two overflows, so the stylesheet has clip alone
and no fallback. Android's WebView has clip, so build 115 is right as it stands; iOS 15's has not, so on the branch the
fallback now stands in a rule of its own (`@supports (overflow: clip)`), held by
`lib/ui/__tests__/pictureCorners.test.ts`, for the iOS build and the website.

## His steps

Uninstall the Play Store app first (Play signs its build with its own key, so the download will not install over it),
then install `app-release.apk` from the android-release download, and start it as a new reader.

## On the website

At his "put it live" (2026-12-22 00:11 UTC, in the overseer's chat), round 15 took four of the gate's mends to the
website on main's code (`keep/round-15`, `b83832e33`, live at 00:46 UTC): the verse window's lift, Today's band cut with
clip (its Safari 15 fallback in a rule of its own, in the live stylesheet), a council's Contents gliding, and the
offline line under Listen; with the Shop chat's mend of the admin's Stock page. Save / Saved stays off the website
until his yes. Main is merged back into the branch with no file changed (`22cf8b955`).

## Still open, named

- **For his yes or no when he tries it**: the Arrange list with names alone (A), and Save / Saved on the prayer pages.
- **The prayer pages' head pictures are soft on a phone**: Pentecost, the Crucifixion, the Entombment, the Vladimir
  icon and the Resurrection are drawn across the phone from copies 456 to 599 pixels wide (gate 2.1-4, E). Larger
  copies of the same public-domain icons are needed before the stores.
- **The update minimum** (counted on this tree against the 2.0 store build's lists): 30 new saints and 2 history
  stories, met; 0 of 2 chants and 0 of 2 prayers, so the stores do not take 2.1 until both come.
- **iOS**: not built for this test, at his word ("android only").

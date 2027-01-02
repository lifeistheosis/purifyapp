# The widgets, seen without a phone

Android's are below. The iPhone's are in `iphone/`, at the end.

Draws every home screen widget from the code that ships, with Android 16's own engine (Robolectric's, with its real graphics), out of what the app's own code hands over. No emulator and no Android SDK. Made for Ven's note 71, January 2, 2027.

1. `./fetch.sh` once for a machine: about 550 MB into `$RIG` (`/home/user/rig` unless it is set).
2. `node --experimental-strip-types --import ./scripts/lib/register-alias.mjs scripts/emit-widget-data.mjs` in the repository, so the day table is there.
3. `./build.sh` after every change to `android/app/src/main/java/net/purifyapp/purify/widget` or the widgets' resources.
4. `./go.sh <name> "<date time>" <families|all> <sizes> <columns> [key=value ...]` draws `$RIG/out/<name>/*.png` at 3 pixels to a dp, and all of them on one sheet, `$RIG/out/<name>.png`.

```
./go.sh new "2027-01-17 09:30:00" all s,w 8
./go.sh ar "2027-01-20 19:00:00" today:week,streak f,w 4 locale=ar look=roses letters=1.3
```

Sizes, in dp: `xs` 110x110 (the least a widget can be), `y` 140x190, `s` 160x160, `t` 184x200, `f` 250x110, `w` 336x160, `b` 376x200, `l` 340x340. Keys: `locale`, `look`, `letters`, `patron` (a saint's slug, or `""`), `count`, `kept`, `style` (`new` or `old`), `step` (1 to 3), `week`.

The picker's pictures are the same drawings at two thirds, as webp: `today:day`, `verse:mosaic`, `pray`, `mysaint` and `remember` at `w`, `streak:number` and `countdown:fast` at `s` on 2027-01-17, `mosaic:season` at `w` on 2027-01-03.

`RUN=OldRig ./draw.sh $RIG/<name>.json $RIG/out/<name> "<date time>"` draws a list again on Android 8.0's engine, the path every phone below Android 12 takes; `RUN=Chooser` draws the screen on which a placed widget's look is chosen. `python3 home.py <dir> <wallpaper> <out.webp> <slots>` stands them on a phone's home screen.

To draw an older commit's widgets for a "before", give `build.sh` that tree and call its provider's `draw(context, 7, variant, wide)` in `Rig.java`.

**What a picture does not say by itself** is asked by `whole/`. After `build.sh`, run `whole/build.sh`; then, from the repository:

- `whole/sizes.sh <job.json> <out dir> "<date time>" > a.txt` names every word of every drawing with its size, and what the builds' checker's probe finds cut or outside (`test-builds/checks-126/widgets/`, where `langs.mjs` writes the job for 21 languages). `whole/smaller.py a.txt b.txt all` tells what is smaller or gone in the second run: ordinary letters against larger ones, or before a change against after it.
- `whole/year.sh <name>`, then `whole/names.py $RIG/out/<name>.year.txt`: every day of the table, and the days on which a card leaves out a saint it should name. Nothing is cut there, so neither the probe nor one day's picture shows it.
- `whole/odd.mjs` writes a job for any face at any size.

What it cannot show: a launcher of its own (each places and pads a widget in its own way).

## The iPhone's (`iphone/`)

The two files that lay a face out (`HomeFaces.swift`, `WidgetPen.swift`) know nothing of Apple's screens, so they are compiled for this machine with Swift for Linux. The program reads the same day table and the same hand-over as the widget, and leaves its marks; Chromium measures the letters for it and draws what it left.

1. `iphone/build.sh` after every change to those files (`SWIFTC` names the compiler, from swift.org).
2. `TZ=America/New_York node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs docs/plans/update-notes/fixes/walks/widgets/iphone/look.mjs <name> "<date time>" <families|all> <sizes> <columns> [look=parchment locale=ar letters=1.3 tint=1]` draws one sheet, `$RIG/iphone/out/<name>.png`.
3. `ONLY=1 ... look.mjs sweep - @<file> - 8` with the file `iphone/sweep.mjs` writes: Today and the countdown on every fast rule, every feast and the longest names of the year, in 21 languages, with the phone's letters at 1 and 1.3, at four sizes. It draws nothing and says only what is wrong: `DOTS` a word cut, `OUT` a mark outside the card, `MARK` a fast shown by its mark alone.

Sizes, in points: `x` 141x141 and `X` 305x141 (the least, a small iPad's), `s` 158x158, `m` 338x158 and `l` 338x354 (a 6.1-inch phone), `S`, `M` and `L` a 6.9-inch one's.

`SWIFTC=<compiler> bash iphone/types.sh` reads the part that shows them (`HomeViews.swift`, the lock screen, the timeline) without a Mac: `iphone/stubs/` stands in for Apple's frameworks. Two lines are to be expected, about `CTFont` and `UIFont`; any other is a mistake. A file named after it, such as `iphone/Photo.swift` by its whole path, is read with them.

`iphone/photo.sh` photographs them in Apple's own simulator, and so runs only on a Mac: `.github/workflows/ios-release.yml` with `widgets` ticked. `photo.mjs` writes its list of shots, `Photo.swift` takes them with the extension's own `HomeViews.swift`.

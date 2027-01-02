# Android's widgets, seen without a phone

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

What it cannot show: a launcher of its own (each places and pads a widget in its own way).

# Larger text in the iPhone and iPad apps

iOS does not enlarge an app's letters by itself, so `lib/ui/phoneTextSize.ts` reads the size chosen in Settings and scales the page. Three things were wrong with it, all new in 2.1.

1. **It grew on every return.** The word it measures stood under the page's own scale, so it was read already enlarged: 112% became 125, 140, 150. It is measured at its own size now (`-webkit-text-size-adjust: 100%` on it), and four returns leave the scale where it was.
2. **Nobody was told.** The scale is set after the bars have measured, and again when a size was changed in Settings while the app waited. `phoneTextSize.ts` now says so once, and only when the number is a new one (`sayPhoneLetters`), and the title, the tab bar and the long name on Profile measure again (`onPhoneLetters`, both in `lib/ui/phoneLetters.ts`). The kept shelf has no number of its own any more: it takes `--letters` from `<html>`, which follows both ways.
3. **`--letters` said what was asked for, not what is drawn.** An iPad's web view, in its desktop mode, takes no notice of the scale: the letters stay, and whatever is divided by `--letters` would have come out smaller. It is read from the page now, as the bars read it, so an iPad has none and every size stays as at 1. That an iPad does not follow the size chosen in Settings at all is as it was in 2.0.

`iphone.patch`, second version, goes over the branch with `bars.patch` and `../kept-tiles/larger-letters-2.patch` laid on. One test holds that the page's scale, `--letters` and what the bars measure are the same number before, between and after every change. Nine of its tests fail on the code before.

**The website needs none of it**, so `bars.round.patch` stays as it is: `NativeBridge` starts this file in the iPhone app alone, and nothing else says that the size changed. **Android neither**: `AndroidManifest.xml` has no `fontScale` in `configChanges`, so a new letter size starts the page again.

## Measured

`IPHONE=1 node measure.mjs <tree> 1.12,1.35,1.5 375,390,430 all`, and with `BACK=1` at 390 for a size changed in Settings to 1.5, a second return, and changed back. The five tabs in all 21 languages. It is Chromium told that it is an iPhone, no real phone.

- The scale is the one chosen in all 945 readings, and in all 420 of the way there and back.
- `--letters` is what the page draws in all of them. With `IPAD=1`, a page that takes no notice, at 390 and 820 in en, el, de, ka and ar: none is said in 100 readings, and every title, tab bar and tile is as at 1, number for number.
- No tab bar is cut or touches, and no word on the kept tiles breaks.
- There and back every title ends as it began. In Greek two tab bars end a quarter pixel smaller (11.5 for 11.75), whole.
- On Android, at 1, 1.15 and 1.3, the counts of cut titles are those in `bars.md`.

What still fits nowhere stands at its smallest already (13.5), on Bible and Prayers alone, beside the flame, the pill and the round i:

| Letters | Wide | Bible | Prayers |
|---|---|---|---|
| 1.12 | 375 | ar tr | bg el es fil hu it ka pl ro ru sr uk |
| 1.12 | 390 | ar tr | el es fil hu ka |
| 1.35 | 375 | ar ka sr tr | bg el es fil hu it ka ne pl pt ro ru sr uk |
| 1.35 | 390 | ar tr | bg el es fil hu it ka pl ro ru sr uk |
| 1.5 | 375 | ar bg ka ru sr tr | ar bg de el en es fil hu it ka ne pl pt ro ru sr uk |
| 1.5 | 390 | ar ka tr | bg el es fil hu it ka pl ro ru sr uk |
| any | 430 | none | none |

Not measured here: the long name on Profile in a browser (it needs a signed-in reader; its test runs the real hook), a real iPhone and a real iPad. So two things are taken as so and not seen: that WebKit, asked for the size of an enlarged word, gives the enlarged one, as Chromium does, and that an iPad's view takes no notice.

# The phone's bars, revamped with the computer's

**His yes, 2026-12-11: "yep thats fine"** (to `phone-bars-old-and-new.jpg` and `phone-plus-now.jpg`). Shipped with the patch below applied as it stands: the website at once, the apps with the 2.1 store builds.

His ask, 2026-12-11, after his yes to the computer's bar ("sure looks nice"): "can you update the mobile ui also". The phone already kept the Shop and Support off its bar (the Shop is a tile on Discover, Support a row in Settings), so what carries over is the computer's third idea, Plus said quietly, and the font the computer's bar is set in.

`phone-bars-old-and-new.jpg`: the tab bar old and new, on Today for a reader with Plus and one without, and on Prayers over its picture. `phone-plus-now.jpg`: where a reader's Plus shows once the bar no longer says it: the You tab, Settings, the website's phone menu. Each still is the export's own page at 390px, through a stand-in session, and each passed `checkMock` on every palette it is worn in; the words are the catalog's own (nav.plusActivated, nav.proActivated, nav.yourAccount): nothing new to translate.

## What changes, and why

1. **No pill on the tab bar for a reader who holds Plus.** Its graphite "Plus" said a status on every tab, as "Plus Activated" did on the computer. A reader without Plus keeps the silver pill, the one thing the bar offers.
2. **Their picture on You wears the check**, the same mark as the computer's bar (`components/premium/PlusPictureMark.tsx`, now shared by both).
3. **Settings gains "Plus Activated", in Your account, leading to their plan.** The held pill was a holder's only door to `/plan` on a phone; without this row it would have none.
4. **The website's phone menu:** the account row is the reader's picture with its check and "Your account", and the full-width "Plus Activated" button goes; a reader without Plus keeps the silver Plus at the menu's foot.
5. **The tab titles (Today, Bible, Discover, Prayers, You) in the app's sans**, as the computer's bar is. Set by a rule in `app/globals.css` after the sitewide heading rule, which a `font-sans` class cannot beat. This answers his open question on fonts for these bars only; the reader's name on You and the screens' other headings stay as they are.

## What it costs, said to him

- A reader with Plus no longer sees it on every tab; it is on You and in Settings.
- The tab titles change face on all five tabs at once.

## The code

`held.patch`, on the branch after the computer's revamp (`783e94d2`): `components/premium/PlusPictureMark.tsx` (new, and the computer's menu now uses it), `components/mobile/MobileHeader.tsx`, `components/settings/SettingsClient.tsx`, `components/you/YouIdentity.tsx` with `components/profile/ReaderIdentity.tsx` (a `pictureMark` for the reader's own picture), `components/nav/AppNav.tsx` (the phone menu), `app/globals.css`, and two tests moved with it (`oneTopBar`, `oneSettings`). The apps' part reaches readers with the 2.1 store builds; the website's phone menu and its tab bars at the next push.

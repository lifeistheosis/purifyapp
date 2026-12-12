# What we have done since 2.0

One entry per change readers can see, under its category, with the commit and whether it is live, gated, or waits for the store builds.

## Fixes

- **The Hours' tile on Prayers is sharp at every Hour** (`a9f3ed19`). 2.0 stood it two rows tall but drew it with the small tiles' zoom, so on sharp phones the Sixth Hour's Crucifixion (noon to three), Compline's Theotokos and the Ninth Hour's Entombment were soft. Each now shows a little more of its icon and stays sharp. Waits for the store builds; his yes of 2026-12-10 on the before and after.
- **The website's top bar keeps its row on a laptop** (his report of 2026-12-11, "landscape mode on desktop is acting like mobile"). The bell that came in that day (left of Support, for a reader signed in) made the row of a reader who holds Plus or Pro 1263px wide, in a bar never wider than 1240, so their bar folded into the phone's menu at every width, 1920 too. The bar now draws its parts a little closer together first (the spacing it already has from 1024 to 1280px), and folds into the menu only where even that does not fit; signed out or without Plus it is as it was. And from his yes the same day ("sure looks nice") it carries less: the Shop a word among the links, Support and the reader's Plus in a small menu under their picture, which wears a check for Plus, and every word on it 44px to a finger (`docs/plans/v2.1/topbar-revamp/`). The website alone: the apps draw no such bar (`lib/nav/navFit.ts`).
- **The phone's bars match** (his yes of 2026-12-11, "yep thats fine", to `docs/plans/v2.1/topbar-revamp/phone/`). A reader who holds Plus no longer has a Plus pill on every tab: their picture on You wears the check the computer's bar has, and Settings, under Your account, has "Plus Activated" leading to their plan (the pill was the one door to it on a phone). A reader without Plus keeps the silver pill. The tab titles (Today, Bible, Discover, Prayers, You) are in the app's sans. The website's phone menu the same: the account row is the reader's picture with its check. And the pill no longer shows for a moment as a page loads for a reader who holds Plus (his report the same hour; `lib/entitlements/plusPrepaint.ts`). Live on the website; the apps' part waits for the store builds.
- **Genesis and the Old Testament with the Greek and Hebrew on: the first verse higher** (`11af452c`, his yes of 2026-12-10). The Hebrew's note over the chapter says what the Hebrew is; its credit (the Copenhagen Alliance's verse mappings) now stands at the chapter's foot. Waits for the store builds.

## Saints

- **A saint's page ends in the app's sans** (his word of 2026-12-12, "revamp this sections design to fit our design structure (cleaner)", and his yes the same day, "yes to both"). The closing petition ("Holy Ignatius of Constantinople, pray to God for us.") stands upright in the app's sans with nothing ruled above it, and breaks at its comma. It was Lora's italic under a hairline, the page's one line in that face (`docs/plans/v2.1/saint-petition/`). Live on the website; the apps' part waits for the store builds.

## Library

## Shop

- **The store's front on one size scale** (his word of 2026-12-12, "certain parts are extra small and some are extra big. ensure it fits the users screen", and his yes the same day). Every section's heading is one size in the app's sans (22px on a phone, 28px on a computer; seven headings stood at four sizes), and the pieces' names are in the sans too. Recently viewed is at a card's size (145px beside cards of 264px before), the prayer corner set stands beside its words on a computer (its pictures were 337px, larger than every card) and in rows on a phone, each name whole, and the reasons to buy run across the page. Nothing is shown twice: EIKON's panel says who EIKON is without New in's pictures and the top card's own title, the collection's See all is gone (Everything under it is the same door), and on a phone the top card has Browse alone (the search button opened the same page and fell to a row of its own). Live on the website; the apps' part waits for the store builds (`docs/plans/v2.1/store-revamp/`).

## Perks

## Stats

## Community and plain lines

- **A reader's profile no longer scrolls into nothing** (his word of 2026-12-11, "you are allowed to scroll down and theres nothing bug"). A reader with many posts made About as tall as their posts, so the card scrolled on past the last words; the closed sections now keep only the room that fills the card, so it still keeps its height when a section is chosen (his wish of 2026-10-02). Walk section 50 holds it on a phone and a computer.
- **Tagged posts: the author is told** (his word of 2026-12-11). When he tags a post, its author gets one notice from Purify, "Purify has taken your post into account", in the bell and as a push. Waits for his sign-off on its SQL (a new kind of notice); the 1.9 and 2.0 apps never see it (`docs/community-tags.md`).

## Silent: admin and plumbing

- **Android: the code optimized as Play's guide asks, in full** (`f078c518`, `62e5b887`; his word of 2026-12-10, "ensure we follow this FULLY"). R8's optimizing had never run (RevenueCat's unused Amazon Appstore module switched it off); now it does, with resources shrunk, classes repackaged, and AGP 9.0.1 on Gradle 9.1. Play's three measures each about 40% (its minimum is 25%; Optimization was 0%), the code 11.1 MB where Play measured 14.4. Waits for the store builds, and the first one gets the full phone walk (`docs/RELEASE.md`, "The Android app is shrunk").
- **Android: the Facebook SDK out at last, and the sign-in plugin's rules narrowed** (his "sure" of 2026-12-10). The plugin's own hook had been writing "Facebook on" over our "off", so 802 Facebook classes shipped in every Android build since the plugin came in; `capacitor.config.ts` now turns it off at the source. Its keep rules froze five whole libraries; a patch keeps only what is found by name. Play's three measures each about 49% (from about 40%), the code 8.4 MB (from 11.1). Google sign-in is what this touches on Android: the phone walk proves it.

- **The apps are lighter: 85.3 MB to 74.8 MB packed, 232.0 to 209.6 MB on disk** (`6c5de47d`, his yes of 2026-12-09 to `size.md`). The branch's export stood over its 85 MB ceiling, so no store build could be cut. Three changes no reader sees: the pre-paint scripts' words kept in the front door alone (7.5 MB), the search engines' data on the website alone (0.2 MB), the carried covers as their AVIF alone (2.8 MB). Waits for the store builds. Whether the note says the download is smaller is his call.

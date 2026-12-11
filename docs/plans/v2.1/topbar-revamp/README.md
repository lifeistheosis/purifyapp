# The computer's top bar, revamped

**His yes, 2026-12-11: "sure looks nice"** (to `now-and-new.jpg`, after "old and new"). Shipped to the website with the patch below applied as it stands.

His ask, 2026-12-11: "also how can we make the top bar look better? any minimalist and revamp suggestions?", then, to the five ideas put to him, "show me a photo of the revamped version". Drawn: ideas 2, 4 and 5 (the pick put to him); idea 1, a bar with less on it, is their sum. Idea 3, the section's "i" beside the page's own title, is not drawn: he chose its place in the bar on 2026-11-30, so it waits on his word.

`now-and-new.jpg`: the bar now (a reader with Plus, 1366px wide, as main `cb583a27` serves it), the bar revamped for the same reader, the menu under the reader's picture, and the bar signed out. Each still is the export's own page (Prayers), signed in through a stand-in session, and each passed `checkMock` on every palette it is worn in (contrast, 44px targets, glyphs, palette tokens, gold, stripes, Arabic mirroring, em dashes, rays, sparkle). The words are the catalog's own (nav.yourAccount, nav.plusActivated, nav.support, nav.settings, nav.shop): nothing new to translate. The phone's bar is a different one, and does not change.

## What changes, and why

1. **Shop is a word among the words.** The bar had two pill styles side by side, Shop's gold ring and Plus's silver one, and his rule keeps a pill for a small choice, not for a place to go (CLAUDE.md, "Floating pills only where they belong"). One pill stays: Plus, the one thing the bar asks a reader who does not have it to do.
2. **Support moves into the menu under the reader's picture.** It was on every page twice, in the bar and in the footer (his "each thing once on a screen"). Signed out, the footer carries it.
3. **"Plus Activated" becomes a check on the reader's picture.** It was the widest thing on the bar (163px), and it says a status, not an action. The menu says it in words, and leads to the plan, as the pill did.
4. **The picture opens a small menu**: Your account, Plus Activated (for a reader who holds it), Support, Settings. It opens as Discover's does, on hover or focus, and the picture itself still leads to the account, so a tap on a tablet goes there.
5. **Every word on the row reaches 44px for a finger** (`hit-44`, no ink moves). An iPad in landscape draws this bar, and `checkMock` found every link 22px tall in the bar as it is now (the Shop pill alone had it).

## What it does for the bar

A Plus reader's right-hand group goes from 431px to about 170, so the links stand in the bar's middle for every reader, at the bar's own spacing: the snug step (`lib/nav/navFit.ts`) and the menu button are no longer reached at any laptop width in English.

## What it costs, said to him

- The bell stands left of the picture, not of Support: his word was "on the left of support", and Support is in the menu now.
- Signed out, Support is only in the footer.
- The Shop loses its gold ring, so it no longer stands apart from the other places.

## The code

`held.patch`, on the branch at `cb87ebc7` (`git apply docs/plans/v2.1/topbar-revamp/held.patch`): a new `components/nav/AccountMenu.tsx`, `components/nav/AppNav.tsx`, and four tests moved to the new bar (the bell before the picture; the "i" before the bell; the new menu listed among the website header's opened parts). Before it ships: the account menu repeats Discover's open and close timing, which the two should share; and a walk on an iPad in landscape, where a tap opens the account rather than the menu.

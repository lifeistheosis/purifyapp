# The share button of a saint's page

**His yes on 2026-12-26, 02:40 UTC, on his page. Built as `held.patch`, and a fresh checker's last word is yes** (`../../v2.1/desktop/ten-saints/check.md`, December 27). It goes up on the website with round 2, beside the ten saints, and the apps get it with their version after 2.1: `../../v2.1/desktop/ten-saints/README.md`. It does not need the ten saints, nor they it.

His words, on his page, 2026-12-26: "yes but also the share button doesn't really fit maybe we can add that somewhere else (somewhere in the top or the hamburger?)"

## What changes

On a phone and in the apps, Share leaves the middle of the page and stands in the top bar, beside Save. Nothing stands between the saint's title and "Life" any more, so the Life begins 68 pixels higher. On a computer nothing changes: there is no such bar, and Save and Share stand under the title beside the icon.

| Before | After |
|---|---|
| ![Today](before.jpg) | ![With the change](after.jpg) |

## Why the top bar, and not the menu

- **It is the bar the other pages have.** A council, a chant and a doctrine carry Share there today. A History page carries Share and Save, in that order, since he said of them that "they're just floating there" (his note 67 of build 80). With the change, a saint's bar has the same buttons as a History page's, each on the same pixel. So "the top bar should always stay consistent throughout the app" (2026-12-25) is better kept than before: of these five the saint's page was the one with Share outside the bar.
- **Where Share is not in the bar, and stays as it is:** a prayer has Save, Share and About as words under "Begin", and Pray Together has Share beside its own button. A page with nothing to share, a list or Settings, has none.
- **The menu is on the website alone.** In the apps this bar has none, so a reader there would have lost Share.

![In the apps: a phone, a small phone scrolled, an iPad](apps.jpg)

![The bar of each kind of page](bars.jpg)

- **One ink.** Save was a shade brighter than search and the menu beside it. Share and Save now have the ink of both, as on a History page.

## The risk

On the website on a small phone, the saint's name in the bar, which comes when the page is scrolled, is cut a little sooner ("St. Charalam…" at 360 wide), as on a History page. In the apps there is more room, since the menu is not there.

## Checked

- **The app's own build** (Android's), with the ten saints and this change in it: it builds, and its walk passes on a saint's page (sections 8, 28 and 36), where it now asks that Share stand in the bar and nothing stand under the title.
- In that build, the bar and the head on a phone, on an iPad (800 and 1032 wide) and in Arabic, on all 22 palettes and looks, by the project's own checker with its pixels: nothing fails.
- On the website: 320, 360, 390 and 820 wide and a computer, at the top and scrolled, with an icon on its plate (St. Demetrius) and with a picture under the bar (St. John Chrysostom). Nothing runs over.
- Tapped in a browser: Share gives the page's link, and Save saves, both from the bar.
- Types and lint are right, and the 5,259 tests of the folders it touches pass.
- The patch goes in on `4b3253d5a` alone, and together with the ten saints.
- **The website's own build**, with the ten saints and this change in it (December 27): Share tapped on each of the ten pages in English, and on two in Arabic and Russian, on a phone, an iPad and a computer. The phone's own sheet gets the saint's link, or the link is copied and the button says so, and it opens the saint for somebody else: 84 of 84.
- Not checked: a real phone, and the iPhone's build.

## To land it

`git apply --3way docs/plans/saints/share-button/held.patch`. It changes the saint's page, its head and the Save button, the test that held the old place (`saintPage.test.ts`), and the walk that measured it (`scripts/export-walk.mjs`).

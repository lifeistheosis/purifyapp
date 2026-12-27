# The website's menu scrolls on a short phone

- **Was:** the menu that opens from the bar had no height of its own. At 390x664, 375x553 and 360x640 its last rows and Plus stood under the screen's edge, and a swipe moved the page behind.
- **Now:** `menu-scrolls.patch` holds it to the room under the bar (100dvh, or 100vh where a browser has no dvh, less the bar's 72px and both safe areas), and it scrolls inside itself. Order, words and look are as they were (`before-after.jpg`: 375x553, after four swipes up).
- **Tried by touch** in round 2's website build, imitating a phone in Chromium: four sizes, signed out and as a made-up reader, dark and light; the front page, the shop, Saints, Plus and Prayers; a phone on its side; letters at 1.3 and 1.5; Arabic and Greek. Every row is reached and the page behind stays. With the old behaviour put back, 32 of those looks fail.
- **Not touched, without the fault:** the bell and the search fill a phone's screen and hold their own scroll; Discover's list and the account's end at 453 and 226 in a window 500 high. The menu in a page's own bar (`SiteMenuButton`) opens in the shared sheet: read in the code, not tried.
- **Goes on** plainly over round 2 (`a53b6d4a58be`) and round 3 (`6f429bfd73d0`). One test, red before. Types 0, lint 0, tests near it 3,679 and 1,833. Not tried: a real iPhone, whose bars grow and shrink as one scrolls.
